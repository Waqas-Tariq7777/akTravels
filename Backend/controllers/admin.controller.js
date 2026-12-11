import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { User } from "../models/user.model.js";
import { Ticket } from "../models/ticket.model.js";
import { UmrahGroup } from "../models/umrahGroup.model.js";
import { UmrahFlight } from "../models/umrahFlight.model.js";
import { UmrahPackage } from "../models/umrahPackage.model.js";
import { Contact } from "../models/contact.model.js";
import { UserSignIn } from "../models/userSignIn.model.js";
import { deleteFromCloudinary } from "../utils/cloudinary.js";
import { escapeRegex } from "../utils/escapeRegex.js";

/**
 * 1. Fetch All Users with Email Search
 * Route: GET /api/v1/admin/users?email=...
 * Access: Admin only
 * Note: Never exposes password or password hashes
 */
export const getAllUsers = asyncHandler(async (req, res) => {
    const { email, search } = req.query;
    const searchTerm = (email || search || "").trim();

    const query = {};
    if (searchTerm) {
        query.email = { $regex: escapeRegex(searchTerm), $options: "i" };
    }

    const users = await User.find(query)
        .sort({ createdAt: -1 })
        .select("-password -refreshToken")
        .lean();

    const formattedUsers = users.map((u) => ({
        id: u._id,
        _id: u._id,
        username: u.username,
        email: u.email,
        phoneNumber: u.phoneNumber,
        city: u.city,
        isAdmin: u.isAdmin,
        role: u.isAdmin ? "Super Admin" : "Traveler",
        profilePic: u.profilePic || {
            url: "https://www.svgrepo.com/show/355688/user-a-solid.svg",
        },
        createdAt: u.createdAt,
    }));

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                users: formattedUsers,
                totalUsers: formattedUsers.length,
            },
            "Users fetched successfully"
        )
    );
});

/**
 * 2. Delete User
 * Route: DELETE /api/v1/admin/users/:id
 * Access: Admin only
 */
export const deleteUser = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) {
        throw new ApiError(400, "User ID is required");
    }

    // Prevent administrators from deleting their own currently logged-in account
    if (req.user._id.toString() === id) {
        throw new ApiError(400, "You cannot delete your own administrative account");
    }

    const userToDelete = await User.findById(id);
    if (!userToDelete) {
        throw new ApiError(404, "User account not found");
    }

    // Clean up Cloudinary asset if custom profile picture exists
    if (userToDelete.profilePic?.publicId) {
        try {
            await deleteFromCloudinary(userToDelete.profilePic.publicId);
        } catch (err) {
            console.error("Cloudinary profile picture deletion error:", err);
        }
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json(
        new ApiResponse(
            200,
            { id },
            `User account "${userToDelete.username}" deleted successfully`
        )
    );
});

/**
 * 3. Secure Password Reset by Administrator
 * Route: PATCH /api/v1/admin/users/:id/reset-password
 * Access: Admin only
 */
export const resetUserPassword = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const rawPassword = req.body.newPassword ?? req.body.password;
    const rawConfirm = req.body.confirmPassword;

    const password = typeof rawPassword === "string" ? rawPassword.trim() : rawPassword;
    const confirmPassword = typeof rawConfirm === "string" ? rawConfirm.trim() : rawConfirm;

    if (!id) {
        throw new ApiError(400, "User ID is required");
    }

    if (!password || !confirmPassword) {
        throw new ApiError(400, "Both new password and confirm password are required");
    }

    if (password !== confirmPassword) {
        throw new ApiError(400, "New password and confirm password do not match");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters long");
    }

    const user = await User.findById(id);
    if (!user) {
        throw new ApiError(404, "User account not found");
    }

    // Assign new password; userSchema.pre("save") will automatically hash with bcrypt
    user.password = password;
    await user.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            { id: user._id, username: user.username },
            `Password reset successfully for user "${user.username}"`
        )
    );
});

/**
 * 4. Get Admin Dashboard Statistics
 * Route: GET /api/v1/admin/stats
 * Access: Admin only
 * Calculates real-time registration stats from the database
 */
export const getAdminStats = asyncHandler(async (req, res) => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const monthName = now.toLocaleString("en-US", { month: "long" });

    // Total non-admin users registered during the current month
    const monthlyRegisteredUsers = await User.countDocuments({
        isAdmin: { $ne: true },
        deletedAt: null,
        createdAt: {
            $gte: startOfMonth,
            $lte: endOfMonth,
        },
    });

    // Total all-time non-admin users registered
    const totalRegisteredUsers = await User.countDocuments({
        isAdmin: { $ne: true },
        deletedAt: null,
    });

    // Total active/available tickets
    const totalTickets = await Ticket.countDocuments();

    // Umrah Groups & Packages statistics
    const [totalUmrahGroups, totalUmrahFlights, totalUmrahPackages] = await Promise.all([
        UmrahGroup.countDocuments({ isAvailable: true, status: "active" }),
        UmrahFlight.countDocuments({ isActive: true }),
        UmrahPackage.countDocuments({ isAvailable: true }),
    ]);

    // Contact Messages statistics (Total, Read, Unread)
    const [totalMessages, unreadMessages] = await Promise.all([
        Contact.countDocuments(),
        Contact.countDocuments({ isRead: { $ne: true } }),
    ]);
    const readMessages = Math.max(0, totalMessages - unreadMessages);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                monthlyRegisteredUsers,
                totalRegisteredUsers,
                totalTickets,
                totalUmrahGroups,
                totalUmrahFlights,
                totalUmrahPackages,
                totalMessages,
                unreadMessages,
                readMessages,
                monthName,
                year: now.getFullYear(),
            },
            "Admin statistics fetched successfully"
        )
    );
});

