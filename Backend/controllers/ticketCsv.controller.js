import { TicketCategory } from "../models/ticketCategory.model.js";
import { TicketSubcategory } from "../models/ticketSubcategory.model.js";
import { Ticket } from "../models/ticket.model.js";
import { UmrahAirline } from "../models/umrahAirline.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  parseTicketCSV,
  parseDate,
  parsePrice,
  normalizeTripType,
  isValidTimeFormat,
  isValidAirportCode,
} from "../utils/ticketCsvParser.js";

/**
 * Standard CSV Template Columns for Group Tickets
 */
const TICKET_CSV_COLUMNS = [
  "categoryName",
  "categoryDescription",
  "subcategoryName",
  "airlineName",
  "tripType",
  "flightNumber",
  "departureAirport",
  "destinationAirport",
  "departureDate",
  "departureTime",
  "arrivalTime",
  "baggage",
  "returnFlightNumber",
  "returnDepartureAirport",
  "returnDestinationAirport",
  "returnDate",
  "returnDepartureTime",
  "returnArrivalTime",
  "returnBaggage",
  "meal",
  "price",
  "currency",
  "availableSeats",
  "notes",
];

/**
 * Helper: Escape CSV field safely
 */
function csvEscape(val) {
  const str = val === undefined || val === null ? "" : String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Helper: Escape RegExp special characters for safe case-insensitive exact match
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Helper: Format Date to YYYY-MM-DD (UTC)
 */
function toISODateKey(date) {
  const d = new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
}

/**
 * Helper: Build unique duplicate key for a ticket within its subcategory
 * - One-way: subcategory + flightNumber + departureDate
 * - Two-way: subcategory + flightNumber + departureDate + returnDate
 */
function buildTicketDuplicateKey({
  categoryName,
  subcategoryName,
  airlineName,
  tripType,
  flightNumber,
  depDateISO,
  retDateISO = "",
}) {
  return [
    categoryName.trim().toLowerCase(),
    subcategoryName.trim().toLowerCase(),
    airlineName.trim().toLowerCase(),
    tripType.trim().toLowerCase(),
    flightNumber.trim().toUpperCase(),
    depDateISO,
    tripType.trim().toLowerCase() === "two-way" ? retDateISO : "",
  ].join("||");
}

/**
 * 1. Download Sample Ticket CSV Template (Includes One-Way & Two-Way Examples)
 * Route: GET /api/v1/tickets/admin/csv-template
 */
export const downloadTicketCsvTemplate = asyncHandler(async (req, res) => {
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + 15);
  const depStr1 = baseDate.toISOString().split("T")[0];

  const depDate2 = new Date(baseDate);
  depDate2.setDate(depDate2.getDate() + 5);
  const depStr2 = depDate2.toISOString().split("T")[0];

  const retDate2 = new Date(depDate2);
  retDate2.setDate(retDate2.getDate() + 14);
  const retStr2 = retDate2.toISOString().split("T")[0];

  const sampleRows = [
    // Sample 1: One-Way Ticket
    [
      "UAE One Way",
      "Direct one-way group departures to Dubai and Sharjah",
      "ISB-DXB",
      "Pakistan International Airlines",
      "one-way",
      "PK 233",
      "ISB",
      "DXB",
      depStr1,
      "04:35",
      "07:10",
      "30+07 KG",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "Yes",
      "68500",
      "PKR",
      "12",
      "One-way group fare with checked baggage included",
    ]
      .map(csvEscape)
      .join(","),

    // Sample 2: Two-Way Ticket
    [
      "KSA Two Way",
      "Round-trip Umrah & Saudi group flight schedules",
      "ISB-MED-ISB",
      "AirSial",
      "two-way",
      "PF 784",
      "ISB",
      "MED",
      depStr2,
      "12:10",
      "15:40",
      "20+07 KG",
      "PF 785",
      "MED",
      "ISB",
      retStr2,
      "17:15",
      "23:55",
      "20+07 KG",
      "Yes",
      "158000",
      "PKR",
      "15",
      "Two-way return group ticket; return baggage included",
    ]
      .map(csvEscape)
      .join(","),
  ];

  const csvContent = [TICKET_CSV_COLUMNS.join(","), ...sampleRows].join("\r\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="tickets_import_template.csv"'
  );
  return res.status(200).send(csvContent);
});

