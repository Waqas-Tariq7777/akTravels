import { asyncHandler } from "../utils/asyncHandler.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { Contact } from "../models/contact.model.js";

// Regex patterns
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Pakistani phone number format: 03XXXXXXXXX (11 digits) or +923XXXXXXXXX (13 chars)
const PAK_PHONE_REGEX = /^(\+923\d{9}|03\d{9})$/;

/**
 * Submit Contact Inquiry Form
 * Route: POST /api/v1/contact
 * Access: Regular users / Travelers only (Guests and logged-in regular users; Admins are forbidden)
 */
export const submitContact = asyncHandler(async (req, res) => {
  // If an authenticated admin tries to submit, reject with 403 Forbidden
  if (req.user && req.user.isAdmin) {
    throw new ApiError(403, "Access denied: Admins cannot submit regular user contact inquiries");
  }

  const { email, phone, message } = req.body;

  // 1. Input trimming
  const trimmedEmail = typeof email === "string" ? email.trim() : "";
  const rawPhone = typeof phone === "string" ? phone.trim() : "";
  const cleanedPhone = rawPhone.replace(/[\s-]/g, "");
  const trimmedMessage = typeof message === "string" ? message.trim() : "";

  // 2. Field-specific validations
  const fieldErrors = {};

  // Email validation
  if (!trimmedEmail) {
    fieldErrors.email = "Email address is required";
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    fieldErrors.email = "Please enter a valid email address (e.g. name@example.com)";
  }

  // Pakistani Phone validation
  if (!rawPhone) {
    fieldErrors.phone = "Phone number is required";
  } else if (!PAK_PHONE_REGEX.test(cleanedPhone)) {
    fieldErrors.phone = "Please enter a valid Pakistani phone number (e.g. 03XXXXXXXXX or +923XXXXXXXXX)";
  }

  // Message validation
  if (!trimmedMessage) {
    fieldErrors.message = "Message is required";
  } else if (trimmedMessage.length < 10) {
    fieldErrors.message = "Message must be at least 10 characters long";
  } else if (trimmedMessage.length > 2000) {
    fieldErrors.message = "Message cannot exceed 2000 characters";
  }

  // If validation errors exist, return 400 Bad Request
  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({
      statusCode: 400,
      data: null,
      message: "Please correct the errors in the form.",
      success: false,
      errors: fieldErrors,
    });
  }

  // 3. Save contact inquiry in database
  const contactEntry = await Contact.create({
    email: trimmedEmail.toLowerCase(),
    phone: cleanedPhone,
    message: trimmedMessage,
    user: req.user?._id || null,
    status: "pending",
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        id: contactEntry._id,
        email: contactEntry.email,
        phone: contactEntry.phone,
        message: contactEntry.message,
        isRead: contactEntry.isRead,
        createdAt: contactEntry.createdAt,
      },
      "Your message has been sent successfully! Our team will contact you shortly."
    )
  );
});

/**
 * Fetch All Messages for Admin
 * Route: GET /api/v1/admin/messages
 * Access: Admin only
 */
export const getAdminMessages = asyncHandler(async (req, res) => {
  const { search, isRead } = req.query;

  const query = {};

  // Optional search filter
  if (search && search.trim()) {
    const s = escapeRegex(search.trim());
    query.$or = [
      { email: { $regex: s, $options: "i" } },
      { phone: { $regex: s, $options: "i" } },
      { message: { $regex: s, $options: "i" } },
    ];
  }

  // Optional read/unread filter
  if (isRead === "true" || isRead === true) {
    query.isRead = true;
  } else if (isRead === "false" || isRead === false) {
    query.isRead = { $ne: true };
  }

  const messages = await Contact.find(query)
    .sort({ createdAt: -1 })
    .populate("user", "username email phoneNumber profilePic");

  const unreadCount = await Contact.countDocuments({ isRead: { $ne: true } });
  const totalCount = await Contact.countDocuments();

  const formattedMessages = messages.map((m) => ({
    id: m._id,
    _id: m._id,
    email: m.email,
    phone: m.phone,
    message: m.message,
    status: m.status,
    isRead: m.isRead || false,
    readAt: m.readAt || null,
    user: m.user
      ? {
          id: m.user._id,
          username: m.user.username,
          email: m.user.email,
          phoneNumber: m.user.phoneNumber,
          profilePic: m.user.profilePic,
        }
      : null,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        messages: formattedMessages,
        total: totalCount,
        unreadCount,
        filteredCount: formattedMessages.length,
      },
      "Admin contact messages fetched successfully"
    )
  );
});

/**
 * Mark Single Message As Read
 * Route: PATCH /api/v1/admin/messages/:id/read
 * Access: Admin only
 */
export const markMessageAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const message = await Contact.findById(id);
  if (!message) {
    throw new ApiError(404, "Message not found");
  }

  message.isRead = true;
  message.readAt = new Date();
  await message.save();

  const unreadCount = await Contact.countDocuments({ isRead: { $ne: true } });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        id: message._id,
        isRead: message.isRead,
        readAt: message.readAt,
        unreadCount,
      },
      "Message marked as read successfully"
    )
  );
});

/**
 * Mark All Messages As Read
 * Route: PATCH /api/v1/admin/messages/mark-all-read
 * Access: Admin only
 */
export const markAllMessagesAsRead = asyncHandler(async (req, res) => {
  await Contact.updateMany(
    { isRead: { $ne: true } },
    { $set: { isRead: true, readAt: new Date() } }
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      { unreadCount: 0 },
      "All messages marked as read successfully"
    )
  );
});

/**
 * Delete Contact Message
 * Route: DELETE /api/v1/admin/messages/:id
 * Access: Admin only
 */
export const deleteAdminMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const deletedMessage = await Contact.findByIdAndDelete(id);
  if (!deletedMessage) {
    throw new ApiError(404, "Message not found");
  }

  const unreadCount = await Contact.countDocuments({ isRead: { $ne: true } });

  return res.status(200).json(
    new ApiResponse(
      200,
      { id, unreadCount },
      "Message deleted successfully"
    )
  );
});
