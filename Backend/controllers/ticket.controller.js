import mongoose from "mongoose";
import { Ticket } from "../models/ticket.model.js";
import { TicketCategory } from "../models/ticketCategory.model.js";
import { TicketSubcategory } from "../models/ticketSubcategory.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { escapeRegex } from "../utils/escapeRegex.js";

// Helper: Build UTC day start/end bounds and YYYY-MM-DD key
const getUtcDayBounds = (dateVal) => {
  const d = new Date(dateVal);
  const start = new Date(d);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setUTCHours(23, 59, 59, 999);
  const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
  return { start, end, iso };
};

// Helper: Check for duplicate flight within the same subcategory
// One-way: matches subcategory + flightNumber + tripType + departureDate
// Two-way: matches subcategory + flightNumber + tripType + departureDate + returnDate
const findDuplicateTicketInSubcategory = async ({
  subcategoryId,
  flightNumber,
  tripType,
  departureDate,
  returnDate,
  excludeTicketId = null,
}) => {
  const normalizedFlight = flightNumber.trim().toUpperCase();
  const dep = getUtcDayBounds(departureDate);

  const query = {
    subcategory: subcategoryId,
    flightNumber: normalizedFlight,
    tripType,
    departureDate: { $gte: dep.start, $lte: dep.end },
  };

  let retIso = "";
  if (tripType === "two-way") {
    if (returnDate) {
      const ret = getUtcDayBounds(returnDate);
      retIso = ret.iso;
      query.returnDate = { $gte: ret.start, $lte: ret.end };
    } else {
      query.returnDate = null;
    }
  }

  if (excludeTicketId) {
    query._id = { $ne: excludeTicketId };
  }

  const existing = await Ticket.findOne(query).lean();
  return {
    existing,
    flightNumber: normalizedFlight,
    depIso: dep.iso,
    retIso,
  };
};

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
 * 1. Create a New Ticket (Admin Only)
 * Route: POST /api/v1/tickets/admin/tickets
 */
