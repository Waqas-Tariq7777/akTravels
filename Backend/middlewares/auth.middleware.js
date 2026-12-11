import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

export const verifyJWT = asyncHandler(async (req, _, next) => {
    try {
        const authHeader = req.header("Authorization") || req.header("authorization") || req.headers?.authorization;
        const token =
            req.cookies?.accessToken ||
            (authHeader?.startsWith("Bearer ") ? authHeader.replace(/^Bearer\s+/i, "") : authHeader);

        if (!token) {
            throw new ApiError(401, "Unauthorized request: Access token is missing");
        }

        const decodedToken = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET || "ak_travels_access_token_secret_2026_super_secure_key"
        );

        const user = await User.findById(decodedToken?._id).select("-password");

        if (!user) {
            throw new ApiError(401, "Invalid Access Token");
        }
        req.user = user;
        next();
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token");
    }
});