/**
 * Pure JavaScript RFC-4180 Compliant CSV Parser & Ticket Data Validator
 * Reuses core date/price parsing conventions from umrahCsvParser.
 */
import { parseDate, parsePrice } from "./umrahCsvParser.js";

export { parseDate, parsePrice };

/**
 * Normalizes a Ticket CSV column header string to canonical property name.
 */
export function normalizeTicketHeaderKey(header) {
  if (!header) return "";
  const cleaned = header
    .toString()
    .trim()
    .replace(/^["']|["']$/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  const headerMap = {
    // Category
    categoryname: "categoryName",
    category: "categoryName",
    maincategory: "categoryName",
    categorydescription: "categoryDescription",
    catdescription: "categoryDescription",

    // Subcategory
    subcategoryname: "subcategoryName",
    subcategory: "subcategoryName",
    route: "subcategoryName",
    routename: "subcategoryName",

    // Airline
    airlinename: "airlineName",
    airline: "airlineName",

    // Trip Type
    triptype: "tripType",
    journeytype: "tripType",
    type: "tripType",

    // Outbound Flight
    flightnumber: "flightNumber",
    flightno: "flightNumber",
    flight: "flightNumber",
    departureairport: "departureAirport",
    origin: "departureAirport",
    from: "departureAirport",
    destinationairport: "destinationAirport",
    destination: "destinationAirport",
    arrivalairport: "destinationAirport",
    to: "destinationAirport",
    departuredate: "departureDate",
    depdate: "departureDate",
    date: "departureDate",
    departuretime: "departureTime",
    deptime: "departureTime",
    arrivaltime: "arrivalTime",
    arrtime: "arrivalTime",
    baggage: "baggage",
    baggageallowance: "baggage",

    // Return Flight (Two-Way)
    returnflightnumber: "returnFlightNumber",
    returnflightno: "returnFlightNumber",
    returnflight: "returnFlightNumber",
    returndepartureairport: "returnDepartureAirport",
    returnorigin: "returnDepartureAirport",
    returnoriginairport: "returnDepartureAirport",
    returnfrom: "returnDepartureAirport",
    returndestinationairport: "returnDestinationAirport",
    returndestination: "returnDestinationAirport",
    returnarrivalairport: "returnDestinationAirport",
    returnto: "returnDestinationAirport",
    returndate: "returnDate",
    retdate: "returnDate",
    returndeparturetime: "returnDepartureTime",
    retdeptime: "returnDepartureTime",
    returnarrivaltime: "returnArrivalTime",
    retarrtime: "returnArrivalTime",
    returnbaggage: "returnBaggage",
    retbaggage: "returnBaggage",

    // Pricing & Details
    meal: "meal",
    price: "price",
    ticketprice: "price",
    fare: "price",
    currency: "currency",
    availableseats: "availableSeats",
    seats: "availableSeats",
    notes: "notes",
    remarks: "notes",
  };

  return headerMap[cleaned] || cleaned;
}

/**
 * Parses raw CSV string into { headers, rawHeaders, rows } for Ticket CSVs.
 */
export function parseTicketCSV(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return { headers: [], rawHeaders: [], rows: [] };
  }

  // Strip UTF-8 BOM if present
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;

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
          currentField += '"';
          i++;
        } else {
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

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((field) => field.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length === 0) {
    return { headers: [], rawHeaders: [], rows: [] };
  }

  const rawHeaders = rows[0];
  const normalizedHeaders = rawHeaders.map((h) => normalizeTicketHeaderKey(h));

  const parsedObjects = [];
  for (let r = 1; r < rows.length; r++) {
    const rowValues = rows[r];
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
 * Normalizes tripType input to 'one-way' | 'two-way' | null
 */
export function normalizeTripType(input) {
  if (!input || typeof input !== "string") return null;
  const clean = input.trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (["one-way", "oneway", "1-way", "1way", "single"].includes(clean)) {
    return "one-way";
  }
  if (["two-way", "twoway", "2-way", "2way", "round-trip", "roundtrip", "return"].includes(clean)) {
    return "two-way";
  }
  return null;
}

/**
 * Validates time format (e.g., 04:35, 14:55, 4:35 PM)
 */
export function isValidTimeFormat(val) {
  if (!val || typeof val !== "string") return false;
  const trimmed = val.trim();
  return /^([01]?\d|2[0-3]):[0-5]\d(\s?(AM|PM))?$/i.test(trimmed);
}

/**
 * Validates airport code (2 to 5 alphanumeric characters, e.g. ISB, DXB, JED)
 */
export function isValidAirportCode(val) {
  if (!val || typeof val !== "string") return false;
  return /^[A-Za-z0-9]{2,5}$/.test(val.trim());
}