export const createTicket = asyncHandler(async (req, res) => {
  const {
    subcategoryId,
    subcategory,
    categoryId,
    category,
    tickets: batchTickets,
    flightNumber,
    returnFlightNumber,
    airlineName,
    departureAirport,
    destinationAirport,
    returnDepartureAirport,
    returnDestinationAirport,
    returnOriginAirport,
    departureDate,
    returnDate,
    departureTime,
    arrivalTime,
    returnDepartureTime,
    returnArrivalTime,
    tripType,
    baggage,
    returnBaggage,
    meal,
    price,
    currency,
    availableSeats,
    notes,
    isActive,
  } = req.body;

  const targetSubcategoryId = subcategoryId || subcategory;

  if (!targetSubcategoryId) {
    throw new ApiError(400, "Subcategory ID is required");
  }

  if (!mongoose.Types.ObjectId.isValid(targetSubcategoryId)) {
    throw new ApiError(400, "Invalid Subcategory ID");
  }

  // Find subcategory to verify existence and extract parent category & airline details
  const subcategoryDoc = await TicketSubcategory.findById(targetSubcategoryId);
  if (!subcategoryDoc) {
    throw new ApiError(404, "Ticket subcategory not found");
  }

  // Automatically link to parent category from subcategory to prevent any orphan or mismatched link
  const targetCategoryId = categoryId || category || subcategoryDoc.category;

  // -------------------------------------------------------------
  // Case A: Batch Ticket Creation (Admin creates multiple flights)
  // -------------------------------------------------------------
  if (Array.isArray(batchTickets) && batchTickets.length > 0) {
    const createdTickets = [];

    for (let i = 0; i < batchTickets.length; i++) {
      const item = batchTickets[i];
      const itemFlightNum = item.flightNumber;
      const itemDepAirport = item.departureAirport;
      const itemDestAirport = item.destinationAirport;
      const itemDepDate = item.departureDate;
      const itemDepTime = item.departureTime;
      const itemArrTime = item.arrivalTime;
      const itemPrice = item.price;

      if (!itemFlightNum || !itemFlightNum.trim()) {
        throw new ApiError(400, `Ticket #${i + 1}: Flight number is required (e.g. PK 713)`);
      }
      if (!itemDepAirport || !itemDepAirport.trim()) {
        throw new ApiError(400, `Ticket #${i + 1}: Departure airport is required (e.g. ISB)`);
      }
      if (!itemDestAirport || !itemDestAirport.trim()) {
        throw new ApiError(400, `Ticket #${i + 1}: Destination airport is required (e.g. MED or DXB)`);
      }
      if (!itemDepDate) {
        throw new ApiError(400, `Ticket #${i + 1}: Departure date is required`);
      }

      const parsedDep = new Date(itemDepDate);
      if (isNaN(parsedDep.getTime())) {
        throw new ApiError(400, `Ticket #${i + 1}: Invalid departure date format`);
      }

      let parsedRet = null;
      if (item.returnDate) {
        parsedRet = new Date(item.returnDate);
        if (isNaN(parsedRet.getTime())) {
          throw new ApiError(400, `Ticket #${i + 1}: Invalid return date format`);
        }
        if (parsedRet < parsedDep) {
          throw new ApiError(400, `Ticket #${i + 1}: Return date cannot be earlier than departure date`);
        }
      }

      if (!itemDepTime || !itemDepTime.trim()) {
        throw new ApiError(400, `Ticket #${i + 1}: Departure time is required (e.g. 04:35)`);
      }
      if (!itemArrTime || !itemArrTime.trim()) {
        throw new ApiError(400, `Ticket #${i + 1}: Arrival time is required (e.g. 08:00)`);
      }

      if (itemPrice === undefined || itemPrice === null || itemPrice === "" || isNaN(Number(itemPrice))) {
        throw new ApiError(400, `Ticket #${i + 1}: Valid ticket price is required`);
      }
      const numP = Number(itemPrice);
      if (numP < 0) {
        throw new ApiError(400, `Ticket #${i + 1}: Ticket price cannot be negative`);
      }

      const finalItemAirlineName = item.airlineName && item.airlineName.trim()
        ? item.airlineName.trim()
        : subcategoryDoc.airlineName;

      const finalItemTripType = item.tripType && ["one-way", "two-way"].includes(item.tripType)
        ? item.tripType
        : (parsedRet ? "two-way" : subcategoryDoc.tripType || "one-way");

      // Duplicate check within the same subcategory:
      // One-way: flightNumber + departureDate; Two-way: flightNumber + departureDate + returnDate
      const dupCheck = await findDuplicateTicketInSubcategory({
        subcategoryId: targetSubcategoryId,
        flightNumber: itemFlightNum,
        tripType: finalItemTripType,
        departureDate: parsedDep,
        returnDate: parsedRet,
      });

      if (dupCheck.existing) {
        const dateLabel =
          finalItemTripType === "two-way" && dupCheck.retIso
            ? `departure ${dupCheck.depIso} and return ${dupCheck.retIso}`
            : `departure ${dupCheck.depIso}`;
        throw new ApiError(
          409,
          `Ticket #${i + 1}: Duplicate flight in subcategory "${subcategoryDoc.name}" — Flight ${dupCheck.flightNumber} (${finalItemTripType === "two-way" ? "Two Way" : "One Way"}) with ${dateLabel} already exists.`
        );
      }

      // Also ensure no duplicate within the submitted batch itself
      const batchDepIso = getUtcDayBounds(parsedDep).iso;
      const batchRetIso = parsedRet ? getUtcDayBounds(parsedRet).iso : "";
      const duplicateInBatch = createdTickets.find((t) => {
        const tDepIso = getUtcDayBounds(t.departureDate).iso;
        const tRetIso = t.returnDate ? getUtcDayBounds(t.returnDate).iso : "";
        const sameBase =
          t.flightNumber === dupCheck.flightNumber &&
          t.tripType === finalItemTripType &&
          tDepIso === batchDepIso;
        if (!sameBase) return false;
        return finalItemTripType === "two-way" ? tRetIso === batchRetIso : true;
      });
      if (duplicateInBatch) {
        const dateLabel =
          finalItemTripType === "two-way" && batchRetIso
            ? `departure ${batchDepIso} and return ${batchRetIso}`
            : `departure ${batchDepIso}`;
        throw new ApiError(
          409,
          `Duplicate in form for subcategory "${subcategoryDoc.name}": Flight ${dupCheck.flightNumber} (${finalItemTripType === "two-way" ? "Two Way" : "One Way"}) with ${dateLabel} was entered more than once.`
        );
      }

      const itemRetDepAirport = (
        item.returnDepartureAirport ||
        item.returnOriginAirport ||
        (finalItemTripType === "two-way" ? itemDestAirport : "")
      ).trim().toUpperCase();

      const itemRetDestAirport = (
        item.returnDestinationAirport ||
        (finalItemTripType === "two-way" ? itemDepAirport : "")
      ).trim().toUpperCase();

      createdTickets.push({
        category: targetCategoryId,
        subcategory: targetSubcategoryId,
        flightNumber: itemFlightNum.trim().toUpperCase(),
        returnFlightNumber: item.returnFlightNumber ? item.returnFlightNumber.trim().toUpperCase() : "",
        airlineName: finalItemAirlineName,
        airlineLogo: subcategoryDoc.airlineLogo || { url: "", publicId: "" },
        departureAirport: itemDepAirport.trim().toUpperCase(),
        destinationAirport: itemDestAirport.trim().toUpperCase(),
        returnDepartureAirport: itemRetDepAirport,
        returnDestinationAirport: itemRetDestAirport,
        returnOriginAirport: itemRetDepAirport,
        departureDate: parsedDep,
        returnDate: parsedRet,
        departureTime: itemDepTime.trim(),
        arrivalTime: itemArrTime.trim(),
        returnDepartureTime: item.returnDepartureTime ? item.returnDepartureTime.trim() : "",
        returnArrivalTime: item.returnArrivalTime ? item.returnArrivalTime.trim() : "",
        tripType: finalItemTripType,
        baggage: item.baggage ? item.baggage.trim() : "20+07 KG",
        returnBaggage: item.returnBaggage !== undefined ? item.returnBaggage.trim() : (item.baggage ? item.baggage.trim() : ""),
        meal: item.meal !== undefined ? item.meal.toString().trim() : "Yes",
        price: numP,
        currency: item.currency ? item.currency.trim().toUpperCase() : "PKR",
        availableSeats: item.availableSeats !== undefined ? Math.max(0, Number(item.availableSeats)) : 10,
        notes: item.notes ? item.notes.trim() : "",
        isActive: parseBoolean(item.isActive, true),
      });
    }

    const insertedTickets = await Ticket.insertMany(createdTickets);

    // Touch parent subcategory and category updatedAt to record newest activity
    await Promise.all([
      TicketSubcategory.findByIdAndUpdate(targetSubcategoryId, { updatedAt: new Date() }),
      TicketCategory.findByIdAndUpdate(targetCategoryId, { updatedAt: new Date() }),
    ]);

    const populatedTickets = await Ticket.find({
      _id: { $in: insertedTickets.map((t) => t._id) },
    })
      .populate("category", "name slug")
      .populate("subcategory", "name airlineName airlineLogo tripType");

    return res.status(201).json(
      new ApiResponse(
        201,
        populatedTickets,
        `${populatedTickets.length} ticket ${populatedTickets.length === 1 ? 'entry' : 'entries'} created successfully`
      )
    );
  }

  // -------------------------------------------------------------
  // Case B: Single Ticket Creation
  // -------------------------------------------------------------
  if (!flightNumber || !flightNumber.trim()) {
    throw new ApiError(400, "Flight number is required (e.g. PK 713 or PF 784)");
  }

  if (!departureAirport || !departureAirport.trim()) {
    throw new ApiError(400, "Departure airport is required (e.g. ISB)");
  }

  if (!destinationAirport || !destinationAirport.trim()) {
    throw new ApiError(400, "Destination airport is required (e.g. MED or DXB)");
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
    throw new ApiError(400, "Departure time is required (e.g. 04:35 or 12:10)");
  }

  if (!arrivalTime || !arrivalTime.trim()) {
    throw new ApiError(400, "Arrival time is required (e.g. 08:00 or 14:55)");
  }

  if (price === undefined || price === null || price === "" || isNaN(Number(price))) {
    throw new ApiError(400, "Valid ticket price is required");
  }

  const numPrice = Number(price);
  if (numPrice < 0) {
    throw new ApiError(400, "Ticket price cannot be negative");
  }

  // Inherit airline info from subcategory if not explicitly provided
  const finalAirlineName = airlineName && airlineName.trim()
    ? airlineName.trim()
    : subcategoryDoc.airlineName;

  const finalAirlineLogo = subcategoryDoc.airlineLogo || { url: "", publicId: "" };

  // Infer tripType if not specified
  const finalTripType = tripType && ["one-way", "two-way"].includes(tripType)
    ? tripType
    : (parsedRetDate ? "two-way" : subcategoryDoc.tripType || "one-way");

  // Duplicate check for single ticket within the same subcategory:
  // One-way: flightNumber + departureDate; Two-way: flightNumber + departureDate + returnDate
  const singleDupCheck = await findDuplicateTicketInSubcategory({
    subcategoryId: targetSubcategoryId,
    flightNumber,
    tripType: finalTripType,
    departureDate: parsedDepDate,
    returnDate: parsedRetDate,
  });

  if (singleDupCheck.existing) {
    const dateLabel =
      finalTripType === "two-way" && singleDupCheck.retIso
        ? `departure ${singleDupCheck.depIso} and return ${singleDupCheck.retIso}`
        : `departure ${singleDupCheck.depIso}`;
    throw new ApiError(
      409,
      `Duplicate flight in subcategory "${subcategoryDoc.name}" — Flight ${singleDupCheck.flightNumber} (${finalTripType === "two-way" ? "Two Way" : "One Way"}) with ${dateLabel} already exists.`
    );
  }

  const finalRetDepAirport = (
    returnDepartureAirport ||
    returnOriginAirport ||
    (finalTripType === "two-way" ? destinationAirport : "")
  ).trim().toUpperCase();

  const finalRetDestAirport = (
    returnDestinationAirport ||
    (finalTripType === "two-way" ? departureAirport : "")
  ).trim().toUpperCase();

  const ticket = await Ticket.create({
    category: targetCategoryId,
    subcategory: targetSubcategoryId,
    flightNumber: flightNumber.trim().toUpperCase(),
    returnFlightNumber: returnFlightNumber ? returnFlightNumber.trim().toUpperCase() : "",
    airlineName: finalAirlineName,
    airlineLogo: finalAirlineLogo,
    departureAirport: departureAirport.trim().toUpperCase(),
    destinationAirport: destinationAirport.trim().toUpperCase(),
    returnDepartureAirport: finalRetDepAirport,
    returnDestinationAirport: finalRetDestAirport,
    returnOriginAirport: finalRetDepAirport,
    departureDate: parsedDepDate,
    returnDate: parsedRetDate,
    departureTime: departureTime.trim(),
    arrivalTime: arrivalTime.trim(),
    returnDepartureTime: returnDepartureTime ? returnDepartureTime.trim() : "",
    returnArrivalTime: returnArrivalTime ? returnArrivalTime.trim() : "",
    tripType: finalTripType,
    baggage: baggage ? baggage.trim() : "20+07 KG",
    returnBaggage: returnBaggage !== undefined ? returnBaggage.trim() : (baggage ? baggage.trim() : ""),
    meal: meal !== undefined ? meal.toString().trim() : "Yes",
    price: numPrice,
    currency: currency ? currency.trim().toUpperCase() : "PKR",
    availableSeats: availableSeats !== undefined ? Math.max(0, Number(availableSeats)) : 10,
    notes: notes ? notes.trim() : "",
    isActive: parseBoolean(isActive, true),
  });

  // Touch parent subcategory and category updatedAt to record newest activity
  await Promise.all([
    TicketSubcategory.findByIdAndUpdate(targetSubcategoryId, { updatedAt: new Date() }),
    TicketCategory.findByIdAndUpdate(targetCategoryId, { updatedAt: new Date() }),
  ]);

  const populatedTicket = await Ticket.findById(ticket._id)
    .populate("category", "name slug")
    .populate("subcategory", "name airlineName airlineLogo tripType");

  return res.status(201).json(
    new ApiResponse(201, populatedTicket, "Ticket entry created successfully")
  );
});

