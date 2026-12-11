import mongoose from "mongoose";
import { UmrahPackage } from "../models/umrahPackage.model.js";
import { UmrahPackagePricing } from "../models/umrahPackagePricing.model.js";
import { UmrahGroup } from "../models/umrahGroup.model.js";
import { UmrahHotel } from "../models/umrahHotel.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncUmrahGroupStats } from "../utils/umrahGroupSync.js";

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
 * 1. Create a New Package with Pricing (Admin Only)
 * Route: POST /api/v1/umrah/admin/packages
 */
export const createPackage = asyncHandler(async (req, res) => {
  const {
    packageId,
    packageName,
    umrahGroupId,
    umrahGroup,
    makkahHotelId,
    makkahHotel,
    madinahHotelId,
    madinahHotel,
    totalMakkahNights,
    totalMadinahNights,
    totalDuration,
    // Pricing details
    sharingPrice,
    quadPrice,
    triplePrice,
    doublePrice,
    childWithoutBedPrice,
    infantPrice,
    pricing: nestedPricing,
    isAvailable,
    notes,
  } = req.body;

  const targetGroupId = umrahGroupId || umrahGroup;
  if (!targetGroupId || !mongoose.Types.ObjectId.isValid(targetGroupId)) {
    throw new ApiError(400, "Valid Umrah Group ID is required");
  }

  const groupDoc = await UmrahGroup.findById(targetGroupId);
  if (!groupDoc) {
    throw new ApiError(404, "Umrah Group not found");
  }

  const targetMakkahId = makkahHotelId || makkahHotel;
  if (!targetMakkahId || !mongoose.Types.ObjectId.isValid(targetMakkahId)) {
    throw new ApiError(400, "Valid Makkah Hotel ID is required");
  }

  const makkahDoc = await UmrahHotel.findById(targetMakkahId);
  if (!makkahDoc || makkahDoc.city !== "Makkah") {
    throw new ApiError(400, "Makkah Hotel not found or city is not Makkah");
  }

  const targetMadinahId = madinahHotelId || madinahHotel;
  if (!targetMadinahId || !mongoose.Types.ObjectId.isValid(targetMadinahId)) {
    throw new ApiError(400, "Valid Madinah Hotel ID is required");
  }

  const madinahDoc = await UmrahHotel.findById(targetMadinahId);
  if (!madinahDoc || madinahDoc.city !== "Madinah") {
    throw new ApiError(400, "Madinah Hotel not found or city is not Madinah");
  }

  const makkahNights = Number(totalMakkahNights ?? 7);
  const madinahNights = Number(totalMadinahNights ?? 7);
  const duration = Number(totalDuration ?? (makkahNights + madinahNights));

  // Determine unique package ID
  let finalPackageId = packageId && packageId.trim()
    ? packageId.trim().toUpperCase()
    : `PKG-${groupDoc.groupCode}-${Date.now().toString().slice(-4)}`;

  const existingPackage = await UmrahPackage.findOne({ packageId: finalPackageId });
  if (existingPackage) {
    throw new ApiError(409, `Package ID "${finalPackageId}" already exists`);
  }

  // Extract prices from flat or nested pricing
  const pSharing = Number(sharingPrice ?? nestedPricing?.sharingPrice);
  const pQuad = Number(quadPrice ?? nestedPricing?.quadPrice);
  const pTriple = Number(triplePrice ?? nestedPricing?.triplePrice);
  const pDouble = Number(doublePrice ?? nestedPricing?.doublePrice);
  const pChild = Number(childWithoutBedPrice ?? nestedPricing?.childWithoutBedPrice ?? 0);
  const pInfant = Number(infantPrice ?? nestedPricing?.infantPrice ?? 0);

  if (isNaN(pSharing) || pSharing < 0) {
    throw new ApiError(400, "Valid Sharing price in PKR is required");
  }
  if (isNaN(pQuad) || pQuad < 0) {
    throw new ApiError(400, "Valid Quad room price in PKR is required");
  }
  if (isNaN(pTriple) || pTriple < 0) {
    throw new ApiError(400, "Valid Triple room price in PKR is required");
  }
  if (isNaN(pDouble) || pDouble < 0) {
    throw new ApiError(400, "Valid Double room price in PKR is required");
  }

  // Create package document
  const packageDoc = await UmrahPackage.create({
    packageId: finalPackageId,
    packageName: (packageName || `${duration} Days - ${makkahDoc.name} & ${madinahDoc.name}`).trim(),
    umrahGroup: groupDoc._id,
    makkahHotel: makkahDoc._id,
    madinahHotel: madinahDoc._id,
    totalMakkahNights: makkahNights,
    totalMadinahNights: madinahNights,
    totalDuration: duration,
    isAvailable: parseBoolean(isAvailable, true),
    notes: (notes || "").trim(),
  });

  // Create independent pricing document
  const pricingDoc = await UmrahPackagePricing.create({
    package: packageDoc._id,
    umrahGroup: groupDoc._id,
    currency: "PKR",
    sharingPrice: pSharing,
    quadPrice: pQuad,
    triplePrice: pTriple,
    doublePrice: pDouble,
    childWithoutBedPrice: pChild,
    infantPrice: pInfant,
    isAvailable: parseBoolean(isAvailable, true),
  });

  packageDoc.pricing = pricingDoc._id;
  await packageDoc.save();

  // Sync group cache
  await syncUmrahGroupStats(groupDoc._id);

  const populated = await UmrahPackage.findById(packageDoc._id)
    .populate("makkahHotel")
    .populate("madinahHotel")
    .populate("pricing")
    .populate("umrahGroup", "groupCode title sector durationDays departureDate");

  return res.status(201).json(
    new ApiResponse(201, populated, `Package "${finalPackageId}" created successfully`)
  );
});

