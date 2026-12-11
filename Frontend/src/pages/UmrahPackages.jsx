import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineMapPin,
  HiOutlineArrowPath,
  HiOutlineFunnel,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';
import {
  FaPlane,
  FaWhatsapp,
  FaKaaba,
  FaMosque,
} from 'react-icons/fa6';

import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import HotelLocationModal from '../components/admin/umrah/HotelLocationModal';
import umrahBannerImg from '../assets/Images/Umrah Banner.jpeg';
import { useUmrahStore } from '../store/useUmrahStore';

// Official Contact WhatsApp Configuration
const WHATSAPP_NUMBER = '923008509184';
const WHATSAPP_DISPLAY = '0300 8509184';

export default function UmrahPackages() {
  const {
    groups,
    airlines,
    loading,
    filters,
    setFilter,
    resetFilters,
    fetchPublicGroups,
    fetchPublicMetadata,
  } = useUmrahStore();

  // Expanded Groups state (accordion)
  const [expandedGroups, setExpandedGroups] = useState({});

  // Location Modal state
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [selectedHotelForLocation, setSelectedHotelForLocation] = useState(null);

  // Mobile Filter Drawer Toggle
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Carousel slider state for Hero banner
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);

  // Initial data load on mount with safety timer to prevent indefinite loading
  useEffect(() => {
    let isMounted = true;
    Promise.all([
      fetchPublicMetadata(),
      fetchPublicGroups(),
    ]).finally(() => {
      if (isMounted) setHasAttemptedFetch(true);
    });

    const safetyTimer = setTimeout(() => {
      if (isMounted) setHasAttemptedFetch(true);
    }, 3500);

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, []);

  // Expand the first group by default once loaded
  useEffect(() => {
    if (groups.length > 0 && Object.keys(expandedGroups).length === 0) {
      setExpandedGroups({ [groups[0]._id]: true });
    }
  }, [groups]);

  // Extract distinct sectors dynamically from active groups
  const dynamicSectors = useMemo(() => {
    const set = new Set();
    groups.forEach((g) => {
      if (g.sector) set.add(g.sector);
    });
    return Array.from(set).sort();
  }, [groups]);

  // Extract distinct durations dynamically from active groups
  const dynamicDurations = useMemo(() => {
    const set = new Set();
    groups.forEach((g) => {
      if (g.durationDays) set.add(g.durationDays);
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [groups]);

  // Extract all available airlines dynamically from API and loaded groups
  const allAvailableAirlines = useMemo(() => {
    const map = new Map();

    // 1. Airlines from store/backend API
    (airlines || []).forEach((a) => {
      if (a && a.name) {
        const key = a.name.trim().toLowerCase();
        map.set(key, {
          _id: a._id || key,
          name: a.name.trim(),
          code: a.code ? a.code.trim().toUpperCase() : '',
          logo: a.airlineLogo?.url || '',
        });
      }
    });

    // 2. Ensure any airline referenced on loaded groups is also present
    (groups || []).forEach((g) => {
      const a = g.airline || (g.flight?.airlineName ? { name: g.flight.airlineName, airlineLogo: g.flight.airlineLogo } : null);
      if (a && a.name) {
        const key = a.name.trim().toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            _id: a._id || key,
            name: a.name.trim(),
            code: a.code ? a.code.trim().toUpperCase() : '',
            logo: a.airlineLogo?.url || '',
          });
        }
      }
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [airlines, groups]);

  // Featured Packages for Hero Carousel Slider
  const featuredSlides = useMemo(() => {
    const slides = [];
    (groups || []).forEach((group) => {
      if (!group) return;
      if (group.packages && group.packages.length > 0) {
        group.packages.forEach((pkg) => {
          if (pkg) {
            slides.push({
              group,
              pkg,
              pricing: pkg.pricing || {},
              minPrice: pkg.pricing?.sharingPrice || group.minSharingPrice || 0,
            });
          }
        });
      } else {
        slides.push({
          group,
          pkg: null,
          pricing: {},
          minPrice: group.minSharingPrice || 0,
        });
      }
    });

    // Sort by price ascending, take top 6
    return slides.sort((a, b) => a.minPrice - b.minPrice).slice(0, 6);
  }, [groups]);

  // Safe Slide Index ensuring bounds in [0, featuredSlides.length - 1]
  const safeSlideIndex = useMemo(() => {
    if (!featuredSlides || featuredSlides.length === 0) return 0;
    if (currentSlide >= featuredSlides.length || currentSlide < 0) return 0;
    return currentSlide;
  }, [currentSlide, featuredSlides]);

  const activeFeaturedSlide = featuredSlides[safeSlideIndex] || null;

  // Auto-reset currentSlide whenever featuredSlides changes or shrinks
  useEffect(() => {
    if (featuredSlides.length === 0) {
      setCurrentSlide(0);
    } else if (currentSlide >= featuredSlides.length) {
      setCurrentSlide(0);
    }
  }, [featuredSlides.length, currentSlide]);

  // Automatic Carousel Interval (5 seconds, pauses on hover)
  useEffect(() => {
    if (featuredSlides.length <= 1 || isCarouselHovered) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [featuredSlides.length, isCarouselHovered]);

  // Calculate totals for dynamic pill
  const totalAvailableFlights = groups.length;
  const totalAvailablePackages = useMemo(() => {
    return groups.reduce((acc, g) => acc + (g.packages?.length || 0), 0);
  }, [groups]);

  // Format Price Helper
  const formatPrice = (val) => {
    if (val === undefined || val === null || val === '') return 'PKR 0';
    return `PKR ${Number(val).toLocaleString('en-US', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 3,
    })}`;
  };

  const toggleGroupExpand = (groupId) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // WhatsApp Booking Message Generator
  const handleBookNowWhatsApp = ({ group, pkg, categoryName, price }) => {
    const flight = group.flight || {};
    const depDateFormatted = flight.departureDate
      ? new Date(flight.departureDate).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'As per schedule';

    const makkahHotelName = pkg?.makkahHotel?.name || 'Standard Makkah Hotel';
    const madinahHotelName = pkg?.madinahHotel?.name || 'Standard Madinah Hotel';
    const makkahNights = pkg?.totalMakkahNights || 0;
    const madinahNights = pkg?.totalMadinahNights || 0;
    const totalNights = group.totalNights || pkg?.totalDuration || 0;
    const totalDays = group.durationDays || 'As specified';

    const message = `Assalam-o-Alaikum AK Travels! 🕋\nI would like to book the following Umrah Package:\n\n` +
      `📋 *Package Code:* ${pkg?.packageId || 'Standard'}\n` +
      `👥 *Group Reference:* ${group.groupCode} (${flight.flightReferenceNumber || 'Confirmed Itinerary'})\n` +
      `✈️ *Sector:* ${group.sector} (${group.airline?.name || flight.airlineName || 'Partner Airline'})\n` +
      `📅 *Departure Date:* ${depDateFormatted} (Flight: ${flight.flightNumber || 'Scheduled'})\n` +
      `🕋 *Makkah Hotel:* ${makkahHotelName} (${makkahNights} Nights)\n` +
      `🕌 *Madinah Hotel:* ${madinahHotelName} (${madinahNights} Nights)\n` +
      `🌙 *Duration:* ${totalNights} Nights / ${totalDays} Days\n` +
      `🛏️ *Selected Category:* ${categoryName}\n` +
      `💰 *Package Price:* ${formatPrice(price)} per person\n\n` +
      `Please confirm seat availability and guide me with the booking steps. JazakAllah Khair!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col selection:bg-sky-500 selection:text-white">
      {/* SEO Directives */}
      <SEO
        title="Umrah Packages 2026 | Direct Flights & Star Hotels"
        description="Explore exclusive Umrah Packages with AK Travels. Direct flights from Islamabad, Karachi, Lahore to Jeddah, luxury star hotels in Makkah & Madinah, and instant WhatsApp booking."
        keywords="Umrah Packages Pakistan, Umrah Groups Mirpur AJK, Cheap Umrah Tickets, Makkah Hotels, Madinah Hotels, AK Travels Umrah"
        canonicalPath="/umrah"
      />

      {/* Global Header */}
      <Header />

      <main className="flex-1 w-full max-w-full overflow-x-clip">
        {/* ======================================================== */}
        {/* 1. HERO BANNER WITH FEATURED CAROUSEL SLIDER              */}
        {/* ======================================================== */}
        <section
          className="relative min-h-[480px] sm:min-h-[520px] lg:min-h-[560px] flex items-center justify-center overflow-hidden bg-slate-950 text-white"
          onMouseEnter={() => setIsCarouselHovered(true)}
          onMouseLeave={() => setIsCarouselHovered(false)}
        >
          {/* Background Image with Fallback styling */}
          <div className="absolute inset-0 z-0">
            <img
              src={umrahBannerImg}
              alt="Holy Kaaba Makkah Umrah Banner"
              className="w-full h-full object-cover object-center scale-105 transform motion-safe:animate-subtle-zoom"
            />
            {/* Deep Multi-Layered Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-sky-950/85" />
            <div className="absolute inset-0 bg-radial-at-c from-transparent via-slate-950/50 to-slate-950/95" />
          </div>

          {/* Hero Content Container */}
          <div className="relative z-10 max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Heading & Value Proposition */}
              <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300 shadow-sm">
                  <span>🕋</span>
                  <span>Confirmed Group Departures 2026</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight sm:leading-tight">
                  Sacred Journeys with{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-sky-300 to-white">
                    Unmatched Peace of Mind
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-slate-200/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                  Embark on your spiritual pilgrimage with AK Travels. Guaranteed airline seats, verified hotels steps from the Haram in Makkah and Masjid Nabawi in Madinah, and dedicated 24/7 on-ground assistance.
                </p>

                {/* Trust Badges */}
                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-slate-200">
                  <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/10">
                    <HiOutlineCheckCircle className="text-emerald-400 text-sm" />
                    <span>Direct Flight Routes</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/10">
                    <HiOutlineCheckCircle className="text-emerald-400 text-sm" />
                    <span>Near-Haram Star Hotels</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/10">
                    <HiOutlineCheckCircle className="text-emerald-400 text-sm" />
                    <span>Instant WhatsApp Booking</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Featured Umrah Carousel Slider */}
              <div className="lg:col-span-5 w-full">
                {featuredSlides.length > 0 && activeFeaturedSlide && activeFeaturedSlide.group ? (
                  <div className="relative bg-white/15 backdrop-blur-xl border border-white/20 rounded-2xl p-5 sm:p-6 shadow-2xl text-slate-900">
                    {/* Slide Top Badge */}
                    <div className="flex items-center justify-between gap-2 border-b border-white/20 pb-3 mb-4 text-white">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                          Featured Package
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded text-white">
                        {safeSlideIndex + 1} / {featuredSlides.length}
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={safeSlideIndex}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 text-white"
                      >
                        {/* Slide Flight Info */}
                        <div className="flex items-center justify-between gap-3 bg-white/10 p-3 rounded-xl border border-white/15">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-lg bg-white p-1 flex items-center justify-center flex-shrink-0">
                              {activeFeaturedSlide.group.airline?.airlineLogo?.url || activeFeaturedSlide.group.flight?.airlineLogo?.url ? (
                                <img
                                  src={activeFeaturedSlide.group.airline?.airlineLogo?.url || activeFeaturedSlide.group.flight?.airlineLogo?.url}
                                  alt={activeFeaturedSlide.group.airline?.name || activeFeaturedSlide.group.flight?.airlineName || 'Airline'}
                                  className="max-h-full max-w-full object-contain"
                                />
                              ) : (
                                <FaPlane className="text-sky-600 text-sm" />
                              )}
                            </div>
                            <div>
                              <span className="font-extrabold text-sm block tracking-tight">
                                {activeFeaturedSlide.group.sector || 'Direct Route'}
                              </span>
                              <span className="text-[11px] text-sky-200 block">
                                {activeFeaturedSlide.group.airline?.name || activeFeaturedSlide.group.flight?.airlineName || 'Partner Carrier'}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-extrabold bg-amber-400 text-slate-900 px-2 py-0.5 rounded-md inline-block shadow-xs">
                              {activeFeaturedSlide.group.totalNights || 14} Nights
                            </span>
                            <span className="text-[10px] text-slate-300 block mt-0.5">
                              {activeFeaturedSlide.group.flight?.departureDate
                                ? new Date(
                                    activeFeaturedSlide.group.flight.departureDate
                                  ).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                  })
                                : activeFeaturedSlide.group.departureDate
                                ? new Date(
                                    activeFeaturedSlide.group.departureDate
                                  ).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                  })
                                : 'Scheduled'}
                            </span>
                          </div>
                        </div>

                        {/* Slide Hotel Details */}
                        {activeFeaturedSlide.pkg && (
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/10">
                              <span className="text-[10px] text-amber-300 font-bold flex items-center gap-1">
                                <FaKaaba /> Makkah
                              </span>
                              <span className="font-bold text-white block truncate text-[11px] mt-0.5">
                                {activeFeaturedSlide.pkg.makkahHotel?.name || 'Makkah Hotel'}
                              </span>
                              <span className="text-[10px] text-slate-300 block">
                                {activeFeaturedSlide.pkg.totalMakkahNights || 0} Nights
                              </span>
                            </div>

                            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/10">
                              <span className="text-[10px] text-emerald-300 font-bold flex items-center gap-1">
                                <FaMosque /> Madinah
                              </span>
                              <span className="font-bold text-white block truncate text-[11px] mt-0.5">
                                {activeFeaturedSlide.pkg.madinahHotel?.name || 'Madinah Hotel'}
                              </span>
                              <span className="text-[10px] text-slate-300 block">
                                {activeFeaturedSlide.pkg.totalMadinahNights || 0} Nights
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Slide Pricing & CTA */}
                        <div className="pt-2 flex items-center justify-between gap-3 border-t border-white/15">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-300 block">
                              Sharing Price From
                            </span>
                            <span className="text-lg sm:text-xl font-black text-amber-300">
                              {formatPrice(activeFeaturedSlide.minPrice)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleBookNowWhatsApp({
                                group: activeFeaturedSlide.group,
                                pkg: activeFeaturedSlide.pkg,
                                categoryName: 'Sharing Room',
                                price: activeFeaturedSlide.minPrice,
                              })
                            }
                            className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5"
                          >
                            <FaWhatsapp className="text-base" />
                            <span>Book Now</span>
                          </button>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Carousel Controls */}
                    <div className="flex items-center justify-between pt-4 mt-2 border-t border-white/15 text-white">
                      <div className="flex items-center gap-1.5">
                        {featuredSlides.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            className={`cursor-pointer h-1.5 rounded-full transition-all ${
                              safeSlideIndex === idx ? 'w-6 bg-amber-400' : 'w-2 bg-white/40'
                            }`}
                            aria-label={`Slide ${idx + 1}`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            setCurrentSlide(
                              (prev) => (prev - 1 + featuredSlides.length) % featuredSlides.length
                            )
                          }
                          className="cursor-pointer p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                          aria-label="Previous Slide"
                        >
                          <HiOutlineChevronLeft className="text-sm" />
                        </button>
                        <button
                          onClick={() =>
                            setCurrentSlide((prev) => (prev + 1) % featuredSlides.length)
                          }
                          className="cursor-pointer p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                          aria-label="Next Slide"
                        >
                          <HiOutlineChevronRight className="text-sm" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center text-white border border-white/15">
                    <span className="text-3xl block mb-2">🕋</span>
                    <h3 className="font-bold text-base">New Umrah Groups Launching Soon</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Check back shortly or message our travel consultants on WhatsApp for customized private packages.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 2. PACKAGES LISTING SECTION (Customer-Facing Explorer)    */}
        {/* ======================================================== */}
        <section className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-6">
          {/* Section Header & Live Metric Pill */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Umrah Groups:
              </h2>

              {/* Dynamic Badge showing actual DB counts */}
              <div className="inline-flex items-center gap-1.5 bg-[#e4f2fd] border border-sky-200 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-800 shadow-xs">
                <span className="bg-amber-400 text-slate-900 font-extrabold px-2.5 py-0.5 rounded-full text-xs shadow-xs">
                  {totalAvailableFlights}
                </span>
                <span className="font-semibold text-slate-700">Flights with</span>
                <span className="bg-amber-400 text-slate-900 font-extrabold px-2.5 py-0.5 rounded-full text-xs shadow-xs">
                  {totalAvailablePackages}
                </span>
                <span className="font-semibold text-slate-700">Packages</span>
              </div>
            </div>

            {/* Mobile Filter Toggle */}
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 text-white rounded-lg text-xs font-bold shadow-xs hover:bg-sky-700 transition-colors"
              >
                <HiOutlineFunnel className="text-white text-sm" />
                <span>Filters & Airlines</span>
              </button>
            </div>
          </div>

          {/* Top Filter Bar */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              {/* Dynamic Sector Button Group (Swipeable on mobile/tablet, preserved on laptop) */}
              <div className="w-full lg:flex-1 lg:min-w-[260px]">
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Sector
                </label>
                <div className="flex lg:inline-flex items-center rounded-xl shadow-2xs border border-slate-200 bg-slate-50 p-1 gap-1 overflow-x-auto no-scrollbar lg:overflow-visible lg:flex-wrap w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('sector', 'ALL');
                      fetchPublicGroups({ sector: 'ALL' });
                    }}
                    className={`cursor-pointer px-3.5 py-2 lg:py-1.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all ${
                      filters.sector === 'ALL'
                        ? 'bg-slate-800 text-white shadow-xs'
                        : 'bg-transparent text-slate-700 hover:bg-white hover:text-sky-700'
                    }`}
                  >
                    All Sectors
                  </button>

                  {dynamicSectors.map((sec) => {
                    const isSelected = filters.sector === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setFilter('sector', sec);
                          fetchPublicGroups({ sector: sec });
                        }}
                        className={`cursor-pointer px-3.5 py-2 lg:py-1.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all ${
                          isSelected
                            ? 'bg-slate-800 text-white shadow-xs'
                            : 'bg-transparent text-slate-700 hover:bg-white hover:text-sky-700'
                        }`}
                      >
                        {sec}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Controls Group: Duration, Travel Date, Sort, Refresh */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap items-end gap-2.5 sm:gap-3 w-full lg:w-auto">
                {/* Duration Dropdown */}
              <div className="w-full lg:w-32">
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Duration
                </label>
                <select
                  value={filters.duration}
                  onChange={(e) => {
                    const val = e.target.value === 'All' ? 'All' : parseInt(e.target.value, 10);
                    setFilter('duration', val);
                    fetchPublicGroups({ duration: val });
                  }}
                  className="cursor-pointer w-full h-10 px-3 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 shadow-2xs"
                >
                  <option value="All">All Days</option>
                  {dynamicDurations.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur} Days
                    </option>
                  ))}
                </select>
              </div>

              {/* Travel Date Dropdown */}
              <div className="w-full lg:w-36">
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Travel Date
                </label>
                <select
                  value={filters.travelDate}
                  onChange={(e) => {
                    setFilter('travelDate', e.target.value);
                    fetchPublicGroups({ travelDate: e.target.value });
                  }}
                  className="cursor-pointer w-full h-10 px-3 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 shadow-2xs"
                >
                  <option value="Any">Any Date</option>
                  {groups.map((g) => {
                    if (!g.departureDate) return null;
                    const dateStr = new Date(g.departureDate).toISOString().split('T')[0];
                    return (
                      <option key={g._id} value={dateStr}>
                        {new Date(g.departureDate).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Sort By Dropdown */}
              <div className="w-full lg:w-48">
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Sort By
                </label>
                <select
                  value={filters.sort}
                  onChange={(e) => {
                    setFilter('sort', e.target.value);
                    fetchPublicGroups({ sort: e.target.value });
                  }}
                  className="cursor-pointer w-full h-10 px-3 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 shadow-2xs"
                >
                  <option value="nearest_date">Travel Date (Nearest)</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="seats_desc">Available Seats</option>
                  <option value="duration_asc">Duration: Shortest</option>
                </select>
              </div>

              {/* Refresh Action */}
              <div className="w-full lg:w-auto">
                <label className="hidden lg:block text-[11px] font-bold text-transparent mb-1.5 select-none">
                  .
                </label>
                <button
                  type="button"
                  onClick={() => {
                    fetchPublicMetadata();
                    fetchPublicGroups();
                  }}
                  className="cursor-pointer w-full lg:w-auto h-10 px-4 py-2 border border-slate-300 text-slate-600 hover:text-sky-600 hover:bg-slate-50 rounded-xl transition-colors shadow-2xs flex items-center justify-center gap-1.5 text-xs font-semibold"
                  title="Refresh packages & airlines"
                >
                  <HiOutlineArrowPath className={`text-base ${loading ? 'animate-spin' : ''}`} />
                  <span className="lg:hidden">Refresh</span>
                </button>
              </div>
            </div>
          </div>
        </div>

          {/* Main Content Layout: Left Sidebar + Right Packages */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* ======================================================== */}
            {/* LEFT SIDEBAR: Sky-Blue Airlines Filter & WhatsApp Widget */}
            {/* ======================================================== */}
            <aside
              className={`w-full lg:w-64 xl:w-72 flex-shrink-0 space-y-4 ${
                mobileFilterOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="bg-[#eaf4fd] border border-sky-200/90 rounded-2xl p-5 shadow-sm space-y-4 sticky top-24">
                <div className="flex items-center justify-between border-b border-sky-200/70 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shadow-xs">
                      <HiOutlineFunnel className="text-sm" />
                    </div>
                    <span className="font-black text-sm text-sky-950 tracking-tight">Filters</span>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentSlide(0);
                      resetFilters();
                      fetchPublicMetadata();
                      fetchPublicGroups();
                    }}
                    className="cursor-pointer text-xs font-bold text-sky-700 hover:text-sky-950 hover:underline"
                  >
                    Reset All
                  </button>
                </div>

                {/* Dynamic Airlines Section */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-950 uppercase tracking-wide">
                      <FaPlane className="text-sky-600 text-xs" />
                      <span>Airline</span>
                    </div>
                    <span className="text-[11px] font-bold text-sky-800 bg-white px-2 py-0.5 rounded-full border border-sky-200 shadow-2xs">
                      {allAvailableAirlines.length}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1 text-xs">
                    {/* All Airlines Option */}
                    <label
                      className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer select-none text-xs group ${
                        filters.airline === 'ALL'
                          ? 'bg-white text-sky-950 font-bold border border-sky-300 shadow-2xs'
                          : 'hover:bg-white/70 text-slate-800 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="radio"
                          name="airlineFilterUser"
                          checked={filters.airline === 'ALL'}
                          onChange={() => {
                            setCurrentSlide(0);
                            setFilter('airline', 'ALL');
                            fetchPublicGroups({ airline: 'ALL' });
                          }}
                          className="w-4 h-4 text-sky-600 focus:ring-sky-500 cursor-pointer"
                        />
                        <span className="font-medium">All Airlines</span>
                      </div>
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ml-2 transition-colors ${
                        filters.airline === 'ALL' ? 'bg-sky-600 text-white' : 'bg-white text-sky-800 border border-sky-200/60'
                      }`}>
                        {groups.length}
                      </span>
                    </label>

                    {/* Dynamically Populated Airlines List */}
                    {allAvailableAirlines.map((a) => {
                      const isSelected = filters.airline === a.name;
                      const count = groups.filter((g) => {
                        const gAirlineName = g.airline?.name || g.flight?.airlineName || '';
                        return gAirlineName.toLowerCase() === a.name.toLowerCase();
                      }).length;

                      return (
                        <label
                          key={a._id || a.name}
                          className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer select-none text-xs group ${
                            isSelected
                              ? 'bg-white text-sky-950 font-bold border border-sky-300 shadow-2xs'
                              : 'hover:bg-white/70 text-slate-800 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="radio"
                              name="airlineFilterUser"
                              checked={isSelected}
                              onChange={() => {
                                setCurrentSlide(0);
                                setFilter('airline', a.name);
                                fetchPublicGroups({ airline: a.name });
                              }}
                              className="w-4 h-4 text-sky-600 focus:ring-sky-500 cursor-pointer"
                            />
                            {a.logo && (
                              <img
                                src={a.logo}
                                alt={a.name}
                                className="w-5 h-4 object-contain flex-shrink-0"
                              />
                            )}
                            <span className="truncate">
                              {a.code ? `${a.code} - ` : ''}
                              {a.name}
                            </span>
                          </div>
                          {count > 0 && (
                            <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ml-2 transition-colors ${
                              isSelected ? 'bg-sky-600 text-white' : 'bg-white text-sky-800 border border-sky-200/60'
                            }`}>
                              {count}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Direct WhatsApp Consultation Widget */}
                <div className="pt-3 border-t border-sky-200/70">
                  <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-xl p-3.5 text-white shadow-sm space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white text-base">
                        <FaWhatsapp />
                      </div>
                      <div className="min-w-0">
                        <span className="font-extrabold text-xs block leading-tight truncate">
                          Customized Inquiry?
                        </span>
                        <span className="text-[10px] text-emerald-100">24/7 Travel Advisors</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-emerald-50 leading-relaxed">
                      Need custom 5-star hotels or family travel? Message our team directly.
                    </p>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        'Assalam-o-Alaikum AK Travels! I would like to inquire about customized Umrah packages.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer w-full py-1.5 px-2 bg-white hover:bg-emerald-50 text-emerald-800 font-extrabold text-[11px] rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <FaWhatsapp className="text-sm text-emerald-600" />
                      <span>{WHATSAPP_DISPLAY}</span>
                    </a>
                  </div>
                </div>
              </div>
            </aside>

            {/* ======================================================== */}
            {/* RIGHT COLUMN: Polished, Wider Umrah Group Cards & Tables  */}
            {/* ======================================================== */}
            <div className="flex-1 min-w-0 space-y-6 w-full max-w-full">
              {(!hasAttemptedFetch && loading && groups.length === 0) ? (
                /* Loading Skeletons */
                <div className="space-y-4">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse space-y-4"
                    >
                      <div className="h-6 bg-slate-200 rounded w-1/3" />
                      <div className="h-24 bg-slate-100 rounded-xl" />
                      <div className="h-4 bg-slate-200 rounded w-1/4" />
                    </div>
                  ))}
                </div>
              ) : groups.length === 0 ? (
                /* Empty State */
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3 shadow-xs">
                  <div className="w-12 h-12 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mx-auto text-xl">
                    <FaPlane />
                  </div>
                  <h3 className="font-extrabold text-base sm:text-lg text-slate-800">
                    No Umrah packages available at the moment. Coming soon!
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    New seasonal groups and packages are being scheduled. Please check back shortly or reset your filters.
                  </p>
                  <button
                    onClick={() => {
                      setCurrentSlide(0);
                      resetFilters();
                      fetchPublicMetadata();
                      fetchPublicGroups();
                    }}
                    className="cursor-pointer mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                  >
                    <HiOutlineArrowPath className="text-sm" />
                    <span>Reset All Filters</span>
                  </button>
                </div>
              ) : (
                /* Polished Listing Cards */
                groups.map((group) => {
                  const isExpanded = !!expandedGroups[group._id];
                  const flight = group.flight || {};
                  const airline = group.airline || {};
                  const depDate = flight.departureDate
                    ? new Date(flight.departureDate)
                    : null;
                  const retDate = flight.returnDate
                    ? new Date(flight.returnDate)
                    : null;

                  return (
                    <div
                      key={group._id}
                      className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md w-full max-w-full"
                    >
                      {/* Mobile / Tablet Horizontal Scroll Notice */}
                      <div className="lg:hidden flex items-center justify-between px-4 py-2 bg-sky-50 border-b border-sky-100 text-[11px] text-sky-800">
                        <span className="font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                          Flight: <span className="font-mono text-slate-900">{flight.flightNumber || group.groupCode}</span>
                        </span>
                        <span className="font-extrabold text-sky-700 flex items-center gap-1 text-[10px]">
                          <span>Scroll left & right to view all columns</span> &rarr;
                        </span>
                      </div>

                      {/* 1. Group Header Card Row (Horizontally scrollable on mobile/tablet, fully responsive) */}
                      <div className="w-full max-w-full overflow-x-auto custom-scrollbar touch-pan-x">
                        <div className="min-w-[960px] lg:min-w-0 p-4 sm:p-5 bg-gradient-to-r from-white via-slate-50/40 to-white">
                          <div className="grid grid-cols-12 gap-4 items-center">
                            {/* Col 1: Airline & Sector info */}
                            <div className="col-span-2 flex flex-col items-start justify-center gap-2">
                              {/* Airline Logo in clean white container */}
                              <div className="h-12 w-28 bg-white border border-slate-200 rounded-xl flex items-center justify-center p-1.5 shadow-2xs">
                                {airline.airlineLogo?.url || flight.airlineLogo?.url ? (
                                  <img
                                    src={airline.airlineLogo?.url || flight.airlineLogo?.url}
                                    alt={airline.name || 'Airline'}
                                    className="max-h-full max-w-full object-contain"
                                  />
                                ) : (
                                  <div className="flex items-center gap-1 text-xs font-bold text-sky-800">
                                    <FaPlane className="text-sky-600 text-xs" />
                                    <span>{airline.code || 'AIR'}</span>
                                  </div>
                                )}
                              </div>

                              {/* Sector Pill */}
                              <div className="mt-1">
                                <span className="inline-block bg-amber-400 text-slate-900 font-black text-xs px-3.5 py-0.5 rounded shadow-2xs tracking-wide">
                                  {group.sector}
                                </span>
                              </div>

                              {/* Departure Date & Code */}
                              <div className="text-left mt-0.5">
                                <span className="font-black text-slate-900 text-xs sm:text-sm block">
                                  {depDate
                                    ? depDate.toLocaleDateString('en-GB', {
                                        day: '2-digit',
                                        month: 'short',
                                      })
                                    : '03 Nov'}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded mt-0.5 inline-block">
                                  {group.groupCode}
                                </span>
                              </div>
                            </div>

                            {/* Col 2: Center Blue Ticket Banner */}
                            <div className="col-span-7 xl:col-span-8 bg-[#5da0df] text-white rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2.5">
                              {/* Banner Title / Headline */}
                              <div className="text-center text-xs font-mono font-bold tracking-tight text-white/95 uppercase truncate">
                                {group.description ||
                                  `${depDate ? depDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase() : ''}(${flight.flightNumber || 'FLT'})-${group.sector}-(${group.durationDays || 20}-DAYS)-(${flight.flightReferenceNumber || group.groupCode})`}
                              </div>

                              {/* Outbound & Return Flight Schedule Grid */}
                              <div className="grid grid-cols-12 gap-2.5 items-center">
                                {/* Total Nights Left Box */}
                                <div className="col-span-3 text-center bg-amber-400 text-slate-900 rounded-xl py-2 px-2 shadow-2xs">
                                  <span className="text-xl sm:text-2xl font-black block leading-none">
                                    {group.totalNights || flight.totalNights || 19}
                                  </span>
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider block mt-0.5 text-slate-900">
                                    Nights
                                  </span>
                                </div>

                                {/* Center Flight Timings */}
                                <div className="col-span-6 space-y-1.5 text-xs">
                                  {/* Outbound Flight Bar */}
                                  <div className="bg-white text-slate-800 rounded-lg px-2.5 py-1 flex items-center justify-between font-semibold shadow-2xs">
                                    <span className="font-black text-[11px] text-sky-950">
                                      {flight.flightNumber || 'PK 741'}
                                    </span>
                                    <span className="text-[11px] text-slate-700">
                                      {depDate
                                        ? depDate.toLocaleDateString('en-GB', {
                                            day: '2-digit',
                                            month: 'short',
                                          })
                                        : ''}{' '}
                                      <strong className="text-slate-900">{flight.departureAirport || 'ISB'}</strong>-
                                      <strong className="text-slate-900">{flight.arrivalAirport || 'JED'}</strong>{' '}
                                      {flight.departureTime || '01:20'}-
                                      {flight.arrivalTime || '05:15'}
                                    </span>
                                    <span className="text-[10px] font-extrabold text-sky-800 bg-sky-50 px-1.5 py-0.5 rounded">
                                      Baggage: {flight.baggageAllowance || '40 KG'}
                                    </span>
                                  </div>

                                  {/* Return Flight Bar */}
                                  {flight.returnFlightNumber && (
                                    <div className="bg-white text-slate-800 rounded-lg px-2.5 py-1 flex items-center justify-between font-semibold shadow-2xs">
                                      <span className="font-black text-[11px] text-sky-950">
                                        {flight.returnFlightNumber || 'PK 742'}
                                      </span>
                                      <span className="text-[11px] text-slate-700">
                                        {retDate
                                          ? retDate.toLocaleDateString('en-GB', {
                                              day: '2-digit',
                                              month: 'short',
                                            })
                                          : ''}{' '}
                                        <strong className="text-slate-900">{flight.returnDepartureAirport || 'JED'}</strong>-
                                        <strong className="text-slate-900">{flight.returnArrivalAirport || 'ISB'}</strong>{' '}
                                        {flight.returnDepartureTime || '07:00'}-
                                        {flight.returnArrivalTime || '14:10'}
                                      </span>
                                      <span className="text-[10px] font-extrabold text-sky-800 bg-sky-50 px-1.5 py-0.5 rounded">
                                        Baggage: {flight.returnBaggageAllowance || '30 KG'}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                {/* Available Seats Box */}
                                <div className="col-span-3 text-center bg-[#1c7f50] text-white rounded-xl py-2 px-2 shadow-2xs">
                                  <span className="text-xl sm:text-2xl font-black block leading-none">
                                    {group.availableSeats !== undefined
                                      ? group.availableSeats
                                      : flight.availableSeats || 1}
                                  </span>
                                  <span className="text-[10px] font-extrabold text-emerald-100 uppercase tracking-wider block mt-0.5">
                                    Seats Left
                                  </span>
                                </div>
                              </div>

                              {/* Banner Bottom Label */}
                              <div className="text-center text-xs font-mono font-bold tracking-tight text-white/95 uppercase truncate">
                                {group.description ||
                                  `${depDate ? depDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase() : ''}(${flight.flightNumber || 'FLT'})-${group.sector}-(${group.durationDays || 20}-DAYS)-(${flight.flightReferenceNumber || group.groupCode})`}
                              </div>
                            </div>

                            {/* Col 3: From Price & Toggle Accordion Button */}
                            <div className="col-span-3 xl:col-span-2 flex flex-col items-end justify-center gap-2.5">
                              <div className="text-right">
                                <span className="text-xs font-semibold text-slate-500 block">
                                  From
                                </span>
                                <span className="text-xl sm:text-2xl font-black text-sky-700 block tracking-tight">
                                  {formatPrice(group.minSharingPrice)}
                                </span>
                              </div>

                              {/* Toggle Details Button */}
                              <button
                                onClick={() => toggleGroupExpand(group._id)}
                                className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors"
                              >
                                <span>{isExpanded ? 'Hide Details' : 'Show Details'}</span>
                                {isExpanded ? <HiOutlineChevronUp className="text-sm" /> : <HiOutlineChevronDown className="text-sm" />}
                              </button>

                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-0.5 rounded-full">
                                {group.packages?.length || 0} Packages
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ========================================================= */}
                      {/* EXPANDED PACKAGE DETAILS TABLE (Optimized Responsiveness) */}
                      {/* ========================================================= */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="border-t border-slate-200 bg-white"
                          >
                            <div className="p-3.5 sm:p-5">
                              {/* Header & Mobile Swipe Hint */}
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                                  Package Details ({group.packages?.length || 0} Options)
                                </h4>
                                <span className="text-[11px] font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-100 lg:hidden flex items-center gap-1.5 shadow-2xs">
                                  <span>Scroll table left & right</span> &rarr;
                                </span>
                              </div>

                              {/* Responsive Table Wrapper (Horizontally scrollable and responsive across all screen sizes) */}
                              <div className="rounded-xl border border-slate-200 overflow-x-auto custom-scrollbar touch-pan-x w-full shadow-2xs">
                                <table className="w-full min-w-[960px] lg:min-w-0 lg:table-fixed text-left text-xs border-collapse">
                                  {/* Table Column Proportions */}
                                  <colgroup>
                                    <col className="w-[14%]" />
                                    <col className="w-[21%]" />
                                    <col className="w-[21%]" />
                                    <col className="w-[11%]" />
                                    <col className="w-[11%]" />
                                    <col className="w-[11%]" />
                                    <col className="w-[11%]" />
                                  </colgroup>

                                  <thead>
                                    <tr className="bg-[#d7ebfc] text-slate-900 font-black text-xs border-b border-sky-200">
                                      <th className="py-3 px-3 w-[120px] min-w-[120px]">Package</th>
                                      <th className="py-3 px-3 w-[210px] min-w-[200px]">Makkah Hotel</th>
                                      <th className="py-3 px-3 w-[210px] min-w-[200px]">Madinah Hotel</th>
                                      <th className="py-3 px-2 text-center w-[110px] min-w-[110px]">Sharing</th>
                                      <th className="py-3 px-2 text-center w-[110px] min-w-[110px]">Quad</th>
                                      <th className="py-3 px-2 text-center w-[110px] min-w-[110px]">Triple</th>
                                      <th className="py-3 px-2 text-center w-[110px] min-w-[110px]">Double</th>
                                    </tr>
                                  </thead>

                                  <tbody className="divide-y divide-slate-200">
                                    {(group.packages || []).length === 0 ? (
                                      <tr>
                                        <td
                                          colSpan={7}
                                          className="text-center py-8 text-slate-400 text-xs"
                                        >
                                          No hotel packages configured for this group yet.
                                        </td>
                                      </tr>
                                    ) : (
                                      group.packages.map((pkg) => {
                                        const pricing = pkg.pricing || {};
                                        const mHotel = pkg.makkahHotel || {};
                                        const mdHotel = pkg.madinahHotel || {};

                                        return (
                                          <React.Fragment key={pkg._id}>
                                            <tr className="hover:bg-slate-50/70 transition-colors">
                                              {/* 1. Package ID & Nights */}
                                              <td className="py-3.5 px-3 align-top w-[120px] min-w-[120px]">
                                                <span className="font-black text-slate-900 block text-xs tracking-tight">
                                                  {pkg.packageId}
                                                </span>
                                                <div className="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-snug">
                                                  <span className="block">
                                                    Makkah: {pkg.totalMakkahNights || 0}N
                                                  </span>
                                                  <span className="block">
                                                    Madinah: {pkg.totalMadinahNights || 0}N
                                                  </span>
                                                  <span className="block font-bold text-sky-800">
                                                    Total: {pkg.totalDuration || group.totalNights || 0}N
                                                  </span>
                                                </div>
                                              </td>

                                              {/* 2. Makkah Hotel Column */}
                                              <td className="py-3.5 px-3 align-top w-[210px] min-w-[200px]">
                                                <div className="flex items-start gap-1.5">
                                                  <span className="text-sm flex-shrink-0 mt-0.5">🕋</span>
                                                  <div className="min-w-0 flex-1">
                                                    <span 
                                                      className="font-extrabold text-slate-900 block text-xs uppercase leading-tight line-clamp-2"
                                                      title={mHotel.name}
                                                    >
                                                      {mHotel.name || 'Makkah Hotel'}
                                                    </span>
                                                    <span className="text-[10px] text-slate-500 block mt-1 truncate">
                                                      {mHotel.distanceFromHaram || mHotel.distance || 'Near Haram'}
                                                    </span>
                                                    {mHotel._id && (
                                                      <button
                                                        onClick={() => {
                                                          setSelectedHotelForLocation(mHotel);
                                                          setLocationModalOpen(true);
                                                        }}
                                                        className="cursor-pointer inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 bg-[#e0effa] hover:bg-[#cde4f7] text-sky-800 font-bold text-[10px] rounded-md transition-colors"
                                                      >
                                                        <HiOutlineMapPin className="text-xs" />
                                                        <span>Show Location</span>
                                                      </button>
                                                    )}
                                                  </div>
                                                </div>
                                              </td>

                                              {/* 3. Madinah Hotel Column */}
                                              <td className="py-3.5 px-3 align-top w-[210px] min-w-[200px]">
                                                <div className="flex items-start gap-1.5">
                                                  <span className="text-sm flex-shrink-0 mt-0.5">🕌</span>
                                                  <div className="min-w-0 flex-1">
                                                    <span 
                                                      className="font-extrabold text-slate-900 block text-xs uppercase leading-tight line-clamp-2"
                                                      title={mdHotel.name}
                                                    >
                                                      {mdHotel.name || 'Madinah Hotel'}
                                                    </span>
                                                    <span className="text-[10px] text-slate-500 block mt-1 truncate">
                                                      {mdHotel.distanceFromMasjidNabawi || mdHotel.distance || 'Near Masjid Nabawi'}
                                                    </span>
                                                    {mdHotel._id && (
                                                      <button
                                                        onClick={() => {
                                                          setSelectedHotelForLocation(mdHotel);
                                                          setLocationModalOpen(true);
                                                        }}
                                                        className="cursor-pointer inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 bg-[#e0effa] hover:bg-[#cde4f7] text-sky-800 font-bold text-[10px] rounded-md transition-colors"
                                                      >
                                                        <HiOutlineMapPin className="text-xs" />
                                                        <span>Show Location</span>
                                                      </button>
                                                    )}
                                                  </div>
                                                </div>
                                              </td>

                                              {/* 4. Sharing Price Column with WhatsApp Book Button */}
                                              <td className="py-3.5 px-2 align-top text-center w-[110px] min-w-[110px]">
                                                <span className="font-black text-slate-900 block text-xs tracking-tight whitespace-nowrap">
                                                  {formatPrice(pricing.sharingPrice)}
                                                </span>
                                                <button
                                                  onClick={() =>
                                                    handleBookNowWhatsApp({
                                                      group,
                                                      pkg,
                                                      categoryName: 'Sharing Room',
                                                      price: pricing.sharingPrice,
                                                    })
                                                  }
                                                  className="cursor-pointer mt-2 w-full min-h-[32px] py-1.5 px-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] rounded-md shadow-2xs transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
                                                >
                                                  <FaWhatsapp className="text-sm flex-shrink-0" />
                                                  <span>Book Now</span>
                                                </button>
                                              </td>

                                              {/* 5. Quad Price Column with WhatsApp Book Button */}
                                              <td className="py-3.5 px-2 align-top text-center w-[110px] min-w-[110px]">
                                                <span className="font-black text-slate-900 block text-xs tracking-tight whitespace-nowrap">
                                                  {formatPrice(pricing.quadPrice)}
                                                </span>
                                                <button
                                                  onClick={() =>
                                                    handleBookNowWhatsApp({
                                                      group,
                                                      pkg,
                                                      categoryName: 'Quad Room (4 Beds)',
                                                      price: pricing.quadPrice,
                                                    })
                                                  }
                                                  className="cursor-pointer mt-2 w-full min-h-[32px] py-1.5 px-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] rounded-md shadow-2xs transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
                                                >
                                                  <FaWhatsapp className="text-sm flex-shrink-0" />
                                                  <span>Book Now</span>
                                                </button>
                                              </td>

                                              {/* 6. Triple Price Column with WhatsApp Book Button */}
                                              <td className="py-3.5 px-2 align-top text-center w-[110px] min-w-[110px]">
                                                <span className="font-black text-slate-900 block text-xs tracking-tight whitespace-nowrap">
                                                  {formatPrice(pricing.triplePrice)}
                                                </span>
                                                <button
                                                  onClick={() =>
                                                    handleBookNowWhatsApp({
                                                      group,
                                                      pkg,
                                                      categoryName: 'Triple Room (3 Beds)',
                                                      price: pricing.triplePrice,
                                                    })
                                                  }
                                                  className="cursor-pointer mt-2 w-full min-h-[32px] py-1.5 px-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] rounded-md shadow-2xs transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
                                                >
                                                  <FaWhatsapp className="text-sm flex-shrink-0" />
                                                  <span>Book Now</span>
                                                </button>
                                              </td>

                                              {/* 7. Double Price Column with WhatsApp Book Button */}
                                              <td className="py-3.5 px-2 align-top text-center w-[110px] min-w-[110px]">
                                                <span className="font-black text-slate-900 block text-xs tracking-tight whitespace-nowrap">
                                                  {formatPrice(pricing.doublePrice)}
                                                </span>
                                                <button
                                                  onClick={() =>
                                                    handleBookNowWhatsApp({
                                                      group,
                                                      pkg,
                                                      categoryName: 'Double Room (2 Beds)',
                                                      price: pricing.doublePrice,
                                                    })
                                                  }
                                                  className="cursor-pointer mt-2 w-full min-h-[32px] py-1.5 px-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] rounded-md shadow-2xs transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
                                                >
                                                  <FaWhatsapp className="text-sm flex-shrink-0" />
                                                  <span>Book Now</span>
                                                </button>
                                              </td>
                                            </tr>

                                            {/* Sub-row: Child & Infant Price + Notes */}
                                            <tr className="bg-slate-50/70 text-[11px] text-slate-700 border-b border-slate-200">
                                              <td colSpan={7} className="py-2.5 px-3">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                  <div className="flex items-center gap-4 text-xs font-semibold">
                                                    <span>
                                                      Child Without Bed:{' '}
                                                      <strong className="text-slate-900">
                                                        {pricing.childWithoutBedPrice
                                                          ? formatPrice(pricing.childWithoutBedPrice)
                                                          : 'PKR 0'}
                                                      </strong>
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                      Infant Price:{' '}
                                                      <strong className="text-slate-900">
                                                        {pricing.infantPrice
                                                          ? formatPrice(pricing.infantPrice)
                                                          : 'PKR 0'}
                                                      </strong>
                                                    </span>
                                                  </div>

                                                  {pkg.notes && (
                                                    <span className="text-[10px] text-slate-500 italic">
                                                      Note: {pkg.notes}
                                                    </span>
                                                  )}
                                                </div>
                                              </td>
                                            </tr>
                                          </React.Fragment>
                                        );
                                      })
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Hotel Location & Map Modal (Reused for Customers) */}
      <HotelLocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        hotel={selectedHotelForLocation}
      />

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
