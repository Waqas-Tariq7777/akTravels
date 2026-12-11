/**
 * Pure JavaScript RFC-4180 Compliant CSV Parser & Umrah Data Validator
 */

/**
 * Parses raw CSV string into an array of row objects
 * Handles quotes, escaped quotes (""), commas inside quotes, CRLF/LF newlines, and strips BOM.
 */
export function parseCSV(rawText) {
  if (!rawText || typeof rawText !== "string") return [];

  // 1. Strip UTF-8 BOM if present
  let text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;

  const rows = [];
  let currentRow = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          // Escaped quote: "" -> "
          currentField += '"';
          i++;
        } else {
          // Closing quote
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        currentRow.push(currentField.trim());
        currentField = "";
      } else if (char === "\r") {
        if (nextChar === "\n") i++;
        currentRow.push(currentField.trim());
        if (currentRow.some((field) => field.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = "";
      } else if (char === "\n") {
        currentRow.push(currentField.trim());
        if (currentRow.some((field) => field.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = "";
      } else {
        currentField += char;
      }
    }
  }

  // Push final field/row if any
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((field) => field.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length === 0) return [];

  // Map header row
  const rawHeaders = rows[0];
  const normalizedHeaders = rawHeaders.map((h) => normalizeHeaderKey(h));

  const parsedObjects = [];
  for (let r = 1; r < rows.length; r++) {
    const rowValues = rows[r];
    // Skip completely empty rows
    if (!rowValues.some((v) => v && v.length > 0)) continue;

    const rowObj = { _rowNumber: r + 1, _raw: {} };
    for (let c = 0; c < normalizedHeaders.length; c++) {
      const headerKey = normalizedHeaders[c];
      const val = rowValues[c] !== undefined ? rowValues[c] : "";
      if (headerKey) {
        rowObj[headerKey] = val;
      }
      rowObj._raw[rawHeaders[c] || `col_${c + 1}`] = val;
    }
    parsedObjects.push(rowObj);
  }

  return { headers: normalizedHeaders, rawHeaders, rows: parsedObjects };
}

/**
 * Normalizes header string to canonical object property name
 */
export function normalizeHeaderKey(header) {
  if (!header) return "";
  const cleaned = header
    .toString()
    .trim()
    .replace(/^["']|["']$/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  const headerMap = {
    // Umrah Group / Main Package keys
    groupcode: "groupCode",
    ugcode: "groupCode",
    mainpackagecode: "groupCode",
    grouptitle: "groupTitle",
    title: "groupTitle",
    packagetitle: "groupTitle",
    mainpackagename: "groupTitle",
    sector: "sector",
    route: "sector",
    airlinecode: "airlineCode",
    airline: "airlineCode",
    airlinename: "airlineCode",
    departuredate: "departureDate",
    depdate: "departureDate",
    traveldate: "departureDate",
    returndate: "returnDate",
    retdate: "returnDate",
    flightnumber: "flightNumber",
    flightno: "flightNumber",
    fltno: "flightNumber",
    returnflightnumber: "returnFlightNumber",
    returnflightno: "returnFlightNumber",
    departureairport: "departureAirport",
    depairport: "departureAirport",
    arrivalairport: "arrivalAirport",
    arrairport: "arrivalAirport",
    departuretime: "departureTime",
    deptime: "departureTime",
    arrivaltime: "arrivalTime",
    arrtime: "arrivalTime",
    durationdays: "durationDays",
    duration: "durationDays",
    days: "durationDays",
    totalnights: "totalNights",
    totalseats: "totalSeats",
    seats: "totalSeats",
    availableseats: "availableSeats",
    groupdescription: "groupDescription",
    description: "groupDescription",

    // Subpackage / Hotel Package keys
    packageid: "packageId",
    subpackageid: "packageId",
    subpackagecode: "packageId",
    pkgid: "packageId",
    packagename: "packageName",
    subpackagename: "packageName",
    hotelpackagename: "packageName",
    makkahhotel: "makkahHotel",
    makkahhotelname: "makkahHotel",
    makkah: "makkahHotel",
    madinahhotel: "madinahHotel",
    madinahhotelname: "madinahHotel",
    madinah: "madinahHotel",
    medinahhotel: "madinahHotel",
    totalmakkahnights: "totalMakkahNights",
    makkahnights: "totalMakkahNights",
    totalmadinahnights: "totalMadinahNights",
    madinahnights: "totalMadinahNights",
    totalduration: "totalDuration",
    sharingprice: "sharingPrice",
    sharing: "sharingPrice",
    sharingpk: "sharingPrice",
    quadprice: "quadPrice",
    quad: "quadPrice",
    tripleprice: "triplePrice",
    triple: "triplePrice",
    doubleprice: "doublePrice",
    double: "doublePrice",
    childwithoutbedprice: "childWithoutBedPrice",
    childprice: "childWithoutBedPrice",
    infantprice: "infantPrice",
    packagenotes: "packageNotes",
    notes: "packageNotes",
  };

  return headerMap[cleaned] || cleaned;
}

/**
 * Standard sector normalizer
 */
export function formatSector(sectorStr) {
  if (!sectorStr) return "";
  return sectorStr
    .toString()
    .trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Validates a parsed date string
 */
export function parseDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr.toString().trim());
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Validates a positive numeric value
 */
export function parsePrice(val) {
  if (val === undefined || val === null || val === "") return NaN;
  const cleaned = val.toString().replace(/[^\d.-]/g, "");
  const num = Number(cleaned);
  return isNaN(num) || num < 0 ? NaN : num;
}

