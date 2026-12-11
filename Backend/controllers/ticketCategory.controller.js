import mongoose from "mongoose";
import { TicketCategory } from "../models/ticketCategory.model.js";
import { TicketSubcategory } from "../models/ticketSubcategory.model.js";
import { Ticket } from "../models/ticket.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteFromCloudinary } from "../utils/cloudinary.js";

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
 * 1. Create a New Main Category (Admin Only)
 * Route: POST /api/v1/tickets/admin/categories
 */
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, displayOrder, isActive } = req.body;

  if (!name || !name.trim()) {
    throw new ApiError(400, "Category name is required");
  }

  const trimmedName = name.trim();

  // Prevent duplicate category names (case-insensitive)
  const existingCategory = await TicketCategory.findOne({
    name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
  });

  if (existingCategory) {
    throw new ApiError(409, `Category "${trimmedName}" already exists`);
  }

  const slug = trimmedName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const category = await TicketCategory.create({
    name: trimmedName,
    slug,
    description: description ? description.trim() : "",
    displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
    isActive: parseBoolean(isActive, true),
  });

  return res.status(201).json(
    new ApiResponse(201, category, "Ticket category created successfully")
  );
});

/**
 * 2. Get All Active Categories (Public)
 * Route: GET /api/v1/tickets/categories
 */
export const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await TicketCategory.find({ isActive: true })
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, categories, "Active categories retrieved successfully")
  );
});

/**
 * 3. Get All Categories for Admin (Includes Inactive + Counts)
 * Route: GET /api/v1/tickets/admin/categories
 * Sorted based on latest ticket entry date, keeping newly created categories at the top
 */
export const getAdminCategories = asyncHandler(async (req, res) => {
  // Aggregate with subcategory and ticket counts for admin overview
  const categories = await TicketCategory.aggregate([
    {
      $lookup: {
        from: "ticketsubcategories",
        localField: "_id",
        foreignField: "category",
        as: "subcategories",
      },
    },
    {
      $lookup: {
        from: "tickets",
        localField: "_id",
        foreignField: "category",
        as: "tickets",
      },
    },
    {
      $project: {
        name: 1,
        slug: 1,
        description: 1,
        displayOrder: 1,
        isActive: 1,
        createdAt: 1,
        updatedAt: 1,
        subcategoriesCount: { $size: "$subcategories" },
        ticketsCount: { $size: "$tickets" },
        latestTicketDate: { $max: "$tickets.createdAt" },
        activityDate: {
          $max: [
            "$createdAt",
            { $ifNull: [{ $max: "$tickets.createdAt" }, "$createdAt"] },
            { $ifNull: [{ $max: "$subcategories.createdAt" }, "$createdAt"] },
          ],
        },
      },
    },
    { $sort: { activityDate: -1, createdAt: -1 } },
  ]);

  return res.status(200).json(
    new ApiResponse(200, categories, "All categories retrieved successfully for admin")
  );
});

/**
 * 4. Get Single Category by ID with Subcategories
 * Route: GET /api/v1/tickets/categories/:id
 */
export const getCategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Category ID");
  }

  const category = await TicketCategory.findById(id);
  if (!category) {
    throw new ApiError(404, "Ticket category not found");
  }

  const subcategories = await TicketSubcategory.find({
    category: id,
    isActive: true,
  }).sort({ displayOrder: 1, createdAt: 1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      { category, subcategories },
      "Category retrieved successfully"
    )
  );
});

/**
 * 5. Update Category (Admin Only)
 * Route: PUT /api/v1/tickets/admin/categories/:id
 */
export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, displayOrder, isActive } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Category ID");
  }

  const category = await TicketCategory.findById(id);
  if (!category) {
    throw new ApiError(404, "Ticket category not found");
  }

  if (name && name.trim()) {
    const trimmedName = name.trim();
    // Check if new name collides with another category
    if (trimmedName.toLowerCase() !== category.name.toLowerCase()) {
      const duplicate = await TicketCategory.findOne({
        _id: { $ne: id },
        name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
      });
      if (duplicate) {
        throw new ApiError(409, `Category "${trimmedName}" already exists`);
      }
      category.name = trimmedName;
      category.slug = trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
    }
  }

  if (description !== undefined) {
    category.description = description.trim();
  }

  if (displayOrder !== undefined) {
    category.displayOrder = Number(displayOrder);
  }

  if (isActive !== undefined) {
    category.isActive = parseBoolean(isActive, true);
  }

  await category.save();

  return res.status(200).json(
    new ApiResponse(200, category, "Ticket category updated successfully")
  );
});

/**
 * 6. Delete Category with Safe Cascade (Admin Only)
 * Deletes category and cleans up all associated subcategories, tickets, and Cloudinary logos
 * Route: DELETE /api/v1/tickets/admin/categories/:id
 */
export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Category ID");
  }

  const category = await TicketCategory.findById(id);
  if (!category) {
    throw new ApiError(404, "Ticket category not found");
  }

  // 1. Find all subcategories to safely clean up their Cloudinary images
  const subcategories = await TicketSubcategory.find({ category: id });
  for (const sub of subcategories) {
    if (sub.airlineLogo?.publicId) {
      await deleteFromCloudinary(sub.airlineLogo.publicId);
    }
  }

  // 2. Cascade delete all tickets under this category
  const deletedTicketsResult = await Ticket.deleteMany({ category: id });

  // 3. Cascade delete all subcategories under this category
  const deletedSubsResult = await TicketSubcategory.deleteMany({ category: id });

  // 4. Delete the category itself
  await TicketCategory.findByIdAndDelete(id);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        deletedCategoryId: id,
        deletedCategoryName: category.name,
        subcategoriesDeleted: deletedSubsResult.deletedCount,
        ticketsDeleted: deletedTicketsResult.deletedCount,
      },
      `Category "${category.name}" and all related subcategories and tickets were deleted successfully`
    )
  );
});
