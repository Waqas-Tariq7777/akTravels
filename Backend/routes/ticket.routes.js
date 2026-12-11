import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/isAdmin.middleware.js";
import { uploadAirlineLogo } from "../middlewares/uploadImage.middleware.js";
import { uploadCsv } from "../middlewares/uploadCsv.middleware.js";

// Controllers
import {
  downloadTicketCsvTemplate,
  previewTicketCsvImport,
  executeTicketCsvImport,
} from "../controllers/ticketCsv.controller.js";
import {
  createCategory,
  getAllCategories,
  getAdminCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../controllers/ticketCategory.controller.js";

import {
  createSubcategory,
  getAllSubcategories,
  getAdminSubcategories,
  getSubcategoryById,
  updateSubcategory,
  deleteSubcategory,
} from "../controllers/ticketSubcategory.controller.js";

import {
  createTicket,
  getAllTickets,
  getGroupedTickets,
  getAdminTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
} from "../controllers/ticket.controller.js";

const router = Router();

// ==========================================
// 1. PUBLIC ROUTES (Travelers & Frontend)
// ==========================================

// Category endpoints
router.get("/categories", getAllCategories);
router.get("/categories/:id", getCategoryById);

// Subcategory endpoints
router.get("/subcategories", getAllSubcategories);
router.get("/subcategories/:id", getSubcategoryById);

// Ticket endpoints
router.get("/grouped", getGroupedTickets); // Structured view for tables
router.get("/", getAllTickets);
router.get("/:id", getTicketById);

// ==========================================
// 2. ADMIN SECURED ROUTES (Admin Only)
// ==========================================
// Protect all following routes with verifyJWT and isAdmin
router.use("/admin", verifyJWT, isAdmin);

// Level 1: Category Management
router.post("/admin/categories", createCategory);
router.get("/admin/categories", getAdminCategories);
router.put("/admin/categories/:id", updateCategory);
router.delete("/admin/categories/:id", deleteCategory);

// Level 2: Subcategory Management (with Airline Logo Upload)
router.post(
  "/admin/subcategories",
  uploadAirlineLogo.single("airlineLogo"),
  createSubcategory
);
router.get("/admin/subcategories", getAdminSubcategories);
router.put(
  "/admin/subcategories/:id",
  uploadAirlineLogo.single("airlineLogo"),
  updateSubcategory
);
router.delete("/admin/subcategories/:id", deleteSubcategory);

// Level 3: Ticket Entries Management
router.post("/admin/tickets", createTicket);
router.get("/admin/tickets", getAdminTickets);
router.put("/admin/tickets/:id", updateTicket);
router.delete("/admin/tickets/:id", deleteTicket);

// Level 4: Bulk CSV Import & Template
router.get("/admin/csv-template", downloadTicketCsvTemplate);
router.post("/admin/preview-csv", uploadCsv.single("csvFile"), previewTicketCsvImport);
router.post("/admin/import-csv", executeTicketCsvImport);

export default router;
