import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/isAdmin.middleware.js";
import { uploadAirlineLogo } from "../middlewares/uploadImage.middleware.js";
import { uploadCsv } from "../middlewares/uploadCsv.middleware.js";

// Controllers
import {
  downloadCsvTemplate,
  previewCsvImport,
  executeCsvImport,
} from "../controllers/umrahCsv.controller.js";
import {
  createUmrahGroup,
  getAllUmrahGroups,
  getAdminUmrahGroups,
  getUmrahGroupById,
  updateUmrahGroup,
  updateGroupStatus,
  deleteUmrahGroup,
  bulkDeleteUmrahRecords,
  getUmrahDashboardStats,
} from "../controllers/umrahGroup.controller.js";

import {
  createFlight,
  getAllFlights,
  getAdminFlights,
  getFlightById,
  updateFlight,
  updateFlightSeats,
  deleteFlight,
} from "../controllers/umrahFlight.controller.js";

import {
  createPackage,
  getAllPackages,
  getAdminPackages,
  getPackageById,
  updatePackage,
  updatePackagePricing,
  togglePackageAvailability,
  deletePackage,
} from "../controllers/umrahPackage.controller.js";

import {
  createHotel,
  getAllHotels,
  getAdminHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
} from "../controllers/umrahHotel.controller.js";

import {
  createAirline,
  getAllAirlines,
  getAdminAirlines,
  getAirlineById,
  updateAirline,
  deleteAirline,
} from "../controllers/umrahAirline.controller.js";

import { seedUmrahData } from "../controllers/umrahSeed.controller.js";

const router = Router();

// ==========================================
// 1. PUBLIC ROUTES (Travelers & Inquiries)
// ==========================================

// Groups
router.get("/groups", getAllUmrahGroups);
router.get("/groups/:id", getUmrahGroupById);

// Packages
router.get("/packages", getAllPackages);
router.get("/packages/:id", getPackageById);

// Flights
router.get("/flights", getAllFlights);
router.get("/flights/:id", getFlightById);

// Hotels
router.get("/hotels", getAllHotels);
router.get("/hotels/:id", getHotelById);

// Airlines
router.get("/airlines", getAllAirlines);
router.get("/airlines/:id", getAirlineById);

// ==========================================
// 2. ADMIN SECURED ROUTES (JWT + Admin role)
// ==========================================
const adminRouter = Router();
adminRouter.use(verifyJWT, isAdmin);

// 2.1 Dashboard Statistics & Seeding
adminRouter.get("/stats", getUmrahDashboardStats);
adminRouter.post("/seed", seedUmrahData);

// 2.2 Umrah Groups Management
adminRouter.post("/groups", createUmrahGroup);
adminRouter.get("/groups", getAdminUmrahGroups);
adminRouter.get("/groups/:id", getUmrahGroupById);
adminRouter.put("/groups/:id", updateUmrahGroup);
adminRouter.patch("/groups/:id/status", updateGroupStatus);
adminRouter.delete("/groups/:id", deleteUmrahGroup);

// 2.3 Flights Information Management
adminRouter.post("/flights", createFlight);
adminRouter.get("/flights", getAdminFlights);
adminRouter.get("/flights/:id", getFlightById);
adminRouter.put("/flights/:id", updateFlight);
adminRouter.patch("/flights/:id/seats", updateFlightSeats);
adminRouter.delete("/flights/:id", deleteFlight);

// 2.4 Packages & Package Pricing Management
adminRouter.post("/packages", createPackage);
adminRouter.get("/packages", getAdminPackages);
adminRouter.get("/packages/:id", getPackageById);
adminRouter.put("/packages/:id", updatePackage);
adminRouter.patch("/packages/:id/pricing", updatePackagePricing);
adminRouter.patch("/packages/:id/availability", togglePackageAvailability);
adminRouter.delete("/packages/:id", deletePackage);

// 2.4.1 Umrah Packages & Subpackages CSV Import Operations
adminRouter.get("/csv-template", downloadCsvTemplate);
adminRouter.post("/preview-csv", uploadCsv.single("csvFile"), previewCsvImport);
adminRouter.post("/import-csv", executeCsvImport);

// 2.4.2 Bulk Deletion Operations
adminRouter.post("/bulk-delete", bulkDeleteUmrahRecords);

// 2.5 Hotels Management
adminRouter.post("/hotels", createHotel);
adminRouter.get("/hotels", getAdminHotels);
adminRouter.get("/hotels/:id", getHotelById);
adminRouter.put("/hotels/:id", updateHotel);
adminRouter.delete("/hotels/:id", deleteHotel);

// 2.6 Airlines Management
adminRouter.post("/airlines", uploadAirlineLogo.single("airlineLogo"), createAirline);
adminRouter.get("/airlines", getAdminAirlines);
adminRouter.get("/airlines/:id", getAirlineById);
adminRouter.put("/airlines/:id", uploadAirlineLogo.single("airlineLogo"), updateAirline);
adminRouter.delete("/airlines/:id", deleteAirline);

// Mount the protected admin routes under /admin
router.use("/admin", adminRouter);

export default router;

