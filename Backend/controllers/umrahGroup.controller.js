import mongoose from "mongoose";
import { UmrahGroup } from "../models/umrahGroup.model.js";
import { UmrahFlight } from "../models/umrahFlight.model.js";
import { UmrahAirline } from "../models/umrahAirline.model.js";
import { UmrahPackage } from "../models/umrahPackage.model.js";
import { UmrahPackagePricing } from "../models/umrahPackagePricing.model.js";
import { UmrahHotel } from "../models/umrahHotel.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncUmrahGroupStats } from "../utils/umrahGroupSync.js";
import { escapeRegex } from "../utils/escapeRegex.js";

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

const formatSector = (sector) => {
  if (!sector) return "";
  return sector.replace(/[–—]/g, "-").replace(/\s+/g, "").toUpperCase();
};

/**
 * 1. Create a New Umrah Group (Admin Only)
 * Route: POST /api/v1/umrah/admin/groups
 * Supports linking existing flight or automatically creating a flight
 */
export const createUmrahGroup = asyncHandler(async (req, res) => {
  const {
    groupCode,
    title,
    sector,
    airlineId,
    airline,
    flightId,
    flight,
    durationDays,
    totalNights,
    totalSeats,
    availableSeats,
    status,
    isAvailable,
    description,
    // Optional embedded flight creation
    flightData,
    // Optional initial packages creation
    packages: initialPackages,
  } = req.body;

  if (!title || !title.trim()) {
    throw new ApiError(400, "Umrah group title is required");
  }

  if (!sector || !sector.trim()) {
    throw new ApiError(400, "Sector is required (e.g. KHI-JED, LHE-JED, ISB-JED, SKT-JED, MUX-JED, LHE-JED-MED)");
  }

  const normalizedSector = formatSector(sector);

  // 1. Resolve Airline
  let targetAirlineId = airlineId || airline;
  if (flightData?.airlineId || flightData?.airline) {
    targetAirlineId = flightData.airlineId || flightData.airline;
  }

  if (!targetAirlineId || !mongoose.Types.ObjectId.isValid(targetAirlineId)) {
    throw new ApiError(400, "Valid Airline ID is required");
  }

  const airlineDoc = await UmrahAirline.findById(targetAirlineId);
  if (!airlineDoc) {
    throw new ApiError(404, "Airline not found");
  }

  // 2. Resolve or Create Flight
  let resolvedFlightDoc = null;
  const targetFlightId = flightId || flight;

  if (targetFlightId && mongoose.Types.ObjectId.isValid(targetFlightId)) {
    resolvedFlightDoc = await UmrahFlight.findById(targetFlightId);
    if (!resolvedFlightDoc) {
      throw new ApiError(404, "Referenced flight not found");
    }
  } else if (flightData && typeof flightData === "object") {
    // Admin supplied inline flight details
    const flightRef = flightData.flightReferenceNumber
      ? flightData.flightReferenceNumber.trim().toUpperCase()
      : `FL-${airlineDoc.code || 'AIR'}-${(flightData.flightNumber || 'FLT').replace(/\s+/g, '')}-${normalizedSector}-${Date.now().toString().slice(-4)}`;

    const depDate = new Date(flightData.departureDate);
    if (isNaN(depDate.getTime())) {
      throw new ApiError(400, "Invalid flight departure date");
    }

    const retDate = flightData.returnDate ? new Date(flightData.returnDate) : null;

    resolvedFlightDoc = await UmrahFlight.create({
      flightReferenceNumber: flightRef,
      airline: airlineDoc._id,
      airlineName: airlineDoc.name,
      airlineLogo: airlineDoc.airlineLogo || { url: "", publicId: "" },
      sector: normalizedSector,
      flightNumber: (flightData.flightNumber || "").trim().toUpperCase(),
      returnFlightNumber: (flightData.returnFlightNumber || "").trim().toUpperCase(),
      departureAirport: (flightData.departureAirport || "KHI").trim().toUpperCase(),
      arrivalAirport: (flightData.arrivalAirport || "JED").trim().toUpperCase(),
      returnDepartureAirport: (flightData.returnDepartureAirport || "JED").trim().toUpperCase(),
      returnArrivalAirport: (flightData.returnArrivalAirport || flightData.departureAirport || "KHI").trim().toUpperCase(),
      departureDate: depDate,
      returnDate: retDate,
      departureTime: (flightData.departureTime || "00:00").trim(),
      arrivalTime: (flightData.arrivalTime || "00:00").trim(),
      returnDepartureTime: (flightData.returnDepartureTime || "").trim(),
      returnArrivalTime: (flightData.returnArrivalTime || "").trim(),
      tripType: flightData.tripType || (retDate ? "two-way" : "one-way"),
      baggageAllowance: (flightData.baggageAllowance || "30+07 KG").trim(),
      returnBaggageAllowance: (flightData.returnBaggageAllowance || flightData.baggageAllowance || "30+07 KG").trim(),
      totalNights: Number(flightData.totalNights ?? totalNights ?? durationDays ?? 14),
      totalSeats: Number(flightData.totalSeats ?? totalSeats ?? 50),
      availableSeats: Number(flightData.availableSeats ?? availableSeats ?? flightData.totalSeats ?? totalSeats ?? 50),
      status: flightData.status || "scheduled",
      isActive: true,
    });
  } else {
    throw new ApiError(400, "Flight information or valid Flight ID is required to create an Umrah Group");
  }

  // 3. Resolve Group Code
  const finalGroupCode = groupCode && groupCode.trim()
    ? groupCode.trim().toUpperCase()
    : `UG-${normalizedSector.slice(0, 3)}-${Date.now().toString().slice(-5)}`;

  const existingGroup = await UmrahGroup.findOne({ groupCode: finalGroupCode });
  if (existingGroup) {
    throw new ApiError(409, `Group code "${finalGroupCode}" already exists`);
  }

  const duration = Number(durationDays || resolvedFlightDoc.totalNights || 14);
  const seatsTotal = totalSeats ? Number(totalSeats) : resolvedFlightDoc.totalSeats;
  const seatsAvailable = availableSeats !== undefined ? Number(availableSeats) : resolvedFlightDoc.availableSeats;

  // 4. Create Umrah Group
  const group = await UmrahGroup.create({
    groupCode: finalGroupCode,
    title: title.trim(),
    sector: normalizedSector,
    airline: airlineDoc._id,
    flight: resolvedFlightDoc._id,
    departureDate: resolvedFlightDoc.departureDate,
    returnDate: resolvedFlightDoc.returnDate,
    durationDays: duration,
    totalNights: totalNights ? Number(totalNights) : resolvedFlightDoc.totalNights,
    totalSeats: seatsTotal,
    availableSeats: seatsAvailable,
    status: status || "active",
    isAvailable: parseBoolean(isAvailable, true),
    description: (description || "").trim(),
    createdBy: req.user?._id,
  });

  // 5. Handle optional initial packages
  if (Array.isArray(initialPackages) && initialPackages.length > 0) {
    for (let i = 0; i < initialPackages.length; i++) {
      const p = initialPackages[i];
      if (p.makkahHotel && p.madinahHotel) {
        const pkgId = p.packageId || `PKG-${group.groupCode}-${i + 1}`;
        const newPkg = await UmrahPackage.create({
          packageId: pkgId,
          packageName: p.packageName || `Package ${i + 1}`,
          umrahGroup: group._id,
          makkahHotel: p.makkahHotel,
          madinahHotel: p.madinahHotel,
          totalMakkahNights: Number(p.totalMakkahNights || 7),
          totalMadinahNights: Number(p.totalMadinahNights || 7),
          totalDuration: Number(p.totalDuration || duration),
          isAvailable: parseBoolean(p.isAvailable, true),
          notes: (p.notes || "").trim(),
        });

        const pricing = await UmrahPackagePricing.create({
          package: newPkg._id,
          umrahGroup: group._id,
          currency: "PKR",
          sharingPrice: Number(p.sharingPrice ?? p.pricing?.sharingPrice ?? 0),
          quadPrice: Number(p.quadPrice ?? p.pricing?.quadPrice ?? 0),
          triplePrice: Number(p.triplePrice ?? p.pricing?.triplePrice ?? 0),
          doublePrice: Number(p.doublePrice ?? p.pricing?.doublePrice ?? 0),
          childWithoutBedPrice: Number(p.childWithoutBedPrice ?? p.pricing?.childWithoutBedPrice ?? 0),
          infantPrice: Number(p.infantPrice ?? p.pricing?.infantPrice ?? 0),
          isAvailable: parseBoolean(p.isAvailable, true),
        });

        newPkg.pricing = pricing._id;
        await newPkg.save();
      }
    }
    await syncUmrahGroupStats(group._id);
  }

  const populatedGroup = await UmrahGroup.findById(group._id)
    .populate("airline", "name code airlineLogo country")
    .populate("flight");

  return res.status(201).json(
    new ApiResponse(201, populatedGroup, `Umrah Group "${finalGroupCode}" created successfully`)
  );
});

