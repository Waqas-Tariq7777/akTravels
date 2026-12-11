import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { User } from "../models/user.model.js";
import { UserSignIn } from "../models/userSignIn.model.js";

// Session Cookie Options:
// Leaving out maxAge and expires makes cookies session-scoped.
// In development, SameSite='Lax' allows cookies across localhost ports without requiring HTTPS.
// In production, SameSite='None' requires Secure=true.
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "None" : "Lax",
    path: "/",
};

// Helper: Generate and persist access & refresh tokens
const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating tokens");
    }
};

// 1. Register Controller (Traveler accounts only — never trusts client-supplied isAdmin)
export const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password, phoneNumber, city, profilePic } = req.body;

    if (!username || !email || !password || !phoneNumber || !city) {
        throw new ApiError(400, "All fields (username, email, password, phoneNumber, city) are required");
    }

    const existedUser = await User.findOne({
        $or: [{ email: email.toLowerCase().trim() }, { username: username.toLowerCase().trim() }, { phoneNumber: phoneNumber.trim() }],
    });

    if (existedUser) {
        throw new ApiError(409, "User with this email, username, or phone number already exists");
    }

    const user = await User.create({
        username: username.toLowerCase().trim(),
        email: email.toLowerCase().trim(),
        password,
        phoneNumber: phoneNumber.trim(),
        city: city.trim(),
        isAdmin: false,
        profilePic: profilePic ? { url: profilePic } : undefined,
        lastLoginAt: new Date(),
    });

    // Record sign-in event
    await UserSignIn.create({
        user: user._id,
        signInAt: new Date(),
        ipAddress: req.ip || req.headers["x-forwarded-for"] || "",
        userAgent: req.headers["user-agent"] || "",
    }).catch((err) => console.error("Failed to log user registration sign-in:", err));

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    return res
        .status(201)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(
                201,
                {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    city: user.city,
                    isAdmin: user.isAdmin,
                    profilePic: user.profilePic,
                    joinedAt: user.createdAt,
                    accessToken,
                    refreshToken,
                },
                `${user.isAdmin ? "Admin" : "User"} registered successfully`
            )
        );
});

// 2. Login Controller (Supports both User and Admin)
export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "All fields are required");
    }

    const user = await User.findOne({
        $or: [{ email: email.toLowerCase() }, { username: email.toLowerCase() }],
    });

    if (!user) {
        throw new ApiError(400, "User not found/Incorrect Email");
    }

    const isValidPassword = await user.isPasswordCorrect(password);

    if (!isValidPassword) {
        throw new ApiError(400, "Password is Incorrect");
    }

    // Update lastLoginAt on user record
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    // Record sign-in event
    await UserSignIn.create({
        user: user._id,
        signInAt: new Date(),
        ipAddress: req.ip || req.headers["x-forwarded-for"] || "",
        userAgent: req.headers["user-agent"] || "",
    }).catch((err) => console.error("Failed to log user sign-in:", err));

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(
                200,
                {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    city: user.city,
                    isAdmin: user.isAdmin,
                    profilePic: user.profilePic,
                    joinedAt: user.createdAt,
                    accessToken,
                    refreshToken,
                },
                `${user.isAdmin ? "Admin" : "User"} logged in successfully`
            )
        );
});

// 3. Refresh Access Token Controller (20-day validity check)
export const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request: Refresh token is missing");
    }

    let decoded;
    try {
        decoded = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET || "ak_travels_refresh_token_secret_2026_super_secure_key"
        );
    } catch (error) {
        throw new ApiError(401, "Invalid or expired refresh token. Please log in again.");
    }

    const user = await User.findById(decoded?._id);

    if (!user) {
        throw new ApiError(401, "Invalid refresh token: User not found");
    }

    if (incomingRefreshToken !== user.refreshToken) {
        throw new ApiError(401, "Refresh token is expired or has been revoked");
    }

    const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshTokens(user._id);

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", newRefreshToken, cookieOptions)
        .json(
            new ApiResponse(
                200,
                {
                    accessToken,
                    refreshToken: newRefreshToken,
                },
                "Access token refreshed successfully"
            )
        );
});

// 4. Logout Controller
export const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: null,
            },
        },
        { new: true }
    );

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, {}, "Logged out successfully"));
});

// 5. Get Current User Controller
export const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});
