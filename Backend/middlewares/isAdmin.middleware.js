import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";

export const isAdmin = asyncHandler(async (req, res, next) => {
    if (!req.user || !req.user.isAdmin) {
        throw new ApiError(403, "Access denied: Admin privileges required");
    }
    next();
});

export const isUser = asyncHandler(async (req, res, next) => {
    if (!req.user || req.user.isAdmin) {
        throw new ApiError(403, "Access denied: Regular user privileges required");
    }
    next();
});