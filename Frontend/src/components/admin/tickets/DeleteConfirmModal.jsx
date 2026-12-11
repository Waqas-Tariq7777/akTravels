import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineTrash, 
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath 
} from 'react-icons/hi2';

export default function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  itemTitle = "",
  message = "Are you sure you want to delete this record? This action cannot be undone.",
  warningNote = "",
  isDeleting = false,
}) {
  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto overscroll-contain animate-fadeIn"
        role="dialog"
        aria-modal="true"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => !isDeleting && onClose()}
          className="fixed inset-0 bg-slate-950/60"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -12 }}
          transition={{ duration: 0.18 }}
          className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 z-10 text-slate-800"
        >
          <div className="flex items-start gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 flex-shrink-0">
              <HiOutlineTrash className="text-xl" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                {title}
              </h3>
              {itemTitle && (
                <p className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md inline-block mt-1 border border-sky-100">
                  {itemTitle}
                </p>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed mb-3">
            {message}
          </p>

          {warningNote && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2 mb-4 font-medium">
              <HiOutlineExclamationTriangle className="text-base flex-shrink-0 text-amber-600 mt-0.5" />
              <span>{warningNote}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors duration-150 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors duration-150 shadow-sm shadow-rose-500/25 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {isDeleting ? (
                <>
                  <HiOutlineArrowPath className="animate-spin text-sm" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <HiOutlineTrash className="text-sm" />
                  <span>Confirm Delete</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