/**
 * 2. Get All Active Umrah Groups (Public / Travelers)
 * Route: GET /api/v1/umrah/groups
 * Supports comprehensive filters: sector, airline, travelDate, duration, price range, hotel, search, sorting
 */
export const getAllUmrahGroups = asyncHandler(async (req, res) => {
  const {
    sector,
    airline,
    airlineId,
    duration,
    departureDate,
    travelDate,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    makkahHotel,
    madinahHotel,
    search,
    sort = "nearest_date",
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {
    isAvailable: true,
    status: "active",
  };

  // 1. Sector filter
  if (sector && sector.trim() && sector.toUpperCase() !== "ALL") {
    filter.sector = formatSector(sector);
  }

  // 2. Airline filter
  if (airlineId && mongoose.Types.ObjectId.isValid(airlineId)) {
    filter.airline = airlineId;
  } else if (airline && airline.trim() && airline.toUpperCase() !== "ALL") {
    // Match airline by name or code (Flydubai, PIA, Saudi Arabian Airlines, PK, SV, FZ, etc.)
    const trimmedAirline = escapeRegex(airline.trim());
    const matchedAirlines = await UmrahAirline.find({
      $or: [
        { name: { $regex: trimmedAirline, $options: "i" } },
        { code: { $regex: trimmedAirline, $options: "i" } },
      ],
    }).select("_id");

    const matchedFlights = await UmrahFlight.find({
      $or: [
        { airline: { $in: matchedAirlines.map((a) => a._id) } },
        { airlineName: { $regex: trimmedAirline, $options: "i" } },
      ],
    }).select("_id");

    const airlineMatches = [
      { airline: { $in: matchedAirlines.map((a) => a._id) } },
      { flight: { $in: matchedFlights.map((f) => f._id) } },
    ];

    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: airlineMatches }];
      delete filter.$or;
    } else {
      filter.$or = airlineMatches;
    }
  }

  // 3. Duration filter
  if (duration && !isNaN(Number(duration))) {
    filter.durationDays = Number(duration);
  }

  // 4. Travel Date / Departure Date filters
  const dateParam = departureDate || travelDate;
  if (dateParam) {
    const searchDate = new Date(dateParam);
    if (!isNaN(searchDate.getTime())) {
      const startOfDay = new Date(new Date(searchDate).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(searchDate).setHours(23, 59, 59, 999));
      filter.departureDate = { $gte: startOfDay, $lte: endOfDay };
    }
  } else if (startDate || endDate) {
    filter.departureDate = {};
    if (startDate) {
      filter.departureDate.$gte = new Date(new Date(startDate).setHours(0, 0, 0, 0));
    }
    if (endDate) {
      filter.departureDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
    }
  }

  // 5. Price range filter (minPrice / maxPrice on sharing price in PKR)
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.minSharingPrice = {};
    if (minPrice !== undefined && !isNaN(Number(minPrice))) {
      filter.minSharingPrice.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
      filter.minSharingPrice.$lte = Number(maxPrice);
    }
  }

  // 6. Hotel filters (Makkah & Madinah)
  let packageMatchedGroupIds = null;
  if (makkahHotel || madinahHotel) {
    const packageFilter = { isAvailable: true };

    if (makkahHotel) {
      if (mongoose.Types.ObjectId.isValid(makkahHotel)) {
        packageFilter.makkahHotel = makkahHotel;
      } else {
        const hotels = await UmrahHotel.find({
          city: "Makkah",
          name: { $regex: escapeRegex(makkahHotel.trim()), $options: "i" },
        }).select("_id");
        packageFilter.makkahHotel = { $in: hotels.map((h) => h._id) };
      }
    }

    if (madinahHotel) {
      if (mongoose.Types.ObjectId.isValid(madinahHotel)) {
        packageFilter.madinahHotel = madinahHotel;
      } else {
        const hotels = await UmrahHotel.find({
          city: "Madinah",
          name: { $regex: escapeRegex(madinahHotel.trim()), $options: "i" },
        }).select("_id");
        packageFilter.madinahHotel = { $in: hotels.map((h) => h._id) };
      }
    }

    const matchedPackages = await UmrahPackage.find(packageFilter).distinct("umrahGroup");
    packageMatchedGroupIds = matchedPackages;
    filter._id = { $in: packageMatchedGroupIds };
  }

  // 7. Keyword search across groupCode, title, sector, airline
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    const matchingAirlines = await UmrahAirline.find({ name: regex }).select("_id");
    const matchingFlights = await UmrahFlight.find({
      $or: [{ flightNumber: regex }, { flightReferenceNumber: regex }],
    }).select("_id");

    const searchConditions = [
      { groupCode: regex },
      { title: regex },
      { sector: regex },
      { airline: { $in: matchingAirlines.map((a) => a._id) } },
      { flight: { $in: matchingFlights.map((f) => f._id) } },
    ];

    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
      delete filter.$or;
    } else {
      filter.$or = searchConditions;
    }
  }

  // 8. Sorting options
  let sortOption = { departureDate: 1 }; // Default: nearest travel date
  if (sort === "nearest_date" || sort === "date_asc") sortOption = { departureDate: 1, minSharingPrice: 1 };
  if (sort === "date_desc") sortOption = { departureDate: -1 };
  if (sort === "price_asc") sortOption = { minSharingPrice: 1, departureDate: 1 };
  if (sort === "price_desc") sortOption = { minSharingPrice: -1, departureDate: 1 };
  if (sort === "duration_asc") sortOption = { durationDays: 1 };
  if (sort === "duration_desc") sortOption = { durationDays: -1 };
  if (sort === "seats_desc") sortOption = { availableSeats: -1 };
  if (sort === "created_desc") sortOption = { createdAt: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [groups, totalCount] = await Promise.all([
    UmrahGroup.find(filter)
      .populate("airline", "name code airlineLogo")
      .populate("flight")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    UmrahGroup.countDocuments(filter),
  ]);

  // Attach associated packages and pricing to each group
  const groupIds = groups.map((g) => g._id);
  const packages = await UmrahPackage.find({
    umrahGroup: { $in: groupIds },
    isAvailable: true,
  })
    .populate("makkahHotel")
    .populate("madinahHotel")
    .populate("pricing")
    .lean();

  const packagesByGroup = {};
  packages.forEach((pkg) => {
    const gId = pkg.umrahGroup.toString();
    if (!packagesByGroup[gId]) packagesByGroup[gId] = [];
    packagesByGroup[gId].push(pkg);
  });

  const formattedGroups = groups.map((g) => ({
    ...g,
    packages: packagesByGroup[g._id.toString()] || [],
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        groups: formattedGroups,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Umrah groups retrieved successfully"
    )
  );
});

