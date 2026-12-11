import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";

// Helper: Format safe user object (never exposing passwords)
const formatSafeUser = (user) => {
  return {
    id: user._id,
    _id: user._id,
    username: user.username,
    email: user.email,
    phoneNumber: user.phoneNumber,
    city: user.city,
    isAdmin: user.isAdmin,
    profilePic: user.profilePic || {
      url: "https://www.svgrepo.com/show/355688/user-a-solid.svg",
    },
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// 1. Get Current User Profile
export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password -refreshToken");
  if (!user) {
    throw new ApiError(404, "User profile not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, formatSafeUser(user), "User profile fetched successfully"));
});

// 2. Update User Profile Details (username, email, phone, city, and optional avatar & password)
export const updateUserProfile = asyncHandler(async (req, res) => {
  const { username, email, phoneNumber, city, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Check for uniqueness if email, username or phone number is changed
  const duplicateConditions = [];
  if (email && email.toLowerCase().trim() !== user.email) {
    duplicateConditions.push({ email: email.toLowerCase().trim() });
  }
  if (username && username.toLowerCase().trim() !== user.username) {
    duplicateConditions.push({ username: username.toLowerCase().trim() });
  }
  if (phoneNumber && phoneNumber.trim() !== user.phoneNumber) {
    duplicateConditions.push({ phoneNumber: phoneNumber.trim() });
  }

  if (duplicateConditions.length > 0) {
    const existing = await User.findOne({
      _id: { $ne: user._id },
      $or: duplicateConditions,
    });

    if (existing) {
      if (email && existing.email === email.toLowerCase().trim()) {
        throw new ApiError(409, "Email is already in use by another account");
      }
      if (username && existing.username === username.toLowerCase().trim()) {
        throw new ApiError(409, "Username is already taken");
      }
      if (phoneNumber && existing.phoneNumber === phoneNumber.trim()) {
        throw new ApiError(409, "Phone number is already registered to another account");
      }
    }
  }

  // Apply updates
  if (username) user.username = username.toLowerCase().trim();
  if (email) user.email = email.toLowerCase().trim();
  if (phoneNumber) user.phoneNumber = phoneNumber.trim();
  if (city) user.city = city.trim();

  // If avatar file is attached in multipart form
  if (req.file) {
    try {
      const uploadResult = await uploadOnCloudinary(req.file.buffer, "ak_travels/profiles");
      if (uploadResult?.secure_url) {
        // Delete previous picture if exists on Cloudinary
        if (user.profilePic?.publicId) {
          await deleteFromCloudinary(user.profilePic.publicId);
        }
        user.profilePic = {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
        };
      }
    } catch (uploadError) {
      throw new ApiError(500, uploadError?.message || "Failed to upload profile picture to Cloudinary");
    }
  }

  // If password update is included in the profile form
  if (newPassword) {
    if (!currentPassword) {
      throw new ApiError(400, "Current password is required to change your password");
    }

    const isMatch = await user.isPasswordCorrect(currentPassword);
    if (!isMatch) {
      throw new ApiError(400, "Current password is incorrect");
    }

    if (newPassword.length < 8) {
      throw new ApiError(400, "New password must be at least 8 characters long");
    }

    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);

    if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      throw new ApiError(
        400,
        "New password must contain at least one uppercase, lowercase, number, and special character"
      );
    }

    user.password = newPassword;
  }

  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, formatSafeUser(user), "Profile updated successfully"));
});

// 3. Update Profile Avatar Only
export const updateUserAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please provide an image file to update avatar");
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const uploadResult = await uploadOnCloudinary(req.file.buffer, "ak_travels/profiles");
  if (!uploadResult?.secure_url) {
    throw new ApiError(500, "Failed to upload image to Cloudinary");
  }

  // Delete previous Cloudinary image
  if (user.profilePic?.publicId) {
    await deleteFromCloudinary(user.profilePic.publicId);
  }

  user.profilePic = {
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
  };

  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, formatSafeUser(user), "Profile picture updated successfully"));
});

// 4. Change Password Only
export const changeUserPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, "Both current password and new password are required");
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isMatch = await user.isPasswordCorrect(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, "Current password is incorrect");
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters long");
  }

  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);

  if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
    throw new ApiError(
      400,
      "New password must contain at least one uppercase, lowercase, number, and special character"
    );
  }

  user.password = newPassword;
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, formatSafeUser(user), "Password changed successfully"));
});
