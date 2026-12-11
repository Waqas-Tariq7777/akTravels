import mongoose from "mongoose";
import { UmrahFlight } from "../models/umrahFlight.model.js";
import { UmrahAirline } from "../models/umrahAirline.model.js";
import { UmrahGroup } from "../models/umrahGroup.model.js";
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

// Standardize sector formatting (convert en-dash/em-dash to hyphen, uppercase)
const formatSector = (sector) => {
  if (!sector) return "";
  return sector.replace(/[–—]/g, "-").replace(/\s+/g, "").toUpperCase();
};

/**
 * 1. Create a New Umrah Flight (Admin Only)
 * Route: POST /api/v1/umrah/admin/flights
 */
export const createFlight = asyncHandler(async (req, res) => {
  const {
    flightReferenceNumber,
    airlineId,
    airline,
    sector,
    flightNumber,
    returnFlightNumber,
    departureAirport,
    arrivalAirport,
    returnDepartureAirport,
    returnArrivalAirport,
    departureDate,
    returnDate,
    departureTime,
    arrivalTime,
    returnDepartureTime,
    returnArrivalTime,
    tripType,
    baggageAllowance,
    returnBaggageAllowance,
    totalNights,
    totalSeats,
    availableSeats,
    status,
    isActive,
  } = req.body;

  const targetAirlineId = airlineId || airline;
  if (!targetAirlineId || !mongoose.Types.ObjectId.isValid(targetAirlineId)) {
    throw new ApiError(400, "Valid Airline ID is required");
  }

  const airlineDoc = await UmrahAirline.findById(targetAirlineId);
  if (!airlineDoc) {
    throw new ApiError(404, "Airline not found");
  }

  if (!flightNumber || !flightNumber.trim()) {
    throw new ApiError(400, "Flight number is required (e.g. SV 739 or PK 713)");
  }

  if (!sector || !sector.trim()) {
    throw new ApiError(400, "Sector is required (e.g. KHI-JED, LHE-JED, ISB-JED, SKT-JED, MUX-JED, LHE-JED-MED)");
  }

  if (!departureAirport || !departureAirport.trim()) {
    throw new ApiError(400, "Departure airport is required (e.g. KHI)");
  }

  if (!arrivalAirport || !arrivalAirport.trim()) {
    throw new ApiError(400, "Arrival airport is required (e.g. JED)");
  }

  if (!departureDate) {
    throw new ApiError(400, "Departure date is required");
  }

  const parsedDepDate = new Date(departureDate);
  if (isNaN(parsedDepDate.getTime())) {
    throw new ApiError(400, "Invalid departure date format");
  }

  let parsedRetDate = null;
  if (returnDate) {
    parsedRetDate = new Date(returnDate);
    if (isNaN(parsedRetDate.getTime())) {
      throw new ApiError(400, "Invalid return date format");
    }
    if (parsedRetDate < parsedDepDate) {
      throw new ApiError(400, "Return date cannot be earlier than departure date");
    }
  }

  if (!departureTime || !departureTime.trim()) {
    throw new ApiError(400, "Departure time is required");
  }

  if (!arrivalTime || !arrivalTime.trim()) {
    throw new ApiError(400, "Arrival time is required");
  }

  const normalizedSector = formatSector(sector);
  const trimmedFlightNumber = flightNumber.trim().toUpperCase();

  // Auto-generate reference number if not specified
  const finalRefNumber = flightReferenceNumber && flightReferenceNumber.trim()
    ? flightReferenceNumber.trim().toUpperCase()
    : `FL-${airlineDoc.code || 'AIR'}-${trimmedFlightNumber.replace(/\s+/g, '')}-${normalizedSector}-${Date.now().toString().slice(-4)}`;

  const existingRef = await UmrahFlight.findOne({ flightReferenceNumber: finalRefNumber });
  if (existingRef) {
    throw new ApiError(409, `Flight reference number "${finalRefNumber}" already exists`);
  }

  const seatsTotal = totalSeats ? Number(totalSeats) : 50;
  const seatsAvailable = availableSeats !== undefined ? Number(availableSeats) : seatsTotal;

  // Calculate default total nights if not explicitly passed
  let nights = totalNights !== undefined ? Number(totalNights) : 14;
  if (totalNights === undefined && parsedRetDate) {
    const diffTime = Math.abs(parsedRetDate.getTime() - parsedDepDate.getTime());
    nights = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }

  const flight = await UmrahFlight.create({
    flightReferenceNumber: finalRefNumber,
    airline: airlineDoc._id,
    airlineName: airlineDoc.name,
    airlineLogo: airlineDoc.airlineLogo || { url: "", publicId: "" },
    sector: normalizedSector,
    flightNumber: trimmedFlightNumber,
    returnFlightNumber: returnFlightNumber ? returnFlightNumber.trim().toUpperCase() : "",
    departureAirport: departureAirport.trim().toUpperCase(),
    arrivalAirport: arrivalAirport.trim().toUpperCase(),
    returnDepartureAirport: (returnDepartureAirport || arrivalAirport).trim().toUpperCase(),
    returnArrivalAirport: (returnArrivalAirport || departureAirport).trim().toUpperCase(),
    departureDate: parsedDepDate,
    returnDate: parsedRetDate,
    departureTime: departureTime.trim(),
    arrivalTime: arrivalTime.trim(),
    returnDepartureTime: returnDepartureTime ? returnDepartureTime.trim() : "",
    returnArrivalTime: returnArrivalTime ? returnArrivalTime.trim() : "",
    tripType: tripType && ["one-way", "two-way"].includes(tripType) ? tripType : (parsedRetDate ? "two-way" : "one-way"),
    baggageAllowance: (baggageAllowance || "30+07 KG").trim(),
    returnBaggageAllowance: (returnBaggageAllowance || baggageAllowance || "30+07 KG").trim(),
    totalNights: nights,
    totalSeats: seatsTotal,
    availableSeats: seatsAvailable,
    status: status || "scheduled",
    isActive: parseBoolean(isActive, true),
  });

  const populatedFlight = await UmrahFlight.findById(flight._id).populate("airline", "name code airlineLogo country");

  return res.status(201).json(
    new ApiResponse(201, populatedFlight, "Umrah flight created successfully")
  );
});

