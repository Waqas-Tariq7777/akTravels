import { UmrahAirline } from "../models/umrahAirline.model.js";
import { UmrahHotel } from "../models/umrahHotel.model.js";
import { UmrahFlight } from "../models/umrahFlight.model.js";
import { UmrahGroup } from "../models/umrahGroup.model.js";
import { UmrahPackage } from "../models/umrahPackage.model.js";
import { UmrahPackagePricing } from "../models/umrahPackagePricing.model.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncUmrahGroupStats } from "../utils/umrahGroupSync.js";

export const seedUmrahData = asyncHandler(async (req, res) => {
  const { force } = req.body;

  const existingCount = await UmrahGroup.countDocuments();
  if (existingCount > 0 && !force) {
    return res.status(200).json(
      new ApiResponse(200, { existingCount }, "Umrah data already exists. Use { force: true } to re-seed.")
    );
  }

  if (force) {
    await Promise.all([
      UmrahPackagePricing.deleteMany({}),
      UmrahPackage.deleteMany({}),
      UmrahGroup.deleteMany({}),
      UmrahFlight.deleteMany({}),
      UmrahHotel.deleteMany({}),
      UmrahAirline.deleteMany({}),
    ]);
  }

  // 1. Seed Airlines
  const pia = await UmrahAirline.findOneAndUpdate(
    { name: "Pakistan International Airlines" },
    {
      name: "Pakistan International Airlines",
      code: "PK",
      airlineLogo: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/PIA_Logo.svg/320px-PIA_Logo.svg.png",
        publicId: "",
      },
      country: "Pakistan",
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const saudia = await UmrahAirline.findOneAndUpdate(
    { name: "Saudi Arabian Airlines" },
    {
      name: "Saudi Arabian Airlines",
      code: "SV",
      airlineLogo: {
        url: "https://upload.wikimedia.org/wikipedia/en/thumb/8/85/Saudia_Logo_2023.svg/320px-Saudia_Logo_2023.svg.png",
        publicId: "",
      },
      country: "Saudi Arabia",
      isActive: true,
    },
    { upsert: true, new: true }
  );

  // 2. Seed Hotels
  const hotelMakkah1 = await UmrahHotel.findOneAndUpdate(
    { name: "AJWA ZIYAFA HOTEL MAKKAH" },
    {
      name: "AJWA ZIYAFA HOTEL MAKKAH",
      city: "Makkah",
      distanceFromHaram: "350 Meters",
      distance: "350 Meters",
      shuttleService: {
        available: true,
        details: "24/7 Complimentary Shuttle to Haram",
      },
      location: {
        address: "Ibrahim Al Khalil Street, Makkah",
        latitude: 21.418,
        longitude: 39.824,
        mapUrl: "https://maps.google.com/?q=21.418,39.824",
      },
      starRating: 4,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const hotelMakkah2 = await UmrahHotel.findOneAndUpdate(
    { name: "QILA AJYAD HOTEL MAKKAH" },
    {
      name: "QILA AJYAD HOTEL MAKKAH",
      city: "Makkah",
      distanceFromHaram: "450 Meters",
      distance: "450 Meters",
      shuttleService: {
        available: false,
        details: "Walking distance to Haram",
      },
      location: {
        address: "Ajyad Street, Makkah",
        latitude: 21.421,
        longitude: 39.829,
        mapUrl: "https://maps.google.com/?q=21.421,39.829",
      },
      starRating: 4,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const hotelMadinah1 = await UmrahHotel.findOneAndUpdate(
    { name: "KINAN / DAR AJYAL / SIMILAR HOTEL MADINA" },
    {
      name: "KINAN / DAR AJYAL / SIMILAR HOTEL MADINA",
      city: "Madinah",
      distanceFromMasjidNabawi: "750-900 Meters",
      distance: "750-900 Meters",
      shuttleService: {
        available: true,
        details: "Regular Shuttle Service Available",
      },
      location: {
        address: "Central Northern Area, Madinah",
        latitude: 24.472,
        longitude: 39.611,
        mapUrl: "https://maps.google.com/?q=24.472,39.611",
      },
      starRating: 3,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  // 3. Seed Flight
  const depDate = new Date();
  depDate.setDate(depDate.getDate() + 3);
  depDate.setHours(1, 20, 0, 0);

  const retDate = new Date(depDate);
  retDate.setDate(retDate.getDate() + 19);
  retDate.setHours(14, 10, 0, 0);

  const flight1 = await UmrahFlight.findOneAndUpdate(
    { flightReferenceNumber: "GP-0148" },
    {
      flightReferenceNumber: "GP-0148",
      airline: pia._id,
      airlineName: pia.name,
      airlineLogo: pia.airlineLogo,
      sector: "ISB-JED",
      flightNumber: "PK 741",
      returnFlightNumber: "PK 742",
      departureAirport: "ISB",
      arrivalAirport: "JED",
      returnDepartureAirport: "JED",
      returnArrivalAirport: "ISB",
      departureDate: depDate,
      returnDate: retDate,
      departureTime: "01:20",
      arrivalTime: "05:15",
      returnDepartureTime: "07:00",
      returnArrivalTime: "14:10",
      tripType: "two-way",
      baggageAllowance: "40 KG",
      returnBaggageAllowance: "30 KG",
      totalNights: 19,
      totalSeats: 45,
      availableSeats: 1,
      status: "active",
      isActive: true,
    },
    { upsert: true, new: true }
  );

  // 4. Seed Umrah Group
  const group1 = await UmrahGroup.findOneAndUpdate(
    { groupCode: "UG-101372" },
    {
      groupCode: "UG-101372",
      title: "20-DAYS EXECUTIVE UMRAH GROUP (GP-0148)",
      sector: "ISB-JED",
      airline: pia._id,
      flight: flight1._id,
      departureDate: depDate,
      returnDate: retDate,
      durationDays: 20,
      totalNights: 19,
      totalSeats: 45,
      availableSeats: 1,
      status: "active",
      isAvailable: true,
      description: "03-NOV(PK-741) 22-NOV(PK-742)(ISB-JED)(20-DAYS)(GP-0148)",
    },
    { upsert: true, new: true }
  );

  // 5. Seed Packages & Pricing
  const pkg1 = await UmrahPackage.findOneAndUpdate(
    { packageId: "UP-116651" },
    {
      packageId: "UP-116651",
      packageName: "Package 1: Ajwa Ziyafa & Kinan",
      umrahGroup: group1._id,
      makkahHotel: hotelMakkah1._id,
      madinahHotel: hotelMadinah1._id,
      totalMakkahNights: 11,
      totalMadinahNights: 8,
      totalDuration: 19,
      isAvailable: true,
      notes: "Shuttle service included for Makkah hotel",
    },
    { upsert: true, new: true }
  );

  const pricing1 = await UmrahPackagePricing.findOneAndUpdate(
    { package: pkg1._id },
    {
      package: pkg1._id,
      umrahGroup: group1._id,
      currency: "PKR",
      sharingPrice: 260299.5,
      quadPrice: 265943.125,
      triplePrice: 275349.167,
      doublePrice: 294161.25,
      childWithoutBedPrice: 237000,
      infantPrice: 94000,
      isAvailable: true,
    },
    { upsert: true, new: true }
  );

  pkg1.pricing = pricing1._id;
  await pkg1.save();

  const pkg2 = await UmrahPackage.findOneAndUpdate(
    { packageId: "UP-116650" },
    {
      packageId: "UP-116650",
      packageName: "Package 2: Qila Ajyad & Kinan",
      umrahGroup: group1._id,
      makkahHotel: hotelMakkah2._id,
      madinahHotel: hotelMadinah1._id,
      totalMakkahNights: 11,
      totalMadinahNights: 8,
      totalDuration: 19,
      isAvailable: true,
      notes: "Walking distance in Makkah",
    },
    { upsert: true, new: true }
  );

  const pricing2 = await UmrahPackagePricing.findOneAndUpdate(
    { package: pkg2._id },
    {
      package: pkg2._id,
      umrahGroup: group1._id,
      currency: "PKR",
      sharingPrice: 266943.5,
      quadPrice: 274248.125,
      triplePrice: 286422.5,
      doublePrice: 310771.25,
      childWithoutBedPrice: 241000,
      infantPrice: 94000,
      isAvailable: true,
    },
    { upsert: true, new: true }
  );

  pkg2.pricing = pricing2._id;
  await pkg2.save();

  await syncUmrahGroupStats(group1._id);

  return res.status(200).json(
    new ApiResponse(
      200,
      { group: group1, packages: [pkg1, pkg2] },
      "Sample Umrah data seeded successfully according to reference design"
    )
  );
});

