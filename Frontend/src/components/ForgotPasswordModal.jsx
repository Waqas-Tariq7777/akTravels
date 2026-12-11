import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineXMark, 
  HiOutlineEnvelope, 
  HiOutlineKey,
  HiOutlineShieldCheck
} from 'react-icons/hi2';
import { FaWhatsapp } from 'react-icons/fa6';

export default function ForgotPasswordModal({ isOpen, onClose }) {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const supportEmail = 'ticketing.aktravels@yahoo.com';
  const whatsappNumber = '923008509184';
  const formattedPhone = '0300 8509184';

  const emailSubject = encodeURIComponent('Password Reset Assistance - AK Travels');
  const emailBody = encodeURIComponent(
    'Hello AK Travels Support Team,\n\nI need assistance resetting my account password.\n\nMy Account Details:\n- Registered Email:\n- Username / Phone:\n\nThank you!'
  );
  const emailMailto = `mailto:${supportEmail}?subject=${emailSubject}&body=${emailBody}`;

  const whatsappMessage = encodeURIComponent(
    'Hello AK Travels, I need assistance with resetting my account password.'
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="forgot-password-title"
      >
        {/* Backdrop Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
        />

        {/* Modal Dialog Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-sky-100 z-10 text-slate-800 overflow-hidden"
        >
          {/* Subtle Top Decorative Gradient Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-sky-500 to-blue-600" />

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100/80 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            aria-label="Close popup"
          >
            <HiOutlineXMark className="text-xl" />
          </button>

          {/* Header with Icon and Title */}
          <div className="flex items-start gap-3.5 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/30 flex-shrink-0">
              <HiOutlineKey className="text-2xl" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200/60 mb-1">
                <HiOutlineShieldCheck className="text-xs" /> Account Recovery
              </span>
              <h2 id="forgot-password-title" className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-snug">
                Forgot Password?
              </h2>
            </div>
          </div>

          {/* Clean Explanatory Prompt */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50/70 to-blue-50/40 border border-sky-100 text-xs sm:text-sm text-slate-700 leading-relaxed mb-5">
            <p className="font-medium">
              Forgot your password? Please contact us via WhatsApp or email for assistance with resetting your password.
            </p>
          </div>

          {/* Direct Action Contact Buttons */}
          <div className="space-y-3">
            {/* WhatsApp Direct Chat Button */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between p-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-md hover:shadow-lg hover:shadow-emerald-500/25 transition-all duration-200 active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white text-xl flex-shrink-0 group-hover:scale-105 transition-transform">
                  <FaWhatsapp />
                </div>
                <div className="text-left">
                  <span className="text-[11px] font-semibold text-emerald-100 block uppercase tracking-wider">
                    Instant Messaging
                  </span>
                  <span className="text-sm font-bold block leading-tight">
                    Contact via WhatsApp
                  </span>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/20 text-white backdrop-blur-xs">
                {formattedPhone}
              </span>
            </a>

            {/* Email Contact Button */}
            <a
              href={emailMailto}
              className="group flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:via-sky-700 hover:to-blue-700 text-white shadow-md hover:shadow-lg hover:shadow-sky-500/25 transition-all duration-200 active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white text-xl flex-shrink-0 group-hover:scale-105 transition-transform">
                  <HiOutlineEnvelope />
                </div>
                <div className="text-left">
                  <span className="text-[11px] font-semibold text-sky-100 block uppercase tracking-wider">
                    Official Support
                  </span>
                  <span className="text-sm font-bold block leading-tight">
                    Contact via Email
                  </span>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/20 text-white backdrop-blur-xs truncate max-w-[150px]">
                {supportEmail}
              </span>
            </a>
          </div>

          {/* Bottom Security Note and Close */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
              <HiOutlineShieldCheck className="text-sky-600 text-sm" />
              AK Travels Support Team
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
