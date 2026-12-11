import mongoose from "mongoose";
import { TicketCategory } from "../models/ticketCategory.model.js";
import { TicketSubcategory } from "../models/ticketSubcategory.model.js";
import { Ticket } from "../models/ticket.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";

// Helper to safely parse boolean values from multipart/form-data or json
const parseBoolean = (val, defaultVal = true) => {
  if (val === undefined || val === null) return defaultVal;
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const lower = val.trim().toLowerCase();
    if (lower === "false" || lower === "0" || lower === "off" || lower === "no") return false;
    if (lower === "true" || lower === "1" || lower === "on" || lower === "yes") return true;
  }
  return Boolean(val);
};

/**
 * 1. Create a New Subcategory with optional Airline Logo (Admin Only)
 * Route: POST /api/v1/tickets/admin/subcategories
 */
export const createSubcategory = asyncHandler(async (req, res) => {
  const {
    categoryId,
    category,
    name,
    airlineName,
    tripType,
    origin,
    destination,
    description,
    displayOrder,
    isActive,
  } = req.body;

  const parentCategoryId = categoryId || category;

  if (!parentCategoryId) {
    throw new ApiError(400, "Parent Category ID is required");
  }

  if (!mongoose.Types.ObjectId.isValid(parentCategoryId)) {
    throw new ApiError(400, "Invalid Parent Category ID");
  }

  // Verify parent category exists
  const parentCategory = await TicketCategory.findById(parentCategoryId);
  if (!parentCategory) {
    throw new ApiError(404, "Parent ticket category not found");
  }

  if (!name || !name.trim()) {
    throw new ApiError(400, "Subcategory name is required (e.g. ISB-MED-ISB or ISB-DXB)");
  }

  if (!airlineName || !airlineName.trim()) {
    throw new ApiError(400, "Airline name is required (e.g. Pakistan International Airlines, AirSial)");
  }

  const trimmedName = name.trim();
  const trimmedAirline = airlineName.trim();
  const finalTripType = tripType && ["one-way", "two-way"].includes(tripType) ? tripType : "one-way";

  // Check if identical subcategory (same category, route name, airline, and tripType) already exists
  const existingSubcategory = await TicketSubcategory.findOne({
    category: parentCategoryId,
    name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    airlineName: { $regex: new RegExp(`^${trimmedAirline}$`, "i") },
    tripType: finalTripType,
  });

  if (existingSubcategory) {
    // Return existing subcategory so the flight creation workflow can proceed without blockage
    return res.status(200).json(
      new ApiResponse(200, existingSubcategory, `Subcategory "${trimmedName} (${trimmedAirline})" is ready`)
    );
  }

  // Handle airline logo upload if attached
  let airlineLogo = { url: "", publicId: "" };
  if (req.file) {
    try {
      const uploadResult = await uploadOnCloudinary(req.file.buffer, "ak_travels/airlines");
      if (uploadResult?.secure_url) {
        airlineLogo = {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id || "",
        };
      }
    } catch (uploadError) {
      throw new ApiError(500, uploadError?.message || "Failed to upload airline logo to Cloudinary");
    }
  } else if (req.body.airlineLogoUrl) {
    airlineLogo = {
      url: req.body.airlineLogoUrl.trim(),
      publicId: "",
    };
  }

  const subcategoryDoc = await TicketSubcategory.create({
    category: parentCategoryId,
    name: trimmedName,
    airlineName: trimmedAirline,
    airlineLogo,
    tripType: tripType && ["one-way", "two-way"].includes(tripType) ? tripType : "one-way",
    origin: origin ? origin.trim().toUpperCase() : "",
    destination: destination ? destination.trim().toUpperCase() : "",
    description: description ? description.trim() : "",
    displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
    isActive: parseBoolean(isActive, true),
  });

  const populatedSubcategory = await TicketSubcategory.findById(subcategoryDoc._id)
    .populate("category", "name slug");

  return res.status(201).json(
    new ApiResponse(201, populatedSubcategory, "Subcategory created successfully")
  );
});

/**
 * 2. Get All Active Subcategories (Public)
 * Accepts optional ?categoryId=... query param
 * Route: GET /api/v1/tickets/subcategories
 */