/**
 * 2. Get All Active Flights (Public)
 * Route: GET /api/v1/umrah/flights
 */
export const getAllFlights = asyncHandler(async (req, res) => {
  const { sector, airlineId, departureDate, search } = req.query;
  const filter = { isActive: true };

  if (sector) {
    filter.sector = formatSector(sector);
  }

  if (airlineId && mongoose.Types.ObjectId.isValid(airlineId)) {
    filter.airline = airlineId;
  }

  if (departureDate) {
    const searchDate = new Date(departureDate);
    if (!isNaN(searchDate.getTime())) {
      const startOfDay = new Date(new Date(searchDate).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(searchDate).setHours(23, 59, 59, 999));
      filter.departureDate = { $gte: startOfDay, $lte: endOfDay };
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { flightReferenceNumber: regex },
      { flightNumber: regex },
      { returnFlightNumber: regex },
      { airlineName: regex },
      { sector: regex },
    ];
  }

  const flights = await UmrahFlight.find(filter)
    .populate("airline", "name code airlineLogo")
    .sort({ departureDate: 1 })
    .lean();

  return res.status(200).json(
    new ApiResponse(200, flights, "Umrah flights fetched successfully")
  );
});

/**
 * 3. Get Admin Flights (With Pagination, Stats & Filtering)
 * Route: GET /api/v1/umrah/admin/flights
 */
