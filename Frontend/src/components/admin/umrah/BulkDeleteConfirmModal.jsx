import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineExclamationTriangle,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineArrowPath,
} from 'react-icons/hi2';

export default function BulkDeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  selectedGroupsCount = 0,
  selectedPackagesCount = 0,
  selectedGroupsList = [],
  isDeleting = false,
}) {
  if (!isOpen) return null;

  const totalItems = selectedGroupsCount + selectedPackagesCount;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.15 }}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-lg overflow-hidden flex flex-col"
      >
        {/* Top Header */}
        <div className="p-5 sm:p-6 pb-4 flex items-start gap-3.5 border-b border-slate-100">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center text-xl flex-shrink-0 shadow-2xs">
            <HiOutlineTrash />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              Confirm Bulk Deletion
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Review selected Umrah packages and subpackages before permanent removal.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-40"
          >
            <HiOutlineXMark className="text-xl" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-4">
          
          {/* Summary Badges */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className={`p-3 rounded-xl border text-center ${
              selectedGroupsCount > 0
                ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}>
              <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">
                Main Packages
              </span>
              <span className="text-xl font-black block mt-0.5">
                {selectedGroupsCount}
              </span>
            </div>

            <div className={`p-3 rounded-xl border text-center ${
              selectedPackagesCount > 0
                ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}>
              <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">
                Subpackages
              </span>
              <span className="text-xl font-black block mt-0.5">
                {selectedPackagesCount}
              </span>
            </div>
          </div>

          {/* Explanation Notes */}
          <div className="space-y-2 text-xs text-slate-600">
            {selectedGroupsCount > 0 && (
              <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200 text-rose-900 space-y-1">
                <span className="font-bold flex items-center gap-1.5">
                  <HiOutlineExclamationTriangle className="text-rose-600 text-sm flex-shrink-0" />
                  <span>Main Packages Selected:</span>
                </span>
                <p className="text-[11px] leading-relaxed text-rose-800">
                  Deleting {selectedGroupsCount} main package(s) will automatically delete all their associated hotel subpackages and pricing tiers.
                </p>
                {selectedGroupsList.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {selectedGroupsList.map((g) => (
                      <span
                        key={g._id}
                        className="inline-block px-2 py-0.5 rounded bg-white text-rose-800 font-mono text-[10px] font-bold border border-rose-200 shadow-2xs"
                      >
                        {g.groupCode} ({g.sector})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedPackagesCount > 0 && selectedGroupsCount === 0 && (
              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-amber-900 space-y-1">
                <span className="font-bold flex items-center gap-1.5">
                  <HiOutlineExclamationTriangle className="text-amber-600 text-sm flex-shrink-0" />
                  <span>Subpackages Selected Only:</span>
                </span>
                <p className="text-[11px] leading-relaxed text-amber-800">
                  Only the {selectedPackagesCount} selected hotel subpackage(s) will be deleted. Their parent Umrah groups will remain intact and starting prices will be automatically recalculated.
                </p>
              </div>
            )}

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-[11px] flex items-center gap-2">
              <span className="text-rose-500 font-bold">⚠️ Warning:</span>
              <span>This operation is permanent and cannot be undone.</span>
            </div>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 sm:p-5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="cursor-pointer px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={totalItems === 0 || isDeleting}
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition-all disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <HiOutlineArrowPath className="animate-spin text-sm" />
                <span>Deleting Items...</span>
              </>
            ) : (
              <>
                <HiOutlineTrash className="text-sm" />
                <span>Delete {totalItems} Selected Item{totalItems !== 1 ? 's' : ''}</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