/**
 * 2. Preview and Strictly Validate Uploaded Ticket CSV
 * Route: POST /api/v1/tickets/admin/preview-csv
 */
export const previewTicketCsvImport = asyncHandler(async (req, res) => {
  let csvText = "";

  if (req.file && req.file.buffer) {
    csvText = req.file.buffer.toString("utf-8");
  } else if (req.body.csvText) {
    csvText = req.body.csvText;
  } else {
    throw new ApiError(400, "Please upload a CSV file or provide CSV content.");
  }

  const { headers, rows } = parseTicketCSV(csvText);

  if (!rows || rows.length === 0) {
    throw new ApiError(
      400,
      "The uploaded CSV file is empty or contains only headers."
    );
  }

  // Validate required column headers
  const requiredHeaders = [
    "categoryName",
    "subcategoryName",
    "airlineName",
    "tripType",
    "flightNumber",
    "departureAirport",
    "destinationAirport",
    "departureDate",
    "departureTime",
    "arrivalTime",
    "baggage",
    "price",
  ];

  const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));
  if (missingHeaders.length > 0) {
    throw new ApiError(
      400,
      `Missing required CSV column headers: ${missingHeaders.join(
        ", "
      )}. Please download and follow the Ticket CSV template.`
    );
  }

  // Fetch existing categories, subcategories, and tickets for lookup & duplicate checks
  const [existingCategories, existingSubcategories, existingTickets] =
    await Promise.all([
      TicketCategory.find({}).select("_id name").lean(),
      TicketSubcategory.find({})
        .select("_id category name airlineName tripType")
        .lean(),
      Ticket.find({})
        .select("_id category subcategory flightNumber tripType departureDate returnDate")
        .lean(),
    ]);

  // Build Category lookup (lowercase name -> doc)
  const categoryById = new Map();
  const categoryByName = new Map();
  existingCategories.forEach((c) => {
    categoryById.set(String(c._id), c);
    if (c.name) categoryByName.set(c.name.trim().toLowerCase(), c);
  });

  // Build Subcategory lookup
  const subcategoryById = new Map();
  const subcategoryByKey = new Map();
  existingSubcategories.forEach((s) => {
    subcategoryById.set(String(s._id), s);
    const parentCat = categoryById.get(String(s.category));
    if (parentCat) {
      const subKey = [
        parentCat.name.trim().toLowerCase(),
        s.name.trim().toLowerCase(),
        s.airlineName.trim().toLowerCase(),
        (s.tripType || "one-way").toLowerCase(),
      ].join("||");
      subcategoryByKey.set(subKey, s);
    }
  });

  // Build existing DB Ticket duplicate key set
  const existingTicketKeys = new Set();
  existingTickets.forEach((t) => {
    const cat = categoryById.get(String(t.category));
    const sub = subcategoryById.get(String(t.subcategory));
    if (!cat || !sub || !t.departureDate) return;
    const tType = (t.tripType || "one-way").toLowerCase();
    const key = buildTicketDuplicateKey({
      categoryName: cat.name,
      subcategoryName: sub.name,
      airlineName: sub.airlineName,
      tripType: tType,
      flightNumber: t.flightNumber || "",
      depDateISO: toISODateKey(t.departureDate),
      retDateISO: tType === "two-way" && t.returnDate ? toISODateKey(t.returnDate) : "",
    });
    existingTicketKeys.add(key);
  });

  // Track duplicates within the uploaded CSV (key -> first row number)
  const seenInCsvMap = new Map();

  const validRecords = [];
  const invalidRecords = [];

  for (const row of rows) {
    const rowNumber = row._rowNumber;
    const errors = [];

    const addError = (field, message) => {
      errors.push({ field, message: `Field "${field}": ${message}` });
    };

    const categoryName = (row.categoryName || "").toString().trim();
    const categoryDescription = (row.categoryDescription || "").toString().trim();
    const subcategoryName = (row.subcategoryName || "").toString().trim();
    const airlineName = (row.airlineName || "").toString().trim();
    const rawTripType = (row.tripType || "").toString().trim();
    const tripType = normalizeTripType(rawTripType);

    const flightNumber = (row.flightNumber || "").toString().trim().toUpperCase();
    const departureAirport = (row.departureAirport || "").toString().trim().toUpperCase();
    const destinationAirport = (row.destinationAirport || "").toString().trim().toUpperCase();
    const rawDepDate = (row.departureDate || "").toString().trim();
    const departureTime = (row.departureTime || "").toString().trim();
    const arrivalTime = (row.arrivalTime || "").toString().trim();
    const baggage = (row.baggage || "").toString().trim();

    const returnFlightNumber = (row.returnFlightNumber || "").toString().trim().toUpperCase();
    const returnDepartureAirport = (row.returnDepartureAirport || "").toString().trim().toUpperCase();
    const returnDestinationAirport = (row.returnDestinationAirport || "").toString().trim().toUpperCase();
    const rawRetDate = (row.returnDate || "").toString().trim();
    const returnDepartureTime = (row.returnDepartureTime || "").toString().trim();
    const returnArrivalTime = (row.returnArrivalTime || "").toString().trim();
    const rawReturnBaggage = (row.returnBaggage || "").toString().trim();

    const meal = (row.meal || "").toString().trim() || "Yes";
    const rawPrice = row.price;
    const currency = ((row.currency || "").toString().trim() || "PKR").toUpperCase();
    const rawSeats = (row.availableSeats || "").toString().trim();
    const notes = (row.notes || "").toString().trim();

    // --- 1. Category & Subcategory Validation ---
    if (!categoryName) {
      addError("categoryName", "Main Category name is required (e.g. UAE One Way).");
    }
    if (!subcategoryName) {
      addError("subcategoryName", "Subcategory/Route name is required (e.g. ISB-DXB or ISB-MED-ISB).");
    }
    if (!airlineName) {
      addError("airlineName", "Airline name is required (e.g. Pakistan International Airlines).");
    }

    // --- 2. Trip Type Validation ---
    if (!rawTripType) {
      addError("tripType", "Trip type is required ('one-way' or 'two-way').");
    } else if (!tripType) {
      addError(
        "tripType",
        `Invalid tripType "${rawTripType}". Allowed values are "one-way" or "two-way".`
      );
    }

    // --- 3. Outbound Flight Validation ---
    if (!flightNumber) {
      addError("flightNumber", "Flight number is required (e.g. PK 713).");
    }
    if (!departureAirport) {
      addError("departureAirport", "Departure airport code is required (e.g. ISB).");
    } else if (!isValidAirportCode(departureAirport)) {
      addError(
        "departureAirport",
        `Invalid airport code "${departureAirport}". Use a 2–5 character airport code (e.g. ISB).`
      );
    }

    if (!destinationAirport) {
      addError("destinationAirport", "Destination airport code is required (e.g. DXB or MED).");
    } else if (!isValidAirportCode(destinationAirport)) {
      addError(
        "destinationAirport",
        `Invalid airport code "${destinationAirport}". Use a 2–5 character airport code (e.g. DXB).`
      );
    } else if (departureAirport && departureAirport === destinationAirport) {
      addError(
        "destinationAirport",
        `Destination airport (${destinationAirport}) cannot be the same as departure airport (${departureAirport}).`
      );
    }

    const parsedDepDate = parseDate(rawDepDate);
    if (!rawDepDate) {
      addError("departureDate", "Departure date is required (YYYY-MM-DD).");
    } else if (!parsedDepDate) {
      addError(
        "departureDate",
        `Invalid departure date "${rawDepDate}". Use YYYY-MM-DD format.`
      );
    }

    if (!departureTime) {
      addError("departureTime", "Departure time is required (e.g. 04:35).");
    } else if (!isValidTimeFormat(departureTime)) {
      addError(
        "departureTime",
        `Invalid departure time "${departureTime}". Use HH:MM format (e.g. 04:35 or 14:55).`
      );
    }

    if (!arrivalTime) {
      addError("arrivalTime", "Arrival time is required (e.g. 08:00).");
    } else if (!isValidTimeFormat(arrivalTime)) {
      addError(
        "arrivalTime",
        `Invalid arrival time "${arrivalTime}". Use HH:MM format (e.g. 08:00 or 18:20).`
      );
    }

    if (!baggage) {
      addError("baggage", "Baggage allowance is required (e.g. 20+07 KG or 30+07 KG).");
    }

    // --- 4. One-Way vs Two-Way Specific Validation ---
    let parsedRetDate = null;
    let finalReturnBaggage = "";

    if (tripType === "two-way") {
      if (!returnFlightNumber) {
        addError("returnFlightNumber", "Return flight number is required for two-way tickets.");
      }

      if (!returnDepartureAirport) {
        addError(
          "returnDepartureAirport",
          "Return departure airport is required for two-way tickets (e.g. MED)."
        );
      } else if (!isValidAirportCode(returnDepartureAirport)) {
        addError(
          "returnDepartureAirport",
          `Invalid return departure airport "${returnDepartureAirport}".`
        );
      }

      if (!returnDestinationAirport) {
        addError(
          "returnDestinationAirport",
          "Return destination airport is required for two-way tickets (e.g. ISB)."
        );
      } else if (!isValidAirportCode(returnDestinationAirport)) {
        addError(
          "returnDestinationAirport",
          `Invalid return destination airport "${returnDestinationAirport}".`
        );
      } else if (
        returnDepartureAirport &&
        returnDepartureAirport === returnDestinationAirport
      ) {
        addError(
          "returnDestinationAirport",
          `Return destination airport (${returnDestinationAirport}) cannot be the same as return departure airport (${returnDepartureAirport}).`
        );
      }

      if (!rawRetDate) {
        addError("returnDate", "Return date is required for two-way tickets (YYYY-MM-DD).");
      } else {
        parsedRetDate = parseDate(rawRetDate);
        if (!parsedRetDate) {
          addError("returnDate", `Invalid return date "${rawRetDate}". Use YYYY-MM-DD format.`);
        } else if (parsedDepDate && parsedRetDate < parsedDepDate) {
          addError(
            "returnDate",
            `Return date (${toISODateKey(parsedRetDate)}) cannot be earlier than departure date (${toISODateKey(parsedDepDate)}).`
          );
        }
      }

      if (!returnDepartureTime) {
        addError("returnDepartureTime", "Return departure time is required for two-way tickets.");
      } else if (!isValidTimeFormat(returnDepartureTime)) {
        addError(
          "returnDepartureTime",
          `Invalid return departure time "${returnDepartureTime}". Use HH:MM format.`
        );
      }

      if (!returnArrivalTime) {
        addError("returnArrivalTime", "Return arrival time is required for two-way tickets.");
      } else if (!isValidTimeFormat(returnArrivalTime)) {
        addError(
          "returnArrivalTime",
          `Invalid return arrival time "${returnArrivalTime}". Use HH:MM format.`
        );
      }

      finalReturnBaggage = rawReturnBaggage || baggage;
    } else if (tripType === "one-way") {
      // Ensure return-only fields are not accidentally populated for one-way tickets
      if (
        returnFlightNumber ||
        rawRetDate ||
        returnDepartureTime ||
        returnArrivalTime ||
        returnDepartureAirport ||
        returnDestinationAirport
      ) {
        addError(
          "tripType",
          'Return flight/date fields must be empty when tripType is "one-way". Set tripType to "two-way" for round-trip tickets.'
        );
      }
    }

    // --- 5. Price, Currency & Seats Validation ---
    const parsedPrice = parsePrice(rawPrice);
    if (rawPrice === undefined || rawPrice === null || String(rawPrice).trim() === "") {
      addError("price", "Ticket price is required.");
    } else if (parsedPrice === null || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      addError("price", `Invalid price "${rawPrice}". Must be a non-negative number.`);
    }

    let availableSeats = 10;
    if (rawSeats !== "") {
      const numSeats = Number(rawSeats);
      if (!Number.isInteger(numSeats) || numSeats < 0) {
        addError(
          "availableSeats",
          `Invalid availableSeats "${rawSeats}". Must be a non-negative whole number.`
        );
      } else {
        availableSeats = numSeats;
      }
    }

    if (currency && !/^[A-Z]{3}$/.test(currency)) {
      addError(
        "currency",
        `Invalid currency "${currency}". Use a 3-letter currency code (e.g. PKR, SAR, USD).`
      );
    }

    // --- 6. Duplicate Detection Within Same Subcategory (Database & Intra-CSV) ---
    if (
      categoryName &&
      subcategoryName &&
      airlineName &&
      tripType &&
      flightNumber &&
      parsedDepDate &&
      (tripType === "one-way" || parsedRetDate)
    ) {
      const depDateISO = toISODateKey(parsedDepDate);
      const retDateISO =
        tripType === "two-way" && parsedRetDate ? toISODateKey(parsedRetDate) : "";
      const dupKey = buildTicketDuplicateKey({
        categoryName,
        subcategoryName,
        airlineName,
        tripType,
        flightNumber,
        depDateISO,
        retDateISO,
      });

      const conflictDateDesc =
        tripType === "two-way"
          ? `departure ${depDateISO} and return ${retDateISO}`
          : `departure ${depDateISO}`;

      if (existingTicketKeys.has(dupKey)) {
        addError(
          "flightNumber",
          `Row #${rowNumber} — Duplicate flight in database for subcategory "${subcategoryName}" (${airlineName}): Flight "${flightNumber}" (${tripType}) with ${conflictDateDesc} already exists.`
        );
      } else if (seenInCsvMap.has(dupKey)) {
        addError(
          "flightNumber",
          `Row #${rowNumber} — Duplicate flight in CSV for subcategory "${subcategoryName}" (${airlineName}): Flight "${flightNumber}" (${tripType}) with ${conflictDateDesc} already appeared in Row #${seenInCsvMap.get(
            dupKey
          )}.`
        );
      } else if (errors.length === 0) {
        seenInCsvMap.set(dupKey, rowNumber);
      }
    }

    // --- 7. Categorize Row as Valid or Invalid ---
    if (errors.length > 0) {
      invalidRecords.push({
        rowNumber,
        categoryName: categoryName || "-",
        subcategoryName: subcategoryName || "-",
        airlineName: airlineName || "-",
        tripType: rawTripType || "-",
        flightNumber: flightNumber || "-",
        departureDate: rawDepDate || "-",
        errors: errors.map((e) => e.message),
      });
    } else {
      const depDateISO = toISODateKey(parsedDepDate);
      const retDateISO = parsedRetDate ? toISODateKey(parsedRetDate) : null;

      const catExists = categoryByName.has(categoryName.toLowerCase());
      const subKey = [
        categoryName.toLowerCase(),
        subcategoryName.toLowerCase(),
        airlineName.toLowerCase(),
        tripType,
      ].join("||");
      const subExists = subcategoryByKey.has(subKey);

      validRecords.push({
        rowNumber,
        categoryStatus: catExists ? "existing" : "new",
        subcategoryStatus: subExists ? "existing" : "new",
        categoryName,
        categoryDescription,
        subcategoryName,
        airlineName,
        tripType,
        flightNumber,
        departureAirport,
        destinationAirport,
        departureDate: depDateISO,
        departureTime,
        arrivalTime,
        baggage,
        returnFlightNumber: tripType === "two-way" ? returnFlightNumber : "",
        returnDepartureAirport: tripType === "two-way" ? returnDepartureAirport : "",
        returnDestinationAirport: tripType === "two-way" ? returnDestinationAirport : "",
        returnOriginAirport: tripType === "two-way" ? returnDepartureAirport : "",
        returnDate: retDateISO,
        returnDepartureTime: tripType === "two-way" ? returnDepartureTime : "",
        returnArrivalTime: tripType === "two-way" ? returnArrivalTime : "",
        returnBaggage: tripType === "two-way" ? finalReturnBaggage : "",
        meal,
        price: parsedPrice,
        currency,
        availableSeats,
        notes,
      });
    }
  }

  // Summary counts for categories and subcategories in valid records
  const uniqueCategories = new Set(
    validRecords.map((r) => r.categoryName.toLowerCase())
  );
  let newCategoriesCount = 0;
  let existingCategoriesCount = 0;
  uniqueCategories.forEach((cKey) => {
    if (categoryByName.has(cKey)) existingCategoriesCount++;
    else newCategoriesCount++;
  });

  const uniqueSubcategories = new Set(
    validRecords.map((r) =>
      [
        r.categoryName.toLowerCase(),
        r.subcategoryName.toLowerCase(),
        r.airlineName.toLowerCase(),
        r.tripType,
      ].join("||")
    )
  );
  let newSubcategoriesCount = 0;
  let existingSubcategoriesCount = 0;
  uniqueSubcategories.forEach((sKey) => {
    if (subcategoryByKey.has(sKey)) existingSubcategoriesCount++;
    else newSubcategoriesCount++;
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        summary: {
          totalRows: rows.length,
          validCount: validRecords.length,
          invalidCount: invalidRecords.length,
          newCategoriesCount,
          existingCategoriesCount,
          newSubcategoriesCount,
          existingSubcategoriesCount,
        },
        validRecords,
        invalidRecords,
      },
      "Ticket CSV validation completed successfully."
    )
  );
});

