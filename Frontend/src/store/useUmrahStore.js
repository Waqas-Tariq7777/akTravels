import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

const initialFilters = {
  search: "",
  sector: "ALL",
  airline: "ALL",
  duration: "All",
  travelDate: "Any",
  sort: "nearest_date",
};

export const useUmrahStore = create((set, get) => ({
  // Data States
  groups: [],
  pagination: { total: 0, page: 1, limit: 100, totalPages: 1 },
  loading: false,
  error: null,

  // Stats State
  stats: {
    totalUmrahFlights: 0,
    totalAvailablePackages: 0,
    totalActiveGroups: 0,
    totalAvailableSeats: 0,
    groupWisePackageCounts: [],
    sectorBreakdown: [],
    airlineBreakdown: [],
  },
  loadingStats: false,

  // Supporting Collections (Fetched from DB)
  airlines: [],
  hotels: [],
  flights: [],
  loadingMetadata: false,
  _metadataPromise: null,

  // Active UI Filters
  filters: { ...initialFilters },

  setFilter: (key, value) => {
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    }));
  },

  resetFilters: () => {
    set({ filters: { ...initialFilters } });
    get().fetchAdminGroups();
  },

  // ================= 1. FETCH DASHBOARD STATS =================
  fetchStats: async () => {
    set({ loadingStats: true });
    try {
      const res = await axios.get(`${baseUrl}/api/v1/umrah/admin/stats`);
      const data = res.data?.data || {};
      set({ stats: data, loadingStats: false });
      return data;
    } catch (err) {
      console.error("Failed to fetch Umrah stats:", err);
      set({ loadingStats: false });
      return null;
    }
  },

  // ================= 2A. FETCH PUBLIC UMRAH GROUPS (Customer Facing) =================
  fetchPublicGroups: async (customParams = {}) => {
    set({ loading: true, error: null });
    const currentFilters = get().filters;
    const params = {
      limit: 100,
      ...customParams,
    };

    if (currentFilters.search?.trim()) params.search = currentFilters.search.trim();
    if (currentFilters.sector && currentFilters.sector !== "ALL") params.sector = currentFilters.sector;
    if (currentFilters.airline && currentFilters.airline !== "ALL") params.airline = currentFilters.airline;
    if (currentFilters.duration && currentFilters.duration !== "All") params.duration = currentFilters.duration;
    if (currentFilters.travelDate && currentFilters.travelDate !== "Any") params.travelDate = currentFilters.travelDate;
    if (currentFilters.sort) params.sort = currentFilters.sort;

    try {
      const res = await axios.get(`${baseUrl}/api/v1/umrah/groups`, { params });
      const data = res.data?.data || {};
      set({
        groups: data.groups || [],
        pagination: data.pagination || { total: 0, page: 1, limit: 100, totalPages: 1 },
        loading: false,
      });
      return data.groups || [];
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load Umrah packages";
      set({ loading: false, error: msg });
      return [];
    }
  },

  // ================= 2B. FETCH PUBLIC METADATA (Airlines, Hotels) WITH CACHING =================
  fetchPublicMetadata: async (force = false) => {
    const state = get();
    if (!force && state.airlines?.length > 0 && state.hotels?.length > 0) {
      return { airlines: state.airlines, hotels: state.hotels };
    }
    if (!force && state._metadataPromise) {
      return state._metadataPromise;
    }

    set({ loadingMetadata: true });
    const metadataPromise = (async () => {
      try {
        const [airlinesRes, hotelsRes] = await Promise.all([
          axios.get(`${baseUrl}/api/v1/umrah/airlines?limit=100`),
          axios.get(`${baseUrl}/api/v1/umrah/hotels?limit=100`),
        ]);

        const rawAirlines = airlinesRes.data?.data;
        const airlines = Array.isArray(rawAirlines) ? rawAirlines : (rawAirlines?.airlines || []);

        const rawHotels = hotelsRes.data?.data;
        const hotels = Array.isArray(rawHotels) ? rawHotels : (rawHotels?.hotels || []);

        set({
          airlines,
          hotels,
          loadingMetadata: false,
          _metadataPromise: null,
        });
        return { airlines, hotels };
      } catch (err) {
        console.error("Failed to load public Umrah metadata:", err);
        set({ loadingMetadata: false, _metadataPromise: null });
        return { airlines: [], hotels: [] };
      }
    })();

    set({ _metadataPromise: metadataPromise });
    return metadataPromise;
  },

  // ================= 2. FETCH ADMIN GROUPS WITH DYNAMIC FILTERS =================
  fetchAdminGroups: async (customParams = {}) => {
    set({ loading: true, error: null });
    const currentFilters = get().filters;
    const params = {
      limit: 100,
      ...customParams,
    };

    if (currentFilters.search?.trim()) params.search = currentFilters.search.trim();
    if (currentFilters.sector && currentFilters.sector !== "ALL") params.sector = currentFilters.sector;
    if (currentFilters.airline && currentFilters.airline !== "ALL") params.airline = currentFilters.airline;
    if (currentFilters.duration && currentFilters.duration !== "All") params.duration = currentFilters.duration;
    if (currentFilters.travelDate && currentFilters.travelDate !== "Any") params.travelDate = currentFilters.travelDate;
    if (currentFilters.sort) params.sort = currentFilters.sort;

    try {
      const res = await axios.get(`${baseUrl}/api/v1/umrah/admin/groups`, { params });
      const data = res.data?.data || {};
      set({
        groups: data.groups || [],
        pagination: data.pagination || { total: 0, page: 1, limit: 100, totalPages: 1 },
        loading: false,
      });
      return data.groups || [];
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load Umrah groups";
      set({ loading: false, error: msg });
      return [];
    }
  },

  // ================= 3. FETCH METADATA (Airlines, Hotels, Flights) =================
  fetchMetadata: async () => {
    set({ loadingMetadata: true });
    try {
      const [airlinesRes, hotelsRes, flightsRes] = await Promise.all([
        axios.get(`${baseUrl}/api/v1/umrah/admin/airlines?limit=100`),
        axios.get(`${baseUrl}/api/v1/umrah/admin/hotels?limit=100`),
        axios.get(`${baseUrl}/api/v1/umrah/admin/flights?limit=100`),
      ]);

      const rawAirlines = airlinesRes.data?.data;
      const airlines = Array.isArray(rawAirlines) ? rawAirlines : (rawAirlines?.airlines || []);

      const rawHotels = hotelsRes.data?.data;
      const hotels = Array.isArray(rawHotels) ? rawHotels : (rawHotels?.hotels || []);

      const rawFlights = flightsRes.data?.data;
      const flights = Array.isArray(rawFlights) ? rawFlights : (rawFlights?.flights || []);

      set({
        airlines,
        hotels,
        flights,
        loadingMetadata: false,
      });
    } catch (err) {
      console.error("Failed to load Umrah metadata:", err);
      set({ loadingMetadata: false });
    }
  },

  // ================= 4. GROUP CRUD =================
  createGroup: async (groupData) => {
    try {
      const res = await axios.post(`${baseUrl}/api/v1/umrah/admin/groups`, groupData);
      toast.success(res.data?.message || "Umrah group created successfully");
      await Promise.all([get().fetchAdminGroups(), get().fetchStats()]);
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create Umrah group";
      toast.error(msg);
      throw err;
    }
  },

  updateGroup: async (id, groupData) => {
    try {
      const res = await axios.put(`${baseUrl}/api/v1/umrah/admin/groups/${id}`, groupData);
      toast.success(res.data?.message || "Umrah group updated successfully");
      await get().fetchAdminGroups();
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update Umrah group";
      toast.error(msg);
      throw err;
    }
  },

  updateFlight: async (id, flightData) => {
    try {
      const res = await axios.put(`${baseUrl}/api/v1/umrah/admin/flights/${id}`, flightData);
      return res.data?.data;
    } catch (err) {
      console.error("Failed to update flight:", err);
      throw err;
    }
  },

  updateGroupStatus: async (id, status, isAvailable) => {
    try {
      const payload = {};
      if (status !== undefined) payload.status = status;
      if (isAvailable !== undefined) payload.isAvailable = isAvailable;

      const res = await axios.patch(`${baseUrl}/api/v1/umrah/admin/groups/${id}/status`, payload);
      toast.success(res.data?.message || "Status updated");
      set((state) => ({
        groups: state.groups.map((g) =>
          g._id === id ? { ...g, ...payload } : g
        ),
      }));
      get().fetchStats();
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update status";
      toast.error(msg);
      throw err;
    }
  },

  deleteGroup: async (id) => {
    try {
      const res = await axios.delete(`${baseUrl}/api/v1/umrah/admin/groups/${id}`);
      toast.success(res.data?.message || "Umrah group deleted successfully");
      set((state) => ({
        groups: state.groups.filter((g) => g._id !== id),
      }));
      get().fetchStats();
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete Umrah group";
      toast.error(msg);
      throw err;
    }
  },

  // ================= 5. PACKAGE & PRICING CRUD =================
  createPackage: async (packageData) => {
    try {
      const res = await axios.post(`${baseUrl}/api/v1/umrah/admin/packages`, packageData);
      toast.success(res.data?.message || "Package added successfully");
      await Promise.all([get().fetchAdminGroups(), get().fetchStats()]);
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to add package";
      toast.error(msg);
      throw err;
    }
  },

  updatePackage: async (id, packageData) => {
    try {
      const res = await axios.put(`${baseUrl}/api/v1/umrah/admin/packages/${id}`, packageData);
      toast.success(res.data?.message || "Package updated successfully");
      await get().fetchAdminGroups();
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update package";
      toast.error(msg);
      throw err;
    }
  },

  updatePackagePricing: async (packageId, pricingData) => {
    try {
      const res = await axios.patch(
        `${baseUrl}/api/v1/umrah/admin/packages/${packageId}/pricing`,
        pricingData
      );
      toast.success(res.data?.message || "Package pricing updated successfully");
      await get().fetchAdminGroups();
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update pricing";
      toast.error(msg);
      throw err;
    }
  },

  togglePackageAvailability: async (packageId, isAvailable) => {
    try {
      const res = await axios.patch(
        `${baseUrl}/api/v1/umrah/admin/packages/${packageId}/availability`,
        { isAvailable }
      );
      toast.success(res.data?.message || "Package availability changed");
      await get().fetchAdminGroups();
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to toggle package";
      toast.error(msg);
      throw err;
    }
  },

  deletePackage: async (packageId) => {
    try {
      const res = await axios.delete(`${baseUrl}/api/v1/umrah/admin/packages/${packageId}`);
      toast.success(res.data?.message || "Package deleted successfully");
      await Promise.all([get().fetchAdminGroups(), get().fetchStats()]);
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete package";
      toast.error(msg);
      throw err;
    }
  },

  // ================= 6. HOTEL & AIRLINE OPERATIONS =================
  createHotel: async (hotelData) => {
    try {
      const res = await axios.post(`${baseUrl}/api/v1/umrah/admin/hotels`, hotelData);
      toast.success(res.data?.message || "Hotel created successfully");
      await get().fetchMetadata();
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create hotel";
      toast.error(msg);
      throw err;
    }
  },

  updateHotel: async (id, hotelData) => {
    try {
      const res = await axios.put(`${baseUrl}/api/v1/umrah/admin/hotels/${id}`, hotelData);
      toast.success(res.data?.message || "Hotel updated successfully");
      await Promise.all([get().fetchMetadata(), get().fetchAdminGroups()]);
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update hotel";
      toast.error(msg);
      throw err;
    }
  },

  deleteHotel: async (id) => {
    try {
      const res = await axios.delete(`${baseUrl}/api/v1/umrah/admin/hotels/${id}`);
      toast.success(res.data?.message || "Hotel deleted successfully");
      await Promise.all([get().fetchMetadata(), get().fetchAdminGroups(), get().fetchStats()]);
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete hotel";
      toast.error(msg);
      throw err;
    }
  },

  createAirline: async (formData) => {
    try {
      const res = await axios.post(`${baseUrl}/api/v1/umrah/admin/airlines`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(res.data?.message || "Airline created successfully");
      await Promise.all([get().fetchMetadata(), get().fetchAdminGroups(), get().fetchStats()]);
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create airline";
      toast.error(msg);
      throw err;
    }
  },

  updateAirline: async (id, formData) => {
    try {
      const res = await axios.put(`${baseUrl}/api/v1/umrah/admin/airlines/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(res.data?.message || "Airline updated successfully");
      await Promise.all([get().fetchMetadata(), get().fetchAdminGroups(), get().fetchStats()]);
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update airline";
      toast.error(msg);
      throw err;
    }
  },

  deleteAirline: async (id) => {
    try {
      const res = await axios.delete(`${baseUrl}/api/v1/umrah/admin/airlines/${id}`);
      toast.success(res.data?.message || "Airline deleted successfully");
      await Promise.all([get().fetchMetadata(), get().fetchAdminGroups(), get().fetchStats()]);
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete airline";
      toast.error(msg);
      throw err;
    }
  },

  // ================= 7. CSV IMPORT OPERATIONS =================
  downloadCsvTemplate: async () => {
    try {
      const res = await axios.get(`${baseUrl}/api/v1/umrah/admin/csv-template`, {
        responseType: "blob",
      });
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "umrah_packages_template.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("CSV template downloaded successfully");
    } catch (err) {
      console.error("Failed to download CSV template:", err);
      toast.error("Failed to download CSV template");
    }
  },

  previewCsvImport: async (file) => {
    try {
      const formData = new FormData();
      formData.append("csvFile", file);

      const res = await axios.post(
        `${baseUrl}/api/v1/umrah/admin/preview-csv`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to validate CSV file";
      toast.error(msg);
      throw err;
    }
  },

  executeCsvImport: async (validRecords) => {
    try {
      const res = await axios.post(`${baseUrl}/api/v1/umrah/admin/import-csv`, {
        validRecords,
      });
      toast.success(res.data?.message || "Umrah packages imported successfully!");
      await Promise.all([get().fetchAdminGroups(), get().fetchStats()]);
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to import CSV packages";
      toast.error(msg);
      throw err;
    }
  },

  // ================= 8. BULK DELETION OPERATIONS =================
  bulkDelete: async ({ groupIds = [], packageIds = [] }) => {
    try {
      const res = await axios.post(`${baseUrl}/api/v1/umrah/admin/bulk-delete`, {
        groupIds,
        packageIds,
      });
      toast.success(res.data?.message || "Selected items deleted successfully");
      await Promise.all([get().fetchAdminGroups(), get().fetchStats()]);
      return res.data?.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete selected items";
      toast.error(msg);
      throw err;
    }
  },
}));