/**
 * 5. Get Admin Weekly & Monthly Analytics
 * Route: GET /api/v1/admin/analytics
 * Access: Admin only
 * Provides daily breakdown for the current week (Mon-Sun) and monthly total activity
 */
export const getAdminAnalytics = asyncHandler(async (req, res) => {
    const now = new Date();

    // 1. Calculate Monday of current week
    const dayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
    const diffToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday, 0, 0, 0, 0);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6, 23, 59, 59, 999);

    // 2. Calculate current month range
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const monthName = now.toLocaleString("en-US", { month: "long" });

    // 3. Daily data for each of the 7 days of the current week (Monday to Sunday)
    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const daysData = [];

    let weekTicketsTotal = 0;
    let weekPackagesTotal = 0;
    let weekUsersTotal = 0;

    for (let i = 0; i < 7; i++) {
        const dayStart = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i, 0, 0, 0, 0);
        const dayEnd = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i, 23, 59, 59, 999);

        const isToday =
            now.getDate() === dayStart.getDate() &&
            now.getMonth() === dayStart.getMonth() &&
            now.getFullYear() === dayStart.getFullYear();

        const [ticketsCount, packagesCount, signInUserIds, registeredUserIds] = await Promise.all([
            Ticket.countDocuments({ createdAt: { $gte: dayStart, $lte: dayEnd } }),
            UmrahPackage.countDocuments({ createdAt: { $gte: dayStart, $lte: dayEnd } }),
            UserSignIn.distinct("user", { signInAt: { $gte: dayStart, $lte: dayEnd } }),
            User.distinct("_id", {
                isAdmin: { $ne: true },
                createdAt: { $gte: dayStart, $lte: dayEnd },
            }),
        ]);

        const uniqueUsersSet = new Set([
            ...signInUserIds.map((id) => id.toString()),
            ...registeredUserIds.map((id) => id.toString()),
        ]);
        const usersCount = uniqueUsersSet.size;

        weekTicketsTotal += ticketsCount;
        weekPackagesTotal += packagesCount;
        weekUsersTotal += usersCount;

        daysData.push({
            day: dayNames[i],
            date: dayStart.toLocaleDateString("en-US", { day: "2-digit", month: "short" }),
            fullDate: dayStart.toISOString().split("T")[0],
            isToday,
            isFuture: dayStart > now,
            tickets: ticketsCount,
            packages: packagesCount,
            users: usersCount,
            total: ticketsCount + packagesCount + usersCount,
        });
    }

    // 4. Monthly totals for Tickets, Umrah Packages, and Users Signed In
    const [monthTickets, monthPackages, monthSignInUserIds, monthRegisteredUserIds] = await Promise.all([
        Ticket.countDocuments({ createdAt: { $gte: startOfMonth, $lte: endOfMonth } }),
        UmrahPackage.countDocuments({ createdAt: { $gte: startOfMonth, $lte: endOfMonth } }),
        UserSignIn.distinct("user", { signInAt: { $gte: startOfMonth, $lte: endOfMonth } }),
        User.distinct("_id", {
            isAdmin: { $ne: true },
            createdAt: { $gte: startOfMonth, $lte: endOfMonth },
        }),
    ]);

    const monthUniqueUsersSet = new Set([
        ...monthSignInUserIds.map((id) => id.toString()),
        ...monthRegisteredUserIds.map((id) => id.toString()),
    ]);
    const monthUsers = monthUniqueUsersSet.size;

    // 5. All-Time totals for context
    const [allTimeTickets, allTimePackages, allTimeUsers] = await Promise.all([
        Ticket.countDocuments(),
        UmrahPackage.countDocuments(),
        User.countDocuments({ isAdmin: { $ne: true } }),
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                week: {
                    startDate: monday.toISOString(),
                    endDate: sunday.toISOString(),
                    days: daysData,
                    totals: {
                        tickets: weekTicketsTotal,
                        packages: weekPackagesTotal,
                        users: weekUsersTotal,
                        combined: weekTicketsTotal + weekPackagesTotal + weekUsersTotal,
                    },
                },
                month: {
                    monthName,
                    year: now.getFullYear(),
                    startDate: startOfMonth.toISOString(),
                    endDate: endOfMonth.toISOString(),
                    tickets: monthTickets,
                    packages: monthPackages,
                    users: monthUsers,
                    combined: monthTickets + monthPackages + monthUsers,
                },
                allTime: {
                    tickets: allTimeTickets,
                    packages: allTimePackages,
                    users: allTimeUsers,
                },
            },
            "Admin analytics fetched successfully"
        )
    );
});


