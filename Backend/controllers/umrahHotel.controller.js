import mongoose from "mongoose";
import { UmrahHotel } from "../models/umrahHotel.model.js";
import { UmrahPackage } from "../models/umrahPackage.model.js";
import { UmrahPackagePricing } from "../models/umrahPackagePricing.model.js";
import { syncUmrahGroupStats } from "../utils/umrahGroupSync.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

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
 * 1. Create a New Hotel (Admin Only)
 * Route: POST /api/v1/umrah/admin/hotels
 */
export const createHotel = asyncHandler(async (req, res) => {
  const {
    name,
    city,
    distanceFromHaram,
    distanceFromMasjidNabawi,
    distance,
    shuttleService,
    location,
    starRating,
    isActive,
  } = req.body;

  if (!name || !name.trim()) {
    throw new ApiError(400, "Hotel name is required");
  }

  if (!city || !["Makkah", "Madinah"].includes(city.trim())) {
    throw new ApiError(400, "City is required and must be either 'Makkah' or 'Madinah'");
  }

  const trimmedCity = city.trim();
  const trimmedName = name.trim();

  // Ensure unique hotel name within city
  const existingHotel = await UmrahHotel.findOne({
    city: trimmedCity,
    name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
  });

  if (existingHotel) {
    throw new ApiError(409, `Hotel "${trimmedName}" in ${trimmedCity} already exists`);
  }

  // Construct structured shuttle and location objects
  const shuttle = {
    available: parseBoolean(
      shuttleService?.available ?? req.body["shuttleService.available"],
      false
    ),
    details: (
      shuttleService?.details ||
      req.body["shuttleService.details"] ||
      ""
    ).trim(),
  };

  const loc = {
    address: (location?.address || req.body["location.address"] || "").trim(),
    latitude: location?.latitude ?? req.body["location.latitude"] ?? null,
    longitude: location?.longitude ?? req.body["location.longitude"] ?? null,
    mapUrl: (location?.mapUrl || req.body["location.mapUrl"] || "").trim(),
  };

  const hotel = await UmrahHotel.create({
    name: trimmedName,
    city: trimmedCity,
    distanceFromHaram: (distanceFromHaram || "").trim(),
    distanceFromMasjidNabawi: (distanceFromMasjidNabawi || "").trim(),
    distance: (distance || (trimmedCity === "Makkah" ? distanceFromHaram : distanceFromMasjidNabawi) || "").trim(),
    shuttleService: shuttle,
    location: loc,
    starRating: Number(starRating) || 4,
    isActive: parseBoolean(isActive, true),
  });

  return res.status(201).json(
    new ApiResponse(201, hotel, `Hotel "${hotel.name}" in ${hotel.city} created successfully`)
  );
});

/**
 * 2. Get Hotels (Public)
 * Route: GET /api/v1/umrah/hotels?city=Makkah|Madinah&search=...
 */
export const getAllHotels = asyncHandler(async (req, res) => {
  const { city, search } = req.query;
  const filter = { isActive: true };

  if (city && ["Makkah", "Madinah"].includes(city.trim())) {
    filter.city = city.trim();
  }

  if (search && search.trim()) {
    filter.name = { $regex: search.trim(), $options: "i" };
  }

  const hotels = await UmrahHotel.find(filter).sort({ city: 1, name: 1 });

  return res.status(200).json(
    new ApiResponse(200, hotels, "Hotels retrieved successfully")
  );
});

/**
 * 3. Get Admin Hotels (With Pagination & Filters)
 * Route: GET /api/v1/umrah/admin/hotels
 */
export const getAdminHotels = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, city, search, status } = req.query;
  const filter = {};

  if (city && ["Makkah", "Madinah"].includes(city.trim())) {
    filter.city = city.trim();
  }

  if (status !== undefined) {
    filter.isActive = parseBoolean(status, true);
  }

  if (search && search.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { "location.address": { $regex: search.trim(), $options: "i" } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [hotels, totalCount] = await Promise.all([
    UmrahHotel.find(filter).sort({ city: 1, name: 1 }).skip(skip).limit(limitNum),
    UmrahHotel.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        hotels,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Admin hotels retrieved successfully"
    )
  );
});