/**
 * 2. Get Tickets with Flexible Query Filtering (Public / Travelers)
 * Route: GET /api/v1/tickets
 */
export const getAllTickets = asyncHandler(async (req, res) => {
  const {
    categoryId,
    subcategoryId,
    departureDate,
    origin,
    destination,
    tripType,
    search,
    minPrice,
    maxPrice,
    sort,
    page = 1,
    limit = 50,
  } = req.query;

  const filter = { isActive: true };

  if (categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      throw new ApiError(400, "Invalid Category ID");
    }
    filter.category = categoryId;
  }

  if (subcategoryId) {
    if (!mongoose.Types.ObjectId.isValid(subcategoryId)) {
      throw new ApiError(400, "Invalid Subcategory ID");
    }
    filter.subcategory = subcategoryId;
  }

  if (tripType && ["one-way", "two-way"].includes(tripType)) {
    filter.tripType = tripType;
  }

  if (origin) {
    filter.departureAirport = origin.trim().toUpperCase();
  }

  if (destination) {
    filter.destinationAirport = destination.trim().toUpperCase();
  }

  if (departureDate) {
    const searchDate = new Date(departureDate);
    if (!isNaN(searchDate.getTime())) {
      const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));
      filter.departureDate = { $gte: startOfDay, $lte: endOfDay };
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && !isNaN(Number(minPrice))) {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
      filter.price.$lte = Number(maxPrice);
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [
      { flightNumber: regex },
      { returnFlightNumber: regex },
      { airlineName: regex },
      { departureAirport: regex },
      { destinationAirport: regex },
      { returnDepartureAirport: regex },
      { returnDestinationAirport: regex },
      { baggage: regex },
      { returnBaggage: regex },
    ];
  }

  // Sorting (Default: Newest First by creation date)
  let sortOption = { createdAt: -1 };
  if (sort === "date_asc") sortOption = { departureDate: 1, price: 1 };
  if (sort === "date_desc") sortOption = { departureDate: -1 };
  if (sort === "price_asc") sortOption = { price: 1, departureDate: 1 };
  if (sort === "price_desc") sortOption = { price: -1, departureDate: 1 };
  if (sort === "seats_desc") sortOption = { availableSeats: -1 };
  if (sort === "created_asc") sortOption = { createdAt: 1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [tickets, totalCount] = await Promise.all([
    Ticket.find(filter)
      .populate("category", "name slug")
      .populate("subcategory", "name airlineName airlineLogo tripType")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Ticket.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        tickets,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Tickets retrieved successfully"
    )
  );
});

