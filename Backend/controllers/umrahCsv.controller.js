import mongoose from "mongoose";
import { UmrahAirline } from "../models/umrahAirline.model.js";
import { UmrahHotel } from "../models/umrahHotel.model.js";
import { UmrahFlight } from "../models/umrahFlight.model.js";
import { UmrahGroup } from "../models/umrahGroup.model.js";
import { UmrahPackage } from "../models/umrahPackage.model.js";
import { UmrahPackagePricing } from "../models/umrahPackagePricing.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncUmrahGroupStats } from "../utils/umrahGroupSync.js";
import {
  parseCSV,
  formatSector,
  parseDate,
  parsePrice,
} from "../utils/umrahCsvParser.js";

/**
 * Standard CSV Template Columns
 */
const CSV_COLUMNS = [
  "groupCode",
  "groupTitle",
  "sector",
  "airlineCode",
  "departureDate",
  "returnDate",
  "flightNumber",
  "returnFlightNumber",
  "departureAirport",
  "arrivalAirport",
  "departureTime",
  "arrivalTime",
  "durationDays",
  "totalSeats",
  "availableSeats",
  "groupDescription",
  "packageId",
  "packageName",
  "makkahHotel",
  "madinahHotel",
  "totalMakkahNights",
  "totalMadinahNights",
  "totalDuration",
  "sharingPrice",
  "quadPrice",
  "triplePrice",
  "doublePrice",
  "childWithoutBedPrice",
  "infantPrice",
  "packageNotes",
];

/**
 * Helper to match an airline by code or name
 */
function findMatchingAirline(airlines, input) {
  if (!input) return null;
  const clean = input.toString().trim().toLowerCase();
  return (
    airlines.find(
      (a) =>
        (a.code && a.code.toLowerCase() === clean) ||
        (a.name && a.name.toLowerCase() === clean)
    ) ||
    airlines.find(
      (a) => a.name && a.name.toLowerCase().includes(clean)
    ) ||
    null
  );
}

/**
 * Helper to match a hotel by name and city
 */
function findMatchingHotel(hotels, input, city) {
  if (!input) return null;
  const clean = input.toString().trim().toLowerCase();
  const cityHotels = hotels.filter(
    (h) => h.city && h.city.toLowerCase() === city.toLowerCase()
  );

  return (
    cityHotels.find((h) => h.name && h.name.toLowerCase() === clean) ||
    cityHotels.find(
      (h) =>
        h.name &&
        (h.name.toLowerCase().includes(clean) || clean.includes(h.name.toLowerCase()))
    ) ||
    null
  );
}

/**
 * 1. Download CSV Sample Template with Dynamic Actual Database Metadata
 * Route: GET /api/v1/umrah/admin/csv-template
 */
