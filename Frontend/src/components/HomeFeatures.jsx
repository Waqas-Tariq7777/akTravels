import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaKaaba, 
  FaPlane, 
  FaPlaneDeparture,
  FaShieldHalved,
  FaHotel,
  FaWhatsapp,
  FaCheck,
  FaClock,
  FaLocationDot,
  FaStethoscope,
  FaSuitcaseRolling,
  FaBan,
  FaPassport,
  FaHeadset
} from 'react-icons/fa6';
import { 
  HiOutlineXMark, 
  HiArrowRight,
  HiOutlineShieldCheck,
  HiOutlineBuildingOffice2
} from 'react-icons/hi2';

const WHATSAPP_NUMBER = '923008509184';

const featuresData = [
  {
    id: '01',
    title: 'Travel Insurance',
    description: 'Comprehensive medical, flight & baggage protection for worry-free travel.',
    icon: FaShieldHalved,
    gradient: 'from-emerald-500 via-teal-500 to-cyan-600',
    shadowColor: 'shadow-emerald-500/25',
    borderGlow: 'hover:border-emerald-400 hover:shadow-emerald-400/20',
    cornerLight: 'bg-emerald-400/15',
    bottomBar: 'from-emerald-400 to-teal-600',
    actionText: 'View Benefits',
    type: 'modal',
    modalType: 'insurance',
  },
  {
    id: '02',
    title: 'Umrah Packages',
    description: 'Explore trusted packages & luxury hotels for a comfortable Umrah journey.',
    icon: FaKaaba,
    gradient: 'from-amber-400 via-yellow-500 to-amber-600',
    shadowColor: 'shadow-amber-500/25',
    borderGlow: 'hover:border-amber-400 hover:shadow-amber-400/20',
    cornerLight: 'bg-amber-400/15',
    bottomBar: 'from-amber-400 to-yellow-600',
    actionText: 'View Packages',
    type: 'link',
    href: '/umrah',
  },
  {
    id: '03',
    title: 'Flight Tickets',
    description: 'Instant group tickets, PIA & worldwide airlines at competitive fares.',
    icon: FaPlaneDeparture,
    gradient: 'from-sky-400 via-blue-500 to-indigo-600',
    shadowColor: 'shadow-sky-500/25',
    borderGlow: 'hover:border-sky-400 hover:shadow-sky-400/20',
    cornerLight: 'bg-sky-400/15',
    bottomBar: 'from-sky-400 to-blue-600',
    actionText: 'Search Flights',
    type: 'link',
    href: '/tickets',
  },
  {
    id: '04',
    title: 'Hotel Booking',
    description: 'Reliable hotel reservations near city centers & holy sites worldwide.',
    icon: FaHotel,
    gradient: 'from-cyan-500 via-sky-600 to-blue-700',
    shadowColor: 'shadow-cyan-500/25',
    borderGlow: 'hover:border-cyan-400 hover:shadow-cyan-400/20',
    cornerLight: 'bg-cyan-400/15',
    bottomBar: 'from-cyan-400 to-blue-700',
    actionText: 'Explore Stays',
    type: 'modal',
    modalType: 'hotel',
  },
];