/**
 * 3. Get Grouped Tickets for the Table UI (Public)
 * Returns tickets organized under their Subcategories & Categories (as depicted in reference picture)
 * Route: GET /api/v1/tickets/grouped
 */
export const getGroupedTickets = asyncHandler(async (req, res) => {
  const { categoryId, departureDate, search } = req.query;

  const categoryFilter = { isActive: true };
  if (categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      throw new ApiError(400, "Invalid Category ID");
    }
    categoryFilter._id = new mongoose.Types.ObjectId(categoryId);
  }

  const ticketMatch = { isActive: true };
  if (departureDate) {
    const searchDate = new Date(departureDate);
    if (!isNaN(searchDate.getTime())) {
      const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));
      ticketMatch.departureDate = { $gte: startOfDay, $lte: endOfDay };
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    ticketMatch.$or = [
      { flightNumber: regex },
      { returnFlightNumber: regex },
      { airlineName: regex },
      { departureAirport: regex },
      { destinationAirport: regex },
      { returnDepartureAirport: regex },
      { returnDestinationAirport: regex },
    ];
  }

  // Retrieve active categories (Sorted Newest First by createdAt descending)
  const categories = await TicketCategory.find(categoryFilter)
    .sort({ createdAt: -1 })
    .lean();

  if (!categories || categories.length === 0) {
    return res.status(200).json(
      new ApiResponse(200, [], "Grouped tickets retrieved successfully")
    );
  }

  const categoryIds = categories.map((cat) => cat._id);

  // Batch fetch all active subcategories under these categories in a single query
  const subcategories = await TicketSubcategory.find({
    category: { $in: categoryIds },
    isActive: true,
  }).lean();

  const subcategoryIds = subcategories.map((sub) => sub._id);

  // Batch fetch all matching tickets in a single query (Sorted Newest First by createdAt descending)
  const tickets = subcategoryIds.length > 0
    ? await Ticket.find({
        subcategory: { $in: subcategoryIds },
        ...ticketMatch,
      })
        .sort({ createdAt: -1 })
        .lean()
    : [];

  // Group tickets by subcategoryId for O(1) in-memory lookup
  const ticketsBySubId = new Map();
  for (const ticket of tickets) {
    const subIdStr = ticket.subcategory.toString();
    if (!ticketsBySubId.has(subIdStr)) {
      ticketsBySubId.set(subIdStr, []);
    }
    ticketsBySubId.get(subIdStr).push(ticket);
  }

  // Attach tickets to subcategories and map by categoryId
  const subcategoriesByCatId = new Map();
  for (const sub of subcategories) {
    const catIdStr = sub.category.toString();
    if (!subcategoriesByCatId.has(catIdStr)) {
      subcategoriesByCatId.set(catIdStr, []);
    }
    const subTickets = ticketsBySubId.get(sub._id.toString()) || [];
    subcategoriesByCatId.get(catIdStr).push({
      ...sub,
      tickets: subTickets,
    });
  }

  // Sort subcategories: most recently updated by a new ticket entry first, falling back to subcategory createdAt
  const getLatestTime = (sub) => {
    const subCreated = new Date(sub.createdAt || 0).getTime();
    let maxTicket = 0;
    if (sub.tickets && sub.tickets.length > 0) {
      for (let i = 0; i < sub.tickets.length; i++) {
        const tTime = new Date(sub.tickets[i].createdAt || 0).getTime();
        if (tTime > maxTicket) maxTicket = tTime;
      }
    }
    return Math.max(subCreated, maxTicket);
  };

  const groupedResult = categories.map((cat) => {
    const catSubs = subcategoriesByCatId.get(cat._id.toString()) || [];
    catSubs.sort((a, b) => getLatestTime(b) - getLatestTime(a));
    return {
      ...cat,
      subcategories: catSubs,
    };
  });

  return res.status(200).json(
    new ApiResponse(200, groupedResult, "Grouped tickets retrieved successfully")
  );
});

