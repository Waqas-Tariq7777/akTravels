import mongoose from "mongoose";
import { UmrahAirline } from "../models/umrahAirline.model.js";
import { UmrahFlight } from "../models/umrahFlight.model.js";
import { UmrahGroup } from "../models/umrahGroup.model.js";
import { UmrahPackage } from "../models/umrahPackage.model.js";
import { UmrahPackagePricing } from "../models/umrahPackagePricing.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";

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
 * 1. Create a New Airline (Admin Only)
 * Route: POST /api/v1/umrah/admin/airlines
 */
export const createAirline = asyncHandler(async (req, res) => {
  const { name, code, country, isActive } = req.body;

  if (!name || !name.trim()) {
    throw new ApiError(400, "Airline name is required (e.g. Saudi Arabian Airlines, PIA)");
  }

  const trimmedName = name.trim();
  const existingAirline = await UmrahAirline.findOne({
    name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
  });

  if (existingAirline) {
    throw new ApiError(409, `Airline "${trimmedName}" already exists`);
  }

  let airlineLogo = { url: "", publicId: "" };
  if (req.file) {
    try {
      const uploadResult = await uploadOnCloudinary(req.file.buffer, "ak_travels/umrah/airlines");
      if (uploadResult?.secure_url) {
        airlineLogo = {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
        };
      }
    } catch (uploadError) {
      console.error("Cloudinary airline logo upload failed:", uploadError);
      throw new ApiError(500, "Failed to upload airline logo to cloud storage");
    }
  }

  const airline = await UmrahAirline.create({
    name: trimmedName,
    code: code ? code.trim().toUpperCase() : "",
    airlineLogo,
    country: country ? country.trim() : "",
    isActive: parseBoolean(isActive, true),
  });

  return res.status(201).json(
    new ApiResponse(201, airline, `Airline "${airline.name}" created successfully`)
  );
});

/**
 * 2. Get All Active Airlines (Public)
 * Route: GET /api/v1/umrah/airlines
 */
export const getAllAirlines = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};

  if (search && search.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { code: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const airlines = await UmrahAirline.find(filter).sort({ name: 1 });

  return res.status(200).json(
    new ApiResponse(200, airlines, "Airlines fetched successfully")
  );
});

/**
 * 3. Get Admin Airlines (With Pagination & Inactive items)
 * Route: GET /api/v1/umrah/admin/airlines
 */
export const getAdminAirlines = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, search, status } = req.query;
  const filter = {};

  if (status !== undefined) {
    filter.isActive = parseBoolean(status, true);
  }

  if (search && search.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { code: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [airlines, totalCount] = await Promise.all([
    UmrahAirline.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    UmrahAirline.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        airlines,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Admin airlines fetched successfully"
    )
  );
});

/**
 * 4. Get Airline By ID
 * Route: GET /api/v1/umrah/airlines/:id
 */
export const getAirlineById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Airline ID format");
  }

  const airline = await UmrahAirline.findById(id);
  if (!airline) {
    throw new ApiError(404, "Airline not found");
  }

  return res.status(200).json(
    new ApiResponse(200, airline, "Airline retrieved successfully")
  );
});

/**
 * 5. Update Airline (Admin Only)
 * Route: PUT /api/v1/umrah/admin/airlines/:id
 */
export const updateAirline = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, code, country, isActive } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Airline ID format");
  }

  const airline = await UmrahAirline.findById(id);
  if (!airline) {
    throw new ApiError(404, "Airline not found");
  }

  if (name && name.trim()) {
    const trimmedName = name.trim();
    const existingConflict = await UmrahAirline.findOne({
      _id: { $ne: id },
      name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });
    if (existingConflict) {
      throw new ApiError(409, `Another airline with name "${trimmedName}" already exists`);
    }
    airline.name = trimmedName;
  }

  if (code !== undefined) {
    airline.code = code.trim().toUpperCase();
  }

  if (country !== undefined) {
    airline.country = country.trim();
  }

  if (isActive !== undefined) {
    airline.isActive = parseBoolean(isActive, true);
  }

  // Handle logo update
  if (req.file) {
    try {
      if (airline.airlineLogo?.publicId) {
        await deleteFromCloudinary(airline.airlineLogo.publicId);
      }
      const uploadResult = await uploadOnCloudinary(req.file.buffer, "ak_travels/umrah/airlines");
      if (uploadResult?.secure_url) {
        airline.airlineLogo = {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
        };
      }
    } catch (uploadError) {
      console.error("Cloudinary airline logo update failed:", uploadError);
      throw new ApiError(500, "Failed to update airline logo image");
    }
  }

  await airline.save();

  // Sync updated name and logo to existing flights
  const flightUpdate = {};
  if (name && name.trim()) flightUpdate.airlineName = airline.name;
  if (req.file && airline.airlineLogo) flightUpdate.airlineLogo = airline.airlineLogo;
  if (Object.keys(flightUpdate).length > 0) {
    await UmrahFlight.updateMany({ airline: id }, flightUpdate);
  }

  return res.status(200).json(
    new ApiResponse(200, airline, `Airline "${airline.name}" updated successfully`)
  );
});

/**
 * 6. Delete Airline (Admin Only)
 * Route: DELETE /api/v1/umrah/admin/airlines/:id
 * Cascades deletion of any associated flights, groups, packages, and pricing cleanly
 */
export const deleteAirline = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Airline ID format");
  }

  const airline = await UmrahAirline.findById(id);
  if (!airline) {
    throw new ApiError(404, "Airline not found");
  }

  // 1. Find all flights referencing this airline
  const flights = await UmrahFlight.find({ airline: id });
  const flightIds = flights.map((f) => f._id);

  // 2. Find all groups linked either to this airline or to its flights
  const groups = await UmrahGroup.find({
    $or: [{ airline: id }, { flight: { $in: flightIds } }],
  });
  const groupIds = groups.map((g) => g._id);

  // 3. Cascade delete associated packages and package pricings for these groups
  if (groupIds.length > 0) {
    await Promise.all([
      UmrahPackagePricing.deleteMany({ umrahGroup: { $in: groupIds } }),
      UmrahPackage.deleteMany({ umrahGroup: { $in: groupIds } }),
      UmrahGroup.deleteMany({ _id: { $in: groupIds } }),
    ]);
  }

  // 4. Delete all flights linked to this airline
  if (flightIds.length > 0 || id) {
    await UmrahFlight.deleteMany({
      $or: [{ airline: id }, { _id: { $in: flightIds } }],
    });
  }

  // 5. Delete logo from Cloudinary if exists
  if (airline.airlineLogo?.publicId) {
    try {
      await deleteFromCloudinary(airline.airlineLogo.publicId);
    } catch (uploadError) {
      console.warn("Could not delete airline logo from Cloudinary:", uploadError);
    }
  }

  // 6. Delete the airline document
  await UmrahAirline.findByIdAndDelete(id);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        id,
        deletedFlightsCount: flights.length,
        deletedGroupsCount: groups.length,
      },
      `Airline "${airline.name}" and associated records deleted successfully`
    )
  );
});