export const getAllSubcategories = asyncHandler(async (req, res) => {
  const { categoryId, tripType } = req.query;

  const filter = { isActive: true };

  if (categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      throw new ApiError(400, "Invalid Category ID");
    }
    filter.category = categoryId;
  }

  if (tripType && ["one-way", "two-way"].includes(tripType)) {
    filter.tripType = tripType;
  }

  const subcategories = await TicketSubcategory.find(filter)
    .populate("category", "name slug")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, subcategories, "Subcategories retrieved successfully")
  );
});

/**
 * 3. Get All Subcategories for Admin (Includes Inactive + Ticket Counts)
 * Route: GET /api/v1/tickets/admin/subcategories
 * Sorted based on latest ticket entry date, keeping newly created subcategories at the top
 */
export const getAdminSubcategories = asyncHandler(async (req, res) => {
  const { categoryId } = req.query;

  const matchStage = {};
  if (categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      throw new ApiError(400, "Invalid Category ID");
    }
    matchStage.category = new mongoose.Types.ObjectId(categoryId);
  }

  const subcategories = await TicketSubcategory.aggregate([
    ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
    {
      $lookup: {
        from: "ticketcategories",
        localField: "category",
        foreignField: "_id",
        as: "categoryDetails",
      },
    },
    {
      $unwind: {
        path: "$categoryDetails",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "tickets",
        localField: "_id",
        foreignField: "subcategory",
        as: "tickets",
      },
    },
    {
      $project: {
        name: 1,
        airlineName: 1,
        airlineLogo: 1,
        tripType: 1,
        origin: 1,
        destination: 1,
        description: 1,
        displayOrder: 1,
        isActive: 1,
        createdAt: 1,
        updatedAt: 1,
        category: {
          _id: "$categoryDetails._id",
          name: "$categoryDetails.name",
          slug: "$categoryDetails.slug",
        },
        ticketsCount: { $size: "$tickets" },
        latestTicketDate: { $max: "$tickets.createdAt" },
        activityDate: {
          $max: [
            "$createdAt",
            { $ifNull: [{ $max: "$tickets.createdAt" }, "$createdAt"] },
          ],
        },
      },
    },
    { $sort: { activityDate: -1, createdAt: -1 } },
  ]);

  return res.status(200).json(
    new ApiResponse(200, subcategories, "All subcategories retrieved successfully for admin")
  );
});

/**
 * 4. Get Subcategory by ID with associated Tickets
 * Route: GET /api/v1/tickets/subcategories/:id
 */
export const getSubcategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Subcategory ID");
  }

  const subcategory = await TicketSubcategory.findById(id)
    .populate("category", "name slug");

  if (!subcategory) {
    throw new ApiError(404, "Ticket subcategory not found");
  }

  const tickets = await Ticket.find({
    subcategory: id,
    isActive: true,
  }).sort({ departureDate: 1, price: 1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      { subcategory, tickets },
      "Subcategory retrieved successfully"
    )
  );
});

/**
 * 5. Update Subcategory (Admin Only)
 * Safely replaces or deletes previous logo on Cloudinary when a new logo is uploaded
 * Route: PUT /api/v1/tickets/admin/subcategories/:id
 */