/**
 * 2. Get All Active Packages (Public)
 * Route: GET /api/v1/umrah/packages
 */
export const getAllPackages = asyncHandler(async (req, res) => {
  const {
    groupId,
    makkahHotelId,
    madinahHotelId,
    duration,
    minSharingPrice,
    maxSharingPrice,
    search,
  } = req.query;

  const filter = { isAvailable: true };

  if (groupId && mongoose.Types.ObjectId.isValid(groupId)) {
    filter.umrahGroup = groupId;
  }

  if (makkahHotelId && mongoose.Types.ObjectId.isValid(makkahHotelId)) {
    filter.makkahHotel = makkahHotelId;
  }

  if (madinahHotelId && mongoose.Types.ObjectId.isValid(madinahHotelId)) {
    filter.madinahHotel = madinahHotelId;
  }

  if (duration && !isNaN(Number(duration))) {
    filter.totalDuration = Number(duration);
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { packageId: regex },
      { packageName: regex },
      { notes: regex },
    ];
  }

  let packages = await UmrahPackage.find(filter)
    .populate("makkahHotel")
    .populate("madinahHotel")
    .populate("pricing")
    .populate({
      path: "umrahGroup",
      select: "groupCode title sector airline flight departureDate returnDate availableSeats status isAvailable",
      populate: [
        { path: "airline", select: "name code airlineLogo" },
        { path: "flight", select: "flightNumber departureTime arrivalTime sector departureAirport arrivalAirport" },
      ],
    })
    .sort({ createdAt: -1 });

  // Filter by sharing price range in PKR if specified
  if (minSharingPrice !== undefined || maxSharingPrice !== undefined) {
    const minP = minSharingPrice !== undefined ? Number(minSharingPrice) : -Infinity;
    const maxP = maxSharingPrice !== undefined ? Number(maxSharingPrice) : Infinity;

    packages = packages.filter((pkg) => {
      const price = pkg.pricing?.sharingPrice;
      return price !== undefined && price >= minP && price <= maxP;
    });
  }

  return res.status(200).json(
    new ApiResponse(200, packages, "Umrah packages retrieved successfully")
  );
});

/**
 * 3. Get Admin Packages (With Pagination & Multi-Filters)
 * Route: GET /api/v1/umrah/admin/packages
 */
export const getAdminPackages = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    groupId,
    makkahHotelId,
    madinahHotelId,
    duration,
    isAvailable,
    minPrice,
    maxPrice,
    search,
    sort = "created_desc",
  } = req.query;

  const filter = {};

  if (groupId && mongoose.Types.ObjectId.isValid(groupId)) {
    filter.umrahGroup = groupId;
  }

  if (makkahHotelId && mongoose.Types.ObjectId.isValid(makkahHotelId)) {
    filter.makkahHotel = makkahHotelId;
  }

  if (madinahHotelId && mongoose.Types.ObjectId.isValid(madinahHotelId)) {
    filter.madinahHotel = madinahHotelId;
  }

  if (duration && !isNaN(Number(duration))) {
    filter.totalDuration = Number(duration);
  }

  if (isAvailable !== undefined) {
    filter.isAvailable = parseBoolean(isAvailable, true);
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { packageId: regex },
      { packageName: regex },
      { notes: regex },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === "created_asc") sortOption = { createdAt: 1 };
  if (sort === "duration_asc") sortOption = { totalDuration: 1 };
  if (sort === "duration_desc") sortOption = { totalDuration: -1 };

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [packages, totalCount] = await Promise.all([
    UmrahPackage.find(filter)
      .populate("makkahHotel")
      .populate("madinahHotel")
      .populate("pricing")
      .populate({
        path: "umrahGroup",
        select: "groupCode title sector airline departureDate durationDays availableSeats status",
        populate: { path: "airline", select: "name code airlineLogo" },
      })
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    UmrahPackage.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        packages,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Admin packages retrieved successfully"
    )
  );
});