/**
 * 3. Get Admin Umrah Groups (All statuses with full controls)
 * Route: GET /api/v1/umrah/admin/groups
 */
export const getAdminUmrahGroups = asyncHandler(async (req, res) => {
  const {
    sector,
    airline,
    airlineId,
    duration,
    status,
    isAvailable,
    departureDate,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    makkahHotel,
    madinahHotel,
    search,
    sort = "created_desc",
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {};

  if (sector && sector.trim() && sector.toUpperCase() !== "ALL") {
    filter.sector = formatSector(sector);
  }

  if (airlineId && mongoose.Types.ObjectId.isValid(airlineId)) {
    filter.airline = airlineId;
  } else if (airline && airline.trim() && airline.toUpperCase() !== "ALL") {
    const matchedAirlines = await UmrahAirline.find({
      name: { $regex: escapeRegex(airline.trim()), $options: "i" },
    }).select("_id");
    filter.airline = { $in: matchedAirlines.map((a) => a._id) };
  }

  if (status && status.trim() && status.toLowerCase() !== "all") {
    filter.status = status.trim().toLowerCase();
  }

  if (isAvailable !== undefined) {
    filter.isAvailable = parseBoolean(isAvailable, true);
  }

  if (duration && !isNaN(Number(duration))) {
    filter.durationDays = Number(duration);
  }

  if (departureDate) {
    const searchDate = new Date(departureDate);
    if (!isNaN(searchDate.getTime())) {
      const startOfDay = new Date(new Date(searchDate).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(searchDate).setHours(23, 59, 59, 999));
      filter.departureDate = { $gte: startOfDay, $lte: endOfDay };
    }
  } else if (startDate || endDate) {
    filter.departureDate = {};
    if (startDate) {
      filter.departureDate.$gte = new Date(new Date(startDate).setHours(0, 0, 0, 0));
    }
    if (endDate) {
      filter.departureDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.minSharingPrice = {};
    if (minPrice !== undefined && !isNaN(Number(minPrice))) {
      filter.minSharingPrice.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
      filter.minSharingPrice.$lte = Number(maxPrice);
    }
  }

  if (makkahHotel || madinahHotel) {
    const packageFilter = {};
    if (makkahHotel) {
      if (mongoose.Types.ObjectId.isValid(makkahHotel)) {
        packageFilter.makkahHotel = makkahHotel;
      } else {
        const hotels = await UmrahHotel.find({
          city: "Makkah",
          name: { $regex: escapeRegex(makkahHotel.trim()), $options: "i" },
        }).select("_id");
        packageFilter.makkahHotel = { $in: hotels.map((h) => h._id) };
      }
    }
    if (madinahHotel) {
      if (mongoose.Types.ObjectId.isValid(madinahHotel)) {
        packageFilter.madinahHotel = madinahHotel;
      } else {
        const hotels = await UmrahHotel.find({
          city: "Madinah",
          name: { $regex: escapeRegex(madinahHotel.trim()), $options: "i" },
        }).select("_id");
        packageFilter.madinahHotel = { $in: hotels.map((h) => h._id) };
      }
    }
    const matchedPackages = await UmrahPackage.find(packageFilter).distinct("umrahGroup");
    filter._id = { $in: matchedPackages };
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    const matchingAirlines = await UmrahAirline.find({ name: regex }).select("_id");
    const matchingFlights = await UmrahFlight.find({
      $or: [{ flightNumber: regex }, { flightReferenceNumber: regex }],
    }).select("_id");

    filter.$or = [
      { groupCode: regex },
      { title: regex },
      { sector: regex },
      { airline: { $in: matchingAirlines.map((a) => a._id) } },
      { flight: { $in: matchingFlights.map((f) => f._id) } },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === "nearest_date" || sort === "date_asc") sortOption = { departureDate: 1, minSharingPrice: 1 };
  if (sort === "date_desc") sortOption = { departureDate: -1 };
  if (sort === "price_asc") sortOption = { minSharingPrice: 1 };
  if (sort === "price_desc") sortOption = { minSharingPrice: -1 };
  if (sort === "seats_desc") sortOption = { availableSeats: -1 };
  if (sort === "duration_asc") sortOption = { durationDays: 1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [groups, totalCount] = await Promise.all([
    UmrahGroup.find(filter)
      .populate("airline", "name code airlineLogo country")
      .populate("flight")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    UmrahGroup.countDocuments(filter),
  ]);

  const groupIds = groups.map((g) => g._id);
  const packages = await UmrahPackage.find({ umrahGroup: { $in: groupIds } })
    .populate("makkahHotel")
    .populate("madinahHotel")
    .populate("pricing")
    .lean();

  const packagesByGroup = {};
  packages.forEach((pkg) => {
    const gId = pkg.umrahGroup.toString();
    if (!packagesByGroup[gId]) packagesByGroup[gId] = [];
    packagesByGroup[gId].push(pkg);
  });

  const formattedGroups = groups.map((g) => ({
    ...g,
    packages: packagesByGroup[g._id.toString()] || [],
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        groups: formattedGroups,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Admin Umrah groups retrieved successfully"
    )
  );
});

/**
 * 4. Get Umrah Group Details By ID (Includes Flight & Packages with Pricing)
 * Route: GET /api/v1/umrah/groups/:id
 */
export const getUmrahGroupById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Group ID format");
  }

  const group = await UmrahGroup.findById(id)
    .populate("airline", "name code airlineLogo country")
    .populate("flight")
    .lean();

  if (!group) {
    throw new ApiError(404, "Umrah group not found");
  }

  const packages = await UmrahPackage.find({ umrahGroup: id })
    .populate("makkahHotel")
    .populate("madinahHotel")
    .populate("pricing")
    .lean();

  const groupData = {
    ...group,
    packages,
  };

  return res.status(200).json(
    new ApiResponse(200, groupData, "Umrah group retrieved successfully")
  );
});

/**
 * 5. Update Umrah Group (Admin Only)
 * Route: PUT /api/v1/umrah/admin/groups/:id
 */
export const updateUmrahGroup = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    groupCode,
    title,
    sector,
    airlineId,
    airline,
    flightId,
    flight,
    durationDays,
    totalNights,
    totalSeats,
    availableSeats,
    status,
    isAvailable,
    description,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Group ID format");
  }

  const group = await UmrahGroup.findById(id);
  if (!group) {
    throw new ApiError(404, "Umrah group not found");
  }

  if (groupCode && groupCode.trim()) {
    const trimmedCode = groupCode.trim().toUpperCase();
    const existingConflict = await UmrahGroup.findOne({
      _id: { $ne: id },
      groupCode: trimmedCode,
    });
    if (existingConflict) {
      throw new ApiError(409, `Group code "${trimmedCode}" is already in use`);
    }
    group.groupCode = trimmedCode;
  }

  if (title !== undefined) group.title = title.trim();
  if (sector !== undefined) group.sector = formatSector(sector);

  const targetAirlineId = airlineId || airline;
  if (targetAirlineId && mongoose.Types.ObjectId.isValid(targetAirlineId)) {
    const airlineDoc = await UmrahAirline.findById(targetAirlineId);
    if (!airlineDoc) {
      throw new ApiError(404, "Airline not found");
    }
    group.airline = airlineDoc._id;
  }

  const targetFlightId = flightId || flight;
  if (targetFlightId && mongoose.Types.ObjectId.isValid(targetFlightId)) {
    const flightDoc = await UmrahFlight.findById(targetFlightId);
    if (!flightDoc) {
      throw new ApiError(404, "Flight not found");
    }
    group.flight = flightDoc._id;
    group.departureDate = flightDoc.departureDate;
    group.returnDate = flightDoc.returnDate;
    if (totalNights === undefined) group.totalNights = flightDoc.totalNights;
  }

  if (durationDays !== undefined) group.durationDays = Number(durationDays);
  if (totalNights !== undefined) group.totalNights = Number(totalNights);
  if (totalSeats !== undefined) group.totalSeats = Number(totalSeats);
  if (availableSeats !== undefined) group.availableSeats = Number(availableSeats);
  if (status !== undefined) group.status = status;
  if (isAvailable !== undefined) group.isAvailable = parseBoolean(isAvailable, group.isAvailable);
  if (description !== undefined) group.description = description.trim();

  await group.save();
  await syncUmrahGroupStats(group._id);

  const updatedGroup = await UmrahGroup.findById(group._id)
    .populate("airline", "name code airlineLogo")
    .populate("flight");

  return res.status(200).json(
    new ApiResponse(200, updatedGroup, `Umrah group "${group.groupCode}" updated successfully`)
  );
});