export const downloadCsvTemplate = asyncHandler(async (req, res) => {
  // Attempt to fetch active airlines and hotels to make sample data realistic and functional
  const [airlines, makkahHotels, madinahHotels] = await Promise.all([
    UmrahAirline.find({ isActive: true }).select("name code").lean(),
    UmrahHotel.find({ city: "Makkah", isActive: true }).select("name").lean(),
    UmrahHotel.find({ city: "Madinah", isActive: true }).select("name").lean(),
  ]);

  const airlineCode1 = airlines[0]?.code || "SV";
  const airlineCode2 = airlines[1]?.code || airlines[0]?.code || "PK";

  const mHotel1 = makkahHotels[0]?.name || "AJWA ZIYAFA HOTEL MAKKAH";
  const mHotel2 = makkahHotels[1]?.name || makkahHotels[0]?.name || "QILA AJYAD HOTEL MAKKAH";

  const mdHotel1 = madinahHotels[0]?.name || "AL ANWAR AL MADINAH";
  const mdHotel2 = madinahHotels[1]?.name || madinahHotels[0]?.name || "GRAND PLAZA AL MADINA";

  // Today's date + 15 days for a clean upcoming sample date
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + 20);
  const depStr1 = baseDate.toISOString().split("T")[0];
  const retDate1 = new Date(baseDate);
  retDate1.setDate(retDate1.getDate() + 14);
  const retStr1 = retDate1.toISOString().split("T")[0];

  const depDate2 = new Date(baseDate);
  depDate2.setDate(depDate2.getDate() + 7);
  const depStr2 = depDate2.toISOString().split("T")[0];
  const retDate2 = new Date(depDate2);
  retDate2.setDate(retDate2.getDate() + 14);
  const retStr2 = retDate2.toISOString().split("T")[0];

  const sampleRows = [
    // Group 1 - Subpackage A
    [
      "UG-KHI-SAMPLE-01",
      "14 Days Economy Umrah Group",
      "KHI-JED",
      airlineCode1,
      depStr1,
      retStr1,
      "SV-701",
      "SV-702",
      "KHI",
      "JED",
      "04:30",
      "08:00",
      "14",
      "50",
      "50",
      "Direct flights via Saudia with luxury air-conditioned bus transfers",
      "PKG-KHI-01-A",
      "Standard 3-Star Package",
      `"${mHotel1.replace(/"/g, '""')}"`,
      `"${mdHotel1.replace(/"/g, '""')}"`,
      "7",
      "7",
      "14",
      "285000",
      "310000",
      "335000",
      "375000",
      "195000",
      "85000",
      "Includes daily breakfast and complete ziyarat",
    ].join(","),

    // Group 1 - Subpackage B (Same group code, second hotel package)
    [
      "UG-KHI-SAMPLE-01",
      "14 Days Economy Umrah Group",
      "KHI-JED",
      airlineCode1,
      depStr1,
      retStr1,
      "SV-701",
      "SV-702",
      "KHI",
      "JED",
      "04:30",
      "08:00",
      "14",
      "50",
      "50",
      "Direct flights via Saudia with luxury air-conditioned bus transfers",
      "PKG-KHI-01-B",
      "Executive 4-Star Package",
      `"${mHotel2.replace(/"/g, '""')}"`,
      `"${mdHotel2.replace(/"/g, '""')}"`,
      "7",
      "7",
      "14",
      "325000",
      "355000",
      "385000",
      "430000",
      "220000",
      "95000",
      "Walking distance to Haram and buffet breakfast included",
    ].join(","),

    // Group 2 - Subpackage A
    [
      "UG-ISB-SAMPLE-02",
      "14 Days Special Islamabad Umrah Group",
      "ISB-JED",
      airlineCode2,
      depStr2,
      retStr2,
      "PK-741",
      "PK-742",
      "ISB",
      "JED",
      "10:00",
      "14:30",
      "14",
      "45",
      "45",
      "Direct PIA flight from Islamabad with shuttle service",
      "PKG-ISB-02-A",
      "Comfort 4-Star Package",
      `"${mHotel1.replace(/"/g, '""')}"`,
      `"${mdHotel2.replace(/"/g, '""')}"`,
      "8",
      "6",
      "14",
      "295000",
      "325000",
      "350000",
      "395000",
      "205000",
      "90000",
      "Complimentary Zamzam water and 24/7 shuttle service",
    ].join(","),
  ];

  const csvContent = [CSV_COLUMNS.join(","), ...sampleRows].join("\r\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="umrah_packages_template.csv"'
  );
  return res.status(200).send(csvContent);
});

/**
 * 2. Preview and Validate Uploaded CSV
 * Route: POST /api/v1/umrah/admin/preview-csv
 */