/**
 * 4. Get Package By ID
 * Route: GET /api/v1/umrah/packages/:id
 */
export const getPackageById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Package ID format");
  }

  const packageDoc = await UmrahPackage.findById(id)
    .populate("makkahHotel")
    .populate("madinahHotel")
    .populate("pricing")
    .populate({
      path: "umrahGroup",
      populate: [
        { path: "airline", select: "name code airlineLogo country" },
        { path: "flight" },
      ],
    });

  if (!packageDoc) {
    throw new ApiError(404, "Package not found");
  }

  return res.status(200).json(
    new ApiResponse(200, packageDoc, "Package retrieved successfully")
  );
});

/**
 * 5. Update Package General Information & Hotels (Admin Only)
 * Route: PUT /api/v1/umrah/admin/packages/:id
 */
export const updatePackage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    packageId,
    packageName,
    makkahHotelId,
    makkahHotel,
    madinahHotelId,
    madinahHotel,
    totalMakkahNights,
    totalMadinahNights,
    totalDuration,
    isAvailable,
    notes,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Package ID format");
  }

  const packageDoc = await UmrahPackage.findById(id);
  if (!packageDoc) {
    throw new ApiError(404, "Package not found");
  }

  if (packageId && packageId.trim()) {
    const trimmedPackageId = packageId.trim().toUpperCase();
    const existingConflict = await UmrahPackage.findOne({
      _id: { $ne: id },
      packageId: trimmedPackageId,
    });
    if (existingConflict) {
      throw new ApiError(409, `Package ID "${trimmedPackageId}" is already taken`);
    }
    packageDoc.packageId = trimmedPackageId;
  }

  if (packageName !== undefined) packageDoc.packageName = packageName.trim();

  const newMakkahId = makkahHotelId || makkahHotel;
  if (newMakkahId && mongoose.Types.ObjectId.isValid(newMakkahId)) {
    const mHotel = await UmrahHotel.findById(newMakkahId);
    if (!mHotel || mHotel.city !== "Makkah") {
      throw new ApiError(400, "Invalid Makkah hotel specified");
    }
    packageDoc.makkahHotel = mHotel._id;
  }

  const newMadinahId = madinahHotelId || madinahHotel;
  if (newMadinahId && mongoose.Types.ObjectId.isValid(newMadinahId)) {
    const mdHotel = await UmrahHotel.findById(newMadinahId);
    if (!mdHotel || mdHotel.city !== "Madinah") {
      throw new ApiError(400, "Invalid Madinah hotel specified");
    }
    packageDoc.madinahHotel = mdHotel._id;
  }

  if (totalMakkahNights !== undefined) packageDoc.totalMakkahNights = Number(totalMakkahNights);
  if (totalMadinahNights !== undefined) packageDoc.totalMadinahNights = Number(totalMadinahNights);
  if (totalDuration !== undefined) {
    packageDoc.totalDuration = Number(totalDuration);
  } else if (totalMakkahNights !== undefined || totalMadinahNights !== undefined) {
    packageDoc.totalDuration = packageDoc.totalMakkahNights + packageDoc.totalMadinahNights;
  }

  if (isAvailable !== undefined) {
    packageDoc.isAvailable = parseBoolean(isAvailable, packageDoc.isAvailable);
    // Keep pricing availability in sync
    await UmrahPackagePricing.updateOne(
      { package: id },
      { isAvailable: packageDoc.isAvailable }
    );
  }

  if (notes !== undefined) packageDoc.notes = notes.trim();

  await packageDoc.save();
  await syncUmrahGroupStats(packageDoc.umrahGroup);

  const populated = await UmrahPackage.findById(packageDoc._id)
    .populate("makkahHotel")
    .populate("madinahHotel")
    .populate("pricing");

  return res.status(200).json(
    new ApiResponse(200, populated, `Package "${packageDoc.packageId}" updated successfully`)
  );
});

/**
 * 6. Update Package Pricing Independently (Admin Only)
 * Route: PATCH /api/v1/umrah/admin/packages/:id/pricing
 * Allows price updates without modifying flight or hotel information
 */
