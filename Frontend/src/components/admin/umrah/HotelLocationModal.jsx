import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineXMark, HiOutlineMapPin, HiOutlineArrowTopRightOnSquare } from 'react-icons/hi2';
import { FaKaaba, FaMosque } from 'react-icons/fa6';

export default function HotelLocationModal({ isOpen, onClose, hotel }) {
  if (!isOpen || !hotel) return null;

  const isMakkah = hotel.city === 'Makkah';
  const Icon = isMakkah ? FaKaaba : FaMosque;
  const distanceInfo = isMakkah 
    ? (hotel.distanceFromHaram || hotel.distance || 'Near Haram')
    : (hotel.distanceFromMasjidNabawi || hotel.distance || 'Near Masjid Nabawi');

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-sky-600 to-sky-700 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Icon className="text-xl text-amber-300" />
              </div>
              <div>
                <h3 className="font-bold text-base tracking-tight">{hotel.name}</h3>
                <span className="text-xs text-sky-100 flex items-center gap-1">
                  <HiOutlineMapPin className="text-sm" /> {hotel.city}, Saudi Arabia
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="cursor-pointer p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <HiOutlineXMark className="text-xl" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {/* Distance & Shuttle Info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-sky-50 border border-sky-100 rounded-xl p-3.5">
                <span className="text-[11px] font-semibold text-sky-700 uppercase tracking-wider block">
                  {isMakkah ? 'Distance to Haram' : 'Distance to Masjid Nabawi'}
                </span>
                <span className="text-sm font-extrabold text-slate-800 mt-1 block">
                  {distanceInfo}
                </span>
              </div>

              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3.5">
                <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">
                  Shuttle Service
                </span>
                <span className="text-sm font-extrabold text-slate-800 mt-1 block">
                  {hotel.shuttleService?.available ? 'Available' : 'Walking Distance'}
                </span>
                {hotel.shuttleService?.details && (
                  <span className="text-[11px] text-slate-600 block mt-0.5">
                    {hotel.shuttleService.details}
                  </span>
                )}
              </div>
            </div>

            {/* Address */}
            {hotel.location?.address && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Hotel Address
                </span>
                <span className="text-xs text-slate-800 font-medium mt-1 block">
                  {hotel.location.address}
                </span>
              </div>
            )}

            {/* Coordinates / Map link */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Coordinates
                </span>
                <span className="text-xs font-mono text-slate-700">
                  {hotel.location?.latitude && hotel.location?.longitude
                    ? `${hotel.location.latitude}, ${hotel.location.longitude}`
                    : '21.4225° N, 39.8262° E'}
                </span>
              </div>

              <a
                href={
                  hotel.location?.mapUrl ||
                  `https://maps.google.com/?q=${encodeURIComponent(
                    hotel.name + ' ' + hotel.city
                  )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                <span>Open in Google Maps</span>
                <HiOutlineArrowTopRightOnSquare className="text-sm" />
              </a>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button
              onClick={onClose}
              className="cursor-pointer px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200/80 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