/**
 * 3. Execute Ticket CSV Import
 * Route: POST /api/v1/tickets/admin/import-csv
 */
export const executeTicketCsvImport = asyncHandler(async (req, res) => {
  const { validRecords } = req.body;

  if (!Array.isArray(validRecords) || validRecords.length === 0) {
    throw new ApiError(400, "No valid ticket records provided for import.");
  }

  // Preload airlines for optional automatic airlineLogo matching
  const umrahAirlines = await UmrahAirline.find({ isActive: true })
    .select("name code airlineLogo")
    .lean();

  const findAirlineLogo = (airlineName) => {
    const clean = airlineName.trim().toLowerCase();
    const match =
      umrahAirlines.find((a) => a.name && a.name.toLowerCase() === clean) ||
      umrahAirlines.find(
        (a) =>
          a.name &&
          (a.name.toLowerCase().includes(clean) || clean.includes(a.name.toLowerCase()))
      );
    return match?.airlineLogo?.url
      ? { url: match.airlineLogo.url, publicId: match.airlineLogo.publicId || "" }
      : { url: "", publicId: "" };
  };

  // Caches to prevent creating duplicate categories/subcategories within the same import batch
  const categoryCache = new Map(); // lowerName -> TicketCategory doc
  const subcategoryCache = new Map(); // compositeKey -> TicketSubcategory doc

  let createdCategoriesCount = 0;
  let reusedCategoriesCount = 0;
  let createdSubcategoriesCount = 0;
  let reusedSubcategoriesCount = 0;

  const createdTickets = [];
  const skippedDuplicates = [];

  for (const record of validRecords) {
    const catName = (record.categoryName || "").trim();
    const subName = (record.subcategoryName || "").trim();
    const airlineName = (record.airlineName || "").trim();
    const tripType = record.tripType === "two-way" ? "two-way" : "one-way";

    if (!catName || !subName || !airlineName || !record.flightNumber || !record.departureDate) {
      continue;
    }

    // 1. Resolve or Create Main Category
    const catKey = catName.toLowerCase();
    let categoryDoc = categoryCache.get(catKey);
    if (!categoryDoc) {
      categoryDoc = await TicketCategory.findOne({
        name: { $regex: new RegExp(`^${escapeRegex(catName)}$`, "i") },
      });

      if (categoryDoc) {
        reusedCategoriesCount++;
      } else {
        let baseSlug = catName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "");
        if (!baseSlug) baseSlug = `cat-${Date.now()}`;

        // Ensure unique slug if similar names normalize to the same slug
        const existingSlug = await TicketCategory.findOne({ slug: baseSlug }).lean();
        const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

        categoryDoc = await TicketCategory.create({
          name: catName,
          slug: finalSlug,
          description: record.categoryDescription || "",
          isActive: true,
        });
        createdCategoriesCount++;
      }
      categoryCache.set(catKey, categoryDoc);
    }

    // 2. Resolve or Create Subcategory
    const subKey = [
      String(categoryDoc._id),
      subName.toLowerCase(),
      airlineName.toLowerCase(),
      tripType,
    ].join("||");

    let subcategoryDoc = subcategoryCache.get(subKey);
    if (!subcategoryDoc) {
      subcategoryDoc = await TicketSubcategory.findOne({
        category: categoryDoc._id,
        name: { $regex: new RegExp(`^${escapeRegex(subName)}$`, "i") },
        airlineName: { $regex: new RegExp(`^${escapeRegex(airlineName)}$`, "i") },
        tripType,
      });

      if (subcategoryDoc) {
        reusedSubcategoriesCount++;
      } else {
        subcategoryDoc = await TicketSubcategory.create({
          category: categoryDoc._id,
          name: subName,
          airlineName,
          airlineLogo: findAirlineLogo(airlineName),
          tripType,
          origin: record.departureAirport || "",
          destination: record.destinationAirport || "",
          isActive: true,
        });
        createdSubcategoriesCount++;
      }
      subcategoryCache.set(subKey, subcategoryDoc);
    }

    // 3. Duplicate Guard at DB Insert Level (within same subcategory)
    const parsedDep = new Date(record.departureDate);
    const depStart = new Date(parsedDep);
    depStart.setUTCHours(0, 0, 0, 0);
    const depEnd = new Date(parsedDep);
    depEnd.setUTCHours(23, 59, 59, 999);

    const normalizedFlight = record.flightNumber.trim().toUpperCase();
    const dupQuery = {
      subcategory: subcategoryDoc._id,
      flightNumber: normalizedFlight,
      tripType,
      departureDate: { $gte: depStart, $lte: depEnd },
    };

    if (tripType === "two-way" && record.returnDate) {
      const parsedRet = new Date(record.returnDate);
      const retStart = new Date(parsedRet);
      retStart.setUTCHours(0, 0, 0, 0);
      const retEnd = new Date(parsedRet);
      retEnd.setUTCHours(23, 59, 59, 999);
      dupQuery.returnDate = { $gte: retStart, $lte: retEnd };
    }

    const existingTicket = await Ticket.findOne(dupQuery).lean();

    if (existingTicket) {
      const dateDesc =
        tripType === "two-way" && record.returnDate
          ? `departure ${record.departureDate} and return ${record.returnDate}`
          : `departure ${record.departureDate}`;
      skippedDuplicates.push({
        rowNumber: record.rowNumber,
        flightNumber: normalizedFlight,
        departureDate: record.departureDate,
        reason: `Row #${record.rowNumber}: Duplicate flight in subcategory "${subName}" — Flight "${normalizedFlight}" (${tripType}) with ${dateDesc} already exists.`,
      });
      continue;
    }

    // 4. Create Ticket Record
    const ticketDoc = await Ticket.create({
      category: categoryDoc._id,
      subcategory: subcategoryDoc._id,
      flightNumber: normalizedFlight,
      returnFlightNumber:
        tripType === "two-way" ? (record.returnFlightNumber || "").trim().toUpperCase() : "",
      airlineName: subcategoryDoc.airlineName,
      airlineLogo: subcategoryDoc.airlineLogo || { url: "", publicId: "" },
      departureAirport: (record.departureAirport || "").trim().toUpperCase(),
      destinationAirport: (record.destinationAirport || "").trim().toUpperCase(),
      returnDepartureAirport:
        tripType === "two-way"
          ? (record.returnDepartureAirport || "").trim().toUpperCase()
          : "",
      returnDestinationAirport:
        tripType === "two-way"
          ? (record.returnDestinationAirport || "").trim().toUpperCase()
          : "",
      returnOriginAirport:
        tripType === "two-way"
          ? (record.returnOriginAirport || record.returnDepartureAirport || "").trim().toUpperCase()
          : "",
      departureDate: parsedDep,
      returnDate:
        tripType === "two-way" && record.returnDate ? new Date(record.returnDate) : null,
      departureTime: (record.departureTime || "").trim(),
      arrivalTime: (record.arrivalTime || "").trim(),
      returnDepartureTime:
        tripType === "two-way" ? (record.returnDepartureTime || "").trim() : "",
      returnArrivalTime:
        tripType === "two-way" ? (record.returnArrivalTime || "").trim() : "",
      tripType,
      baggage: (record.baggage || "20+07 KG").trim(),
      returnBaggage:
        tripType === "two-way" ? (record.returnBaggage || record.baggage || "").trim() : "",
      meal: (record.meal || "Yes").trim(),
      price: Number(record.price),
      currency: (record.currency || "PKR").trim().toUpperCase(),
      availableSeats:
        record.availableSeats !== undefined ? Number(record.availableSeats) : 10,
      notes: (record.notes || "").trim(),
      isActive: true,
    });

    createdTickets.push(ticketDoc);
  }

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        createdCategoriesCount,
        reusedCategoriesCount,
        createdSubcategoriesCount,
        reusedSubcategoriesCount,
        createdTicketsCount: createdTickets.length,
        skippedDuplicatesCount: skippedDuplicates.length,
        skippedDuplicates,
      },
      `Successfully imported ${createdTickets.length} ticket(s) across ${
        createdCategoriesCount + reusedCategoriesCount
      } categories.`
    )
  );
});
