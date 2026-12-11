import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  HiArrowRight, 
  HiOutlineCalendarDays, 
  HiOutlineTicket,
  HiSparkles 
} from 'react-icons/hi2';
import { 
  FaPlaneDeparture, 
  FaWhatsapp, 
  FaSuitcaseRolling 
} from 'react-icons/fa6';
import { useTicketStore } from '../store/useTicketStore';

export default function HomeGroupTickets() {
  const { 
    groupedTickets, 
    loadingPublic: loading, 
    fetchPublicTicketData 
  } = useTicketStore();

  useEffect(() => {
    fetchPublicTicketData();
  }, [fetchPublicTicketData]);

  // Format date helper (e.g. "25 Oct 2026")
  const formatDate = (dateString) => {
    if (!dateString) return 'Date on request';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  // Format price helper
  const formatPrice = (val) => {
    if (val === undefined || val === null || isNaN(Number(val))) return 'PKR Contact';
    return `PKR ${Number(val).toLocaleString()}`;
  };

  // Extract top group flight schedules across all categories
  const featuredRoutes = useMemo(() => {
    if (!groupedTickets || groupedTickets.length === 0) return [];

    const routes = [];

    groupedTickets.forEach((category) => {
      (category.subcategories || []).forEach((sub) => {
        const tickets = sub.tickets || [];
        if (tickets.length > 0) {
          // Sort tickets newest first
          const sortedTickets = [...tickets].sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
          const primaryTicket = sortedTickets[0];

          routes.push({
            id: `${category._id}-${sub._id}`,
            categoryId: category._id,
            categoryName: category.name,
            subcategoryId: sub._id,
            routeName: sub.name,
            airlineName: sub.airlineName || primaryTicket.airlineName || 'Scheduled Airline',
            airlineLogo: sub.airlineLogo?.url || primaryTicket.airlineLogo?.url || null,
            tripType: sub.tripType || primaryTicket.tripType || 'one-way',
            origin: primaryTicket.departureAirport || sub.origin || 'ISB',
            destination: primaryTicket.destinationAirport || sub.destination || 'DXB',
            departureDate: primaryTicket.departureDate,
            returnDate: primaryTicket.returnDate,
            departureTime: primaryTicket.departureTime,
            arrivalTime: primaryTicket.arrivalTime,
            flightNumber: primaryTicket.flightNumber,
            price: primaryTicket.price,
            baggage: primaryTicket.baggage || '20+07 KG',
            meal: primaryTicket.meal || 'Yes',
            availableSeats: primaryTicket.availableSeats ?? 10,
            ticketsCount: tickets.length,
          });
        }
      });
    });

    // Return up to 6 prominent routes
    return routes.slice(0, 6);
  }, [groupedTickets]);

  // WhatsApp click handler for quick booking inquiries
  const handleWhatsAppBooking = (route) => {
    const phone = '923000000000'; // Default agency contact line
    const text = `Hello AK Travels! I would like to book Group Tickets for:
Route: ${route.routeName} (${route.origin} to ${route.destination})
Airline: ${route.airlineName} (Flight: ${route.flightNumber})
Date: ${formatDate(route.departureDate)}
Price: ${formatPrice(route.price)}
Please confirm seat availability and booking requirements.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <section 
      aria-label="Group Tickets" 
      className="relative w-full pt-4 sm:pt-6 md:pt-8 pb-14 sm:pb-16 md:pb-20 bg-white text-slate-800 overflow-hidden select-none"
    >
      {/* Subtle Background Lighting & Decorative Travel Trails */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-sky-100/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

        {/* Delicate Flight Trail Curve */}
        <svg 
          className="absolute top-4 left-0 w-full h-44 opacity-25 text-sky-400" 
          viewBox="0 0 1440 180" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            d="M -40 120 C 320 20, 680 180, 1080 70 C 1260 10, 1400 110, 1500 60" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            strokeDasharray="6 8" 
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header: Only "Group Tickets" Heading & Clean Description (No Pills) */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight"
          >
            Group <span className="bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 bg-clip-text text-transparent">Tickets</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-2.5 text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-xl mx-auto"
          >
            Verified scheduled airline group flights with confirmed baggage allowance, guaranteed seat allocations, and instant booking.
          </motion.p>
        </div>

        {/* Dynamic Flight Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div 
                key={n} 
                className="rounded-3xl bg-slate-50 border border-slate-200 animate-pulse h-80 flex flex-col justify-between overflow-hidden"
              >
                <div className="h-24 bg-slate-200 w-full" />
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-slate-200 rounded w-1/2" />
                  <div className="h-8 bg-slate-200 rounded w-3/4" />
                  <div className="h-10 bg-slate-200 rounded-xl w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredRoutes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {featuredRoutes.map((route, idx) => {
              const isTwoWay = route.tripType === 'two-way';
              return (
                <motion.div
                  key={route.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  whileHover={{ y: -6 }}
                  className="group relative flex flex-col justify-between rounded-3xl bg-white border border-slate-200/90 hover:border-sky-400/70 shadow-lg shadow-slate-200/60 hover:shadow-2xl hover:shadow-sky-500/15 transition-all duration-300 overflow-hidden"
                >
                  {/* Top Portion: Sky-Blue Gradient Header with Shining Sparkle Effects */}
                  <div className="relative bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 p-5 sm:p-6 text-white overflow-hidden">
                    {/* Radial Ambient Shining Highlights */}
                    <div className="absolute top-0 right-0 w-36 h-36 bg-white/20 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-sky-300/25 rounded-full blur-xl pointer-events-none" />

                    {/* Subtle Shining Sparkle Points (White glints) */}
                    <svg 
                      className="absolute inset-0 w-full h-full pointer-events-none opacity-45" 
                      viewBox="0 0 240 90" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Shining Point 1 */}
                      <circle cx="28" cy="22" r="1.5" fill="#ffffff" className="animate-pulse" />
                      {/* Shining Sparkle 1 */}
                      <path 
                        d="M 45 42 L 47 45.5 L 50.5 47 L 47 48.5 L 45 52 L 43 48.5 L 39.5 47 L 43 45.5 Z" 
                        fill="#ffffff" 
                        opacity="0.75" 
                      />
                      {/* Shining Point 2 */}
                      <circle cx="140" cy="65" r="1.8" fill="#ffffff" className="animate-pulse" />
                      {/* Shining Sparkle 2 */}
                      <path 
                        d="M 205 18 L 206.5 21 L 209.5 22.5 L 206.5 24 L 205 27 L 203.5 24 L 200.5 22.5 L 203.5 21 Z" 
                        fill="#ffffff" 
                        opacity="0.85" 
                      />
                      {/* Shining Point 3 */}
                      <circle cx="185" cy="70" r="1.2" fill="#ffffff" />
                      <circle cx="95" cy="18" r="1.4" fill="#ffffff" opacity="0.6" />
                    </svg>

                    {/* Subtle Shimmer Bottom Border */}
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-white/40 to-transparent" />

                    {/* Header Row Content */}
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {route.airlineLogo ? (
                          <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-md flex-shrink-0">
                            <img 
                              src={route.airlineLogo} 
                              alt={route.airlineName} 
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-white font-black text-sm shadow-md flex-shrink-0">
                            <FaPlaneDeparture />
                          </div>
                        )}
                        <div>
                          <h4 className="text-sm sm:text-base font-black text-white tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
                            {route.airlineName}
                          </h4>
                          <span className="text-[11px] font-mono font-semibold text-sky-100">
                            Flight {route.flightNumber}
                          </span>
                        </div>
                      </div>

                      <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-white/20 text-white backdrop-blur-md border border-white/30 shadow-xs flex-shrink-0">
                        {isTwoWay ? 'Two Way' : 'One Way'}
                      </span>
                    </div>
                  </div>

                  {/* Card Body: Flight Route, Departure Time, Dates, Baggage, Price */}
                  <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 bg-white">
                    {/* Flight Route Diagram (Origin -> Destination) */}
                    <div className="my-1">
                      <div className="flex items-center justify-between">
                        {/* Origin & Departure Time */}
                        <div className="text-left min-w-[70px]">
                          <span className="block text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            {route.origin}
                          </span>
                          <span className="block text-sm font-black text-sky-600 mt-0.5">
                            {route.departureTime || '--:--'}
                          </span>
                          <span className="block text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                            Departure
                          </span>
                        </div>

                        {/* Corridor Vector Diagram */}
                        <div className="flex-1 px-3 sm:px-4 flex flex-col items-center">
                          <span className="text-[10px] font-extrabold text-sky-600 uppercase tracking-widest mb-1">
                            Direct Flight
                          </span>
                          <div className="relative w-full h-8 flex items-center justify-center">
                            <div className="w-full h-0.5 border-t-2 border-dashed border-sky-300" />
                            <div className="absolute w-8 h-8 rounded-full bg-sky-50 border border-sky-300 flex items-center justify-center text-sky-600 shadow-xs">
                              <FaPlaneDeparture className="text-xs" />
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-400 mt-1">
                            Confirmed
                          </span>
                        </div>

                        {/* Destination & Arrival Time */}
                        <div className="text-right min-w-[70px]">
                          <span className="block text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            {route.destination}
                          </span>
                          <span className="block text-sm font-black text-sky-600 mt-0.5">
                            {route.arrivalTime || '--:--'}
                          </span>
                          <span className="block text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                            Arrival
                          </span>
                        </div>
                      </div>

                      <div className="text-center mt-3">
                        <span className="inline-block text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200/80">
                          {route.routeName}
                        </span>
                      </div>
                    </div>

                    {/* Flight Details Chips */}
                    <div className="grid grid-cols-2 gap-2 my-5 text-xs text-slate-700 font-semibold">
                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/80">
                        <HiOutlineCalendarDays className="text-sky-600 text-sm flex-shrink-0" />
                        <span className="truncate">{formatDate(route.departureDate)}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/80">
                        <FaSuitcaseRolling className="text-emerald-600 text-sm flex-shrink-0" />
                        <span className="truncate">{route.baggage}</span>
                      </div>
                    </div>

                    {/* Pricing and Action CTAs */}
                    <div className="pt-4 border-t border-slate-100 mt-auto flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
                          Group Fare
                        </span>
                        <span className="block text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                          {formatPrice(route.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleWhatsAppBooking(route)}
                          title="Instant WhatsApp Inquiry"
                          className="w-10 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-105"
                        >
                          <FaWhatsapp className="text-base" />
                        </button>

                        <Link
                          to="/tickets"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-black shadow-md shadow-sky-500/25 transition-all hover:scale-103 cursor-pointer"
                        >
                          <span>Details</span>
                          <HiArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-14 px-4 bg-slate-50 rounded-3xl border border-slate-200 max-w-xl mx-auto">
            <HiOutlineTicket className="text-4xl text-sky-500 mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-bold text-slate-800">Group Flight Schedules</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Verified scheduled airline flight allocations are regularly updated. Explore the dedicated ticket portal to view all available routes.
            </p>
            <div className="mt-5">
              <Link
                to="/tickets"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-sky-500/25"
              >
                <span>View All Tickets</span>
                <HiArrowRight />
              </Link>
            </div>
          </div>
        )}

        {/* Prominent Call to Action Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-12 sm:mt-14 relative rounded-3xl p-6 sm:p-8 md:p-10 bg-gradient-to-r from-sky-900 via-blue-900 to-slate-900 text-white border border-sky-400/30 shadow-2xl shadow-sky-950/20 backdrop-blur-xl overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
        >
          {/* Shimmer light ambient orb */}
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center md:text-left max-w-2xl">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
              Ready to Book Your Group Flight?
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed font-normal">
              Compare confirmed seat allocations, flight numbers, baggage limits, and instant confirmed prices for Saudi Arabia, UAE, and international travel.
            </p>
          </div>

          <div className="flex-shrink-0">
            <Link
              to="/tickets"
              className="inline-flex items-center gap-3 px-7 sm:px-8 py-3.5 sm:py-4 rounded-full font-black text-sm sm:text-base text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-xl shadow-sky-500/35 hover:shadow-2xl hover:shadow-sky-400/50 transition-all duration-300 hover:scale-103 cursor-pointer group"
            >
              <HiOutlineTicket className="text-lg" />
              <span>Explore Group Tickets</span>
              <HiArrowRight className="text-base group-hover:translate-x-1.5 transition-transform" />
            </Link>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