export const updatePackagePricing = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    sharingPrice,
    quadPrice,
    triplePrice,
    doublePrice,
    childWithoutBedPrice,
    infantPrice,
    currency,
    isAvailable,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Package ID format");
  }

  const packageDoc = await UmrahPackage.findById(id);
  if (!packageDoc) {
    throw new ApiError(404, "Package not found");
  }

  let pricingDoc = await UmrahPackagePricing.findOne({ package: id });

  if (!pricingDoc) {
    // If not existing, create new pricing record linked to package
    pricingDoc = new UmrahPackagePricing({
      package: packageDoc._id,
      umrahGroup: packageDoc.umrahGroup,
      sharingPrice: 0,
      quadPrice: 0,
      triplePrice: 0,
      doublePrice: 0,
    });
  }

  if (sharingPrice !== undefined) {
    const val = Number(sharingPrice);
    if (isNaN(val) || val < 0) throw new ApiError(400, "Invalid Sharing price");
    pricingDoc.sharingPrice = val;
  }

  if (quadPrice !== undefined) {
    const val = Number(quadPrice);
    if (isNaN(val) || val < 0) throw new ApiError(400, "Invalid Quad price");
    pricingDoc.quadPrice = val;
  }

  if (triplePrice !== undefined) {
    const val = Number(triplePrice);
    if (isNaN(val) || val < 0) throw new ApiError(400, "Invalid Triple price");
    pricingDoc.triplePrice = val;
  }

  if (doublePrice !== undefined) {
    const val = Number(doublePrice);
    if (isNaN(val) || val < 0) throw new ApiError(400, "Invalid Double price");
    pricingDoc.doublePrice = val;
  }

  if (childWithoutBedPrice !== undefined) {
    const val = Number(childWithoutBedPrice);
    if (isNaN(val) || val < 0) throw new ApiError(400, "Invalid Child price");
    pricingDoc.childWithoutBedPrice = val;
  }

  if (infantPrice !== undefined) {
    const val = Number(infantPrice);
    if (isNaN(val) || val < 0) throw new ApiError(400, "Invalid Infant price");
    pricingDoc.infantPrice = val;
  }

  if (currency) {
    pricingDoc.currency = currency.trim().toUpperCase();
  }

  if (isAvailable !== undefined) {
    pricingDoc.isAvailable = parseBoolean(isAvailable, pricingDoc.isAvailable);
  }

  await pricingDoc.save();

  // Ensure package has reference to pricingDoc
  if (!packageDoc.pricing) {
    packageDoc.pricing = pricingDoc._id;
    await packageDoc.save();
  }

  // Synchronize minimum sharing price on parent group
  await syncUmrahGroupStats(packageDoc.umrahGroup);

  return res.status(200).json(
    new ApiResponse(
      200,
      pricingDoc,
      `Pricing updated successfully for package "${packageDoc.packageId}"`
    )
  );
});

/**
 * 7. Toggle Package Availability (Admin Only)
 * Route: PATCH /api/v1/umrah/admin/packages/:id/availability
 */
export const togglePackageAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isAvailable } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Package ID format");
  }

  const packageDoc = await UmrahPackage.findById(id);
  if (!packageDoc) {
    throw new ApiError(404, "Package not found");
  }

  const targetState = isAvailable !== undefined ? parseBoolean(isAvailable) : !packageDoc.isAvailable;
  packageDoc.isAvailable = targetState;
  await packageDoc.save();

  await UmrahPackagePricing.updateOne({ package: id }, { isAvailable: targetState });
  await syncUmrahGroupStats(packageDoc.umrahGroup);

  return res.status(200).json(
    new ApiResponse(
      200,
      { packageId: packageDoc.packageId, isAvailable: packageDoc.isAvailable },
      `Package is now ${packageDoc.isAvailable ? 'available' : 'unavailable'}`
    )
  );
});

/**
 * 8. Delete Package (Admin Only)
 * Route: DELETE /api/v1/umrah/admin/packages/:id
 */
export const deletePackage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Package ID format");
  }

  const packageDoc = await UmrahPackage.findById(id);
  if (!packageDoc) {
    throw new ApiError(404, "Package not found");
  }

  const groupId = packageDoc.umrahGroup;

  // Delete associated pricing document
  await UmrahPackagePricing.deleteMany({ package: id });
  await UmrahPackage.findByIdAndDelete(id);

  // Recalculate group statistics
  await syncUmrahGroupStats(groupId);

  return res.status(200).json(
    new ApiResponse(200, { id }, `Package "${packageDoc.packageId}" deleted successfully`)
  );
});