/**
 * 6. Quick Status and Availability Management (Admin Only)
 * Route: PATCH /api/v1/umrah/admin/groups/:id/status
 */
export const updateGroupStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, isAvailable } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Group ID format");
  }

  const group = await UmrahGroup.findById(id);
  if (!group) {
    throw new ApiError(404, "Umrah group not found");
  }

  if (status !== undefined) {
    const allowed = ["active", "closed", "sold-out", "cancelled", "draft"];
    if (!allowed.includes(status.trim().toLowerCase())) {
      throw new ApiError(400, `Status must be one of: ${allowed.join(", ")}`);
    }
    group.status = status.trim().toLowerCase();
  }

  if (isAvailable !== undefined) {
    group.isAvailable = parseBoolean(isAvailable, group.isAvailable);
  }

  await group.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        groupId: group._id,
        groupCode: group.groupCode,
        status: group.status,
        isAvailable: group.isAvailable,
      },
      `Group status updated to "${group.status}" (${group.isAvailable ? 'Available' : 'Unavailable'})`
    )
  );
});

/**
 * 7. Delete Umrah Group (Admin Only)
 * Route: DELETE /api/v1/umrah/admin/groups/:id
 * Cascades deletion of associated packages and pricing
 */
export const deleteUmrahGroup = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Group ID format");
  }

  const group = await UmrahGroup.findById(id);
  if (!group) {
    throw new ApiError(404, "Umrah group not found");
  }

  // Delete all associated package pricings and packages
  await Promise.all([
    UmrahPackagePricing.deleteMany({ umrahGroup: id }),
    UmrahPackage.deleteMany({ umrahGroup: id }),
    UmrahGroup.findByIdAndDelete(id),
  ]);

  return res.status(200).json(
    new ApiResponse(200, { id }, `Umrah group "${group.groupCode}" and associated packages deleted successfully`)
  );
});