export const previewCsvImport = asyncHandler(async (req, res) => {
  let csvText = "";

  if (req.file && req.file.buffer) {
    csvText = req.file.buffer.toString("utf-8");
  } else if (req.body.csvText) {
    csvText = req.body.csvText;
  } else {
    throw new ApiError(400, "Please upload a CSV file or provide CSV content.");
  }

  const { headers, rows } = parseCSV(csvText);

  if (!rows || rows.length === 0) {
    throw new ApiError(
      400,
      "The uploaded CSV file is empty or contains only headers."
    );
  }

  // Validate required headers
  const requiredHeaders = [
    "groupCode",
    "packageId",
    "makkahHotel",
    "madinahHotel",
    "sharingPrice",
    "quadPrice",
    "triplePrice",
    "doublePrice",
  ];

  const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));
  if (missingHeaders.length > 0) {
    throw new ApiError(
      400,
      `Missing required CSV column headers: ${missingHeaders.join(", ")}. Please use the downloadable template.`
    );
  }

  // Fetch reference data from database for validation
  const [airlines, hotels, existingGroupsList, existingPackagesList] =
    await Promise.all([
      UmrahAirline.find({ isActive: true }).select("_id name code").lean(),
      UmrahHotel.find({ isActive: true }).select("_id name city").lean(),
      UmrahGroup.find({}).select("_id groupCode title sector totalNights").lean(),
      UmrahPackage.find({}).select("_id packageId").lean(),
    ]);

  // Lookup structures for fast, case-insensitive verification
  const existingGroupsMap = new Map();
  existingGroupsList.forEach((g) => {
    if (g.groupCode) existingGroupsMap.set(g.groupCode.toUpperCase(), g);
  });

  const existingPackagesSet = new Set(
    existingPackagesList.map((p) => p.packageId?.toUpperCase()).filter(Boolean)
  );

  const seenPackageIdsInCsv = new Set();
  const groupMetadataMap = new Map(); // stores parent group data per groupCode from first valid occurrence

  const validRecords = [];
  const invalidRecords = [];

  for (const row of rows) {
    const rowNum = row._rowNumber || "?";
    const errors = [];

    // 1. Group Code validation
    const rawGroupCode = row.groupCode ? row.groupCode.toString().trim() : "";
    if (!rawGroupCode) {
      errors.push("Missing required field 'groupCode'");
    }
    const groupCode = rawGroupCode.toUpperCase();

    // 2. Package ID validation & Duplicate Checks
    const rawPackageId = row.packageId ? row.packageId.toString().trim() : "";
    if (!rawPackageId) {
      errors.push("Missing required field 'packageId'");
    }
    const packageId = rawPackageId.toUpperCase();

    // Check duplicate within uploaded CSV
    if (packageId) {
      if (seenPackageIdsInCsv.has(packageId)) {
        errors.push(`Duplicate packageId "${packageId}" already appears earlier in this CSV`);
      } else {
        seenPackageIdsInCsv.add(packageId);
      }

      // Check duplicate in Database
      if (existingPackagesSet.has(packageId)) {
        errors.push(`Package ID "${packageId}" already exists in the database`);
      }
    }

    // 3. Parent Group Existence / Validation
    const isExistingGroupInDb = existingGroupsMap.has(groupCode);
    let resolvedGroupMeta = groupMetadataMap.get(groupCode);

    if (!isExistingGroupInDb) {
      // New group must have title, sector, airline, departureDate, flightNumber
      const groupTitle = (row.groupTitle || resolvedGroupMeta?.groupTitle || "").toString().trim();
      if (!groupTitle) {
        errors.push(`New Umrah Group "${groupCode}" requires a 'groupTitle'`);
      }

      const rawSector = (row.sector || resolvedGroupMeta?.sector || "").toString().trim();
      const sector = formatSector(rawSector);
      if (!sector) {
        errors.push(`New Umrah Group "${groupCode}" requires a valid 'sector' (e.g. KHI-JED)`);
      }

      const rawAirline = (row.airlineCode || resolvedGroupMeta?.airlineCode || "").toString().trim();
      const matchedAirline = findMatchingAirline(airlines, rawAirline);
      if (!matchedAirline) {
        errors.push(
          `Airline "${rawAirline || 'EMPTY'}" not found in database. Must match active airline code or name.`
        );
      }

      const rawDepDate = row.departureDate || resolvedGroupMeta?.departureDate;
      const depDate = parseDate(rawDepDate);
      if (!depDate) {
        errors.push(`Departure date "${rawDepDate || 'EMPTY'}" is invalid. Expected format YYYY-MM-DD.`);
      }

      const rawRetDate = row.returnDate || resolvedGroupMeta?.returnDate;
      const retDate = parseDate(rawRetDate);
      if (rawRetDate && !retDate) {
        errors.push(`Return date "${rawRetDate}" is invalid. Expected format YYYY-MM-DD.`);
      } else if (depDate && retDate && retDate < depDate) {
        errors.push("Return date cannot be earlier than departure date.");
      }

      const flightNumber = (row.flightNumber || resolvedGroupMeta?.flightNumber || "").toString().trim().toUpperCase();
      if (!flightNumber) {
        errors.push(`New Umrah Group "${groupCode}" requires a 'flightNumber'`);
      }

      // Cache group meta so subsequent rows for same groupCode don't re-trigger required errors
      if (groupTitle && sector && matchedAirline && depDate && flightNumber) {
        resolvedGroupMeta = {
          groupCode,
          groupTitle,
          sector,
          airlineId: matchedAirline._id,
          airlineCode: matchedAirline.code,
          airlineName: matchedAirline.name,
          departureDate: depDate,
          returnDate: retDate,
          flightNumber,
          returnFlightNumber: (row.returnFlightNumber || resolvedGroupMeta?.returnFlightNumber || "").toString().trim().toUpperCase(),
          departureAirport: (row.departureAirport || resolvedGroupMeta?.departureAirport || sector.split("-")[0] || "KHI").toString().trim().toUpperCase(),
          arrivalAirport: (row.arrivalAirport || resolvedGroupMeta?.arrivalAirport || sector.split("-")[1] || "JED").toString().trim().toUpperCase(),
          departureTime: (row.departureTime || resolvedGroupMeta?.departureTime || "00:00").toString().trim(),
          arrivalTime: (row.arrivalTime || resolvedGroupMeta?.arrivalTime || "00:00").toString().trim(),
          durationDays: Number(row.durationDays || resolvedGroupMeta?.durationDays || 14),
          totalSeats: Number(row.totalSeats || resolvedGroupMeta?.totalSeats || 50),
          availableSeats: Number(row.availableSeats || resolvedGroupMeta?.availableSeats || 50),
          groupDescription: (row.groupDescription || resolvedGroupMeta?.groupDescription || "").toString().trim(),
          isNewGroup: true,
        };
        groupMetadataMap.set(groupCode, resolvedGroupMeta);
      }
    } else {
      // Existing group in DB
      const dbGroup = existingGroupsMap.get(groupCode);
      resolvedGroupMeta = {
        groupCode,
        groupId: dbGroup._id,
        groupTitle: dbGroup.title,
        sector: dbGroup.sector,
        isNewGroup: false,
      };
      groupMetadataMap.set(groupCode, resolvedGroupMeta);
    }

    // 4. Hotel Validation
    const rawMakkahHotel = (row.makkahHotel || "").toString().trim();
    const matchedMakkahHotel = findMatchingHotel(hotels, rawMakkahHotel, "Makkah");
    if (!matchedMakkahHotel) {
      errors.push(
        `Makkah Hotel "${rawMakkahHotel || 'EMPTY'}" not found in database. Must match an active Makkah hotel.`
      );
    }

    const rawMadinahHotel = (row.madinahHotel || "").toString().trim();
    const matchedMadinahHotel = findMatchingHotel(hotels, rawMadinahHotel, "Madinah");
    if (!matchedMadinahHotel) {
      errors.push(
        `Madinah Hotel "${rawMadinahHotel || 'EMPTY'}" not found in database. Must match an active Madinah hotel.`
      );
    }

    // 5. Nights & Duration Validation
    const makkahNights = Number(row.totalMakkahNights || 7);
    const madinahNights = Number(row.totalMadinahNights || 7);
    if (isNaN(makkahNights) || makkahNights < 0) {
      errors.push("totalMakkahNights must be a non-negative number");
    }
    if (isNaN(madinahNights) || madinahNights < 0) {
      errors.push("totalMadinahNights must be a non-negative number");
    }

    const duration = Number(row.totalDuration || makkahNights + madinahNights);
    if (isNaN(duration) || duration < 1) {
      errors.push("totalDuration must be at least 1");
    }

    // 6. Pricing Validation (Strict Non-Negative Numbers)
    const sharingPrice = parsePrice(row.sharingPrice);
    if (isNaN(sharingPrice)) {
      errors.push(`Invalid sharingPrice "${row.sharingPrice ?? ''}". Must be a non-negative number.`);
    }

    const quadPrice = parsePrice(row.quadPrice);
    if (isNaN(quadPrice)) {
      errors.push(`Invalid quadPrice "${row.quadPrice ?? ''}". Must be a non-negative number.`);
    }

    const triplePrice = parsePrice(row.triplePrice);
    if (isNaN(triplePrice)) {
      errors.push(`Invalid triplePrice "${row.triplePrice ?? ''}". Must be a non-negative number.`);
    }

    const doublePrice = parsePrice(row.doublePrice);
    if (isNaN(doublePrice)) {
      errors.push(`Invalid doublePrice "${row.doublePrice ?? ''}". Must be a non-negative number.`);
    }

    const childPrice = row.childWithoutBedPrice !== undefined && row.childWithoutBedPrice !== ""
      ? parsePrice(row.childWithoutBedPrice)
      : 0;
    if (isNaN(childPrice)) {
      errors.push(`Invalid childWithoutBedPrice "${row.childWithoutBedPrice}". Must be a non-negative number.`);
    }

    const infantPrice = row.infantPrice !== undefined && row.infantPrice !== ""
      ? parsePrice(row.infantPrice)
      : 0;
    if (isNaN(infantPrice)) {
      errors.push(`Invalid infantPrice "${row.infantPrice}". Must be a non-negative number.`);
    }

    // 7. Partition into Valid or Invalid
    if (errors.length > 0) {
      invalidRecords.push({
        rowNumber: rowNum,
        groupCode: groupCode || "UNKNOWN",
        packageId: packageId || "UNKNOWN",
        packageName: row.packageName || "",
        makkahHotel: rawMakkahHotel,
        madinahHotel: rawMadinahHotel,
        sharingPrice: row.sharingPrice || "",
        errors,
        raw: row._raw || {},
      });
    } else {
      validRecords.push({
        rowNumber: rowNum,
        groupCode,
        isNewGroup: resolvedGroupMeta.isNewGroup,
        groupMeta: resolvedGroupMeta,
        subpackage: {
          packageId,
          packageName: (row.packageName || `${groupCode} Package`).toString().trim(),
          makkahHotelId: matchedMakkahHotel._id,
          makkahHotelName: matchedMakkahHotel.name,
          madinahHotelId: matchedMadinahHotel._id,
          madinahHotelName: matchedMadinahHotel.name,
          totalMakkahNights: makkahNights,
          totalMadinahNights: madinahNights,
          totalDuration: duration,
          sharingPrice,
          quadPrice,
          triplePrice,
          doublePrice,
          childWithoutBedPrice: childPrice,
          infantPrice,
          packageNotes: (row.packageNotes || "").toString().trim(),
        },
      });
    }
  }

  // Summary counts
  const uniqueGroupCodesInValid = Array.from(new Set(validRecords.map((r) => r.groupCode)));
  const newGroupsCount = uniqueGroupCodesInValid.filter(
    (code) => !existingGroupsMap.has(code)
  ).length;
  const existingGroupsCount = uniqueGroupCodesInValid.filter(
    (code) => existingGroupsMap.has(code)
  ).length;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        summary: {
          totalRows: rows.length,
          validCount: validRecords.length,
          invalidCount: invalidRecords.length,
          uniqueGroupsCount: uniqueGroupCodesInValid.length,
          newGroupsCount,
          existingGroupsCount,
        },
        validRecords,
        invalidRecords,
      },
      "CSV validation completed successfully."
    )
  );
});

