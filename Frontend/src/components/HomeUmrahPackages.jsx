import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  HiArrowRight, 
  HiOutlineCalendarDays, 
  HiOutlineSparkles,
  HiOutlineMapPin,
  HiOutlineArrowPath
} from 'react-icons/hi2';
import { 
  FaPlane, 
  FaKaaba, 
  FaMosque, 
  FaWhatsapp 
} from 'react-icons/fa6';

import umrahBannerImg from '../assets/Images/Umrah Banner.jpeg';
import { useUmrahStore } from '../store/useUmrahStore';

const WHATSAPP_NUMBER = '923008509184';

export default function HomeUmrahPackages() {
  const { groups, loading, fetchPublicGroups } = useUmrahStore();
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);

  // Fetch groups once on mount with safety timeout to prevent indefinite loading
  useEffect(() => {
    let isMounted = true;
    fetchPublicGroups()
      .catch((err) => {
        console.error("Error loading Umrah packages:", err);
      })
      .finally(() => {
        if (isMounted) setHasAttemptedFetch(true);
      });

    // Safety timeout: Ensure loader stops after at most 3.5 seconds
    const safetyTimer = setTimeout(() => {
      if (isMounted) setHasAttemptedFetch(true);
    }, 3500);

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, []);

  // Extract all package slides from loaded groups
  const packageSlides = useMemo(() => {
    if (!groups || groups.length === 0) return [];
    const list = [];

    groups.forEach((group) => {
      if (group.packages && group.packages.length > 0) {
        group.packages.forEach((pkg) => {
          list.push({
            group,
            pkg,
            pricing: pkg.pricing || {},
            minPrice: pkg.pricing?.sharingPrice || group.minSharingPrice || 0,
          });
        });
      } else {
        list.push({
          group,
          pkg: null,
          pricing: {},
          minPrice: group.minSharingPrice || 0,
        });
      }
    });

    // Sort by price ascending, take top featured packages
    return list.sort((a, b) => a.minPrice - b.minPrice).slice(0, 16);
  }, [groups]);

  const totalPackages = packageSlides.length;
  // Continuous infinite marquee activates ONLY when more than 4 packages exist (> 4)
  const isSliderActive = totalPackages > 4;
  // Calculate marquee loop duration (smooth and steady ~4.5s per package card)
  const marqueeDuration = Math.max(20, totalPackages * 4.5);

  // Dynamic layout adjustment when fewer than 4 packages are available (static layout)
  const layoutClass = useMemo(() => {
    if (totalPackages === 1) return 'grid grid-cols-1 max-w-md mx-auto';
    if (totalPackages === 2) return 'grid grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto gap-5 lg:gap-6';
    if (totalPackages === 3) return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto gap-5 lg:gap-6';
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6';
  }, [totalPackages]);

  // Format price helper
  const formatPrice = (val) => {
    if (val === undefined || val === null || isNaN(Number(val))) return 'PKR 0';
    return `PKR ${Number(val).toLocaleString('en-US')}`;
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return 'As scheduled';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  // WhatsApp Booking Handler
  const handleWhatsAppBook = (group, pkg) => {
    const flight = group.flight || {};
    const depDate = flight.departureDate
      ? formatDate(flight.departureDate)
      : 'Confirmed Schedule';
    const mHotel = pkg?.makkahHotel?.name || 'Standard Makkah Hotel';
    const mdHotel = pkg?.madinahHotel?.name || 'Standard Madinah Hotel';
    const price = pkg?.pricing?.sharingPrice || group.minSharingPrice || 0;

    const msg = `Assalam-o-Alaikum AK Travels! 🕋\nI am interested in booking an Umrah Package from your website:\n\n` +
      `📋 *Package Code:* ${pkg?.packageId || 'Standard'}\n` +
      `👥 *Group Reference:* ${group.groupCode}\n` +
      `✈️ *Sector:* ${group.sector} (${group.airline?.name || flight.airlineName || 'Partner Airline'})\n` +
      `📅 *Departure Date:* ${depDate}\n` +
      `🕋 *Makkah Hotel:* ${mHotel} (${pkg?.totalMakkahNights || 0} Nights)\n` +
      `🕌 *Madinah Hotel:* ${mdHotel} (${pkg?.totalMadinahNights || 0} Nights)\n` +
      `💰 *Starting Price:* ${formatPrice(price)} per person\n\n` +
      `Please confirm seat availability and booking requirements. JazakAllah!`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section 
      aria-label="Featured Umrah Packages"
      className="relative w-full py-12 sm:py-14 lg:py-16 mb-10 sm:mb-12 lg:mb-16 bg-cover bg-center overflow-hidden shadow-md"
      style={{ backgroundImage: `url("${umrahBannerImg}")` }}
    >
      {/* Parallax Fixed Dark Cinematic Overlay for High Contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/85 to-slate-950/95" />
      <div className="absolute inset-0 bg-radial-at-c from-sky-900/25 via-transparent to-slate-950/80" />

      {/* Decorative Subtle Starfield / Glowing Points */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
        <span className="absolute top-10 left-16 w-1.5 h-1.5 bg-amber-400 rounded-full opacity-70 animate-ping" />
        <span className="absolute top-20 right-24 w-2 h-2 bg-sky-300 rounded-full opacity-60 animate-pulse" />
        <span className="absolute bottom-16 left-1/3 w-1.5 h-1.5 bg-white/70 rounded-full animate-pulse" />
        <span className="absolute top-1/2 right-1/4 w-1.5 h-1.5 bg-amber-300/80 rounded-full animate-ping" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 text-center md:text-left">
          <div className="space-y-2 max-w-2xl mx-auto md:mx-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300 shadow-sm">
              <HiOutlineSparkles className="text-amber-400 text-sm" />
              <span>Sacred Departures 2026</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              Exclusive Umrah Packages &{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-sky-300 to-white">
                Confirmed Groups
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed font-normal">
              Direct airline flights, luxury hotels steps from the Haram in Makkah & Masjid Nabawi in Madinah, and personalized 24/7 on-ground assistance for a serene spiritual journey.
            </p>
          </div>

          {/* Action Button: View All Packages */}
          <div className="flex-shrink-0 flex items-center justify-center md:justify-end">
            <Link
              to="/umrah"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm text-slate-900 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-102 transition-all cursor-pointer"
            >
              <span>View All Packages</span>
              <HiArrowRight className="text-base" />
            </Link>
          </div>
        </div>

        {/* Dynamic Carousel / Grid */}
        {(!hasAttemptedFetch && loading) ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-white/80 text-sm bg-white/5 backdrop-blur-md rounded-3xl border border-white/10">
            <HiOutlineArrowPath className="animate-spin text-3xl text-amber-400" />
            <span>Loading sacred Umrah departures...</span>
          </div>
        ) : totalPackages > 0 ? (
          <div className="space-y-4">
            {/* Continuous Infinite Marquee when > 4 packages, Static Grid when <= 4 */}
            {isSliderActive ? (
              <div
                className="marquee-wrapper"
                style={{ '--marquee-duration': `${marqueeDuration}s` }}
              >
                <div className="flex w-fit">
                  {/* Primary Track */}
                  <div className="animate-marquee-track gap-5 lg:gap-6 pr-5 lg:pr-6">
                    {packageSlides.map((slide, idx) => (
                      <div
                        key={`t1-${slide.pkg?._id || slide.group._id || idx}-${idx}`}
                        className="marquee-card-item"
                      >
                        <PackageCard
                          slide={slide}
                          formatDate={formatDate}
                          formatPrice={formatPrice}
                          onBook={handleWhatsAppBook}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Duplicate Track for Seamless Continuous Infinite Loop */}
                  <div className="animate-marquee-track gap-5 lg:gap-6 pr-5 lg:pr-6" aria-hidden="true">
                    {packageSlides.map((slide, idx) => (
                      <div
                        key={`t2-${slide.pkg?._id || slide.group._id || idx}-${idx}`}
                        className="marquee-card-item"
                      >
                        <PackageCard
                          slide={slide}
                          formatDate={formatDate}
                          formatPrice={formatPrice}
                          onBook={handleWhatsAppBook}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Static layout when 4 or fewer packages exist (Smooth horizontal scrolling on mobile/tablet) */
              <div className="overflow-x-auto custom-scrollbar touch-pan-x pb-2 w-full">
                <div className={layoutClass}>
                  {packageSlides.map((slide, idx) => (
                    <PackageCard
                      key={`${slide.pkg?._id || slide.group._id || idx}-${idx}`}
                      slide={slide}
                      formatDate={formatDate}
                      formatPrice={formatPrice}
                      onBook={handleWhatsAppBook}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Empty Packages State */
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 sm:p-10 text-center text-white border border-white/15 space-y-3">
            <span className="text-4xl block">🕋</span>
            <h3 className="font-extrabold text-lg sm:text-xl text-amber-300">
              No Umrah packages available at the moment. Coming soon!
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              Our new seasonal Umrah groups and packages are being scheduled. Please check back shortly or contact our travel consultants directly on WhatsApp.
            </p>
            <div className="pt-2">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Assalam-o-Alaikum AK Travels! I would like to inquire about upcoming Umrah packages.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs text-slate-900 bg-amber-400 hover:bg-amber-300 transition-colors shadow-md"
              >
                <FaWhatsapp className="text-sm" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

/**
 * Reusable Package Card Component (Solid, slightly opaque white/glass background for high readability)
 */
function PackageCard({ slide, formatDate, formatPrice, onBook }) {
  const { group, pkg, minPrice } = slide;
  const flight = group.flight || {};

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xl text-slate-900 flex flex-col justify-between h-full hover:border-amber-400 hover:shadow-2xl transition-all duration-300 group">
      <div className="space-y-2.5">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-1.5 border-b border-slate-200/90 pb-2">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-wider shadow-2xs flex-shrink-0">
              {group.sector}
            </span>
            <span className="text-[10px] font-mono font-bold text-sky-900 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200/80 truncate max-w-[90px]">
              {group.groupCode}
            </span>
            {pkg?.packageId && (
              <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-300/80 truncate max-w-[80px]">
                {pkg.packageId}
              </span>
            )}
          </div>
          <span className="font-bold text-[10px] text-amber-900 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full flex-shrink-0 whitespace-nowrap">
            {group.totalNights || pkg?.totalDuration || 14}N Total
          </span>
        </div>

        {/* Airline & Flight Info */}
        <div className="flex items-center gap-2.5 bg-slate-50/90 p-2 rounded-xl border border-slate-200/80">
          <div className="w-8 h-8 rounded-lg bg-white p-0.5 border border-slate-200 flex items-center justify-center flex-shrink-0 shadow-2xs">
            {group.airline?.airlineLogo?.url || flight.airlineLogo?.url ? (
              <img
                src={group.airline?.airlineLogo?.url || flight.airlineLogo?.url}
                alt={group.airline?.name || 'Airline'}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <FaPlane className="text-sky-600 text-sm" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <span className="font-black text-xs text-slate-900 block truncate leading-tight">
              {group.airline?.name || flight.airlineName || 'Partner Airline'}
            </span>
            <span className="text-[10px] text-slate-600 font-semibold block truncate mt-0.5">
              Flight {flight.flightNumber || 'Scheduled'} &bull; {flight.baggageAllowance || '40 KG'}
            </span>
          </div>
        </div>

        {/* Travel Dates */}
        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
          <div className="bg-slate-50/90 px-2 py-1.5 rounded-lg border border-slate-200/80">
            <span className="text-[8px] uppercase font-bold text-slate-500 block flex items-center gap-1">
              <HiOutlineCalendarDays className="text-amber-600 text-[10px]" />
              Departure
            </span>
            <span className="font-bold text-slate-900 block text-[11px] truncate mt-0.5">
              {formatDate(flight.departureDate || group.departureDate)}
            </span>
          </div>

          <div className="bg-slate-50/90 px-2 py-1.5 rounded-lg border border-slate-200/80">
            <span className="text-[8px] uppercase font-bold text-slate-500 block flex items-center gap-1">
              <HiOutlineCalendarDays className="text-sky-600 text-[10px]" />
              Return
            </span>
            <span className="font-bold text-slate-900 block text-[11px] truncate mt-0.5">
              {formatDate(flight.returnDate)}
            </span>
          </div>
        </div>

        {/* Unified Hotels Section */}
        <div className="bg-slate-50/90 p-2 rounded-xl border border-slate-200/80 space-y-1.5">
          {/* Makkah Hotel */}
          <div className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-amber-800 font-extrabold flex items-center gap-1">
                <FaKaaba className="text-[10px] text-amber-700" /> Makkah Hotel
              </span>
              <span className="text-[9px] bg-amber-100 text-amber-900 border border-amber-200 px-1.5 py-0.2 rounded-full font-bold">
                {pkg?.totalMakkahNights || 7}N
              </span>
            </div>
            <span className="font-bold text-slate-900 block text-[11px] truncate">
              {pkg?.makkahHotel?.name || 'Makkah Hotel'}
            </span>
            <span className="text-[9px] text-slate-600 flex items-center gap-1 truncate">
              <HiOutlineMapPin className="text-amber-600 text-[9px] flex-shrink-0" />
              <span className="truncate">{pkg?.makkahHotel?.distanceFromHaram || 'Near Haram / Shuttle'}</span>
            </span>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-200" />

          {/* Madinah Hotel */}
          <div className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-emerald-800 font-extrabold flex items-center gap-1">
                <FaMosque className="text-[10px] text-emerald-700" /> Madinah Hotel
              </span>
              <span className="text-[9px] bg-emerald-100 text-emerald-900 border border-emerald-200 px-1.5 py-0.2 rounded-full font-bold">
                {pkg?.totalMadinahNights || 7}N
              </span>
            </div>
            <span className="font-bold text-slate-900 block text-[11px] truncate">
              {pkg?.madinahHotel?.name || 'Madinah Hotel'}
            </span>
            <span className="text-[9px] text-slate-600 flex items-center gap-1 truncate">
              <HiOutlineMapPin className="text-emerald-600 text-[9px] flex-shrink-0" />
              <span className="truncate">{pkg?.madinahHotel?.distanceFromMasjidNabawi || 'Near Masjid Nabawi'}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Pricing & Booking Actions (Anchored to bottom) */}
      <div className="pt-2.5 mt-3 border-t border-slate-200/90 space-y-2">
        <div className="flex items-baseline justify-between gap-1">
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
              Starting Price
            </span>
            <span className="text-lg sm:text-xl font-black text-slate-900 tracking-tight block leading-tight">
              {formatPrice(minPrice)}
            </span>
          </div>
          <span className="text-[9px] text-slate-500 font-medium">
            Sharing room basis
          </span>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onBook(group, pkg)}
            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/25 transition-all cursor-pointer"
          >
            <FaWhatsapp className="text-sm" />
            <span>Book on WhatsApp</span>
          </button>

          <Link
            to="/umrah"
            className="w-full inline-flex items-center justify-center gap-1 py-0.5 text-[11px] font-bold text-sky-700 hover:text-sky-900 hover:underline transition-colors"
          >
            <span>Package Details &rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