/**
 * Bulk Delete Umrah Groups (Main Packages) and/or Individual Subpackages
 * Route: POST /api/v1/umrah/admin/bulk-delete
 */
export const bulkDeleteUmrahRecords = asyncHandler(async (req, res) => {
  const { groupIds = [], packageIds = [] } = req.body;

  if (!Array.isArray(groupIds) || !Array.isArray(packageIds)) {
    throw new ApiError(400, "groupIds and packageIds must be arrays");
  }

  const validGroupIds = groupIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  const validPackageIds = packageIds.filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validGroupIds.length === 0 && validPackageIds.length === 0) {
    throw new ApiError(400, "At least one valid group ID or package ID is required for deletion");
  }

  let deletedGroupsCount = 0;
  let deletedPackagesCount = 0;

  // 1. Process Main Packages (Umrah Groups)
  // When a main package is deleted, cascade delete all its packages, pricing, and the group itself
  if (validGroupIds.length > 0) {
    const cascadedPackagesCount = await UmrahPackage.countDocuments({
      umrahGroup: { $in: validGroupIds },
    });

    await Promise.all([
      UmrahPackagePricing.deleteMany({ umrahGroup: { $in: validGroupIds } }),
      UmrahPackage.deleteMany({ umrahGroup: { $in: validGroupIds } }),
      UmrahGroup.deleteMany({ _id: { $in: validGroupIds } }),
    ]);

    deletedGroupsCount = validGroupIds.length;
    deletedPackagesCount += cascadedPackagesCount;
  }

  // 2. Process Individual Subpackages (excluding those whose groups were already deleted)
  if (validPackageIds.length > 0) {
    const standalonePackages = await UmrahPackage.find({
      _id: { $in: validPackageIds },
      umrahGroup: { $nin: validGroupIds },
    }).select("_id umrahGroup");

    if (standalonePackages.length > 0) {
      const standalonePkgIds = standalonePackages.map((p) => p._id);
      const affectedGroupIds = Array.from(
        new Set(standalonePackages.map((p) => p.umrahGroup?.toString()).filter(Boolean))
      );

      await Promise.all([
        UmrahPackagePricing.deleteMany({ package: { $in: standalonePkgIds } }),
        UmrahPackage.deleteMany({ _id: { $in: standalonePkgIds } }),
      ]);

      // Recalculate statistics for affected parent groups whose packages were partially deleted
      await Promise.all(affectedGroupIds.map((gId) => syncUmrahGroupStats(gId)));

      deletedPackagesCount += standalonePackages.length;
    }
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        deletedGroupsCount,
        deletedPackagesCount,
      },
      `Successfully deleted ${deletedGroupsCount} main package(s) and ${deletedPackagesCount} subpackage(s).`
    )
  );
});