export const updateSubcategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    categoryId,
    category,
    name,
    airlineName,
    tripType,
    origin,
    destination,
    description,
    displayOrder,
    isActive,
    removeLogo,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Subcategory ID");
  }

  const subcategoryDoc = await TicketSubcategory.findById(id);
  if (!subcategoryDoc) {
    throw new ApiError(404, "Ticket subcategory not found");
  }

  const targetCategoryId = categoryId || category || subcategoryDoc.category;

  // If changing parent category, ensure new category exists
  if (targetCategoryId.toString() !== subcategoryDoc.category.toString()) {
    if (!mongoose.Types.ObjectId.isValid(targetCategoryId)) {
      throw new ApiError(400, "Invalid New Parent Category ID");
    }
    const newCat = await TicketCategory.findById(targetCategoryId);
    if (!newCat) {
      throw new ApiError(404, "Target parent category not found");
    }
    subcategoryDoc.category = targetCategoryId;

    // Also update all tickets under this subcategory to the new category
    await Ticket.updateMany(
      { subcategory: id },
      { $set: { category: targetCategoryId } }
    );
  }

  const targetName = (name && name.trim()) ? name.trim() : subcategoryDoc.name;
  const targetAirline = (airlineName && airlineName.trim()) ? airlineName.trim() : subcategoryDoc.airlineName;
  const targetTripType = (tripType && ["one-way", "two-way"].includes(tripType)) ? tripType : subcategoryDoc.tripType;

  // Check duplicate route subcategory only if name, airline, or tripType changed
  if (
    targetName.toLowerCase() !== subcategoryDoc.name.toLowerCase() ||
    targetAirline.toLowerCase() !== subcategoryDoc.airlineName.toLowerCase() ||
    targetTripType !== subcategoryDoc.tripType ||
    targetCategoryId.toString() !== subcategoryDoc.category.toString()
  ) {
    const duplicate = await TicketSubcategory.findOne({
      _id: { $ne: id },
      category: targetCategoryId,
      name: { $regex: new RegExp(`^${targetName}$`, "i") },
      airlineName: { $regex: new RegExp(`^${targetAirline}$`, "i") },
      tripType: targetTripType,
    });
    if (duplicate) {
      throw new ApiError(
        409,
        `Subcategory "${targetName} (${targetAirline})" for ${targetTripType === 'two-way' ? 'Two Way' : 'One Way'} already exists under this category`
      );
    }
  }

  subcategoryDoc.name = targetName;
  subcategoryDoc.airlineName = targetAirline;
  subcategoryDoc.tripType = targetTripType;

  if (origin !== undefined) subcategoryDoc.origin = origin.trim().toUpperCase();
  if (destination !== undefined) subcategoryDoc.destination = destination.trim().toUpperCase();
  if (description !== undefined) subcategoryDoc.description = description.trim();
  if (displayOrder !== undefined) subcategoryDoc.displayOrder = Number(displayOrder);
  if (isActive !== undefined) subcategoryDoc.isActive = parseBoolean(isActive, true);

  // Handle logo update
  if (req.file) {
    try {
      const uploadResult = await uploadOnCloudinary(req.file.buffer, "ak_travels/airlines");
      if (uploadResult?.secure_url) {
        // Delete previous Cloudinary image safely
        if (subcategoryDoc.airlineLogo?.publicId) {
          await deleteFromCloudinary(subcategoryDoc.airlineLogo.publicId);
        }
        subcategoryDoc.airlineLogo = {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id || "",
        };
      }
    } catch (uploadError) {
      throw new ApiError(500, uploadError?.message || "Failed to upload updated airline logo");
    }
  } else if (removeLogo === "true" || removeLogo === true) {
    if (subcategoryDoc.airlineLogo?.publicId) {
      await deleteFromCloudinary(subcategoryDoc.airlineLogo.publicId);
    }
    subcategoryDoc.airlineLogo = { url: "", publicId: "" };
  } else if (req.body.airlineLogoUrl) {
    subcategoryDoc.airlineLogo = {
      url: req.body.airlineLogoUrl.trim(),
      publicId: "",
    };
  }

  await subcategoryDoc.save();

  const updatedPopulated = await TicketSubcategory.findById(id)
    .populate("category", "name slug");

  return res.status(200).json(
    new ApiResponse(200, updatedPopulated, "Subcategory updated successfully")
  );
});

/**
 * 6. Delete Subcategory with Safe Cascade (Admin Only)
 * Deletes subcategory, removes Cloudinary logo, and cascade deletes all child tickets
 * Route: DELETE /api/v1/tickets/admin/subcategories/:id
 */
export const deleteSubcategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Subcategory ID");
  }

  const subcategory = await TicketSubcategory.findById(id);
  if (!subcategory) {
    throw new ApiError(404, "Ticket subcategory not found");
  }

  // 1. Delete airline logo from Cloudinary if exists
  if (subcategory.airlineLogo?.publicId) {
    await deleteFromCloudinary(subcategory.airlineLogo.publicId);
  }

  // 2. Cascade delete all tickets under this subcategory
  const deletedTicketsResult = await Ticket.deleteMany({ subcategory: id });

  // 3. Delete the subcategory itself
  await TicketSubcategory.findByIdAndDelete(id);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        deletedSubcategoryId: id,
        deletedSubcategoryName: subcategory.name,
        ticketsDeleted: deletedTicketsResult.deletedCount,
      },
      `Subcategory "${subcategory.name}" and all associated ${deletedTicketsResult.deletedCount} tickets deleted successfully`
    )
  );
});
