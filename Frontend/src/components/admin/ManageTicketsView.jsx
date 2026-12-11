import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineFolderPlus,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineArrowPath,
  HiOutlineMagnifyingGlass,
  HiOutlineTicket,
  HiOutlineXMark,
  HiOutlineTag,
  HiOutlineClock,
  HiOutlineArrowUpTray,
} from 'react-icons/hi2';
import { FaPlaneDeparture, FaPlaneArrival } from 'react-icons/fa6';
import { toast } from 'react-toastify';
import { useTicketStore } from '../../store/useTicketStore';

// Subcomponents & Modals
import CategoryModal from './tickets/CategoryModal';
import SubcategoryModal from './tickets/SubcategoryModal';
import TicketModal from './tickets/TicketModal';
import DeleteConfirmModal from './tickets/DeleteConfirmModal';
import UnifiedTicketCreationModal from './tickets/UnifiedTicketCreationModal';
import TicketCSVImportModal from './tickets/TicketCSVImportModal';

export default function ManageTicketsView() {
  const {
    adminCategories: categories,
    adminSubcategories: subcategories,
    adminTickets: tickets,
    loadingTickets: loading,
    isRefreshing,
    fetchAdminMetadata,
    fetchAdminTickets,
    searchLiveTickets,
    refreshAllTicketData,
    deleteCategory,
    deleteSubcategory,
    deleteTicket,
  } = useTicketStore();

  const isRefreshingRef = useRef(false);

  // Active Category & Subcategory Filter State
  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('ALL');

  // Table Search Filter State (Internal)
  const [searchQuery, setSearchQuery] = useState('');

  // Live Search (Inside Header Box) State
  const [isLiveSearchOpen, setIsLiveSearchOpen] = useState(false);
  const [liveSearchQuery, setLiveSearchQuery] = useState('');
  const [liveSearchResults, setLiveSearchResults] = useState([]);
  const [isLiveSearching, setIsLiveSearching] = useState(false);
  const [highlightedTicketId, setHighlightedTicketId] = useState(null);

  // View More / View Less Limits (10 items per page/view)
  const [visibleCategoriesCount, setVisibleCategoriesCount] = useState(10);
  const [visibleSubcategoriesCount, setVisibleSubcategoriesCount] = useState(10);

  // Unified Ticket Creation & CSV Import Modal State
  const [unifiedModalOpen, setUnifiedModalOpen] = useState(false);
  const [csvImportModalOpen, setCsvImportModalOpen] = useState(false);

  // Modal Visibility States (for Editing existing items)
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState(null);

  const [subcategoryModalOpen, setSubcategoryModalOpen] = useState(false);
  const [subcategoryToEdit, setSubcategoryToEdit] = useState(null);

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketToEdit, setTicketToEdit] = useState(null);

  // Deletion Modal State
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    type: null, // 'category' | 'subcategory' | 'ticket'
    item: null,
    isDeleting: false,
  });

  // Fetch all categories and subcategories
  const fetchMetadata = async () => {
    await fetchAdminMetadata();
  };

  // Fetch tickets with active filters (Always sorted Newest First)
  const fetchTickets = async () => {
    const params = { limit: 500 };
    if (selectedCategoryId !== 'ALL') params.categoryId = selectedCategoryId;
    if (selectedSubcategoryId !== 'ALL') params.subcategoryId = selectedSubcategoryId;
    if (searchQuery.trim()) params.search = searchQuery.trim();

    await fetchAdminTickets(params);
  };

  // Initial load
  useEffect(() => {
    fetchMetadata();
  }, []);

  // Helper handlers for Category & Subcategory changes
  const handleCategoryChange = (catId) => {
    setSelectedCategoryId(catId);
    setSelectedSubcategoryId('ALL');
  };

  const handleSubcategoryChange = (subId) => {
    setSelectedSubcategoryId(subId);
  };

  // Debounced ticket reload on search / category filter change
  useEffect(() => {
    const delay = searchQuery.trim() ? 250 : 0;
    const timer = setTimeout(() => {
      fetchTickets();
    }, delay);
    return () => clearTimeout(timer);
  }, [selectedCategoryId, selectedSubcategoryId, searchQuery]);

  // Real-time live search across all tickets in database when live search is opened (Newest First)
  useEffect(() => {
    if (!isLiveSearchOpen) return;

    let isMounted = true;
    setIsLiveSearching(true);

    const timer = setTimeout(async () => {
      try {
        const sortedResults = await searchLiveTickets(liveSearchQuery.trim());
        if (isMounted) {
          setLiveSearchResults(sortedResults);
        }
      } catch (err) {
        console.error('Failed to live search tickets', err);
      } finally {
        if (isMounted) {
          setIsLiveSearching(false);
        }
      }
    }, 200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [liveSearchQuery, isLiveSearchOpen]);

  // Matching Categories & Subcategories based on live search query
  const matchingCategories = liveSearchQuery.trim()
    ? categories.filter((c) =>
        c.name.toLowerCase().includes(liveSearchQuery.trim().toLowerCase())
      )
    : [];

  const matchingSubcategories = liveSearchQuery.trim()
    ? subcategories.filter(
        (s) =>
          s.name.toLowerCase().includes(liveSearchQuery.trim().toLowerCase()) ||
          s.airlineName.toLowerCase().includes(liveSearchQuery.trim().toLowerCase())
      )
    : [];

  // Handler for selecting a ticket from Live Search
  const handleSelectLiveTicket = (ticket) => {
    const catId = ticket.category?._id || ticket.category;
    const subId = ticket.subcategory?._id || ticket.subcategory;

    setSelectedCategoryId(catId || 'ALL');
    setSelectedSubcategoryId(subId || 'ALL');
    setSearchQuery('');
    setHighlightedTicketId(ticket._id);

    // Smoothly scroll down to the ticket row in the table
    setTimeout(() => {
      const row = document.getElementById(`ticket-row-${ticket._id}`);
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 350);

    // Auto-remove highlight after 4 seconds
    setTimeout(() => {
      setHighlightedTicketId((prev) => (prev === ticket._id ? null : prev));
    }, 4000);

    toast.info(`Selected flight ${ticket.flightNumber} (${ticket.departureAirport} → ${ticket.destinationAirport})`);
  };

  // Refresh entire data in parallel with race-condition guard (Newest First)
  const handleRefreshAll = async () => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;

    try {
      const params = { limit: 500 };
      if (selectedCategoryId !== 'ALL') params.categoryId = selectedCategoryId;
      if (selectedSubcategoryId !== 'ALL') params.subcategoryId = selectedSubcategoryId;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      await refreshAllTicketData(params);
    } catch (err) {
      // error handled in store
    } finally {
      isRefreshingRef.current = false;
    }
  };

  // Helper: Compute latest activity timestamp for a subcategory (latest ticket entry date or creation date)
  const getSubcategoryActivityTime = (sub, allTickets) => {
    const subCreated = new Date(sub.createdAt || 0).getTime();
    let maxTicketTime = 0;
    for (let i = 0; i < allTickets.length; i++) {
      const t = allTickets[i];
      if ((t.subcategory?._id || t.subcategory) === sub._id) {
        const ticketCreated = new Date(t.createdAt || 0).getTime();
        if (ticketCreated > maxTicketTime) {
          maxTicketTime = ticketCreated;
        }
      }
    }
    return Math.max(subCreated, maxTicketTime);
  };

  // Helper: Compute latest activity timestamp for a category (latest ticket, subcategory, or creation date)
  const getCategoryActivityTime = (cat, allSubcategories, allTickets) => {
    const catCreated = new Date(cat.createdAt || 0).getTime();
    let maxActivityTime = 0;
    for (let i = 0; i < allSubcategories.length; i++) {
      const s = allSubcategories[i];
      if ((s.category?._id || s.category) === cat._id) {
        const subTime = getSubcategoryActivityTime(s, allTickets);
        if (subTime > maxActivityTime) {
          maxActivityTime = subTime;
        }
      }
    }
    for (let i = 0; i < allTickets.length; i++) {
      const t = allTickets[i];
      if ((t.category?._id || t.category) === cat._id) {
        const ticketCreated = new Date(t.createdAt || 0).getTime();
        if (ticketCreated > maxActivityTime) {
          maxActivityTime = ticketCreated;
        }
      }
    }
    return Math.max(catCreated, maxActivityTime);
  };

  // Sorted Categories: Newest created and most recently updated (latest ticket/subcategory entry) first
  const sortedCategories = useMemo(() => {
    return [...categories].sort((a, b) => {
      const timeA = getCategoryActivityTime(a, subcategories, tickets);
      const timeB = getCategoryActivityTime(b, subcategories, tickets);
      return timeB - timeA;
    });
  }, [categories, subcategories, tickets]);

  // Subcategories available under currently selected category, sorted based on latest ticket entry date,
  // while keeping newly created subcategories at the top when they are the most recent
  const availableSubcategories = useMemo(() => {
    const filtered = subcategories.filter(
      (sub) => selectedCategoryId === 'ALL' || (sub.category?._id || sub.category) === selectedCategoryId
    );
    return filtered.sort((a, b) => {
      const timeA = getSubcategoryActivityTime(a, tickets);
      const timeB = getSubcategoryActivityTime(b, tickets);
      return timeB - timeA;
    });
  }, [subcategories, selectedCategoryId, tickets]);

  // Currently selected subcategory object (memoized for header/loading details)
  const currentSelectedSubcategory = useMemo(() => {
    return availableSubcategories.find((s) => s._id === selectedSubcategoryId);
  }, [availableSubcategories, selectedSubcategoryId]);

  // Handle Category Deletion
  const handleDeleteCategory = (cat) => {
    setDeleteModalState({
      isOpen: true,
      type: 'category',
      item: cat,
      isDeleting: false,
    });
  };

  // Handle Subcategory Deletion
  const handleDeleteSubcategory = (sub) => {
    setDeleteModalState({
      isOpen: true,
      type: 'subcategory',
      item: sub,
      isDeleting: false,
    });
  };

  // Handle Ticket Deletion
  const handleDeleteTicket = (ticket) => {
    setDeleteModalState({
      isOpen: true,
      type: 'ticket',
      item: ticket,
      isDeleting: false,
    });
  };

  // Execute Confirmed Delete
  const handleConfirmDelete = async () => {
    const { type, item } = deleteModalState;
    if (!item) return;

    setDeleteModalState((prev) => ({ ...prev, isDeleting: true }));
    try {
      if (type === 'category') {
        await deleteCategory(item._id);
        if (selectedCategoryId === item._id) setSelectedCategoryId('ALL');
        await fetchMetadata();
      } else if (type === 'subcategory') {
        await deleteSubcategory(item._id);
        if (selectedSubcategoryId === item._id) setSelectedSubcategoryId('ALL');
        await fetchMetadata();
      } else if (type === 'ticket') {
        await deleteTicket(item._id);
      }

      await fetchTickets();
      setDeleteModalState({ isOpen: false, type: null, item: null, isDeleting: false });
    } catch (err) {
      setDeleteModalState((prev) => ({ ...prev, isDeleting: false }));
    }
  };

  // Format date helper (e.g. "25 Oct 2026")
  const formatDateDisplay = (dateString) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  // Format price in PKR currency
  const formatPrice = (val) => {
    if (val === undefined || val === null) return 'PKR 0';
    return `PKR ${Number(val).toLocaleString()}`;
  };

  // Helper to determine if a ticket has a valid meal number/information
  const isMealAvailable = (val) => {
    if (!val) return false;
    const str = String(val).trim().toLowerCase();
    if (['no', 'none', 'n/a', 'na', 'not available', '0', 'null', 'undefined', ''].includes(str)) {
      return false;
    }
    return true;
  };

  // Group tickets by subcategory for the structured visual layout (memoized for performance)
  // Consistently sorted Newest First (by createdAt in descending order)
  const groupedTicketsBySubcategory = useMemo(() => {
    return availableSubcategories.map((sub) => {
      const subTickets = tickets
        .filter((t) => (t.subcategory?._id || t.subcategory) === sub._id)
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      return {
        subcategory: sub,
        tickets: subTickets,
      };
    }).filter(group => {
      // If specific subcategory selected, only show that
      if (selectedSubcategoryId !== 'ALL') {
        return group.subcategory._id === selectedSubcategoryId;
      }
      // In ALL view, show groups with tickets or show when empty query
      return group.tickets.length > 0 || searchQuery === '';
    });
  }, [availableSubcategories, tickets, selectedSubcategoryId, searchQuery]);

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Quick Action Buttons */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Flight Tickets & Schedule Management</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-50 text-sky-700 border border-sky-200">
                {tickets.length} {tickets.length === 1 ? 'Flight' : 'Flights'}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Manage Main Categories, Route Subcategories with Airline Logos, and Scheduled Flight Ticket Entries.
            </p>
          </div>

          {/* Global Actions Bar: Refresh + Live Search + "New Tickets" */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Refresh button */}
            <button
              type="button"
              disabled={isRefreshing || loading}
              onClick={handleRefreshAll}
              className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 ${
                isRefreshing || loading
                  ? 'bg-slate-100 text-sky-600 border border-slate-200 cursor-not-allowed opacity-80'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-sky-600 border border-slate-200 cursor-pointer active:scale-95'
              }`}
              title="Refresh All Ticket Data"
            >
              <HiOutlineArrowPath className={`text-base ${isRefreshing || loading ? 'animate-spin text-sky-600' : ''}`} />
              <span className="hidden sm:inline">{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>

            {/* Live Search Toggle Button (Directly next to Refresh) */}
            <button
              type="button"
              onClick={() => setIsLiveSearchOpen((prev) => !prev)}
              className={`p-2 sm:px-3.5 sm:py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5 ${
                isLiveSearchOpen
                  ? 'bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-500/25 ring-2 ring-sky-500/20'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-sky-600 border border-slate-200'
              }`}
              title={isLiveSearchOpen ? "Close Live Search" : "Open Live Search"}
            >
              <HiOutlineMagnifyingGlass className="text-base" />
              <span className="hidden sm:inline">Live Search</span>
              {liveSearchResults.length > 0 && isLiveSearchOpen && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/25 text-white font-extrabold">
                  {liveSearchResults.length}
                </span>
              )}
            </button>

            {/* Import CSV Button */}
            <button
              type="button"
              onClick={() => setCsvImportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-300 text-xs font-bold transition-all cursor-pointer shadow-2xs"
              title="Bulk Import Tickets via CSV"
            >
              <HiOutlineArrowUpTray className="text-sm text-sky-600" />
              <span>Import CSV</span>
            </button>

            {/* One Unified Button: "New Tickets" */}
            <button
              type="button"
              onClick={() => setUnifiedModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-black transition-all cursor-pointer shadow-md shadow-sky-500/25 active:scale-98"
            >
              <HiOutlinePlus className="text-base" />
              <span>New Tickets</span>
            </button>
          </div>
        </div>

        {/* Live Search Panel: Appears within the same Header Box */}
        <AnimatePresence>
          {isLiveSearchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 pt-4 border-t border-slate-100 space-y-3 overflow-hidden"
            >
              {/* Search Bar Input within same box */}
              <div className="relative">
                <HiOutlineMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-600 text-base pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={liveSearchQuery}
                  onChange={(e) => setLiveSearchQuery(e.target.value)}
                  placeholder="Type flight number, route, airline, airport or city to search & select (e.g. PK 713, ISB, DXB, Medina)..."
                  className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-sky-50/40 border border-sky-200 text-slate-800 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20 transition-all duration-150"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  {liveSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setLiveSearchQuery('')}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Clear search query"
                    >
                      <HiOutlineXMark className="text-sm" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsLiveSearchOpen(false)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer shadow-2xs"
                    title="Close live search"
                  >
                    Close
                  </button>
                </div>
              </div>

              {/* Matching Categories & Routes (Quick Record Selector Pills) */}
              {(matchingCategories.length > 0 || matchingSubcategories.length > 0) && (
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                    Quick Records:
                  </span>
                  {matchingCategories.slice(0, 3).map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => {
                        handleCategoryChange(cat._id);
                        toast.info(`Filtered to Category: ${cat.name}`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold text-xs transition-colors cursor-pointer shadow-2xs"
                    >
                      <HiOutlineTag className="text-sky-600 text-xs" />
                      <span>{cat.name}</span>
                      {!cat.isActive && (
                        <span className="text-[9px] px-1 py-0.2 rounded font-black bg-amber-100 text-amber-800">
                          Hidden
                        </span>
                      )}
                    </button>
                  ))}
                  {matchingSubcategories.slice(0, 4).map((sub) => (
                    <button
                      key={sub._id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(sub.category?._id || sub.category);
                        setSelectedSubcategoryId(sub._id);
                        toast.info(`Filtered to Route: ${sub.name} (${sub.airlineName})`);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 font-bold text-xs transition-colors cursor-pointer shadow-2xs"
                    >
                      <FaPlaneDeparture className="text-sky-600 text-[10px]" />
                      <span>{sub.name}</span>
                      <span className="text-[10px] text-slate-500 font-normal">({sub.airlineName})</span>
                      {!sub.isActive && (
                        <span className="text-[9px] px-1 py-0.2 rounded font-black bg-amber-100 text-amber-800">
                          Hidden
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Live Ticket Search Results List */}
              <div className="pt-1">
                <div className="flex items-center justify-between pb-1.5 text-[11px]">
                  <span className="font-bold text-slate-500 flex items-center gap-1.5">
                    {isLiveSearching ? (
                      <>
                        <HiOutlineArrowPath className="animate-spin text-sky-600 text-xs" />
                        <span>Searching flights...</span>
                      </>
                    ) : (
                      <span>
                        Found <strong className="text-slate-800 font-black">{liveSearchResults.length}</strong> matching flight{liveSearchResults.length === 1 ? '' : 's'}
                      </span>
                    )}
                  </span>
                  <span className="text-slate-400 hidden sm:inline">
                    Click any ticket to select and navigate in table
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                  {isLiveSearching ? (
                    <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                      <HiOutlineArrowPath className="animate-spin text-sky-600 text-base" />
                      <span>Searching tickets in real-time...</span>
                    </div>
                  ) : liveSearchResults.length > 0 ? (
                    liveSearchResults.map((t) => {
                      const isTwoWay = t.tripType === 'two-way' || !!t.returnDate;
                      return (
                        <div
                          key={t._id}
                          onClick={() => handleSelectLiveTicket(t)}
                          className="p-3 rounded-xl border border-slate-200 hover:border-sky-400 bg-white hover:bg-sky-50/50 transition-all cursor-pointer shadow-2xs hover:shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            {/* Airline Logo or Plane Icon */}
                            <div className="w-10 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 group-hover:border-sky-300">
                              {t.subcategory?.airlineLogo?.url ? (
                                <img
                                  src={t.subcategory.airlineLogo.url}
                                  alt={t.airlineName}
                                  className="max-w-full max-h-full object-contain"
                                />
                              ) : (
                                <FaPlaneDeparture className="text-sky-600 text-sm" />
                              )}
                            </div>

                            {/* Flight Details */}
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-black text-xs text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                                  {t.flightNumber}
                                </span>
                                <span className="font-extrabold text-xs text-slate-900">
                                  {t.departureAirport} &rarr; {t.destinationAirport}
                                </span>
                                <span className={`px-2 py-0.2 rounded text-[10px] font-black uppercase ${
                                  isTwoWay
                                    ? 'bg-sky-100 text-sky-800'
                                    : 'bg-slate-100 text-slate-700'
                                }`}>
                                  {isTwoWay ? 'Two Way' : 'One Way'}
                                </span>
                                {!t.isActive && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded font-black uppercase bg-amber-100 text-amber-800 border border-amber-200">
                                    Hidden
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
                                <span>{t.airlineName}</span>
                                <span>&bull;</span>
                                <span>Dep: <strong className="text-slate-700">{formatDateDisplay(t.departureDate)}</strong> {t.departureTime || ''}</span>
                                {isTwoWay && t.returnDate && (
                                  <>
                                    <span>&bull;</span>
                                    <span>Ret: <strong className="text-slate-700">{formatDateDisplay(t.returnDate)}</strong> {t.returnTime || ''}</span>
                                  </>
                                )}
                                <span>&bull;</span>
                                <span>Category: <strong className="text-slate-700">{t.category?.name || 'Assigned'}</strong></span>
                                <span>&bull;</span>
                                <span>
                                  Meal: {isMealAvailable(t.meal) ? (
                                    <strong className="text-emerald-700 font-bold">{t.meal}</strong>
                                  ) : (
                                    <strong className="text-rose-500 font-bold">No</strong>
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Price, Seats, and Select Button */}
                          <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-auto border-t sm:border-t-0 pt-2 sm:pt-0 w-full sm:w-auto">
                            <div className="text-left sm:text-right">
                              <div className="font-black text-xs text-slate-900">
                                {formatPrice(t.price)}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {t.availableSeats} seats left
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectLiveTicket(t);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs active:scale-95"
                            >
                              <span>Select Ticket</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      <span>No tickets match "{liveSearchQuery}". Try flight number (e.g. PK 713), airport (ISB, DXB), or airline.</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. LEVEL 1: Main Category Tabs Bar (UAE One Way, KSA One Way, etc.) */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <HiOutlineTag className="text-sky-600 text-sm" />
            <span>Main Categories ({sortedCategories.length})</span>
          </span>
          <span className="text-[11px] text-slate-400">
            Click a category tab to view routes and tickets
          </span>
        </div>

        {/* Categories Tab Scroll Container */}
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
          {/* "All Types" Tab */}
          <button
            type="button"
            onClick={() => handleCategoryChange('ALL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex-shrink-0 flex items-center gap-2 ${
              selectedCategoryId === 'ALL'
                ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/25'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            <span>All Types</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              selectedCategoryId === 'ALL' ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              {tickets.length}
            </span>
          </button>

          {/* Individual Category Tabs (Sorted Newest & Most Recently Updated First) */}
          {sortedCategories.slice(0, visibleCategoriesCount).map((cat) => {
            const isSelected = selectedCategoryId === cat._id;
            return (
              <div 
                key={cat._id}
                className={`group relative inline-flex items-center rounded-xl transition-all flex-shrink-0 border ${
                  isSelected
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-500/25'
                    : !cat.isActive
                      ? 'bg-amber-50/50 hover:bg-amber-50/80 text-amber-950 border-amber-200/80 hover:border-amber-300'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleCategoryChange(cat._id)}
                  className="px-3.5 py-2 text-xs font-bold cursor-pointer whitespace-nowrap flex items-center gap-2 focus:outline-none"
                >
                  <span>{cat.name}</span>
                  {!cat.isActive && (
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider ${
                      isSelected
                        ? 'bg-amber-400 text-amber-950 border border-amber-300'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}>
                      Hidden
                    </span>
                  )}
                  {cat.subcategoriesCount !== undefined && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isSelected 
                        ? 'bg-white/20 text-white' 
                        : !cat.isActive
                          ? 'bg-amber-100/80 text-amber-900'
                          : 'bg-slate-200 text-slate-600'
                    }`}>
                      {cat.subcategoriesCount}
                    </span>
                  )}
                </button>

                {/* Edit & Delete Actions on Category Tab Hover */}
                <div className="flex items-center pr-2 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCategoryToEdit(cat);
                      setCategoryModalOpen(true);
                    }}
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      isSelected 
                        ? 'hover:bg-white/20 text-white' 
                        : !cat.isActive
                          ? 'hover:bg-amber-200/60 text-amber-900'
                          : 'hover:bg-slate-200 text-slate-500'
                    }`}
                    title="Edit category"
                  >
                    <HiOutlinePencilSquare className="text-xs" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCategory(cat);
                    }}
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      isSelected 
                        ? 'bg-rose-500 hover:bg-rose-600 text-white' 
                        : 'text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200'
                    }`}
                    title="Delete category"
                  >
                    <HiOutlineTrash className="text-xs" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* View More / View Less Buttons for Categories */}
          {sortedCategories.length > 10 && (
            <div className="flex items-center gap-1.5 flex-shrink-0 ml-1">
              {visibleCategoriesCount < sortedCategories.length && (
                <button
                  type="button"
                  onClick={() => setVisibleCategoriesCount((prev) => prev + 10)}
                  className="px-3 py-2 rounded-xl text-xs font-black text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-300 transition-all cursor-pointer whitespace-nowrap shadow-2xs hover:shadow-sm"
                >
                  View More (+{Math.min(10, sortedCategories.length - visibleCategoriesCount)})
                </button>
              )}
              {visibleCategoriesCount > 10 && (
                <button
                  type="button"
                  onClick={() => setVisibleCategoriesCount(10)}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all cursor-pointer whitespace-nowrap"
                >
                  View Less
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. LEVEL 2: Subcategories Filter Bar (ISB-MED-ISB, ISB-DXB, etc.) */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <FaPlaneDeparture className="text-sky-600 text-xs" />
            <span>
              Route Subcategories ({availableSubcategories.length}) 
              {selectedCategoryId !== 'ALL' && (() => {
                const currentCat = categories.find((c) => c._id === selectedCategoryId);
                return (
                  <span className="inline-flex items-center gap-1.5 ml-1">
                    <span className="text-sky-600 font-bold">
                      — in {currentCat?.name || 'Category'}
                    </span>
                    {currentCat && !currentCat.isActive && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                        Hidden
                      </span>
                    )}
                  </span>
                );
              })()}
            </span>
          </span>

          {/* Quick filter by subcategory */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Route Filter:</span>
            <select
              value={selectedSubcategoryId}
              onChange={(e) => handleSubcategoryChange(e.target.value)}
              className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="ALL">All Routes ({availableSubcategories.length})</option>
              {availableSubcategories.map((sub) => (
                <option key={sub._id} value={sub._id}>
                  {sub.name} — {sub.airlineName} {!sub.isActive ? ' (Hidden)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Subcategories Horizontal Cards (Paginated with View More / View Less) */}
        {availableSubcategories.length > 0 ? (
          <div className="flex items-center gap-3 overflow-x-auto custom-scrollbar pb-1">
            {availableSubcategories.slice(0, visibleSubcategoriesCount).map((sub) => {
              const isSelected = selectedSubcategoryId === sub._id;
              return (
                <div
                  key={sub._id}
                  onClick={() => handleSubcategoryChange(isSelected ? 'ALL' : sub._id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer flex-shrink-0 select-none ${
                    isSelected
                      ? 'bg-sky-50/90 border-sky-400 shadow-xs ring-2 ring-sky-500/20'
                      : !sub.isActive
                        ? 'bg-amber-50/40 hover:bg-amber-50/70 border-amber-200/80 hover:border-amber-300'
                        : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Airline Logo Thumbnail */}
                  <div className="w-10 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-1 overflow-hidden flex-shrink-0">
                    {sub.airlineLogo?.url ? (
                      <img 
                        src={sub.airlineLogo.url} 
                        alt={sub.airlineName} 
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <FaPlaneDeparture className="text-sky-500 text-sm" />
                    )}
                  </div>

                  {/* Route & Airline Details */}
                  <div className="text-left pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-900 block leading-tight">
                        {sub.name}
                      </span>
                      {!sub.isActive && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                          Hidden
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium block truncate max-w-[130px]">
                      {sub.airlineName}
                    </span>
                  </div>

                  {/* Action buttons on route pill */}
                  <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSubcategoryToEdit(sub);
                        setSubcategoryModalOpen(true);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"
                      title="Edit Route Subcategory"
                    >
                      <HiOutlinePencilSquare className="text-xs" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSubcategory(sub);
                      }}
                      className="p-1 rounded-md text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                      title="Delete Route Subcategory"
                    >
                      <HiOutlineTrash className="text-xs text-rose-600" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* View More / View Less Buttons for Subcategories */}
            {availableSubcategories.length > 10 && (
              <div className="flex items-center gap-2 flex-shrink-0 self-center ml-1">
                {visibleSubcategoriesCount < availableSubcategories.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleSubcategoriesCount((prev) => prev + 10)}
                    className="px-3.5 py-2 rounded-xl text-xs font-black text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-300 transition-all cursor-pointer whitespace-nowrap shadow-2xs hover:shadow-sm"
                  >
                    View More (+{Math.min(10, availableSubcategories.length - visibleSubcategoriesCount)})
                  </button>
                )}
                {visibleSubcategoriesCount > 10 && (
                  <button
                    type="button"
                    onClick={() => setVisibleSubcategoriesCount(10)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all cursor-pointer whitespace-nowrap"
                  >
                    View Less
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
            <span>No subcategories created under this category yet. Click </span>
            <button
              type="button"
              onClick={() => setUnifiedModalOpen(true)}
              className="text-sky-600 font-bold hover:underline cursor-pointer"
            >
              + New Tickets
            </button>
            <span> to add one.</span>
          </div>
        )}
      </div>



      {/* 5. LEVEL 3: TICKET ENTRIES TABLES (Structured by Subcategory as in Reference Photo) */}
      <div className="space-y-6">
        {loading ? (
          /* Structured Table Skeleton with Sky Blue theme */
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 bg-gradient-to-r from-sky-50/90 via-white to-sky-50/50 border-b border-sky-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-14 h-9 rounded-lg bg-sky-100/70 border border-sky-200/50 flex items-center justify-center animate-pulse">
                  <FaPlaneDeparture className="text-sky-400 text-sm animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {currentSelectedSubcategory ? (
                      <span className="font-black text-base text-slate-900 tracking-tight">
                        {currentSelectedSubcategory.name}
                      </span>
                    ) : (
                      <div className="w-32 h-4 rounded bg-sky-100 animate-pulse" />
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200">
                      Loading Data...
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                    <span>Fetching live flight schedules...</span>
                  </div>
                </div>
              </div>
              <div className="w-24 h-7 rounded-xl bg-sky-100/60 animate-pulse hidden sm:block" />
            </div>

            {/* Table with Sky-Blue Headers & Pulsing Skeleton Rows */}
            <div className="overflow-x-auto w-full custom-scrollbar">
              <table className="min-w-[850px] w-full text-left text-xs divide-y divide-sky-100">
                <thead>
                  <tr className="border-b-2 border-sky-600 text-white text-[11px] uppercase tracking-wider font-black bg-gradient-to-r from-sky-800 via-sky-700 to-sky-800 shadow-xs">
                    <th className="py-3.5 px-4 sm:px-6">Date</th>
                    <th className="py-3.5 px-4">Flight#</th>
                    <th className="py-3.5 px-4">Origin-Destination</th>
                    <th className="py-3.5 px-4">Time</th>
                    <th className="py-3.5 px-4">Baggage</th>
                    <th className="py-3.5 px-4">Meal</th>
                    <th className="py-3.5 px-4 font-black">Price</th>
                    <th className="py-3.5 px-4">Seats</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded bg-sky-200/70" />
                          <div className="w-24 h-3.5 rounded bg-slate-200" />
                        </div>
                      </td>
                      <td className="py-4 px-4"><div className="w-16 h-3.5 rounded bg-slate-200" /></td>
                      <td className="py-4 px-4"><div className="w-28 h-3.5 rounded bg-slate-200" /></td>
                      <td className="py-4 px-4"><div className="w-20 h-3.5 rounded bg-slate-200" /></td>
                      <td className="py-4 px-4"><div className="w-14 h-3.5 rounded bg-slate-200" /></td>
                      <td className="py-4 px-4"><div className="w-12 h-3.5 rounded bg-slate-200" /></td>
                      <td className="py-4 px-4"><div className="w-20 h-3.5 rounded bg-sky-200" /></td>
                      <td className="py-4 px-4"><div className="w-14 h-3.5 rounded bg-slate-200" /></td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="w-16 h-7 rounded-xl bg-slate-200 ml-auto" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : groupedTicketsBySubcategory.length > 0 ? (
          groupedTicketsBySubcategory.map(({ subcategory, tickets: subTickets }) => {
            return (
              <div 
                key={subcategory._id}
                className="rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden"
              >
                {/* Subcategory Banner Heading (Airline Logo + Route Title with Sky Blue theme) */}
                <div className="px-5 py-3.5 bg-gradient-to-r from-sky-50/90 via-white to-sky-50/50 border-b border-sky-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* Airline Logo in Header */}
                    <div className="w-14 h-9 rounded-lg bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center p-1 overflow-hidden flex-shrink-0">
                      {subcategory.airlineLogo?.url ? (
                        <img 
                          src={subcategory.airlineLogo.url} 
                          alt={subcategory.airlineName} 
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <FaPlaneDeparture className="text-sky-600 text-base" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-black text-base text-slate-900 tracking-tight">
                          {subcategory.name}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          subcategory.tripType === 'two-way' 
                            ? 'bg-sky-100 text-sky-800 border border-sky-300'
                            : 'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}>
                          {subcategory.tripType === 'two-way' ? 'Two Way' : 'One Way'}
                        </span>
                        {!subcategory.isActive && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-300 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span>Disabled / Hidden</span>
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5 flex-wrap">
                        <span>{subcategory.airlineName} &bull; Category: <strong className="text-slate-800">{subcategory.category?.name || 'Assigned'}</strong></span>
                        {categories.find((c) => c._id === (subcategory.category?._id || subcategory.category))?.isActive === false && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                            Category Hidden
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Actions for this route */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(subcategory.category?._id || subcategory.category);
                        setSelectedSubcategoryId(subcategory._id);
                        setUnifiedModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <HiOutlinePlus className="text-sm" />
                      <span>New Tickets</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSubcategoryToEdit(subcategory);
                        setSubcategoryModalOpen(true);
                      }}
                      className="p-1.5 rounded-xl text-slate-500 hover:text-sky-600 hover:bg-slate-100 border border-slate-200 transition-colors"
                      title="Edit Route"
                    >
                      <HiOutlinePencilSquare className="text-sm" />
                    </button>
                  </div>
                </div>

                {/* Tickets Table (Sky Blue Theme with High Contrast & Consistent Two-Way Typography) */}
                <div className="overflow-x-auto w-full custom-scrollbar touch-pan-x">
                  <table className="min-w-[850px] w-full text-left text-xs text-slate-700 divide-y divide-sky-100">
                    <thead>
                      <tr className="border-b-2 border-sky-600 text-white text-[11px] uppercase tracking-wider font-black bg-gradient-to-r from-sky-800 via-sky-700 to-sky-800 shadow-xs">
                        <th className="py-3.5 px-4 sm:px-6">Date</th>
                        <th className="py-3.5 px-4">Flight#</th>
                        <th className="py-3.5 px-4">Origin-Destination</th>
                        <th className="py-3.5 px-4">Time</th>
                        <th className="py-3.5 px-4">Baggage</th>
                        <th className="py-3.5 px-4">Meal</th>
                        <th className="py-3.5 px-4 font-black">Price</th>
                        <th className="py-3.5 px-4">Seats</th>
                        <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {subTickets.length > 0 ? (
                        subTickets.map((ticket) => {
                          const isTwoWay = ticket.tripType === 'two-way' || !!ticket.returnDate;

                          return (
                            <tr 
                              key={ticket._id} 
                              id={`ticket-row-${ticket._id}`}
                              className={`${
                                highlightedTicketId === ticket._id 
                                  ? 'bg-sky-100/90 ring-2 ring-sky-500 shadow-md' 
                                  : 'hover:bg-sky-50/70'
                              } transition-all duration-300 group`}
                            >
                              
                              {/* Date Column (Consistent bold styling for Outbound & Return) */}
                              <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                                <div className="space-y-1.5">
                                  {/* Outbound Date */}
                                  <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                                    <FaPlaneDeparture className="text-sky-600 text-xs flex-shrink-0" />
                                    <span>{formatDateDisplay(ticket.departureDate)}</span>
                                  </div>
                                  {/* Return Date if Two Way */}
                                  {isTwoWay && ticket.returnDate && (
                                    <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                                      <FaPlaneArrival className="text-sky-600 text-xs flex-shrink-0" />
                                      <span>{formatDateDisplay(ticket.returnDate)}</span>
                                    </div>
                                  )}
                                </div>
                              </td>

                              {/* Flight# Column (Consistent bold mono styling for Outbound & Return) */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="space-y-1.5">
                                  <span className="font-extrabold text-slate-900 block font-mono text-xs">
                                    {ticket.flightNumber}
                                  </span>
                                  {isTwoWay && ticket.returnFlightNumber && (
                                    <span className="font-extrabold text-slate-900 block font-mono text-xs">
                                      {ticket.returnFlightNumber}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Origin-Destination (Consistent bold styling for Outbound & Return) */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="space-y-1.5">
                                  <span className="font-bold text-slate-900 block text-xs">
                                    {ticket.departureAirport}-{ticket.destinationAirport}
                                  </span>
                                  {isTwoWay && (
                                    <span className="font-bold text-slate-900 block text-xs">
                                      {(ticket.returnDepartureAirport || ticket.returnOriginAirport || ticket.destinationAirport)}-{(ticket.returnDestinationAirport || ticket.departureAirport)}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Time Column (Consistent bold font styling for Outbound & Return) */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="space-y-1.5">
                                  <span className="font-bold text-slate-900 block font-mono text-xs">
                                    {ticket.departureTime}-{ticket.arrivalTime}
                                  </span>
                                  {isTwoWay && ticket.returnDepartureTime && (
                                    <span className="font-bold text-slate-900 block font-mono text-xs">
                                      {ticket.returnDepartureTime}-{ticket.returnArrivalTime || 'N/A'}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Baggage Column (Clean display for One Way & Two Way) */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-50 text-sky-900 border border-sky-200 font-bold text-[11px]">
                                      {ticket.baggage}
                                    </span>
                                    {isTwoWay && <span className="text-[10px] text-slate-400 font-semibold">(Onward)</span>}
                                  </div>
                                  {isTwoWay && (
                                    <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-50 text-sky-900 border border-sky-200 font-bold text-[11px]">
                                        {ticket.returnBaggage || ticket.baggage}
                                      </span>
                                      <span className="text-[10px] text-slate-400 font-semibold">(Return)</span>
                                    </div>
                                  )}
                                </div>
                              </td>

                              {/* Meal Column */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {isMealAvailable(ticket.meal) ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                                    {ticket.meal}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-rose-50 text-rose-500 border border-rose-200/80 shadow-2xs">
                                    No
                                  </span>
                                )}
                              </td>

                              {/* Price Column */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="font-black text-sky-900 text-xs sm:text-sm">
                                  {formatPrice(ticket.price)}
                                </span>
                              </td>

                              {/* Available Seats Column */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                  ticket.availableSeats > 5 
                                    ? 'bg-emerald-50 text-emerald-700' 
                                    : ticket.availableSeats > 0 
                                      ? 'bg-amber-50 text-amber-700' 
                                      : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {ticket.availableSeats} left
                                </span>
                              </td>

                              {/* Actions Column */}
                              <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTicketToEdit(ticket);
                                      setTicketModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-xl text-slate-600 hover:text-sky-700 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 transition-colors cursor-pointer shadow-2xs"
                                    title="Edit Ticket"
                                  >
                                    <HiOutlinePencilSquare className="text-sm" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTicket(ticket)}
                                    className="inline-flex items-center justify-center p-1.5 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:border-rose-300 transition-colors cursor-pointer shadow-2xs"
                                    title="Delete Ticket"
                                  >
                                    <HiOutlineTrash className="text-sm text-rose-600" />
                                  </button>
                                </div>
                              </td>

                            </tr>
                          );
                        })
                      ) : (
                        /* Empty state inside subcategory */
                        <tr>
                          <td colSpan="9" className="py-8 text-center text-slate-400">
                            <div className="flex flex-col items-center justify-center gap-1.5 text-xs py-2">
                              <HiOutlineTicket className="text-2xl text-slate-300" />
                              <span className="font-bold text-slate-700">No scheduled flights added for <strong className="text-sky-900">{subcategory.name}</strong> yet.</span>
                              <span className="text-slate-400 text-[11px]">Click below to add the first flight tickets to this route.</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCategoryId(subcategory.category?._id || subcategory.category);
                                  setSelectedSubcategoryId(subcategory._id);
                                  setUnifiedModalOpen(true);
                                }}
                                className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold transition-colors cursor-pointer"
                              >
                                <HiOutlinePlus className="text-xs" />
                                <span>New Tickets</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

              </div>
            );
          })
        ) : (
          /* Empty Search / Filter State (Displayed ONLY after loading completes and genuinely empty) */
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-2xs">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center text-2xl mb-3 border border-sky-100">
              <HiOutlineTicket />
            </div>
            <h3 className="text-base font-black text-slate-900 tracking-tight">
              No Records Found
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery || selectedSubcategoryId !== 'ALL' || selectedCategoryId !== 'ALL'
                ? 'No tickets matched your current filter criteria. Try clearing search filters.'
                : 'No ticket records have been created in the database yet.'}
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              {(searchQuery || selectedSubcategoryId !== 'ALL' || selectedCategoryId !== 'ALL') ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSubcategoryId('ALL');
                    setSelectedCategoryId('ALL');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setUnifiedModalOpen(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <HiOutlinePlus className="text-base" />
                  <span>New Tickets</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      {/* 0. Unified Ticket Creation Modal */}
      <UnifiedTicketCreationModal
        isOpen={unifiedModalOpen}
        onClose={() => setUnifiedModalOpen(false)}
        onSuccess={async () => {
          await fetchMetadata();
          await fetchTickets();
        }}
        categories={categories}
        subcategories={subcategories}
        defaultCategoryId={selectedCategoryId !== 'ALL' ? selectedCategoryId : ''}
        defaultSubcategoryId={selectedSubcategoryId !== 'ALL' ? selectedSubcategoryId : ''}
      />

      {/* 1. Category Modal (For Editing) */}
      <CategoryModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        onSuccess={async () => {
          await fetchMetadata();
          await fetchTickets();
        }}
        categoryToEdit={categoryToEdit}
      />

      {/* 2. Subcategory Modal */}
      <SubcategoryModal
        isOpen={subcategoryModalOpen}
        onClose={() => setSubcategoryModalOpen(false)}
        onSuccess={async () => {
          await fetchMetadata();
          await fetchTickets();
        }}
        subcategoryToEdit={subcategoryToEdit}
        categories={categories}
        initialCategoryId={selectedCategoryId !== 'ALL' ? selectedCategoryId : ''}
      />

      {/* 3. Ticket Modal */}
      <TicketModal
        isOpen={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        onSuccess={async () => {
          await fetchTickets();
        }}
        ticketToEdit={ticketToEdit}
        categories={categories}
        subcategories={subcategories}
        selectedCategoryId={selectedCategoryId !== 'ALL' ? selectedCategoryId : ''}
        selectedSubcategoryId={selectedSubcategoryId !== 'ALL' ? selectedSubcategoryId : ''}
      />

      {/* 4. Cascade Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false, type: null, item: null, isDeleting: false })}
        onConfirm={handleConfirmDelete}
        title={
          deleteModalState.type === 'category'
            ? 'Delete Main Category'
            : deleteModalState.type === 'subcategory'
              ? 'Delete Route Subcategory'
              : 'Delete Flight Ticket'
        }
        itemTitle={
          deleteModalState.type === 'category'
            ? deleteModalState.item?.name
            : deleteModalState.type === 'subcategory'
              ? `${deleteModalState.item?.name} (${deleteModalState.item?.airlineName})`
              : `${deleteModalState.item?.flightNumber} (${deleteModalState.item?.departureAirport}-${deleteModalState.item?.destinationAirport})`
        }
        message={
          deleteModalState.type === 'category'
            ? `Are you sure you want to permanently delete category "${deleteModalState.item?.name}"?`
            : deleteModalState.type === 'subcategory'
              ? `Are you sure you want to delete route "${deleteModalState.item?.name}"?`
              : `Are you sure you want to delete flight ticket "${deleteModalState.item?.flightNumber}"?`
        }
        warningNote={
          deleteModalState.type === 'category'
            ? 'CRITICAL: Deleting this category will cascade-delete all its subcategories, all tickets under it, and their uploaded airline logos on Cloudinary.'
            : deleteModalState.type === 'subcategory'
              ? 'WARNING: Deleting this subcategory will cascade-delete all its scheduled tickets and remove its airline logo from Cloudinary.'
              : ''
        }
        isDeleting={deleteModalState.isDeleting}
      />

      {/* 5. Bulk Ticket CSV Import Modal */}
      <TicketCSVImportModal
        isOpen={csvImportModalOpen}
        onClose={() => setCsvImportModalOpen(false)}
      />

    </div>
  );
}