export const getAdminFlights = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    sector,
    airlineId,
    status,
    startDate,
    endDate,
    search,
    sort = "date_asc",
  } = req.query;

  const filter = {};

  if (sector) {
    filter.sector = formatSector(sector);
  }

  if (airlineId && mongoose.Types.ObjectId.isValid(airlineId)) {
    filter.airline = airlineId;
  }

  if (status) {
    filter.status = status;
  }

  if (startDate || endDate) {
    filter.departureDate = {};
    if (startDate) {
      filter.departureDate.$gte = new Date(new Date(startDate).setHours(0, 0, 0, 0));
    }
    if (endDate) {
      filter.departureDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { flightReferenceNumber: regex },
      { flightNumber: regex },
      { returnFlightNumber: regex },
      { airlineName: regex },
      { sector: regex },
    ];
  }

  let sortOption = { departureDate: 1 };
  if (sort === "date_desc") sortOption = { departureDate: -1 };
  if (sort === "seats_desc") sortOption = { availableSeats: -1 };
  if (sort === "seats_asc") sortOption = { availableSeats: 1 };
  if (sort === "created_desc") sortOption = { createdAt: -1 };

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [flights, totalCount] = await Promise.all([
    UmrahFlight.find(filter)
      .populate("airline", "name code airlineLogo")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    UmrahFlight.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        flights,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Admin Umrah flights retrieved successfully"
    )
  );
});

/**
 * 4. Get Flight By ID
 * Route: GET /api/v1/umrah/flights/:id
 */
export const getFlightById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Flight ID format");
  }

  const flight = await UmrahFlight.findById(id).populate("airline", "name code airlineLogo country");
  if (!flight) {
    throw new ApiError(404, "Flight not found");
  }

  return res.status(200).json(
    new ApiResponse(200, flight, "Flight retrieved successfully")
  );
});

/**
 * 5. Update Flight (Admin Only)
 * Route: PUT /api/v1/umrah/admin/flights/:id
 */
export const updateFlight = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = { ...req.body };

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Flight ID format");
  }

  const flight = await UmrahFlight.findById(id);
  if (!flight) {
    throw new ApiError(404, "Flight not found");
  }

  if (updateData.airline && mongoose.Types.ObjectId.isValid(updateData.airline)) {
    const airlineDoc = await UmrahAirline.findById(updateData.airline);
    if (!airlineDoc) {
      throw new ApiError(404, "New Airline reference not found");
    }
    flight.airline = airlineDoc._id;
    flight.airlineName = airlineDoc.name;
    flight.airlineLogo = airlineDoc.airlineLogo || { url: "", publicId: "" };
  }

  if (updateData.flightReferenceNumber && updateData.flightReferenceNumber.trim()) {
    const trimmedRef = updateData.flightReferenceNumber.trim().toUpperCase();
    const existingRef = await UmrahFlight.findOne({
      _id: { $ne: id },
      flightReferenceNumber: trimmedRef,
    });
    if (existingRef) {
      throw new ApiError(409, `Flight reference number "${trimmedRef}" is already in use`);
    }
    flight.flightReferenceNumber = trimmedRef;
  }

  if (updateData.sector) flight.sector = formatSector(updateData.sector);
  if (updateData.flightNumber) flight.flightNumber = updateData.flightNumber.trim().toUpperCase();
  if (updateData.returnFlightNumber !== undefined) flight.returnFlightNumber = updateData.returnFlightNumber.trim().toUpperCase();
  if (updateData.departureAirport) flight.departureAirport = updateData.departureAirport.trim().toUpperCase();
  if (updateData.arrivalAirport) flight.arrivalAirport = updateData.arrivalAirport.trim().toUpperCase();
  if (updateData.returnDepartureAirport) flight.returnDepartureAirport = updateData.returnDepartureAirport.trim().toUpperCase();
  if (updateData.returnArrivalAirport) flight.returnArrivalAirport = updateData.returnArrivalAirport.trim().toUpperCase();

  if (updateData.departureDate) {
    flight.departureDate = new Date(updateData.departureDate);
  }
  if (updateData.returnDate !== undefined) {
    flight.returnDate = updateData.returnDate ? new Date(updateData.returnDate) : null;
  }

  if (updateData.departureTime) flight.departureTime = updateData.departureTime.trim();
  if (updateData.arrivalTime) flight.arrivalTime = updateData.arrivalTime.trim();
  if (updateData.returnDepartureTime !== undefined) flight.returnDepartureTime = updateData.returnDepartureTime.trim();
  if (updateData.returnArrivalTime !== undefined) flight.returnArrivalTime = updateData.returnArrivalTime.trim();
  if (updateData.baggageAllowance) flight.baggageAllowance = updateData.baggageAllowance.trim();
  if (updateData.returnBaggageAllowance !== undefined) flight.returnBaggageAllowance = updateData.returnBaggageAllowance.trim();
  if (updateData.tripType) flight.tripType = updateData.tripType;

  if (updateData.totalNights !== undefined) flight.totalNights = Number(updateData.totalNights);
  if (updateData.totalSeats !== undefined) flight.totalSeats = Number(updateData.totalSeats);
  if (updateData.availableSeats !== undefined) flight.availableSeats = Number(updateData.availableSeats);
  if (updateData.status) flight.status = updateData.status;
  if (updateData.isActive !== undefined) flight.isActive = parseBoolean(updateData.isActive, flight.isActive);

  await flight.save();

  // Also sync departureDate and availableSeats to any linked UmrahGroup
  await UmrahGroup.updateMany(
    { flight: id },
    {
      departureDate: flight.departureDate,
      returnDate: flight.returnDate,
      totalSeats: flight.totalSeats,
      availableSeats: flight.availableSeats,
      totalNights: flight.totalNights,
    }
  );

  const populated = await UmrahFlight.findById(flight._id).populate("airline", "name code airlineLogo");

  return res.status(200).json(
    new ApiResponse(200, populated, "Flight updated successfully")
  );
});