/**
 * 4. Get Hotel By ID
 * Route: GET /api/v1/umrah/hotels/:id
 */
export const getHotelById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Hotel ID format");
  }

  const hotel = await UmrahHotel.findById(id);
  if (!hotel) {
    throw new ApiError(404, "Hotel not found");
  }

  return res.status(200).json(
    new ApiResponse(200, hotel, "Hotel retrieved successfully")
  );
});

/**
 * 5. Update Hotel (Admin Only)
 * Route: PUT /api/v1/umrah/admin/hotels/:id
 */
export const updateHotel = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    name,
    city,
    distanceFromHaram,
    distanceFromMasjidNabawi,
    distance,
    shuttleService,
    location,
    starRating,
    isActive,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Hotel ID format");
  }

  const hotel = await UmrahHotel.findById(id);
  if (!hotel) {
    throw new ApiError(404, "Hotel not found");
  }

  if (city && ["Makkah", "Madinah"].includes(city.trim())) {
    hotel.city = city.trim();
  }

  if (name && name.trim()) {
    const trimmedName = name.trim();
    const existingConflict = await UmrahHotel.findOne({
      _id: { $ne: id },
      city: hotel.city,
      name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });
    if (existingConflict) {
      throw new ApiError(409, `Another hotel named "${trimmedName}" exists in ${hotel.city}`);
    }
    hotel.name = trimmedName;
  }

  if (distanceFromHaram !== undefined) {
    hotel.distanceFromHaram = distanceFromHaram.trim();
  }

  if (distanceFromMasjidNabawi !== undefined) {
    hotel.distanceFromMasjidNabawi = distanceFromMasjidNabawi.trim();
  }

  if (distance !== undefined) {
    hotel.distance = distance.trim();
  }

  if (shuttleService !== undefined) {
    if (typeof shuttleService === "object") {
      hotel.shuttleService = {
        available: parseBoolean(shuttleService.available, hotel.shuttleService?.available),
        details: shuttleService.details !== undefined ? shuttleService.details.trim() : hotel.shuttleService?.details,
      };
    }
  }

  if (location !== undefined) {
    if (typeof location === "object") {
      hotel.location = {
        address: location.address !== undefined ? location.address.trim() : hotel.location?.address,
        latitude: location.latitude !== undefined ? location.latitude : hotel.location?.latitude,
        longitude: location.longitude !== undefined ? location.longitude : hotel.location?.longitude,
        mapUrl: location.mapUrl !== undefined ? location.mapUrl.trim() : hotel.location?.mapUrl,
      };
    }
  }

  if (starRating !== undefined && !isNaN(Number(starRating))) {
    hotel.starRating = Number(starRating);
  }

  if (isActive !== undefined) {
    hotel.isActive = parseBoolean(isActive, hotel.isActive);
  }

  await hotel.save();

  return res.status(200).json(
    new ApiResponse(200, hotel, `Hotel "${hotel.name}" updated successfully`)
  );
});

/**
 * 6. Delete Hotel (Admin Only)
 * Route: DELETE /api/v1/umrah/admin/hotels/:id
 * Cascades deletion of linked packages and package pricing cleanly
 */
export const deleteHotel = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Hotel ID format");
  }

  const hotel = await UmrahHotel.findById(id);
  if (!hotel) {
    throw new ApiError(404, "Hotel not found");
  }

  // Find all packages linking to this hotel
  const packages = await UmrahPackage.find({
    $or: [{ makkahHotel: id }, { madinahHotel: id }],
  });

  if (packages.length > 0) {
    const packageIds = packages.map((p) => p._id);
    const affectedGroupIds = Array.from(
      new Set(packages.map((p) => p.umrahGroup?.toString()).filter(Boolean))
    );

    await Promise.all([
      UmrahPackagePricing.deleteMany({ package: { $in: packageIds } }),
      UmrahPackage.deleteMany({ _id: { $in: packageIds } }),
    ]);

    for (const gId of affectedGroupIds) {
      await syncUmrahGroupStats(gId);
    }
  }

  await UmrahHotel.findByIdAndDelete(id);

  return res.status(200).json(
    new ApiResponse(
      200,
      { id, deletedPackagesCount: packages.length },
      `Hotel "${hotel.name}" and linked packages deleted successfully`
    )
  );
});

