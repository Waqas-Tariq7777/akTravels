import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlaneDeparture } from 'react-icons/fa6';
import { HiOutlineSparkles } from 'react-icons/hi2';

/**
 * Modern travel-inspired Flight Loader Modal with animated airplane across a flight path.
 * 
 * @param {boolean} isOpen - Whether the modal is visible
 * @param {string} title - Primary heading (e.g. "Preparing Your Profile...")
 * @param {string} message - Subtitle scenario description (e.g. "Getting things ready for your journey...")
 */
export default function FlightLoaderModal({
  isOpen = false,
  title = 'Preparing Your Profile...',
  message = 'Getting things ready for your journey...',
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          {/* Frosted Glass Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: -10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm rounded-3xl bg-white/95 backdrop-blur-xl border border-sky-100 shadow-2xl shadow-sky-950/20 p-6 sm:p-7 text-center overflow-hidden z-10"
          >
            {/* Atmospheric Ambient Glow */}
            <div className="absolute -top-12 -left-12 w-36 h-36 bg-sky-400/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />

            {/* Flight Path Animation Area */}
            <div className="relative w-full h-24 mb-3 flex flex-col justify-center items-center">
              
              {/* Runway / Air Corridor Card */}
              <div className="relative w-full h-16 rounded-2xl bg-gradient-to-r from-sky-50/90 via-blue-50/70 to-indigo-50/90 border border-sky-100 flex items-center px-4 overflow-hidden">
                
                {/* Radar Grid Texture */}
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:12px_12px]" />

                {/* Dashed Flight Trail SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
                  <line 
                    x1="12" 
                    y1="50%" 
                    x2="95%" 
                    y2="50%" 
                    stroke="rgba(56, 189, 248, 0.45)" 
                    strokeWidth="2" 
                    strokeDasharray="5 5" 
                  />
                </svg>

                {/* Animated Airplane Flying Along Path */}
                <motion.div
                  animate={{
                    x: ['-8%', '106%'],
                    y: [0, -4, 2, -3, 0],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.2,
                    ease: 'easeInOut',
                  }}
                  className="absolute z-10 flex items-center"
                >
                  <div className="relative transform rotate-12">
                    <FaPlaneDeparture className="text-xl sm:text-2xl text-sky-600 drop-shadow-[0_2px_8px_rgba(2,132,199,0.5)]" />
                    
                    {/* Glowing Engine Jet Vapor */}
                    <motion.div
                      animate={{ scale: [0.6, 1.2, 0.6], opacity: [0.4, 0.8, 0.4] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                      className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-sky-400 blur-[1px]"
                    />
                  </div>
                </motion.div>

                {/* Arrival Destination Waypoint */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full border-2 border-sky-500 bg-white" />
                </div>
              </div>
            </div>

            {/* Travel Desk Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200/70 text-sky-700 text-xs font-bold tracking-wide uppercase mb-2 shadow-xs">
              <HiOutlineSparkles className="text-xs text-sky-500 animate-spin" />
              <span>AK Travels Flight Desk</span>
            </div>

            {/* Main Title */}
            <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              {title}
            </h3>

            {/* Description / Scenario Subtitle */}
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed font-medium">
              {message}
            </p>

            {/* Animated Progress Shimmer */}
            <div className="mt-5 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden relative">
              <motion.div
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  ease: 'easeInOut',
                }}
                className="w-1/2 h-full rounded-full bg-gradient-to-r from-sky-400 via-sky-500 to-blue-600"
              />
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
