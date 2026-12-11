import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

const storedUser = localStorage.getItem("user");
let parsedUser = null;
try {
  parsedUser = storedUser ? JSON.parse(storedUser) : null;
} catch (e) {
  parsedUser = null;
}

let sessionTimerId = null;

// Global Axios Request Interceptor:
// Automatically attaches the Authorization header and withCredentials to all outgoing requests.
axios.interceptors.request.use(
  (config) => {
    config.withCredentials = true;
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored)?.accessToken : null;
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore JSON parse error
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global Axios Response Interceptor:
// Clears stale local auth state on unexpected 401 responses for authenticated sessions.
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const reqUrl = error?.config?.url || "";
    const isAuthEndpoint =
      reqUrl.includes("/auth/login") ||
      reqUrl.includes("/auth/register") ||
      reqUrl.includes("/auth/refresh-token");

    if (status === 401 && !isAuthEndpoint && localStorage.getItem("user")) {
      localStorage.removeItem("user");
      useAuthStore.setState({ user: null, isAdmin: false });
    }
    return Promise.reject(error);
  }
);

export const useAuthStore = create((set, get) => ({
  user: parsedUser,
  isAdmin: parsedUser?.isAdmin || false,
  loading: false,

  setUser: (userData) => {
    const merged = { ...get().user, ...userData };
    set({ user: merged, isAdmin: merged?.isAdmin || false });
    localStorage.setItem("user", JSON.stringify(merged));
  },

  // ================= LOGIN =================
  loginUser: async (credentials, onSuccess) => {
    set({ loading: true });
    try {
      const res = await axios.post(`${baseUrl}/api/v1/auth/login`, credentials, { withCredentials: true });
      const data = res.data?.data;

      set({ user: data, isAdmin: data?.isAdmin || false, loading: false });
      localStorage.setItem("user", JSON.stringify(data));

      toast.success(res.data?.message || (data?.isAdmin ? "Welcome back, Admin!" : "Logged in successfully!"));

      // ================= SESSION TIMER =================
      if (sessionTimerId) clearTimeout(sessionTimerId);
      sessionTimerId = setTimeout(() => {
        if (sessionTimerId) {
      clearTimeout(sessionTimerId);
      sessionTimerId = null;
    }
    set({ user: null, isAdmin: false });
        localStorage.removeItem("user");
        toast.info("Session expired. Please login again.");
        window.location.href = "/login";
      }, 20 * 24 * 60 * 60 * 1000);

      if (onSuccess) onSuccess(data);
    } catch (error) {
      set({ loading: false, user: null, isAdmin: false });

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;

      let friendlyMessage = "Login failed";
      if (typeof backendMessage === "string") {
        if (backendMessage.toLowerCase().includes("user not found"))
          friendlyMessage = "Email or username is incorrect";
        else if (backendMessage.toLowerCase().includes("password"))
          friendlyMessage = "Password is incorrect";
        else
          friendlyMessage = backendMessage;
      }

      toast.error(friendlyMessage);
    }
  },

  // ================= REGISTER =================
  registerUser: async (userData, onSuccess) => {
    set({ loading: true });
    try {
      const res = await axios.post(`${baseUrl}/api/v1/auth/register`, userData, { withCredentials: true });
      const data = res.data?.data;

      set({ loading: false });
      toast.success(res.data?.message || "Account registered successfully! Please sign in.");

      if (onSuccess) onSuccess(data);
    } catch (error) {
      set({ loading: false });

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;

      let friendlyMessage = "Registration failed";
      if (typeof backendMessage === "string") {
        if (backendMessage.toLowerCase().includes("already exists")) {
          friendlyMessage = "User with this email, username, or phone already exists";
        } else {
          friendlyMessage = backendMessage;
        }
      }

      toast.error(friendlyMessage);
    }
  },

  // ================= FETCH USER PROFILE =================
  fetchUserProfile: async () => {
    try {
      const currentUser = get().user || {};
      const token = currentUser.accessToken || (localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user"))?.accessToken : null);

      const res = await axios.get(`${baseUrl}/api/v1/user/profile`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = res.data?.data;
      if (data) {
        // Merge fetched data while preserving auth token
        const mergedUser = {
          ...currentUser,
          ...data,
          accessToken: currentUser.accessToken || token,
        };
        set({ user: mergedUser, isAdmin: mergedUser?.isAdmin || false });
        localStorage.setItem("user", JSON.stringify(mergedUser));
        return mergedUser;
      }
      return data;
    } catch (error) {
      console.warn("Could not fetch current profile:", error?.response?.data?.message || error.message);
      return null;
    }
  },

  // ================= UPDATE USER PROFILE =================
  updateUserProfile: async (formData, onSuccess) => {
    set({ loading: true });
    try {
      const isMultipart = formData instanceof FormData;
      const currentUser = get().user || {};
      const token = currentUser.accessToken || (localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user"))?.accessToken : null);

      const res = await axios.put(`${baseUrl}/api/v1/user/profile`, formData, {
        withCredentials: true,
        headers: {
          ...(isMultipart ? { "Content-Type": "multipart/form-data" } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const updatedData = res.data?.data;
      const mergedUser = {
        ...currentUser,
        ...updatedData,
        accessToken: currentUser.accessToken || token,
      };

      set({ user: mergedUser, isAdmin: mergedUser?.isAdmin || false, loading: false });
      localStorage.setItem("user", JSON.stringify(mergedUser));

      toast.success(res.data?.message || "Profile updated successfully!");
      if (onSuccess) onSuccess(mergedUser);
      return mergedUser;
    } catch (error) {
      set({ loading: false });
      const msg = error?.response?.data?.message || error?.message || "Failed to update profile";
      toast.error(msg);
      throw error;
    }
  },

  // ================= UPDATE USER AVATAR =================
  updateUserAvatar: async (file, onSuccess) => {
    set({ loading: true });
    try {
      const formData = new FormData();
      formData.append("profilePic", file);

      const currentUser = get().user || {};
      const token = currentUser.accessToken || (localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user"))?.accessToken : null);

      const res = await axios.patch(`${baseUrl}/api/v1/user/avatar`, formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const updatedData = res.data?.data;
      const mergedUser = {
        ...currentUser,
        ...updatedData,
        accessToken: currentUser.accessToken || token,
      };

      set({ user: mergedUser, isAdmin: mergedUser?.isAdmin || false, loading: false });
      localStorage.setItem("user", JSON.stringify(mergedUser));

      toast.success("Profile photo updated successfully!");
      if (onSuccess) onSuccess(mergedUser);
      return mergedUser;
    } catch (error) {
      set({ loading: false });
      const msg = error?.response?.data?.message || "Failed to update profile photo";
      toast.error(msg);
      throw error;
    }
  },

  // ================= CHANGE PASSWORD =================
  changeUserPassword: async ({ currentPassword, newPassword }, onSuccess) => {
    set({ loading: true });
    try {
      const currentUser = get().user || {};
      const token = currentUser.accessToken || (localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user"))?.accessToken : null);

      const res = await axios.put(
        `${baseUrl}/api/v1/user/change-password`,
        { currentPassword, newPassword },
        { 
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      set({ loading: false });
      toast.success(res.data?.message || "Password changed successfully!");
      if (onSuccess) onSuccess();
    } catch (error) {
      set({ loading: false });
      const msg = error?.response?.data?.message || "Failed to change password";
      toast.error(msg);
      throw error;
    }
  },


  // ================= LOGOUT =================
  logoutUser: async (onSuccess) => {
    try {
      const currentUser = get().user || {};
      const token = currentUser.accessToken || (localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user"))?.accessToken : null);

      await axios.post(
        `${baseUrl}/api/v1/auth/logout`,
        {},
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      ).catch(() => {});
    } catch (e) {
      // ignore
    }
    if (sessionTimerId) {
      clearTimeout(sessionTimerId);
      sessionTimerId = null;
    }
    set({ user: null, isAdmin: false });
    localStorage.removeItem("user");
    toast.info("Logged out successfully");
    if (onSuccess) onSuccess();
  },
}));
