import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";
import { useAdminStore } from "./useAdminStore";

const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Helper: Sort tickets by createdAt descending (Newest First)
const sortTicketsNewestFirst = (tickets = []) => {
  return [...tickets].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
};

export const useTicketStore = create((set, get) => ({
  // Public Ticket States
  categories: [],
  groupedTickets: [],
  loadingPublic: false,
  _publicFetchPromise: null,

  // Admin Ticket States
  adminCategories: [],
  adminSubcategories: [],
  adminTickets: [],
  loadingTickets: false,
  isRefreshing: false,
  error: null,

  // =========================================================================
  // 1. PUBLIC TICKET ENDPOINTS
  // =========================================================================

  // Fetch public active categories
  fetchCategories: async () => {
    try {
      const res = await axios.get(`${baseUrl}/api/v1/tickets/categories`);
      const data = res.data?.data || [];
      set({ categories: data });
      return data;
    } catch (err) {
      console.error("Failed to load public ticket categories:", err);
      return [];
    }
  },

  // Fetch public grouped tickets
  fetchGroupedTickets: async () => {
    try {
      const res = await axios.get(`${baseUrl}/api/v1/tickets/grouped`);
      const data = res.data?.data || [];
      set({ groupedTickets: data });
      return data;
    } catch (err) {
      console.error("Failed to load public grouped tickets:", err);
      return [];
    }
  },

  // Fetch all public ticket data concurrently with in-flight de-duplication
  fetchPublicTicketData: async (force = false) => {
    const state = get();
    if (!force && state._publicFetchPromise) {
      return state._publicFetchPromise;
    }

    set({ loadingPublic: true, error: null });

    const fetchPromise = (async () => {
      try {
        const [catRes, groupedRes] = await Promise.all([
          axios.get(`${baseUrl}/api/v1/tickets/categories`),
          axios.get(`${baseUrl}/api/v1/tickets/grouped`),
        ]);

        const activeCategories = catRes.data?.data || [];
        const groupedData = groupedRes.data?.data || [];

        set({
          categories: activeCategories,
          groupedTickets: groupedData,
          loadingPublic: false,
          _publicFetchPromise: null,
        });

        return { categories: activeCategories, groupedTickets: groupedData };
      } catch (err) {
        console.error("Failed to fetch public group tickets data", err);
        const msg = err.response?.data?.message || "Failed to fetch ticket data";
        set({ loadingPublic: false, error: msg, _publicFetchPromise: null });
        return { categories: [], groupedTickets: [] };
      }
    })();

    set({ _publicFetchPromise: fetchPromise });
    return fetchPromise;
  },

  // =========================================================================
  // 2. ADMIN CATEGORIES
  // =========================================================================

  // Fetch admin categories
  fetchAdminCategories: async () => {
    try {
      const res = await axios.get(`${baseUrl}/api/v1/tickets/admin/categories`, {
        withCredentials: true,
      });
      const data = res.data?.data || [];
      set({ adminCategories: data });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to fetch categories";
      toast.error(msg);
      return [];
    }
  },

  // Create admin category
  createCategory: async (categoryData) => {
    try {
      const res = await axios.post(
        `${baseUrl}/api/v1/tickets/admin/categories`,
        categoryData,
        { withCredentials: true }
      );
      const newCategory = res.data?.data;
      if (newCategory) {
        set((state) => ({
          adminCategories: [newCategory, ...state.adminCategories],
        }));
      }
      toast.success(res.data?.message || "Category created successfully");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create category";
      toast.error(msg);
      throw err;
    }
  },

  // Update admin category
  updateCategory: async (id, categoryData) => {
    try {
      const res = await axios.put(
        `${baseUrl}/api/v1/tickets/admin/categories/${id}`,
        categoryData,
        { withCredentials: true }
      );
      const updated = res.data?.data;
      if (updated) {
        set((state) => ({
          adminCategories: state.adminCategories.map((c) =>
            c._id === id ? updated : c
          ),
        }));
      }
      toast.success(res.data?.message || "Category updated successfully");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update category";
      toast.error(msg);
      throw err;
    }
  },

  // Delete admin category
  deleteCategory: async (id) => {
    try {
      const res = await axios.delete(
        `${baseUrl}/api/v1/tickets/admin/categories/${id}`,
        { withCredentials: true }
      );
      set((state) => ({
        adminCategories: state.adminCategories.filter((c) => c._id !== id),
      }));
      toast.success(res.data?.message || "Category deleted successfully");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete category";
      toast.error(msg);
      throw err;
    }
  },

  // =========================================================================
  // 3. ADMIN SUBCATEGORIES
  // =========================================================================

  // Fetch admin subcategories
  fetchAdminSubcategories: async () => {
    try {
      const res = await axios.get(`${baseUrl}/api/v1/tickets/admin/subcategories`, {
        withCredentials: true,
      });
      const data = res.data?.data || [];
      set({ adminSubcategories: data });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to fetch subcategories";
      toast.error(msg);
      return [];
    }
  },

  // Create admin subcategory (Supports FormData with airlineLogo file)
  createSubcategory: async (formData) => {
    try {
      const isMultipart = formData instanceof FormData;
      const res = await axios.post(
        `${baseUrl}/api/v1/tickets/admin/subcategories`,
        formData,
        {
          withCredentials: true,
          headers: isMultipart ? { "Content-Type": "multipart/form-data" } : {},
        }
      );
      const newSub = res.data?.data;
      if (newSub) {
        set((state) => ({
          adminSubcategories: [newSub, ...state.adminSubcategories],
        }));
      }
      toast.success(res.data?.message || "Subcategory created successfully");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create subcategory";
      toast.error(msg);
      throw err;
    }
  },

  // Update admin subcategory (Supports FormData with airlineLogo file)
  updateSubcategory: async (id, formData) => {
    try {
      const isMultipart = formData instanceof FormData;
      const res = await axios.put(
        `${baseUrl}/api/v1/tickets/admin/subcategories/${id}`,
        formData,
        {
          withCredentials: true,
          headers: isMultipart ? { "Content-Type": "multipart/form-data" } : {},
        }
      );
      const updated = res.data?.data;
      if (updated) {
        set((state) => ({
          adminSubcategories: state.adminSubcategories.map((s) =>
            s._id === id ? updated : s
          ),
        }));
      }
      toast.success(res.data?.message || "Subcategory updated successfully");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update subcategory";
      toast.error(msg);
      throw err;
    }
  },

  // Delete admin subcategory
  deleteSubcategory: async (id) => {
    try {
      const res = await axios.delete(
        `${baseUrl}/api/v1/tickets/admin/subcategories/${id}`,
        { withCredentials: true }
      );
      set((state) => ({
        adminSubcategories: state.adminSubcategories.filter((s) => s._id !== id),
      }));
      toast.success(res.data?.message || "Subcategory deleted successfully");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete subcategory";
      toast.error(msg);
      throw err;
    }
  },

  // Fetch admin metadata (categories & subcategories together)
  fetchAdminMetadata: async () => {
    try {
      const [catRes, subRes] = await Promise.all([
        axios.get(`${baseUrl}/api/v1/tickets/admin/categories`, { withCredentials: true }),
        axios.get(`${baseUrl}/api/v1/tickets/admin/subcategories`, { withCredentials: true }),
      ]);
      const cats = catRes.data?.data || [];
      const subs = subRes.data?.data || [];
      set({ adminCategories: cats, adminSubcategories: subs });
      return { categories: cats, subcategories: subs };
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to fetch categories & subcategories";
      toast.error(msg);
      return { categories: [], subcategories: [] };
    }
  },

  // =========================================================================
  // 4. ADMIN TICKETS (Always sorted Newest First)
  // =========================================================================

  // Fetch admin tickets with optional filter params (limit, categoryId, subcategoryId, search)
  fetchAdminTickets: async (filterParams = {}) => {
    set({ loadingTickets: true, error: null });
    try {
      const params = { limit: 500, ...filterParams };
      const res = await axios.get(`${baseUrl}/api/v1/tickets/admin/tickets`, {
        params,
        withCredentials: true,
      });

      const rawTickets = res.data?.data?.tickets || [];
      const sorted = sortTicketsNewestFirst(rawTickets);
      set({ adminTickets: sorted, loadingTickets: false });
      return sorted;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to fetch ticket entries";
      set({ loadingTickets: false, error: msg });
      toast.error(msg);
      return [];
    }
  },

  // Real-time live search across all tickets in database
  searchLiveTickets: async (searchQuery = "") => {
    try {
      const params = { limit: 100 };
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      const res = await axios.get(`${baseUrl}/api/v1/tickets/admin/tickets`, {
        params,
        withCredentials: true,
      });
      const rawResults = res.data?.data?.tickets || [];
      return sortTicketsNewestFirst(rawResults);
    } catch (err) {
      console.error("Failed to live search tickets:", err);
      return [];
    }
  },

  // Create single ticket or batch tickets
  createTicket: async (ticketPayload) => {
    try {
      const res = await axios.post(
        `${baseUrl}/api/v1/tickets/admin/tickets`,
        ticketPayload,
        { withCredentials: true }
      );
      toast.success(res.data?.message || "Ticket entry created successfully");
      // Keep admin dashboard statistics in sync
      useAdminStore.getState().fetchAdminStats();
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to save ticket entry";
      toast.error(msg);
      throw err;
    }
  },

  // Update single ticket
  updateTicket: async (id, ticketPayload) => {
    try {
      const res = await axios.put(
        `${baseUrl}/api/v1/tickets/admin/tickets/${id}`,
        ticketPayload,
        { withCredentials: true }
      );
      toast.success(res.data?.message || "Ticket entry updated successfully");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update ticket entry";
      toast.error(msg);
      throw err;
    }
  },

  // Delete single ticket
  deleteTicket: async (id) => {
    try {
      const res = await axios.delete(
        `${baseUrl}/api/v1/tickets/admin/tickets/${id}`,
        { withCredentials: true }
      );
      set((state) => ({
        adminTickets: state.adminTickets.filter((t) => t._id !== id),
      }));
      toast.success(res.data?.message || "Ticket deleted successfully");
      // Keep admin dashboard statistics in sync
      useAdminStore.getState().fetchAdminStats();
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete ticket";
      toast.error(msg);
      throw err;
    }
  },

  // =========================================================================
  // 5. REFRESH ALL TICKET MANAGEMENT DATA
  // =========================================================================
  refreshAllTicketData: async (filterParams = {}) => {
    set({ isRefreshing: true, loadingTickets: true });
    try {
      const params = { limit: 500, ...filterParams };
      const [catRes, subRes, ticketRes] = await Promise.all([
        axios.get(`${baseUrl}/api/v1/tickets/admin/categories`, { withCredentials: true }),
        axios.get(`${baseUrl}/api/v1/tickets/admin/subcategories`, { withCredentials: true }),
        axios.get(`${baseUrl}/api/v1/tickets/admin/tickets`, { params, withCredentials: true }),
      ]);

      const cats = catRes.data?.data || [];
      const subs = subRes.data?.data || [];
      const rawTickets = ticketRes.data?.data?.tickets || [];
      const sorted = sortTicketsNewestFirst(rawTickets);

      set({
        adminCategories: cats,
        adminSubcategories: subs,
        adminTickets: sorted,
        loadingTickets: false,
        isRefreshing: false,
      });

      toast.success("Ticket management data refreshed");
      return { categories: cats, subcategories: subs, tickets: sorted };
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to refresh ticket data";
      set({ loadingTickets: false, isRefreshing: false });
      toast.error(msg);
      throw err;
    }
  },

  // =========================================================================
  // 6. UNIFIED TICKET CREATION (Multi-step category + subcategory + tickets)
  // =========================================================================
  createUnifiedTicket: async ({
    isNewCategory,
    newCategoryData,
    categoryId,
    isNewSubcategory,
    newSubcategoryData,
    airlineLogoFile,
    subcategoryId,
    tickets,
    onProgress,
  }) => {
    try {
      let finalCategoryId = categoryId;
      let finalSubcategoryId = subcategoryId;

      // 1. Create Main Category if needed
      if (isNewCategory) {
        if (onProgress) onProgress("Creating Main Category...");
        const catRes = await axios.post(
          `${baseUrl}/api/v1/tickets/admin/categories`,
          {
            name: newCategoryData.name.trim(),
            description: newCategoryData.description.trim(),
          },
          { withCredentials: true }
        );
        finalCategoryId = catRes.data?.data?._id;
        if (!finalCategoryId) throw new Error("Failed to obtain new Category ID");
      }

      // 2. Create Route Subcategory if needed
      if (isNewSubcategory) {
        if (onProgress) onProgress("Creating Route Subcategory & Uploading Logo...");
        const subFormData = new FormData();
        subFormData.append("categoryId", finalCategoryId);
        subFormData.append("name", newSubcategoryData.name.trim());
        subFormData.append("airlineName", newSubcategoryData.airlineName.trim());
        subFormData.append("tripType", newSubcategoryData.tripType || "one-way");
        subFormData.append("origin", (newSubcategoryData.origin || "").trim().toUpperCase());
        subFormData.append("destination", (newSubcategoryData.destination || "").trim().toUpperCase());
        subFormData.append("description", (newSubcategoryData.description || "").trim());

        if (airlineLogoFile) {
          subFormData.append("airlineLogo", airlineLogoFile);
        }

        const subRes = await axios.post(
          `${baseUrl}/api/v1/tickets/admin/subcategories`,
          subFormData,
          {
            headers: { "Content-Type": "multipart/form-data" },
            withCredentials: true,
          }
        );
        finalSubcategoryId = subRes.data?.data?._id;
        if (!finalSubcategoryId) throw new Error("Failed to obtain new Subcategory ID");
      }

      // 3. Create Ticket Entries (Batch)
      if (onProgress) {
        onProgress(`Creating ${tickets.length} Flight Ticket ${tickets.length === 1 ? "" : "s"}...`);
      }

      const ticketRes = await axios.post(
        `${baseUrl}/api/v1/tickets/admin/tickets`,
        {
          categoryId: finalCategoryId,
          subcategoryId: finalSubcategoryId,
          tickets,
        },
        { withCredentials: true }
      );

      toast.success(
        ticketRes.data?.message ||
          `Successfully created ${tickets.length} flight ticket${tickets.length === 1 ? "" : "s"}!`
      );

      // Refresh admin metadata & tickets and sync admin dashboard stats
      get().refreshAllTicketData();
      useAdminStore.getState().fetchAdminStats();

      return ticketRes.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to create tickets";
      toast.error(msg);
      throw err;
    }
  },

  // =========================================================================
  // 6. CSV IMPORT OPERATIONS
  // =========================================================================

  downloadTicketCsvTemplate: async () => {
    try {
      const res = await axios.get(`${baseUrl}/api/v1/tickets/admin/csv-template`, {
        responseType: "blob",
        withCredentials: true,
      });
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "tickets_import_template.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Ticket CSV template downloaded successfully");
    } catch (err) {
      console.error("Failed to download ticket CSV template:", err);
      toast.error("Failed to download ticket CSV template");
    }
  },

  previewTicketCsvImport: async (file) => {
    try {
      const formData = new FormData();
      formData.append("csvFile", file);

      const res = await axios.post(
        `${baseUrl}/api/v1/tickets/admin/preview-csv`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to validate Ticket CSV file";
      toast.error(msg);
      throw err;
    }
  },

  executeTicketCsvImport: async (validRecords) => {
    try {
      const res = await axios.post(
        `${baseUrl}/api/v1/tickets/admin/import-csv`,
        { validRecords },
        { withCredentials: true }
      );
      toast.success(res.data?.message || "Tickets imported successfully!");
      await get().refreshAllTicketData();
      useAdminStore.getState().fetchAdminStats();
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to import CSV tickets";
      toast.error(msg);
      throw err;
    }
  },
}));
