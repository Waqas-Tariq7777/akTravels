import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineXMark, 
  HiOutlineShieldCheck, 
  HiOutlineEnvelope, 
  HiOutlinePhone, 
  HiOutlineMapPin, 
  HiOutlineArrowRightOnRectangle,
  HiOutlineCheckBadge,
} from 'react-icons/hi2';
import { FaShieldHalved } from 'react-icons/fa6';

export default function AdminProfileModal({ isOpen, onClose, user, onLogout }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/45"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -12 }}
          transition={{ duration: 0.15 }}
          className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-2xl text-slate-800 z-10 overflow-hidden"
        >
          {/* Top Decorative Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-2xs">
                ADMIN
              </span>
              <span className="text-xs font-bold text-slate-600">
                Administrator Profile
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
              title="Close Profile Panel"
            >
              <HiOutlineXMark className="text-xl" />
            </button>
          </div>

          {/* Profile Overview Card */}
          <div className="py-5">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-sky-50/70 via-white to-blue-50/50 border border-sky-100 shadow-2xs">
              <div className="relative flex-shrink-0">
                <img
                  src={user?.profilePic?.url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
                  alt={user?.username || "Admin Profile"}
                  className="w-16 h-16 rounded-xl object-cover ring-2 ring-sky-500/40 shadow-sm"
                />
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                </span>
              </div>

              <div className="overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-lg font-black text-slate-900 truncate">
                    {user?.name || user?.username || 'System Administrator'}
                  </h3>
                  <HiOutlineCheckBadge className="text-sky-600 text-base flex-shrink-0" title="Verified Administrator" />
                </div>
                <span className="text-xs text-slate-500 font-medium block">
                  @{user?.username || 'superadmin'}
                </span>
                <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-sky-100/80 text-sky-700 border border-sky-200">
                  <FaShieldHalved className="text-[9px]" /> Full System Authority
                </span>
              </div>
            </div>

            {/* Information Grid */}
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <HiOutlineEnvelope className="text-sky-600 text-base flex-shrink-0" />
                <div className="overflow-hidden">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Email Address</span>
                  <span className="font-semibold text-slate-800 truncate block">
                    {user?.email || 'abid.aktravels@gmail.com'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
                    <HiOutlinePhone className="text-sky-600 text-xs" /> Phone
                  </span>
                  <span className="font-semibold text-slate-800 block mt-0.5 truncate">
                    {user?.phone || '05827-437381'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
                    <HiOutlineMapPin className="text-sky-600 text-xs" /> Headquarters
                  </span>
                  <span className="font-semibold text-slate-800 block mt-0.5 truncate">
                    {user?.city || 'Mirpur, A.K.'}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Permissions Scope</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-600">
                    Flight Tickets
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-600">
                    Hajj & Umrah
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-600">
                    User Control
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-600">
                    Finance Reports
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors duration-150 cursor-pointer border border-slate-200"
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                if (onLogout) onLogout();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition-colors duration-150 cursor-pointer shadow-sm shadow-rose-500/20"
            >
              <HiOutlineArrowRightOnRectangle className="text-sm" />
              <span>Sign Out</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