/**
 * 6. Quick Update Available Seats (Admin Only)
 * Route: PATCH /api/v1/umrah/admin/flights/:id/seats
 */
export const updateFlightSeats = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { availableSeats, totalSeats } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Flight ID format");
  }

  const updateFields = {};
  if (totalSeats !== undefined && !isNaN(Number(totalSeats))) {
    updateFields.totalSeats = Math.max(1, Number(totalSeats));
  }
  if (availableSeats !== undefined && !isNaN(Number(availableSeats))) {
    updateFields.availableSeats = Math.max(0, Number(availableSeats));
  }

  if (Object.keys(updateFields).length === 0) {
    throw new ApiError(400, "No valid seat fields provided to update");
  }

  // Atomic update to avoid race conditions during concurrent modifications
  const flight = await UmrahFlight.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true, runValidators: true }
  );

  if (!flight) {
    throw new ApiError(404, "Flight not found");
  }

  // Sync to associated groups atomically
  const groupUpdate = {};
  if (updateFields.totalSeats !== undefined) groupUpdate.totalSeats = flight.totalSeats;
  if (updateFields.availableSeats !== undefined) groupUpdate.availableSeats = flight.availableSeats;

  if (Object.keys(groupUpdate).length > 0) {
    await UmrahGroup.updateMany({ flight: id }, { $set: groupUpdate });
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        flightId: flight._id,
        flightReferenceNumber: flight.flightReferenceNumber,
        availableSeats: flight.availableSeats,
        totalSeats: flight.totalSeats,
      },
      "Seats updated successfully"
    )
  );
});

/**
 * 7. Delete Flight (Admin Only)
 * Route: DELETE /api/v1/umrah/admin/flights/:id
 */
export const deleteFlight = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Flight ID format");
  }

  const flight = await UmrahFlight.findById(id);
  if (!flight) {
    throw new ApiError(404, "Flight not found");
  }

  // Prevent deleting flight if assigned to an active UmrahGroup
  const groupCount = await UmrahGroup.countDocuments({ flight: id });
  if (groupCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete flight: It is linked to ${groupCount} Umrah group(s). Delete or reassign the groups first.`
    );
  }

  await UmrahFlight.findByIdAndDelete(id);

  return res.status(200).json(
    new ApiResponse(200, { id }, `Flight "${flight.flightReferenceNumber}" deleted successfully`)
  );
});

