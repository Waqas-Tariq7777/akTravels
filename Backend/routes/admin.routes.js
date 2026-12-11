import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/isAdmin.middleware.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { 
  getAllUsers, 
  deleteUser, 
  resetUserPassword,
  getAdminStats,
  getAdminAnalytics
} from "../controllers/admin.controller.js";
import {
  getAdminMessages,
  markMessageAsRead,
  markAllMessagesAsRead,
  deleteAdminMessage
} from "../controllers/contact.controller.js";

const router = Router();

// Protect all admin routes with JWT verification and admin role check
router.use(verifyJWT, isAdmin);

// 1. Admin status and statistics endpoints
router.get("/stats", getAdminStats);
router.get("/analytics", getAdminAnalytics);

router.get("/dashboard", (req, res) => {
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        adminId: req.user._id,
        username: req.user.username,
        email: req.user.email,
        role: "admin",
      },
      "Hello Admin. Access granted to Admin Dashboard."
    )
  );
});

// 2. User Management Endpoints
router.route("/users")
  .get(getAllUsers);

router.route("/users/:id")
  .delete(deleteUser);

router.route("/users/:id/reset-password")
  .patch(resetUserPassword);

// 3. Message Management Endpoints (Contact Inquiries)
router.route("/messages")
  .get(getAdminMessages);

router.route("/messages/mark-all-read")
  .patch(markAllMessagesAsRead);

router.route("/messages/:id/read")
  .patch(markMessageAsRead);

router.route("/messages/:id")
  .delete(deleteAdminMessage);

export default router;