/**
 * 4. Get Tickets for Admin Management (Admin Only)
 * Includes inactive tickets, booking references, and admin filters
 * Route: GET /api/v1/tickets/admin/tickets
 */
export const getAdminTickets = asyncHandler(async (req, res) => {
  const {
    categoryId,
    subcategoryId,
    status,
    search,
    page = 1,
    limit = 100,
  } = req.query;

  const filter = {};

  if (categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      throw new ApiError(400, "Invalid Category ID");
    }
    filter.category = categoryId;
  }

  if (subcategoryId) {
    if (!mongoose.Types.ObjectId.isValid(subcategoryId)) {
      throw new ApiError(400, "Invalid Subcategory ID");
    }
    filter.subcategory = subcategoryId;
  }

  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [
      { flightNumber: regex },
      { returnFlightNumber: regex },
      { airlineName: regex },
      { departureAirport: regex },
      { destinationAirport: regex },
      { returnDepartureAirport: regex },
      { returnDestinationAirport: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(1000, parseInt(limit, 10) || 100));
  const skip = (pageNum - 1) * limitNum;

  const [tickets, totalCount] = await Promise.all([
    Ticket.find(filter)
      .populate("category", "name slug")
      .populate("subcategory", "name airlineName airlineLogo tripType")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Ticket.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        tickets,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
      "Admin tickets retrieved successfully"
    )
  );
});