/**
 * 3. Execute CSV Import
 * Route: POST /api/v1/umrah/admin/import-csv
 */
export const executeCsvImport = asyncHandler(async (req, res) => {
  const { validRecords } = req.body;

  if (!Array.isArray(validRecords) || validRecords.length === 0) {
    throw new ApiError(400, "No valid records provided for import.");
  }

  // Group valid records by groupCode
  const recordsByGroup = new Map();
  for (const record of validRecords) {
    if (!record.groupCode || !record.subpackage) continue;
    if (!recordsByGroup.has(record.groupCode)) {
      recordsByGroup.set(record.groupCode, {
        groupMeta: record.groupMeta,
        subpackages: [],
      });
    }
    recordsByGroup.get(record.groupCode).subpackages.push(record.subpackage);
  }

  const createdGroups = [];
  const createdPackages = [];
  const skippedDuplicates = [];

  // Sequential execution ensures parent group is committed before child packages are linked
  for (const [groupCode, groupData] of recordsByGroup.entries()) {
    const { groupMeta, subpackages } = groupData;

    // Check if group exists in DB
    let groupDoc = await UmrahGroup.findOne({ groupCode });

    if (!groupDoc) {
      // Create new UmrahFlight and UmrahGroup
      const airlineDoc = await UmrahAirline.findById(groupMeta.airlineId);
      if (!airlineDoc) {
        throw new ApiError(400, `Airline for group ${groupCode} could not be resolved`);
      }

      const flightRef = `FL-${airlineDoc.code || 'AIR'}-${(groupMeta.flightNumber || 'FLT').replace(/\s+/g, '')}-${groupMeta.sector}-${Date.now().toString().slice(-4)}`;

      const flightDoc = await UmrahFlight.create({
        flightReferenceNumber: flightRef,
        airline: airlineDoc._id,
        airlineName: airlineDoc.name,
        airlineLogo: airlineDoc.airlineLogo || { url: "", publicId: "" },
        sector: groupMeta.sector,
        flightNumber: groupMeta.flightNumber,
        returnFlightNumber: groupMeta.returnFlightNumber || "",
        departureAirport: groupMeta.departureAirport || "KHI",
        arrivalAirport: groupMeta.arrivalAirport || "JED",
        returnDepartureAirport: groupMeta.arrivalAirport || "JED",
        returnArrivalAirport: groupMeta.departureAirport || "KHI",
        departureDate: new Date(groupMeta.departureDate),
        returnDate: groupMeta.returnDate ? new Date(groupMeta.returnDate) : null,
        departureTime: groupMeta.departureTime || "00:00",
        arrivalTime: groupMeta.arrivalTime || "00:00",
        tripType: groupMeta.returnDate ? "two-way" : "one-way",
        baggageAllowance: "30+07 KG",
        returnBaggageAllowance: "30+07 KG",
        totalNights: Number(groupMeta.durationDays || 14),
        totalSeats: Number(groupMeta.totalSeats || 50),
        availableSeats: Number(groupMeta.availableSeats || groupMeta.totalSeats || 50),
        status: "scheduled",
        isActive: true,
      });

      groupDoc = await UmrahGroup.create({
        groupCode,
        title: groupMeta.groupTitle,
        sector: groupMeta.sector,
        airline: airlineDoc._id,
        flight: flightDoc._id,
        departureDate: flightDoc.departureDate,
        returnDate: flightDoc.returnDate,
        durationDays: Number(groupMeta.durationDays || 14),
        totalNights: Number(groupMeta.durationDays || 14),
        totalSeats: Number(groupMeta.totalSeats || 50),
        availableSeats: Number(groupMeta.availableSeats || 50),
        status: "active",
        isAvailable: true,
        description: groupMeta.groupDescription || "",
        createdBy: req.user?._id,
      });

      createdGroups.push(groupDoc.groupCode);
    }

    // Now insert subpackages under groupDoc
    for (const sub of subpackages) {
      // Extra safety check against duplicates
      const existingPkg = await UmrahPackage.findOne({ packageId: sub.packageId });
      if (existingPkg) {
        skippedDuplicates.push(sub.packageId);
        continue;
      }

      const newPkg = await UmrahPackage.create({
        packageId: sub.packageId,
        packageName: sub.packageName,
        umrahGroup: groupDoc._id,
        makkahHotel: sub.makkahHotelId,
        madinahHotel: sub.madinahHotelId,
        totalMakkahNights: sub.totalMakkahNights,
        totalMadinahNights: sub.totalMadinahNights,
        totalDuration: sub.totalDuration,
        isAvailable: true,
        notes: sub.packageNotes || "",
      });

      const newPricing = await UmrahPackagePricing.create({
        package: newPkg._id,
        umrahGroup: groupDoc._id,
        currency: "PKR",
        sharingPrice: sub.sharingPrice,
        quadPrice: sub.quadPrice,
        triplePrice: sub.triplePrice,
        doublePrice: sub.doublePrice,
        childWithoutBedPrice: sub.childWithoutBedPrice || 0,
        infantPrice: sub.infantPrice || 0,
        isAvailable: true,
      });

      newPkg.pricing = newPricing._id;
      await newPkg.save();

      createdPackages.push(newPkg.packageId);
    }

    // Recalculate minimum sharing price and package count
    await syncUmrahGroupStats(groupDoc._id);
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        importedGroupsCount: createdGroups.length,
        importedPackagesCount: createdPackages.length,
        skippedCount: skippedDuplicates.length,
        createdGroups,
        createdPackages,
        skippedDuplicates,
      },
      `Successfully imported ${createdPackages.length} package(s) across ${recordsByGroup.size} group(s).`
    )
  );
});

