import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const useAdminStore = create((set, get) => ({
  // Statistics State
  stats: {
    totalUsersCurrentMonth: 0,
    monthName: "",
    totalUsersAllTime: 0,
    totalAdmins: 0,
    totalMessages: 0,
    unreadMessages: 0,
    readMessages: 0,
  },
  loadingStats: false,

  // Analytics State
  analytics: {
    week: null,
    month: null,
    allTime: null,
  },
  loadingAnalytics: false,

  // Users Management State
  users: [],
  loadingUsers: false,
  isDeletingUser: false,
  isResettingPassword: false,
  error: null,

  // ================= FETCH ADMIN STATS =================
  fetchAdminStats: async () => {
    set({ loadingStats: true, error: null });
    try {
      const res = await axios.get(`${baseUrl}/api/v1/admin/stats`, {
        withCredentials: true,
      });
      const data = res.data?.data || {};
      set({ stats: data, loadingStats: false });
      return data;
    } catch (err) {
      console.error("Failed to load admin stats:", err);
      const msg = err.response?.data?.message || "Failed to load admin stats";
      set({ loadingStats: false, error: msg });
      return null;
    }
  },

  // ================= FETCH ADMIN ANALYTICS =================
  fetchAdminAnalytics: async () => {
    set({ loadingAnalytics: true });
    try {
      const res = await axios.get(`${baseUrl}/api/v1/admin/analytics`, {
        withCredentials: true,
      });
      const data = res.data?.data || null;
      set({ analytics: data, loadingAnalytics: false });
      return data;
    } catch (err) {
      console.error("Failed to load admin analytics:", err);
      set({ loadingAnalytics: false });
      return null;
    }
  },

  // ================= FETCH USERS =================
  fetchUsers: async (searchQuery = "") => {
    set({ loadingUsers: true, error: null });
    try {
      const res = await axios.get(`${baseUrl}/api/v1/admin/users`, {
        params: { email: searchQuery },
        withCredentials: true,
      });
      const usersList = res.data?.data?.users || [];
      set({ users: usersList, loadingUsers: false });
      return usersList;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to fetch users";
      set({ loadingUsers: false, error: msg });
      toast.error(msg);
      return [];
    }
  },

  // ================= DELETE USER =================
  deleteUser: async (userId) => {
    set({ isDeletingUser: true });
    try {
      const res = await axios.delete(`${baseUrl}/api/v1/admin/users/${userId}`, {
        withCredentials: true,
      });
      const msg = res.data?.message || "User account deleted successfully";
      
      // Update local users array
      set((state) => ({
        users: state.users.filter((u) => (u.id || u._id) !== userId),
        isDeletingUser: false,
      }));

      toast.success(msg);
      return true;
    } catch (err) {
      set({ isDeletingUser: false });
      const msg = err.response?.data?.message || "Failed to delete user account";
      toast.error(msg);
      throw err;
    }
  },

  // ================= RESET USER PASSWORD =================
  resetUserPassword: async (userId, { password, newPassword, confirmPassword }) => {
    set({ isResettingPassword: true });
    try {
      const res = await axios.patch(
        `${baseUrl}/api/v1/admin/users/${userId}/reset-password`,
        {
          password,
          newPassword,
          confirmPassword,
        },
        { withCredentials: true }
      );
      set({ isResettingPassword: false });
      const msg = res.data?.message || "Password reset successfully";
      toast.success(msg);
      return res.data;
    } catch (err) {
      set({ isResettingPassword: false });
      const msg = err.response?.data?.message || "Failed to reset password";
      toast.error(msg);
      throw err;
    }
  },
}));
