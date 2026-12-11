import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineFunnel,
  HiChevronDown,
  HiChevronUp,
  HiOutlineXMark,
  HiArrowRight,
  HiOutlineArrowPath,
  HiOutlineMagnifyingGlass
} from 'react-icons/hi2';
import { 
  FaPlaneDeparture, 
  FaPlaneArrival,
  FaWhatsapp,
  FaCheck
} from 'react-icons/fa6';

import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import AnimatedFlightRadar from '../components/AnimatedFlightRadar';
import ticketBannerImg from '../assets/Images/Ticket Page Banner.jpeg';
import { useTicketStore } from '../store/useTicketStore';

// Helper: Calculate subcategory activity timestamp (latest ticket entry date or creation date)
const getSubcategoryActivityTime = (sub) => {
  const subCreated = new Date(sub.createdAt || 0).getTime();
  let maxTicket = 0;
  if (sub.tickets && sub.tickets.length > 0) {
    for (let i = 0; i < sub.tickets.length; i++) {
      const tTime = new Date(sub.tickets[i].createdAt || 0).getTime();
      if (tTime > maxTicket) maxTicket = tTime;
    }
  }
  return Math.max(subCreated, maxTicket);
};

export default function GroupTickets() {
  const {
    categories: rawCategories,
    groupedTickets: rawGroupedData,
    loadingPublic: loading,
    fetchPublicTicketData,
  } = useTicketStore();
  
  // Selected main destination/category (or 'ALL')
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Sidebar filter states
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [filterSearch, setFilterSearch] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Destination buttons expansion (View More / View Less for >3 lines)
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);
  const [hasMoreThanThreeLines, setHasMoreThanThreeLines] = useState(false);
  
  const categoriesContainerRef = useRef(null);
  const categoriesSectionRef = useRef(null);
  const scheduleSectionRef = useRef(null);

  useEffect(() => {
    fetchPublicTicketData();
  }, [fetchPublicTicketData]);

  // Sort Main Categories by Newest Created First
  const categories = useMemo(() => {
    return [...rawCategories].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [rawCategories]);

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

  // Format price helper
  const formatPrice = (val) => {
    if (val === undefined || val === null) return 'PKR 0';
    return `PKR ${Number(val).toLocaleString()}`;
  };

  // Helper to determine if meal is available
  const isMealAvailable = (val) => {
    if (!val) return false;
    const str = String(val).trim().toLowerCase();
    if (['no', 'none', 'n/a', 'na', 'not available', '0', 'null', 'undefined', ''].includes(str)) {
      return false;
    }
    return true;
  };

  // Measure if destination buttons occupy more than 3 lines (~140px height)
  useEffect(() => {
    const checkCategoryLines = () => {
      if (categoriesContainerRef.current) {
        const isOverflow = categoriesContainerRef.current.scrollHeight > 140;
        setHasMoreThanThreeLines(isOverflow);
      }
    };

    checkCategoryLines();
    window.addEventListener('resize', checkCategoryLines);
    return () => window.removeEventListener('resize', checkCategoryLines);
  }, [categories]);

  // Select up to 6 prominent categories for the glassmorphism banner overlay (Sorted Newest First)
  const displayedCategories = useMemo(() => {
    return categories.slice(0, 6);
  }, [categories]);

  // Dynamic layout class for balanced and prominent glass cards distribution in banner
  const getBannerGridClass = (count) => {
    if (count <= 1) {
      return 'flex justify-center max-w-md mx-auto w-full';
    }
    if (count === 2) {
      return 'grid grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto gap-4 sm:gap-6 w-full';
    }
    if (count === 3) {
      return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto gap-4 sm:gap-6 w-full';
    }
    if (count === 4) {
      return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto gap-4 sm:gap-5 w-full';
    }
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto gap-4 sm:gap-6 w-full';
  };

  // Extract all available subcategories in the current context, SORTED BY NEWEST ACTIVITY FIRST
  const availableSubcategories = useMemo(() => {
    const map = new Map();
    const relevantData = selectedCategory === 'ALL'
      ? rawGroupedData
      : rawGroupedData.filter((cat) => cat._id === selectedCategory);

    relevantData.forEach((cat) => {
      (cat.subcategories || []).forEach((sub) => {
        const ticketCount = (sub.tickets || []).length;
        if (ticketCount > 0) {
          const actTime = getSubcategoryActivityTime(sub);
          if (!map.has(sub.name)) {
            map.set(sub.name, {
              name: sub.name,
              count: ticketCount,
              airlineName: sub.airlineName,
              activityTime: actTime,
            });
          } else {
            const item = map.get(sub.name);
            item.count += ticketCount;
            if (actTime > item.activityTime) {
              item.activityTime = actTime;
            }
          }
        }
      });
    });

    // Sort: most recently updated by a new ticket entry first (descending timestamp)
    return Array.from(map.values()).sort((a, b) => b.activityTime - a.activityTime);
  }, [rawGroupedData, selectedCategory]);

  // Extract all available airlines in the current context
  const availableAirlines = useMemo(() => {
    const map = new Map();
    const relevantData = selectedCategory === 'ALL'
      ? rawGroupedData
      : rawGroupedData.filter((cat) => cat._id === selectedCategory);

    relevantData.forEach((cat) => {
      (cat.subcategories || []).forEach((sub) => {
        const name = sub.airlineName || 'Other Airline';
        const ticketCount = (sub.tickets || []).length;
        if (ticketCount > 0) {
          if (!map.has(name)) {
            map.set(name, {
              name,
              count: ticketCount,
              logo: sub.airlineLogo?.url || null,
            });
          } else {
            const item = map.get(name);
            item.count += ticketCount;
            if (!item.logo && sub.airlineLogo?.url) {
              item.logo = sub.airlineLogo.url;
            }
          }
        }
      });
    });

    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [rawGroupedData, selectedCategory]);

  // Filtered sidebar items when search input is typed
  const filteredSubcategoriesForSidebar = useMemo(() => {
    if (!filterSearch.trim()) return availableSubcategories;
    const q = filterSearch.toLowerCase().trim();
    return availableSubcategories.filter((s) => s.name.toLowerCase().includes(q));
  }, [availableSubcategories, filterSearch]);

  const filteredAirlinesForSidebar = useMemo(() => {
    if (!filterSearch.trim()) return availableAirlines;
    const q = filterSearch.toLowerCase().trim();
    return availableAirlines.filter((a) => a.name.toLowerCase().includes(q));
  }, [availableAirlines, filterSearch]);

  // Sidebar checkbox toggle handlers
  const toggleSubcategory = (name) => {
    setSelectedSubcategories((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const toggleAirline = (name) => {
    setSelectedAirlines((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const clearAllFilters = () => {
    setSelectedSubcategories([]);
    setSelectedAirlines([]);
    setFilterSearch('');
  };

  const activeFiltersCount = selectedSubcategories.length + selectedAirlines.length;

  // Handle selecting a destination/category from banner card or filter pills
  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    setSelectedSubcategories([]);
    setSelectedAirlines([]);
    if (scheduleSectionRef.current) {
      scheduleSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Scroll down smoothly to the Destinations section
  const handleScrollToCategories = () => {
    if (categoriesSectionRef.current) {
      categoriesSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Filter and sort grouped data consistently with Newest Items First
  const filteredGroupedData = useMemo(() => {
    // 1. Filter by category
    const baseData = selectedCategory === 'ALL'
      ? rawGroupedData
      : rawGroupedData.filter((cat) => cat._id === selectedCategory);

    // 2. Sort Main Categories newest created first
    const sortedCategories = [...baseData].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    // 3. Process subcategories and tickets
    return sortedCategories.map((categoryGroup) => {
      // Filter subcategories matching sidebar checkboxes
      const matchingSubcategories = (categoryGroup.subcategories || []).filter((sub) => {
        if (selectedSubcategories.length > 0 && !selectedSubcategories.includes(sub.name)) {
          return false;
        }
        if (selectedAirlines.length > 0 && !selectedAirlines.includes(sub.airlineName)) {
          return false;
        }
        return sub.tickets && sub.tickets.length > 0;
      });

      // Sort subcategories: most recently updated by a new ticket entry first
      const sortedSubcategories = [...matchingSubcategories].sort(
        (a, b) => getSubcategoryActivityTime(b) - getSubcategoryActivityTime(a)
      );

      // Sort tickets within each subcategory: newest added first (createdAt descending)
      const subcategoriesWithSortedTickets = sortedSubcategories.map((sub) => {
        const sortedTickets = [...(sub.tickets || [])].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        return {
          ...sub,
          tickets: sortedTickets,
        };
      });

      return {
        ...categoryGroup,
        subcategories: subcategoriesWithSortedTickets,
      };
    }).filter((catGroup) => catGroup.subcategories.length > 0);
  }, [rawGroupedData, selectedCategory, selectedSubcategories, selectedAirlines]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased selection:bg-sky-500 selection:text-white">
      {/* SEO Metadata for Group Tickets Page */}
      <SEO 
        title="Group Tickets - Verified Airline Group Departures"
        description="Explore AK Travels group flight tickets and scheduled airline group departures across UAE, USA, KSA, UK & worldwide with confirmed baggage, meals, and guaranteed seats."
        keywords="Group Tickets, Group Flight Tickets Mirpur, Bulk Flight Tickets Pakistan, UAE Group Tickets, KSA Two Way Group Tickets, USA Flight Booking Azad Kashmir, AK Travels Group Fares"
        canonicalPath="/tickets"
        noindex={false}
      />

      {/* Main Navigation Bar */}
      <Header />

      <main className="flex-1 w-full">
        {/* ============================================================== */}
        {/* 1. HERO BANNER SECTION (Heading moved upward, prominent cards) */}
        {/* ============================================================== */}
        <section 
          aria-label="Group Tickets Hero Banner"
          className="relative w-full min-h-[500px] flex flex-col justify-start items-center overflow-hidden pt-5 sm:pt-7 md:pt-8 pb-10 sm:pb-12 md:pb-14 select-none"
        >
          {/* Background Image: Ticket Page Banner */}
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <img 
              src={ticketBannerImg} 
              alt="AK Travels Group Tickets Banner" 
              className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000 ease-out"
              loading="eager"
            />
            {/* Cinematic Multistop Dark Gradients for Glassmorphism Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/60 to-slate-950/75" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/80" />
            {/* Ambient Radial Sky-Blue Glow */}
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[650px] h-[300px] bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Banner Main Content Container */}
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center w-full">
            
            {/* Banner Heading: positioned slightly upward just below header */}
            <motion.h1 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight max-w-3xl drop-shadow-md mb-4 sm:mb-6"
            >
              Group <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-400 bg-clip-text text-transparent">Tickets</span>
            </motion.h1>

            {/* Prominent Glassmorphism Category Cards (Taller, Substantial, Balanced) */}
            {loading ? (
              <div className="flex items-center justify-center gap-2.5 py-10 text-white/70 text-sm">
                <HiOutlineArrowPath className="animate-spin text-xl text-sky-400" />
                <span>Loading available flight routes...</span>
              </div>
            ) : displayedCategories.length > 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className={getBannerGridClass(displayedCategories.length)}
              >
                {displayedCategories.map((cat) => {
                  const isSelected = selectedCategory === cat._id;
                  return (
                    <motion.div
                      key={cat._id}
                      whileHover={{ y: -6, scale: 1.025 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectCategory(cat._id)}
                      className={`relative p-5 sm:p-6 rounded-2xl backdrop-blur-xl transition-all duration-300 group cursor-pointer text-left flex flex-col justify-between min-h-[175px] sm:min-h-[195px] overflow-hidden shadow-xl ${
                        isSelected
                          ? 'bg-sky-900/60 border-2 border-sky-400 shadow-sky-500/30 ring-2 ring-sky-400/20'
                          : 'bg-white/10 hover:bg-white/15 border border-white/20 hover:border-sky-400/60 shadow-black/30 hover:shadow-sky-500/20'
                      }`}
                    >
                      {/* Top Glass Shimmer Line */}
                      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-white/30 to-transparent group-hover:via-sky-400 transition-all duration-300" />

                      {/* Top Row: Icon + Badge */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-sky-300 group-hover:bg-gradient-to-tr group-hover:from-sky-500 group-hover:to-blue-600 group-hover:text-white transition-all duration-300 shadow-sm flex-shrink-0">
                          <FaPlaneDeparture className="text-lg sm:text-xl" />
                        </div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-sky-300 bg-white/10 px-2.5 py-1 rounded-full border border-white/15 backdrop-blur-sm">
                          Scheduled
                        </span>
                      </div>

                      {/* Destination Name */}
                      <div className="my-auto">
                        <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-sky-300 transition-colors tracking-tight line-clamp-2">
                          {cat.name}
                        </h3>
                      </div>

                      {/* Bottom Row */}
                      <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/10 text-xs sm:text-sm font-bold text-sky-300 group-hover:text-white transition-colors">
                        <span>{isSelected ? 'Active Filter' : 'Explore Flights'}</span>
                        {isSelected ? (
                          <FaCheck className="text-xs text-sky-400" />
                        ) : (
                          <HiArrowRight className="text-sm group-hover:translate-x-1.5 transition-transform duration-200" />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : null}

            {/* View All Destinations Button - Positioned slightly upward, fully visible */}
            {categories.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 }}
                className="mt-4 sm:mt-5 mb-1 flex items-center justify-center relative z-20"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleScrollToCategories}
                  className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full font-bold text-xs sm:text-sm text-white bg-sky-500/30 hover:bg-sky-500/40 border border-sky-400/60 hover:border-sky-300 backdrop-blur-xl shadow-lg shadow-sky-500/25 hover:shadow-sky-400/40 transition-all cursor-pointer group"
                >
                  <span>View All Destinations</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-sky-500/50 text-white font-extrabold border border-sky-400/40">
                    {categories.length}
                  </span>
                  <HiChevronDown className="text-sm group-hover:translate-y-0.5 transition-transform" />
                </motion.button>
              </motion.div>
            )}

          </div>
        </section>

        {/* ============================================================== */}
        {/* 2. DEDICATED DESTINATIONS SECTION (No "Category" in Heading)   */}
        {/* ============================================================== */}
        <section 
          ref={categoriesSectionRef}
          aria-label="Flight Destinations Filters"
          className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-8 sm:pt-10 pb-4 relative"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Heading + Description + Destination Filter Pills */}
            <div className="lg:col-span-7 xl:col-span-8 z-10">
              {/* Main Section Header with Left-Aligned "Group Tickets" and One-Line Description */}
              <div className="text-left mb-6 sm:mb-8 pb-4 border-b border-slate-200/80">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-xs font-black uppercase tracking-wider mb-2">
                  <FaPlaneDeparture className="text-xs" />
                  <span>Exclusive Airline Fares</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                  Group <span className="bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 bg-clip-text text-transparent">Tickets</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl font-medium">
                  Verified scheduled airline group flights with confirmed baggage allowance, guaranteed seat allocations, and instant booking.
                </p>
              </div>

              {/* Professional Destination Filter Section */}
              <div className="text-left mb-4">
                <h3 className="text-lg sm:text-xl font-black tracking-tight text-slate-800">
                  Popular Flight Destinations
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">
                  Quickly filter flight schedules by international destination networks
                </p>
              </div>

              {/* Destinations Pill Container (3 Lines initially, View More / View Less) */}
              <div className="relative">
                <div 
                  ref={categoriesContainerRef}
                  className={`flex flex-wrap gap-2.5 transition-all duration-300 ${
                    categoriesExpanded ? 'max-h-none' : 'max-h-[140px] overflow-hidden'
                  }`}
                >
                  {/* All Flight Routes Button */}
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('ALL')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                      selectedCategory === 'ALL'
                        ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/25 border border-sky-600'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <span>All Flight Routes</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                      selectedCategory === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {categories.length}
                    </span>
                  </button>

                  {/* Dynamic Destinations List (Sorted Newest Created First) */}
                  {categories.map((cat) => {
                    const isSelected = selectedCategory === cat._id;
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => handleSelectCategory(cat._id)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/25 border border-sky-600'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <span>{cat.name}</span>
                        {isSelected && <FaCheck className="text-[10px]" />}
                      </button>
                    );
                  })}
                </div>

                {/* View More / View Less Controls */}
                {hasMoreThanThreeLines && (
                  <div className="mt-3 flex justify-start">
                    <button
                      type="button"
                      onClick={() => setCategoriesExpanded(!categoriesExpanded)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors cursor-pointer"
                    >
                      <span>{categoriesExpanded ? 'View Less' : 'View More'}</span>
                      {categoriesExpanded ? (
                        <HiChevronUp className="text-sm" />
                      ) : (
                        <HiChevronDown className="text-sm" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Animated Airplanes & Flight Corridors */}
            <div className="hidden lg:block lg:col-span-5 xl:col-span-4 self-center w-full h-[270px] xl:h-[290px] pointer-events-none select-none">
              <AnimatedFlightRadar />
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 3. WIDER TICKET LISTINGS & REDESIGNED MODERN FILTERS PANEL     */}
        {/* ============================================================== */}
        <section 
          ref={scheduleSectionRef}
          aria-label="Group Flights Schedules"
          className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-6"
        >
          {/* Mobile Filter Toggle Button */}
          <div className="lg:hidden flex items-center justify-between bg-white p-3.5 rounded-2xl border border-sky-100 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <HiOutlineFunnel className="text-sky-600 text-base" />
              <span>Flight Filters</span>
              {activeFiltersCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-sky-600 text-white font-extrabold">
                  {activeFiltersCount}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 cursor-pointer"
            >
              <span>{mobileFilterOpen ? 'Hide Filters' : 'Show Filters'}</span>
              {mobileFilterOpen ? <HiChevronUp /> : <HiChevronDown />}
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-5 xl:gap-6 items-start">
            
            {/* ============================================================ */}
            {/* 3A. MODERNIZED SIDEBAR FILTERS (Left Column)                 */}
            {/* ============================================================ */}
            <aside 
              className={`w-full lg:w-64 xl:w-72 flex-shrink-0 space-y-5 ${
                mobileFilterOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="bg-[#eaf4fd] rounded-2xl border border-sky-200/90 shadow-md p-5 space-y-5 sticky top-24">
                
                {/* Filter Header & Clear All */}
                <div className="flex items-center justify-between pb-3.5 border-b border-sky-200/70">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shadow-xs">
                      <HiOutlineFunnel className="text-base" />
                    </div>
                    <div>
                      <h3 className="font-black text-sm text-sky-950 tracking-tight">
                        Filter Flights
                      </h3>
                      {activeFiltersCount > 0 ? (
                        <p className="text-[11px] text-sky-700 font-bold">
                          {activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''} active
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-600 font-medium">
                          Refine routes & airlines
                        </p>
                      )}
                    </div>
                  </div>

                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                    >
                      Reset All
                    </button>
                  )}
                </div>

                {/* Filter Search Input */}
                <div className="relative">
                  <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                  <input
                    type="text"
                    value={filterSearch}
                    onChange={(e) => setFilterSearch(e.target.value)}
                    placeholder="Search routes or airlines..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-white border border-sky-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 shadow-2xs transition-colors"
                  />
                  {filterSearch && (
                    <button
                      type="button"
                      onClick={() => setFilterSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                    >
                      <HiOutlineXMark />
                    </button>
                  )}
                </div>

                {/* Flight Routes Filter Group (Sorted Newest First) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-sky-950">
                      Flight Routes
                    </h4>
                    <span className="text-[11px] font-bold text-sky-800 bg-white px-2 py-0.5 rounded-full border border-sky-200 shadow-2xs">
                      {filteredSubcategoriesForSidebar.length}
                    </span>
                  </div>

                  {filteredSubcategoriesForSidebar.length > 0 ? (
                    <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-1 pr-1">
                      {filteredSubcategoriesForSidebar.map((sub) => {
                        const checked = selectedSubcategories.includes(sub.name);
                        return (
                          <label
                            key={sub.name}
                            className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer select-none text-xs group ${
                              checked 
                                ? 'bg-white text-sky-950 font-bold border border-sky-300 shadow-2xs' 
                                : 'hover:bg-white/70 text-slate-800 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSubcategory(sub.name)}
                                className="w-4 h-4 rounded-md text-sky-600 border-slate-300 focus:ring-sky-500 cursor-pointer"
                              />
                              <span className="truncate">{sub.name}</span>
                            </div>
                            <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ml-2 transition-colors ${
                              checked ? 'bg-sky-600 text-white' : 'bg-white text-sky-800 border border-sky-200/60'
                            }`}>
                              {sub.count}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic py-2 text-center">No routes match filter</p>
                  )}
                </div>

                {/* Airlines Filter Group */}
                <div className="space-y-3 pt-3 border-t border-sky-200/70">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-sky-950">
                      Airlines
                    </h4>
                    <span className="text-[11px] font-bold text-sky-800 bg-white px-2 py-0.5 rounded-full border border-sky-200 shadow-2xs">
                      {filteredAirlinesForSidebar.length}
                    </span>
                  </div>

                  {filteredAirlinesForSidebar.length > 0 ? (
                    <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-1 pr-1">
                      {filteredAirlinesForSidebar.map((airline) => {
                        const checked = selectedAirlines.includes(airline.name);
                        return (
                          <label
                            key={airline.name}
                            className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer select-none text-xs group ${
                              checked 
                                ? 'bg-white text-sky-950 font-bold border border-sky-300 shadow-2xs' 
                                : 'hover:bg-white/70 text-slate-800 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAirline(airline.name)}
                                className="w-4 h-4 rounded-md text-sky-600 border-slate-300 focus:ring-sky-500 cursor-pointer"
                              />
                              {airline.logo && (
                                <img 
                                  src={airline.logo} 
                                  alt={airline.name} 
                                  className="w-5 h-4 object-contain flex-shrink-0" 
                                />
                              )}
                              <span className="truncate">{airline.name}</span>
                            </div>
                            <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ml-2 transition-colors ${
                              checked ? 'bg-sky-600 text-white' : 'bg-white text-sky-800 border border-sky-200/60'
                            }`}>
                              {airline.count}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic py-2 text-center">No airlines match filter</p>
                  )}
                </div>

              </div>
            </aside>

            {/* ============================================================ */}
            {/* 3B. WIDER TICKET LISTINGS TABLES (Right Column)              */}
            {/* ============================================================ */}
            <div className="flex-1 min-w-0 w-full space-y-8">
              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">
                  <HiOutlineArrowPath className="animate-spin text-2xl text-sky-600" />
                  <span>Loading scheduled group tickets...</span>
                </div>
              ) : filteredGroupedData.length > 0 ? (
                filteredGroupedData.map((categoryGroup) => (
                  <div key={categoryGroup._id} className="space-y-6">
                    {/* Destination Group Heading */}
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-6 rounded-full bg-sky-600" />
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                        {categoryGroup.name}
                      </h3>
                      <span className="text-xs font-bold text-slate-400">
                        ({categoryGroup.subcategories.length} scheduled routes)
                      </span>
                    </div>

                    {/* Subcategories Tables (Sorted: Most recently updated by a ticket entry first) */}
                    <div className="space-y-6">
                      {categoryGroup.subcategories.map((subcategory) => {
                        const ticketsList = subcategory.tickets || [];
                        const isTwoWay = subcategory.tripType === 'two-way';

                        return (
                          <div
                            key={subcategory._id}
                            className="rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden"
                          >
                            {/* Centered Route Subcategory Header */}
                            <div className="px-5 py-4 bg-gradient-to-r from-sky-50/70 via-white to-sky-50/70 border-b border-sky-100 flex flex-col items-center justify-center text-center gap-1.5">
                              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                {subcategory.airlineLogo?.url ? (
                                  <div className="w-10 h-7 rounded bg-white border border-slate-200 flex items-center justify-center p-0.5 overflow-hidden shadow-2xs">
                                    <img 
                                      src={subcategory.airlineLogo.url} 
                                      alt={subcategory.airlineName} 
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <FaPlaneDeparture className="text-sky-600 text-sm" />
                                )}

                                <h4 className="font-black text-base sm:text-lg text-slate-900 tracking-tight">
                                  {subcategory.name}
                                </h4>

                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                  isTwoWay 
                                    ? 'bg-sky-100 text-sky-800 border border-sky-300'
                                    : 'bg-sky-50 text-sky-700 border border-sky-200'
                                }`}>
                                  {isTwoWay ? 'Two Way' : 'One Way'}
                                </span>
                              </div>

                              <p className="text-xs text-slate-500 font-medium">
                                {subcategory.airlineName} &bull; Route: <strong className="text-slate-800">{subcategory.origin || 'ISB'} &rarr; {subcategory.destination || 'DXB'}</strong>
                                {isTwoWay && subcategory.returnOrigin && (
                                  <span> &bull; Return: <strong className="text-slate-800">{subcategory.returnOrigin} &rarr; {subcategory.returnDestination}</strong></span>
                                )}
                              </p>
                            </div>

                            {/* Responsive Tickets Table (Fits cleanly within laptop widths without horizontal scrolling) */}
                            <div className="overflow-x-auto lg:overflow-x-visible w-full custom-scrollbar touch-pan-x">
                              <table className="w-full min-w-[720px] lg:min-w-0 table-fixed text-left text-xs text-slate-700 divide-y divide-sky-100">
                                <colgroup>
                                  <col className="w-[15%]" />
                                  <col className="w-[10%]" />
                                  <col className="w-[14%]" />
                                  <col className="w-[12%]" />
                                  <col className="w-[11%]" />
                                  <col className="w-[8%]" />
                                  <col className="w-[12%]" />
                                  <col className="w-[9%]" />
                                  <col className="w-[9%]" />
                                </colgroup>

                                <thead>
                                  <tr className="border-b border-sky-500 text-white text-[10px] sm:text-[11px] uppercase tracking-wider font-extrabold bg-sky-600 shadow-xs">
                                    <th className="py-3 px-2 sm:px-2.5">Date</th>
                                    <th className="py-3 px-1.5 sm:px-2">Flight#</th>
                                    <th className="py-3 px-2 sm:px-2.5">Route</th>
                                    <th className="py-3 px-1.5 sm:px-2">Time</th>
                                    <th className="py-3 px-1.5 sm:px-2">Baggage</th>
                                    <th className="py-3 px-1 sm:px-1.5 text-center">Meal</th>
                                    <th className="py-3 px-2 sm:px-2.5 font-black">Price</th>
                                    <th className="py-3 px-1.5 sm:px-2 text-center">Seats</th>
                                    <th className="py-3 px-1.5 sm:px-2 text-center">Book</th>
                                  </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                  {ticketsList.map((ticket) => {
                                    const ticketTwoWay = ticket.tripType === 'two-way' || !!ticket.returnDate;

                                    return (
                                      <tr 
                                        key={ticket._id} 
                                        className="hover:bg-sky-50/60 transition-colors"
                                      >
                                        {/* Date Column */}
                                        <td className="py-3 px-2 sm:px-2.5 align-middle">
                                          <div className="space-y-1">
                                            <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                                              <FaPlaneDeparture className="text-sky-600 text-[10px] flex-shrink-0" />
                                              <span className="truncate">{formatDateDisplay(ticket.departureDate)}</span>
                                            </div>
                                            {ticketTwoWay && ticket.returnDate && (
                                              <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                                                <FaPlaneArrival className="text-sky-600 text-[10px] flex-shrink-0" />
                                                <span className="truncate">{formatDateDisplay(ticket.returnDate)}</span>
                                              </div>
                                            )}
                                          </div>
                                        </td>

                                        {/* Flight Number */}
                                        <td className="py-3 px-1.5 sm:px-2 align-middle font-mono">
                                          <div className="space-y-1">
                                            <span className="font-extrabold text-slate-900 block text-xs truncate">
                                              {ticket.flightNumber}
                                            </span>
                                            {ticketTwoWay && ticket.returnFlightNumber && (
                                              <span className="font-extrabold text-slate-900 block text-xs truncate">
                                                {ticket.returnFlightNumber}
                                              </span>
                                            )}
                                          </div>
                                        </td>

                                        {/* Origin - Destination */}
                                        <td className="py-3 px-2 sm:px-2.5 align-middle">
                                          <div className="space-y-1">
                                            <span className="font-bold text-slate-900 block text-xs truncate">
                                              {ticket.departureAirport} &rarr; {ticket.destinationAirport}
                                            </span>
                                            {ticketTwoWay && (
                                              <span className="font-bold text-slate-900 block text-xs truncate">
                                                {(ticket.returnDepartureAirport || ticket.returnOriginAirport || ticket.destinationAirport)} &rarr; {(ticket.returnDestinationAirport || ticket.departureAirport)}
                                              </span>
                                            )}
                                          </div>
                                        </td>

                                        {/* Flight Times */}
                                        <td className="py-3 px-1.5 sm:px-2 align-middle font-mono">
                                          <div className="space-y-1 text-slate-800 text-[11px] font-semibold">
                                            <span className="block truncate">
                                              {ticket.departureTime}-{ticket.arrivalTime}
                                            </span>
                                            {ticketTwoWay && ticket.returnDepartureTime && (
                                              <span className="block truncate">
                                                {ticket.returnDepartureTime}-{ticket.returnArrivalTime || 'N/A'}
                                              </span>
                                            )}
                                          </div>
                                        </td>

                                        {/* Baggage */}
                                        <td className="py-3 px-1.5 sm:px-2 align-middle">
                                          <div className="space-y-1">
                                            <div className="flex items-center gap-1">
                                              <span className="inline-block px-1.5 py-0.5 rounded bg-sky-50 text-sky-900 border border-sky-200 font-bold text-[10px] truncate max-w-full">
                                                {ticket.baggage}
                                              </span>
                                            </div>
                                            {ticketTwoWay && (
                                              <div className="flex items-center gap-1">
                                                <span className="inline-block px-1.5 py-0.5 rounded bg-sky-50 text-sky-900 border border-sky-200 font-bold text-[10px] truncate max-w-full">
                                                  {ticket.returnBaggage || ticket.baggage}
                                                </span>
                                              </div>
                                            )}
                                          </div>
                                        </td>

                                        {/* Meal */}
                                        <td className="py-3 px-1 sm:px-1.5 align-middle text-center">
                                          {isMealAvailable(ticket.meal) ? (
                                            <span className="inline-block px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                                              {ticket.meal}
                                            </span>
                                          ) : (
                                            <span className="inline-block px-2 py-0.5 rounded-full font-bold text-[10px] bg-rose-50 text-rose-500 border border-rose-200/80 shadow-2xs">
                                              No
                                            </span>
                                          )}
                                        </td>

                                        {/* Price */}
                                        <td className="py-3 px-2 sm:px-2.5 align-middle">
                                          <span className="font-black text-sky-900 text-xs sm:text-sm tracking-tight block truncate">
                                            {formatPrice(ticket.price)}
                                          </span>
                                        </td>

                                        {/* Available Seats */}
                                        <td className="py-3 px-1.5 sm:px-2 align-middle text-center">
                                          <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold ${
                                            ticket.availableSeats > 5 
                                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80' 
                                              : 'bg-amber-50 text-amber-700 border border-amber-200/80'
                                          }`}>
                                            {ticket.availableSeats} Seats
                                          </span>
                                        </td>

                                        {/* Dedicated Booking Button Column */}
                                        <td className="py-3 px-1.5 sm:px-2 align-middle text-center">
                                          <a
                                            href={`https://wa.me/923008509184?text=${encodeURIComponent(
                                              `Hello AK Travels, I would like to book a group seat:\nDestination: ${categoryGroup.name}\nRoute: ${subcategory.name} (${subcategory.airlineName})\nFlight: ${ticket.flightNumber}\nDate: ${formatDateDisplay(ticket.departureDate)}\nPrice: ${formatPrice(ticket.price)}`
                                            )}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center gap-1 w-full py-1.5 px-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-2xs hover:shadow transition-all cursor-pointer group"
                                            title="Book this flight seat via WhatsApp"
                                          >
                                            <FaWhatsapp className="text-sm group-hover:scale-110 transition-transform" />
                                            <span>Book</span>
                                          </a>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                /* Empty state when no tickets match filters */
                <div className="bg-white rounded-2xl border border-sky-100 p-12 text-center space-y-3.5 shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 mx-auto flex items-center justify-center text-xl">
                    <HiOutlineFunnel />
                  </div>
                  <h4 className="text-base font-black text-slate-900">
                    No matching flight tickets found
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    We could not find any flight tickets matching your selected routes or airlines.
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 transition-colors shadow-xs cursor-pointer"
                  >
                    <span>Clear Active Filters</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </section>

      </main>

      {/* Modern, Responsive Footer with existing color theme */}
      <Footer />
    </div>
  );
}
