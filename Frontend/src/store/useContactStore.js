import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const useContactStore = create((set, get) => ({
  // Traveler submission state
  loading: false,
  isSuccess: false,
  error: null,
  fieldErrors: {},

  // Admin messages management state
  adminMessages: [],
  unreadCount: 0,
  totalMessages: 0,
  loadingMessages: false,
  isMarkingRead: false,
  isDeletingMessage: false,
  selectedMessage: null,

  /**
   * Submit Contact Us inquiry (regular user / visitor)
   * @param {{ email: string, phone: string, message: string }} formData
   */
  submitContactMessage: async (formData) => {
    if (get().loading) return { success: false };

    set({ loading: true, error: null, fieldErrors: {}, isSuccess: false });

    try {
      const res = await axios.post(`${baseUrl}/api/v1/contact`, formData, {
        withCredentials: true,
      });

      const message =
        res.data?.message ||
        "Your message has been sent successfully! Our team will contact you shortly.";

      set({
        loading: false,
        isSuccess: true,
        error: null,
        fieldErrors: {},
      });

      toast.success(message);
      return { success: true, data: res.data?.data, message };
    } catch (err) {
      const responseData = err.response?.data;
      const statusCode = err.response?.status;
      const backendMessage =
        responseData?.message ||
        responseData?.error ||
        "Unable to send message. Please check your connection and try again.";

      const backendErrors = responseData?.errors || {};

      set({
        loading: false,
        isSuccess: false,
        error: backendMessage,
        fieldErrors: typeof backendErrors === "object" ? backendErrors : {},
      });

      if (statusCode === 403) {
        toast.error("Admins cannot submit contact inquiries. This form is for regular travelers.");
      } else if (statusCode === 400 && Object.keys(backendErrors).length > 0) {
        toast.error("Please correct the errors in the form.");
      } else {
        toast.error(backendMessage);
      }

      return {
        success: false,
        message: backendMessage,
        errors: backendErrors,
      };
    }
  },

  /**
   * Fetch all contact messages for admin
   * @param {{ search?: string, isRead?: string | boolean }} [params={}]
   */
  fetchAdminMessages: async (params = {}) => {
    set({ loadingMessages: true, error: null });
    try {
      const res = await axios.get(`${baseUrl}/api/v1/admin/messages`, {
        params,
        withCredentials: true,
      });

      const data = res.data?.data || {};
      const messages = data.messages || [];
      const unreadCount = data.unreadCount || 0;
      const totalMessages = data.total || messages.length;

      set({
        adminMessages: messages,
        unreadCount,
        totalMessages,
        loadingMessages: false,
      });

      return data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load messages";
      set({ loadingMessages: false, error: msg });
      console.error("Error loading admin messages:", err);
      return { messages: [], unreadCount: 0 };
    }
  },

  /**
   * Mark a single message as read
   * @param {string} id
   */
  markMessageAsRead: async (id) => {
    if (!id) return;

    // Optimistic local state update
    const prevMessages = get().adminMessages;
    const targetMsg = prevMessages.find((m) => (m.id || m._id) === id);
    const wasUnread = targetMsg && !targetMsg.isRead;

    if (wasUnread) {
      set({
        adminMessages: prevMessages.map((m) =>
          (m.id || m._id) === id ? { ...m, isRead: true, readAt: new Date().toISOString() } : m
        ),
        unreadCount: Math.max(0, get().unreadCount - 1),
      });
    }

    try {
      const res = await axios.patch(
        `${baseUrl}/api/v1/admin/messages/${id}/read`,
        {},
        { withCredentials: true }
      );

      const updatedData = res.data?.data;
      if (typeof updatedData?.unreadCount === "number") {
        set({ unreadCount: updatedData.unreadCount });
      }

      // Also update selectedMessage if open
      const currentSelected = get().selectedMessage;
      if (currentSelected && (currentSelected.id || currentSelected._id) === id) {
        set({
          selectedMessage: {
            ...currentSelected,
            isRead: true,
            readAt: updatedData?.readAt || new Date().toISOString(),
          },
        });
      }
    } catch (err) {
      console.error("Error marking message as read:", err);
      // Revert optimistic update on error
      if (wasUnread) {
        set({ adminMessages: prevMessages, unreadCount: get().unreadCount + 1 });
      }
    }
  },

  /**
   * Mark all messages as read
   */
  markAllMessagesAsRead: async () => {
    const prevMessages = get().adminMessages;
    set({
      adminMessages: prevMessages.map((m) => ({ ...m, isRead: true, readAt: new Date().toISOString() })),
      unreadCount: 0,
      isMarkingRead: true,
    });

    try {
      await axios.patch(
        `${baseUrl}/api/v1/admin/messages/mark-all-read`,
        {},
        { withCredentials: true }
      );
      toast.success("All messages marked as read");
      set({ isMarkingRead: false });
    } catch (err) {
      console.error("Error marking all messages as read:", err);
      set({ isMarkingRead: false, adminMessages: prevMessages });
      toast.error("Failed to mark all messages as read");
    }
  },

  /**
   * Delete a message
   * @param {string} id
   */
  deleteAdminMessage: async (id) => {
    if (!id) return;
    set({ isDeletingMessage: true });

    try {
      const res = await axios.delete(`${baseUrl}/api/v1/admin/messages/${id}`, {
        withCredentials: true,
      });

      const updatedUnread = res.data?.data?.unreadCount;

      set((state) => ({
        adminMessages: state.adminMessages.filter((m) => (m.id || m._id) !== id),
        totalMessages: Math.max(0, state.totalMessages - 1),
        unreadCount: typeof updatedUnread === "number" ? updatedUnread : state.unreadCount,
        isDeletingMessage: false,
        selectedMessage: state.selectedMessage && (state.selectedMessage.id || state.selectedMessage._id) === id ? null : state.selectedMessage,
      }));

      toast.success("Message deleted successfully");
      return true;
    } catch (err) {
      set({ isDeletingMessage: false });
      const msg = err.response?.data?.message || "Failed to delete message";
      toast.error(msg);
      return false;
    }
  },

  /**
   * Select a message for detailed viewing and auto-mark as read if unread
   * @param {object | null} message
   */
  setSelectedMessage: (message) => {
    set({ selectedMessage: message });
    if (message && !message.isRead) {
      get().markMessageAsRead(message.id || message._id);
    }
  },

  /**
   * Reset submission and error states
   */
  resetStatus: () => {
    set({ loading: false, isSuccess: false, error: null, fieldErrors: {} });
  },
}));