/**
 * 8. Dashboard Statistics
 * Route: GET /api/v1/umrah/admin/stats
 * Section 6 Requirements:
 * - Total Umrah flights
 * - Total available packages
 * - Total active groups
 * - Total available seats
 * - Group-wise package counts
 * Dynamically calculated from actual database records.
 */
export const getUmrahDashboardStats = asyncHandler(async (req, res) => {
  // 1. Total Umrah Flights
  const totalFlights = await UmrahFlight.countDocuments({ isActive: true });

  // 2. Total Available Packages
  const totalAvailablePackages = await UmrahPackage.countDocuments({ isAvailable: true });

  // 3. Total Active Groups
  const totalActiveGroups = await UmrahGroup.countDocuments({
    status: "active",
    isAvailable: true,
  });

  // 4. Total Available Seats (Sum of available seats across active groups)
  const seatsAggregation = await UmrahGroup.aggregate([
    { $match: { isAvailable: true, status: "active" } },
    { $group: { _id: null, totalSeatsSum: { $sum: "$availableSeats" } } },
  ]);
  const totalAvailableSeats = seatsAggregation.length > 0 ? seatsAggregation[0].totalSeatsSum : 0;

  // 5. Group-wise package counts
  const groupWisePackageCounts = await UmrahPackage.aggregate([
    {
      $group: {
        _id: "$umrahGroup",
        packageCount: { $sum: 1 },
        availablePackages: {
          $sum: { $cond: [{ $eq: ["$isAvailable", true] }, 1, 0] },
        },
      },
    },
    {
      $lookup: {
        from: "umrahgroups",
        localField: "_id",
        foreignField: "_id",
        as: "groupDetails",
      },
    },
    { $unwind: "$groupDetails" },
    {
      $project: {
        _id: 1,
        groupId: "$_id",
        groupCode: "$groupDetails.groupCode",
        groupTitle: "$groupDetails.title",
        sector: "$groupDetails.sector",
        status: "$groupDetails.status",
        isAvailable: "$groupDetails.isAvailable",
        packageCount: 1,
        availablePackages: 1,
      },
    },
    { $sort: { packageCount: -1 } },
  ]);

  // 6. Sector Distribution Breakdown
  const sectorBreakdown = await UmrahGroup.aggregate([
    {
      $group: {
        _id: "$sector",
        count: { $sum: 1 },
        availableSeats: { $sum: "$availableSeats" },
      },
    },
    { $sort: { count: -1 } },
  ]);

  // 7. Airline Breakdown
  const airlineBreakdown = await UmrahGroup.aggregate([
    {
      $group: {
        _id: "$airline",
        groupCount: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "umrahairlines",
        localField: "_id",
        foreignField: "_id",
        as: "airlineDetails",
      },
    },
    { $unwind: "$airlineDetails" },
    {
      $project: {
        _id: 1,
        airlineName: "$airlineDetails.name",
        code: "$airlineDetails.code",
        groupCount: 1,
      },
    },
    { $sort: { groupCount: -1 } },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalUmrahFlights: totalFlights,
        totalAvailablePackages,
        totalActiveGroups,
        totalAvailableSeats,
        groupWisePackageCounts,
        sectorBreakdown,
        airlineBreakdown,
      },
      "Umrah dashboard statistics calculated successfully"
    )
  );
});

