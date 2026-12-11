import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { submitContact } from "../controllers/contact.controller.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = Router();

const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
  message: "Too many messages submitted. Please wait a few minutes before sending another inquiry.",
});

/**
 * Middleware: Verify request is from regular users or guests (strictly blocks authenticated admins)
 */
const verifyRegularUserOrGuest = async (req, res, next) => {
  try {
    const authHeader =
      req.header("Authorization") ||
      req.header("authorization") ||
      req.headers?.authorization;

    const token =
      req.cookies?.accessToken ||
      (authHeader?.startsWith("Bearer ")
        ? authHeader.replace(/^Bearer\s+/i, "")
        : authHeader);

    if (token) {
      try {
        const decodedToken = jwt.verify(
          token,
          process.env.ACCESS_TOKEN_SECRET || "ak_travels_access_token_secret_2026_super_secure_key"
        );

        if (decodedToken?.isAdmin) {
          return next(
            new ApiError(
              403,
              "Access denied: Admins cannot submit regular user contact inquiries"
            )
          );
        }

        if (decodedToken?._id) {
          const user = await User.findById(decodedToken._id).select("-password");
          if (user) {
            if (user.isAdmin) {
              return next(
                new ApiError(
                  403,
                  "Access denied: Admins cannot submit regular user contact inquiries"
                )
              );
            }
            req.user = user;
          }
        }
      } catch (err) {
        if (err instanceof ApiError || err?.statusCode === 403) {
          return next(err);
        }
        // Token verification failed or expired; proceed as guest
        req.user = null;
      }
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/contact
router.post("/", contactLimiter, verifyRegularUserOrGuest, submitContact);

export default router;