export default function HomeFeatures() {
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState(null); // 'insurance' | 'hotel' | null

  // Prevent background scroll smoothly when modal popup is active
  useEffect(() => {
    if (activeModal) {
      const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollBarWidth > 0) {
        document.body.style.paddingRight = `${scrollBarWidth}px`;
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [activeModal]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCardClick = (item) => {
    if (item.type === 'modal') {
      setActiveModal(item.modalType);
    } else if (item.type === 'link' && item.href) {
      navigate(item.href);
    }
  };

  const handleWhatsAppInquiry = (topic) => {
    const text = topic === 'insurance'
      ? 'Assalam-o-Alaikum AK Travels! I would like to inquire about international Travel Insurance plans and coverage details.'
      : 'Assalam-o-Alaikum AK Travels! I would like to inquire about reliable Hotel Booking reservations in Makkah, Madinah, or international destinations.';
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section 
      aria-label="AK Travels Key Features"
      className="relative z-30 w-full pt-0 pb-4 sm:pb-6 md:pb-8 bg-gradient-to-b from-transparent via-sky-50/20 to-white overflow-visible select-none"
    >
      {/* Decorative Flight Path & Route Curve */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none" aria-hidden="true">
        <svg 
          className="absolute top-0 left-0 w-full h-40 opacity-30 text-sky-400/60" 
          viewBox="0 0 1440 160" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            d="M -40,110 C 260,20 540,150 820,60 C 1100,-20 1320,120 1480,50" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            strokeDasharray="6 8"
          />
        </svg>

        {/* Floating Mini Airplane */}
        <motion.div 
          animate={{
            x: [0, 8, 0],
            y: [0, -6, 0],
            rotate: [18, 22, 18],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-12 right-16 sm:right-28 lg:right-40 text-sky-500/50 hidden sm:block"
        >
          <FaPlane className="text-base sm:text-lg drop-shadow-xs" />
        </motion.div>

        {/* Gentle Ambient Background Glow */}
        <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[220px] bg-gradient-to-r from-sky-200/25 via-blue-200/15 to-sky-100/20 blur-2xl rounded-full pointer-events-none" />
        <div className="absolute -bottom-10 right-10 w-[380px] h-[180px] bg-sky-200/20 blur-2xl rounded-full pointer-events-none" />
      </div>

      {/* Overlapping Cards Container - Sits cleanly on top of the hero banner image */}
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 md:-mt-10 lg:-mt-12">
        
        {/* 4 Interactive Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-5.5">
          {featuresData.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <motion.div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => handleCardClick(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(item);
                  }
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-20px' }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                whileHover={{ y: -7, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`group relative flex flex-col justify-between rounded-2xl p-5 sm:p-5.5 bg-white border border-slate-100 ${item.borderGlow} shadow-[0_16px_36px_-6px_rgba(2,132,199,0.18),0_4px_12px_rgba(0,0,0,0.06)] hover:shadow-[0_24px_48px_-8px_rgba(2,132,199,0.28)] transition-all duration-300 overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/50`}
              >
                {/* Subtle Layered Gradient & Corner Glow */}
                <div 
                  className={`absolute -top-10 -right-10 w-24 h-24 ${item.cornerLight} rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none`}
                  aria-hidden="true"
                />
                <div 
                  className="absolute inset-0 bg-gradient-to-b from-sky-50/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
                  aria-hidden="true"
                />

                {/* Top Row: Oversized Gradient Icon Container + Watermark Number */}
                <div className="relative z-10 flex items-center justify-between mb-3.5">
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 4 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 15 }}
                    className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center shadow-md ${item.shadowColor} ring-2 ring-white/80 transition-shadow duration-300`}
                  >
                    <IconComponent className="text-2xl sm:text-[26px] text-white drop-shadow-xs" />
                  </motion.div>

                  <span className="text-xl sm:text-2xl font-black font-mono text-sky-900/10 group-hover:text-sky-500/25 transition-colors duration-300 select-none">
                    {item.id}
                  </span>
                </div>

                {/* Typography: Bold Heading & Concise Description */}
                <div className="relative z-10 flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight group-hover:text-sky-600 transition-colors duration-200">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Row: Call-to-action prompt + Animated Bar */}
                <div className="relative z-10 pt-4 mt-auto">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-sky-600 mb-2 transition-colors duration-200">
                    <span>{item.actionText}</span>
                    <HiArrowRight className="text-sm transform group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                  <div 
                    className={`h-1 w-7 group-hover:w-full rounded-full bg-gradient-to-r ${item.bottomBar} transition-all duration-400 ease-out`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>

      {/* ======================================================== */}
      {/* ANIMATED POPUP MODALS FOR CARDS 1 & 4 (PORTAL AT ROOT)   */}
      {/* ======================================================== */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {activeModal && (
            <div 
              className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain"
              role="dialog"
              aria-modal="true"
            >
              {/* High-Performance Clean Dark Backdrop (No GPU-blur lag) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                onClick={() => setActiveModal(null)}
                className="fixed inset-0 bg-slate-950/80"
                aria-hidden="true"
              />

              {/* Modal Content Box - Zero-Lag Snappy Animation */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 my-8 flex flex-col max-h-[90vh]"
              >
              {/* =================== MODAL 1: TRAVEL INSURANCE =================== */}
              {activeModal === 'insurance' && (
                <>
                  {/* Top Gradient Banner */}
                  <div className="relative p-6 sm:p-7 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 text-white overflow-hidden flex-shrink-0">
                    {/* Background Glows */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/15 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-teal-300/20 rounded-full blur-2xl pointer-events-none" />

                    {/* Close Button */}
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      aria-label="Close Travel Insurance Modal"
                      className="absolute top-5 right-5 p-2 rounded-full bg-white/20 hover:bg-white/35 active:scale-95 text-white transition-colors duration-150 cursor-pointer focus:outline-none"
                    >
                      <HiOutlineXMark className="text-xl" />
                    </button>

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider text-emerald-200 mb-2 border border-white/25">
                      <HiOutlineShieldCheck className="text-sm" />
                      <span>Embassy & Schengen Approved</span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                      International Travel Insurance
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-normal max-w-lg">
                      Complete emergency medical, luggage protection, and flight disruption coverage for stress-free journeys worldwide.
                    </p>
                  </div>

                  {/* Scrollable Body Content */}
                  <div className="p-6 sm:p-7 overflow-y-auto space-y-6 text-slate-700 custom-scrollbar">
                    {/* Overview Callout */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Whether you are traveling for holy Umrah, visiting family in the UK/Europe, or touring globally, AK Travels provides instant, embassy-compliant travel insurance policies recognized by all international visa processing centers.
                    </div>

                    {/* Key Benefits Grid */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                        Coverage & Policy Benefits
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        
                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-emerald-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaStethoscope className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">Emergency Medical Care</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Hospitalization, emergency prescriptions & doctor visits abroad.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-emerald-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaSuitcaseRolling className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">Baggage Loss & Delay</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Financial reimbursement for delayed or lost checked luggage.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-emerald-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaBan className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">Flight Cancellation</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Coverage for missed departures and non-refundable trip cancellations.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-emerald-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaPassport className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">Worldwide Compliant</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Official policy documents accepted by all foreign consulates.</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Support & Turnaround Time Note */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/70 text-xs text-slate-600">
                      <FaClock className="text-emerald-600 flex-shrink-0 text-sm" />
                      <span>Instant issuance within minutes. 24/7 dedicated global assistance helpline.</span>
                    </div>
                  </div>

                  {/* Modal Footer with Contact Actions */}
                  <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-200 active:scale-95 transition-colors duration-150 cursor-pointer focus:outline-none"
                    >
                      Close
                    </button>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <Link
                        to="/contact"
                        onClick={() => setActiveModal(null)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-colors duration-150 shadow-2xs focus:outline-none"
                      >
                        <span>Contact Page</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleWhatsAppInquiry('insurance')}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 active:scale-95 shadow-md shadow-emerald-600/30 transition-colors duration-150 cursor-pointer focus:outline-none"
                      >
                        <FaWhatsapp className="text-base" />
                        <span>Inquire on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* =================== MODAL 2: HOTEL BOOKING =================== */}
              {activeModal === 'hotel' && (
                <>
                  {/* Top Gradient Banner */}
                  <div className="relative p-6 sm:p-7 bg-gradient-to-br from-cyan-600 via-sky-600 to-blue-700 text-white overflow-hidden flex-shrink-0">
                    {/* Background Glows */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/15 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-sky-300/20 rounded-full blur-2xl pointer-events-none" />

                    {/* Close Button */}
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      aria-label="Close Hotel Booking Modal"
                      className="absolute top-5 right-5 p-2 rounded-full bg-white/20 hover:bg-white/35 active:scale-95 text-white transition-colors duration-150 cursor-pointer focus:outline-none"
                    >
                      <HiOutlineXMark className="text-xl" />
                    </button>

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider text-sky-200 mb-2 border border-white/25">
                      <HiOutlineBuildingOffice2 className="text-sm" />
                      <span>Verified Accommodations • Best Rates</span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                      Worldwide & Holy Sites Hotel Booking
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-sky-100/90 leading-relaxed font-normal max-w-lg">
                      Reliable, verified accommodations near the Haram in Makkah, Masjid Nabawi in Madinah, and top city centers globally.
                    </p>
                  </div>

                  {/* Scrollable Body Content */}
                  <div className="p-6 sm:p-7 overflow-y-auto space-y-6 text-slate-700 custom-scrollbar">
                    {/* Overview Callout */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-100/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Enjoy 100% confirmed, hassle-free hotel reservations with instant vouchers issued before departure. Whether you require luxury 5-star suites overlooking the Kaaba or affordable family rooms near transportation hubs, we ensure comfort and reliability.
                    </div>

                    {/* Highlights & Features Grid */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                        Reliable Booking Features
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        
                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-sky-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaCheck className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">100% Confirmed Vouchers</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Direct hotel confirmations before departure—zero check-in hassle.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-sky-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaKaaba className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">Steps Away from Haram</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Prime Makkah & Madinah hotels with 24/7 dedicated shuttle options.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-sky-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaHotel className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">All Types Hotel Booking</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Custom selections from affordable sharing to executive luxury suites.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-sky-300 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FaHeadset className="text-sm" />
                          </div>
                          <div>
                            <span className="font-bold text-xs sm:text-sm text-slate-900 block">24/7 On-Ground Concierge</span>
                            <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">Support for room extensions, special arrangements & transfers.</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Top Destinations Supported */}
                    <div className="p-3.5 rounded-xl bg-slate-100/70 text-xs text-slate-600 space-y-1">
                      <span className="font-bold text-slate-800 block text-xs">Featured Destinations:</span>
                      <p className="text-[11px] leading-relaxed">
                        Makkah • Madinah • Jeddah • Dubai • London • Birmingham • Istanbul • Baku • Kuala Lumpur & worldwide.
                      </p>
                    </div>
                  </div>

                  {/* Modal Footer with Contact Actions */}
                  <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-200 active:scale-95 transition-colors duration-150 cursor-pointer focus:outline-none"
                    >
                      Close
                    </button>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <Link
                        to="/contact"
                        onClick={() => setActiveModal(null)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-colors duration-150 shadow-2xs focus:outline-none"
                      >
                        <span>Contact Page</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleWhatsAppInquiry('hotel')}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-sky-600 hover:bg-sky-500 active:bg-sky-700 active:scale-95 shadow-md shadow-sky-600/30 transition-colors duration-150 cursor-pointer focus:outline-none"
                      >
                        <FaWhatsapp className="text-base" />
                        <span>Inquire on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
    )}
    </section>
  );
}