/**
 * 5. Get Single Ticket by ID
 * Route: GET /api/v1/tickets/:id
 */
export const getTicketById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Ticket ID");
  }

  const ticket = await Ticket.findById(id)
    .populate("category", "name slug")
    .populate("subcategory", "name airlineName airlineLogo tripType")
    .lean();

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  return res.status(200).json(
    new ApiResponse(200, ticket, "Ticket retrieved successfully")
  );
});

/**
 * 6. Update Ticket (Admin Only)
 * Route: PUT /api/v1/tickets/admin/tickets/:id
 */
export const updateTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    subcategoryId,
    subcategory,
    categoryId,
    category,
    flightNumber,
    returnFlightNumber,
    airlineName,
    departureAirport,
    destinationAirport,
    returnDepartureAirport,
    returnDestinationAirport,
    returnOriginAirport,
    departureDate,
    returnDate,
    departureTime,
    arrivalTime,
    returnDepartureTime,
    returnArrivalTime,
    tripType,
    baggage,
    returnBaggage,
    meal,
    price,
    currency,
    availableSeats,
    notes,
    isActive,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Ticket ID");
  }

  const ticketDoc = await Ticket.findById(id);
  if (!ticketDoc) {
    throw new ApiError(404, "Ticket not found");
  }

  // If subcategory is changed, ensure existence and sync parent category
  const targetSubcategoryId = subcategoryId || subcategory;
  if (targetSubcategoryId && targetSubcategoryId.toString() !== ticketDoc.subcategory.toString()) {
    if (!mongoose.Types.ObjectId.isValid(targetSubcategoryId)) {
      throw new ApiError(400, "Invalid Subcategory ID");
    }
    const subDoc = await TicketSubcategory.findById(targetSubcategoryId);
    if (!subDoc) {
      throw new ApiError(404, "Target ticket subcategory not found");
    }
    ticketDoc.subcategory = targetSubcategoryId;
    ticketDoc.category = subDoc.category;
    if (!airlineName) {
      ticketDoc.airlineName = subDoc.airlineName;
      ticketDoc.airlineLogo = subDoc.airlineLogo;
    }
  }

  if (flightNumber && flightNumber.trim()) {
    ticketDoc.flightNumber = flightNumber.trim().toUpperCase();
  }

  if (returnFlightNumber !== undefined) {
    ticketDoc.returnFlightNumber = returnFlightNumber.trim().toUpperCase();
  }

  if (airlineName !== undefined) {
    ticketDoc.airlineName = airlineName.trim();
  }

  if (departureAirport && departureAirport.trim()) {
    ticketDoc.departureAirport = departureAirport.trim().toUpperCase();
  }

  if (destinationAirport && destinationAirport.trim()) {
    ticketDoc.destinationAirport = destinationAirport.trim().toUpperCase();
  }

  if (returnDepartureAirport !== undefined || returnOriginAirport !== undefined) {
    const val = (returnDepartureAirport || returnOriginAirport || "").trim().toUpperCase();
    ticketDoc.returnDepartureAirport = val;
    ticketDoc.returnOriginAirport = val;
  }

  if (returnDestinationAirport !== undefined) {
    ticketDoc.returnDestinationAirport = returnDestinationAirport.trim().toUpperCase();
  }

  if (departureDate) {
    const parsed = new Date(departureDate);
    if (isNaN(parsed.getTime())) throw new ApiError(400, "Invalid departure date");
    ticketDoc.departureDate = parsed;
  }

  if (returnDate !== undefined) {
    if (returnDate === null || returnDate === "") {
      ticketDoc.returnDate = null;
    } else {
      const parsed = new Date(returnDate);
      if (isNaN(parsed.getTime())) throw new ApiError(400, "Invalid return date");
      if (parsed < ticketDoc.departureDate) {
        throw new ApiError(400, "Return date cannot be earlier than departure date");
      }
      ticketDoc.returnDate = parsed;
    }
  }

  if (departureTime && departureTime.trim()) ticketDoc.departureTime = departureTime.trim();
  if (arrivalTime && arrivalTime.trim()) ticketDoc.arrivalTime = arrivalTime.trim();
  if (returnDepartureTime !== undefined) ticketDoc.returnDepartureTime = returnDepartureTime.trim();
  if (returnArrivalTime !== undefined) ticketDoc.returnArrivalTime = returnArrivalTime.trim();

  if (tripType && ["one-way", "two-way"].includes(tripType)) {
    ticketDoc.tripType = tripType;
  }

  // Duplicate check on update within the same subcategory
  const updateDupCheck = await findDuplicateTicketInSubcategory({
    subcategoryId: ticketDoc.subcategory,
    flightNumber: ticketDoc.flightNumber,
    tripType: ticketDoc.tripType,
    departureDate: ticketDoc.departureDate,
    returnDate: ticketDoc.returnDate,
    excludeTicketId: id,
  });

  if (updateDupCheck.existing) {
    const dateLabel =
      ticketDoc.tripType === "two-way" && updateDupCheck.retIso
        ? `departure ${updateDupCheck.depIso} and return ${updateDupCheck.retIso}`
        : `departure ${updateDupCheck.depIso}`;
    throw new ApiError(
      409,
      `Duplicate flight in subcategory — Flight ${updateDupCheck.flightNumber} (${ticketDoc.tripType === "two-way" ? "Two Way" : "One Way"}) with ${dateLabel} already exists.`
    );
  }

  if (baggage && baggage.trim()) ticketDoc.baggage = baggage.trim();
  if (returnBaggage !== undefined) ticketDoc.returnBaggage = returnBaggage.trim();
  if (meal !== undefined) ticketDoc.meal = meal.toString().trim();

  if (price !== undefined && price !== null && price !== "") {
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) throw new ApiError(400, "Price must be a valid non-negative number");
    ticketDoc.price = numPrice;
  }

  if (currency !== undefined) ticketDoc.currency = currency.trim().toUpperCase();

  if (availableSeats !== undefined) {
    const numSeats = Number(availableSeats);
    if (isNaN(numSeats) || numSeats < 0) throw new ApiError(400, "Available seats must be a non-negative number");
    ticketDoc.availableSeats = numSeats;
  }

  if (notes !== undefined) ticketDoc.notes = notes.trim();
  if (isActive !== undefined) ticketDoc.isActive = parseBoolean(isActive, true);

  await ticketDoc.save();

  const updatedPopulated = await Ticket.findById(id)
    .populate("category", "name slug")
    .populate("subcategory", "name airlineName airlineLogo tripType");

  return res.status(200).json(
    new ApiResponse(200, updatedPopulated, "Ticket updated successfully")
  );
});

/**
 * 7. Delete Ticket (Admin Only)
 * Route: DELETE /api/v1/tickets/admin/tickets/:id
 */
export const deleteTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Ticket ID");
  }

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  await Ticket.findByIdAndDelete(id);

  return res.status(200).json(
    new ApiResponse(
      200,
      { deletedTicketId: id, flightNumber: ticket.flightNumber },
      `Ticket "${ticket.flightNumber}" deleted successfully`
    )
  );
});
