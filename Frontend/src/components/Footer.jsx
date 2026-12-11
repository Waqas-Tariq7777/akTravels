import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaFacebookF, 
  FaInstagram, 
  FaXTwitter, 
  FaWhatsapp, 
  FaLinkedinIn,
  FaEye,
  FaBullseye,
  FaBuilding,
  FaEnvelope,
  FaHeadset
} from 'react-icons/fa6';
import { 
  HiOutlinePhone, 
  HiOutlineEnvelope, 
  HiOutlineMapPin, 
  HiOutlineClock, 
  HiChevronRight, 
  HiOutlineShieldCheck,
  HiOutlineXMark
} from 'react-icons/hi2';

import logoImg from '../assets/Images/Logo BG Transparent.png';
import { useAuthStore } from '../store/useAuthStore';

const socialLinks = [
  { name: 'Facebook', href: 'https://facebook.com', icon: FaFacebookF, label: 'Facebook' },
  { name: 'Instagram', href: 'https://instagram.com', icon: FaInstagram, label: 'Instagram' },
  { name: 'Twitter/X', href: 'https://twitter.com', icon: FaXTwitter, label: 'Twitter/X' },
  { name: 'WhatsApp', href: 'https://wa.me/923008509184?text=Hello%20AK%20Travels!%20I%20have%20an%20inquiry.', icon: FaWhatsapp, label: 'WhatsApp' },
  { name: 'LinkedIn', href: 'https://linkedin.com', icon: FaLinkedinIn, label: 'LinkedIn' },
];

export default function Footer() {
  const { user, isAdmin } = useAuthStore();
  const currentYear = new Date().getFullYear();

  // Company Information Modal State (About Us, Vision, Mission, Contact Us)
  const [modalContent, setModalContent] = useState(null);

  const openCompanyModal = (type) => {
    setModalContent(type);
  };

  const closeModal = () => {
    setModalContent(null);
  };

  const scrollToContact = (e) => {
    e.preventDefault();
    const contactElement = document.getElementById('footer-contact');
    if (contactElement) {
      contactElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full bg-gradient-to-br from-sky-600 via-sky-700 to-sky-900 text-white relative z-30 border-t-2 border-white/20 overflow-hidden select-none shadow-2xl">
      
      {/* 1. Subtle White Glowing Dots & Starfield Effect in Sky-Blue Background */}
      <div 
        className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.20)_1.5px,transparent_1.5px)] [background-size:24px_24px] pointer-events-none" 
        aria-hidden="true" 
      />

      {/* Decorative subtle white glowing points & animated sparkles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
        <span className="absolute top-6 left-12 w-1.5 h-1.5 bg-white rounded-full opacity-80 animate-ping" />
        <span className="absolute top-16 right-20 w-2 h-2 bg-white rounded-full opacity-75 animate-pulse" />
        <span className="absolute top-1/3 left-1/4 w-1.5 h-1.5 bg-white/90 rounded-full blur-[0.5px] animate-pulse" />
        <span className="absolute top-1/2 right-1/3 w-2 h-2 bg-white/60 rounded-full animate-ping" />
        <span className="absolute bottom-16 left-1/3 w-1.5 h-1.5 bg-white/85 rounded-full animate-pulse" />
        <span className="absolute bottom-24 right-14 w-2 h-2 bg-white/75 rounded-full blur-[0.5px]" />
        <span className="absolute top-1/4 right-1/2 w-1 h-1 bg-white/80 rounded-full animate-pulse" />
        <span className="absolute bottom-1/3 left-14 w-1.5 h-1.5 bg-white/70 rounded-full" />
        <span className="absolute top-8 left-2/3 w-2 h-2 bg-white/60 rounded-full animate-pulse" />
      </div>

      {/* Main Footer Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 lg:pt-16 pb-8 sm:pb-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1fr] gap-8 lg:gap-8 xl:gap-10">
          
          {/* ======================================================== */}
          {/* 1. LOGO & ABOUT SECTION (Just a bit wider than others)   */}
          {/* ======================================================== */}
          <div className="space-y-4 sm:space-y-5">
            {/* Logo on white rounded container for optimal contrast */}
            <Link 
              to="/" 
              className="inline-block bg-white px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl shadow-lg hover:shadow-white/30 transition-all duration-300 transform hover:scale-104 focus:outline-none focus:ring-2 focus:ring-white"
              aria-label="AK Travels Home"
            >
              <img 
                src={logoImg} 
                alt="AK Travels - Explore The Wonderful World" 
                className="h-14 sm:h-16 lg:h-18 w-auto object-contain filter drop-shadow-xs"
              />
            </Link>

            {/* Short Professional Description of AK Travels */}
            <p className="text-xs sm:text-sm text-sky-50 leading-relaxed max-w-sm font-normal drop-shadow-xs">
              Your trusted partner for international flight bookings, verified group departures, and sacred Hajj & Umrah journeys with 24/7 dedicated assistance.
            </p>

            {/* Accreditation & Trust Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-medium backdrop-blur-xs shadow-xs">
              <HiOutlineShieldCheck className="text-sm text-sky-200" />
              <span>Certified Travel Agency • Mirpur, A.K.</span>
            </div>

            {/* Social Media Links (Visible for design, non-clickable with interactive hover effects) */}
            <div className="pt-1">
              <span className="block text-xs font-semibold text-sky-100 uppercase tracking-wider mb-2.5">
                Connect With Us
              </span>
              <div className="flex items-center gap-2 select-none">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <span
                      key={social.name}
                      aria-label={social.label}
                      title={social.label}
                      className="w-8 h-8 rounded-lg bg-white/20 border border-white/30 text-white hover:bg-white hover:text-sky-700 hover:scale-115 hover:shadow-md hover:border-white flex items-center justify-center shadow-sm transition-all duration-200 cursor-default select-none"
                    >
                      <Icon className="text-xs" />
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* 2. COMPANY SECTION (Equal Width: 1fr)                    */}
          {/* ======================================================== */}
          <div className="space-y-3.5 sm:space-y-4">
            <h4 className="text-sm sm:text-base font-extrabold text-white tracking-wide uppercase border-b border-white/25 pb-2">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  to="/about"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors text-left cursor-pointer focus:outline-none"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>About Us</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/vision"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors text-left cursor-pointer focus:outline-none"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>Our Vision</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/mission"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors text-left cursor-pointer focus:outline-none"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>Our Mission</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors text-left cursor-pointer focus:outline-none"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>Contact Us</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* ======================================================== */}
          {/* 3. QUICK LINKS (Equal Width: 1fr)                        */}
          {/* ======================================================== */}
          <div className="space-y-3.5 sm:space-y-4">
            <h4 className="text-sm sm:text-base font-extrabold text-white tracking-wide uppercase border-b border-white/25 pb-2">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  to="/"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/tickets"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>Group Tickets</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>Contact Us</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/umrah"
                  className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors"
                >
                  <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                  <span>Hajj & Umrah</span>
                </Link>
              </li>
              {user ? (
                isAdmin ? (
                  <li>
                    <Link
                      to="/admin"
                      className="group inline-flex items-center gap-1.5 text-white hover:text-sky-200 transition-colors font-medium"
                    >
                      <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                      <span>Admin Dashboard</span>
                    </Link>
                  </li>
                ) : (
                  <li>
                    <Link
                      to="/profile"
                      className="group inline-flex items-center gap-1.5 text-white hover:text-sky-200 transition-colors font-medium"
                    >
                      <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                      <span>My Profile</span>
                    </Link>
                  </li>
                )
              ) : (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors"
                    >
                      <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                      <span>Member Login</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="group inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors"
                    >
                      <HiChevronRight className="text-xs text-sky-200 group-hover:translate-x-1 transition-transform" />
                      <span>Register Account</span>
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* ======================================================== */}
          {/* 4. CONTACT US (Equal Width: 1fr)                         */}
          {/* ======================================================== */}
          <div id="footer-contact" className="space-y-3.5 sm:space-y-4 scroll-mt-24">
            <h4 className="text-sm sm:text-base font-extrabold text-white tracking-wide uppercase border-b border-white/25 pb-2">
              Contact Us
            </h4>
            
            <div className="space-y-3 text-xs sm:text-sm">
              {/* Office Address */}
              <div className="flex items-start gap-2.5 text-sky-50">
                <HiOutlineMapPin className="text-white text-base mt-0.5 flex-shrink-0" />
                <span className="leading-snug">
                  Office # 12-A, Quaid-e-Azam Stadium, Opposite Toyota Azad Motors, Mirpur, Azad Kashmir.
                </span>
              </div>

              {/* Landline Phone Numbers */}
              <div className="flex items-center gap-2.5 text-sky-50">
                <HiOutlinePhone className="text-white text-sm flex-shrink-0" />
                <a 
                  href="tel:05827437381"
                  className="hover:text-white transition-colors font-semibold text-white/95"
                  title="Call AK Travels Office"
                >
                  05827-437381-82-83
                </a>
              </div>

              {/* Official Business WhatsApp Chat */}
              <div className="flex items-center gap-2.5 text-sky-50">
                <FaWhatsapp className="text-emerald-300 text-base flex-shrink-0" />
                <a 
                  href="https://wa.me/923008509184?text=Hello%20AK%20Travels!%20I%20have%20an%20inquiry%20regarding%20ticket%20booking."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors font-semibold text-emerald-300"
                  title="Chat on WhatsApp"
                >
                  WhatsApp: 0300 8509184
                </a>
              </div>

              {/* Official Email */}
              <div className="flex items-center gap-2.5 text-sky-50">
                <HiOutlineEnvelope className="text-white text-sm flex-shrink-0" />
                <a 
                  href="mailto:ticketing.aktravels@yahoo.com"
                  className="hover:text-white transition-colors break-all font-medium text-white/95"
                  title="Official Email"
                >
                  ticketing.aktravels@yahoo.com
                </a>
              </div>

              {/* Working Hours */}
              <div className="pt-1 flex items-center gap-2 text-sky-100 text-[11px] sm:text-xs">
                <HiOutlineClock className="text-white text-sm flex-shrink-0" />
                <span>Mon - Sat: 9:00 AM - 8:00 PM (AJK Time)</span>
              </div>
            </div>
          </div>

        </div>

        {/* ======================================================== */}
        {/* BOTTOM COPYRIGHT & BRANDING BAR                          */}
        {/* ======================================================== */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sky-100">
          <p className="text-center sm:text-left">
            &copy; {currentYear} <span className="text-white font-bold">AK Travels</span>. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] sm:text-xs text-sky-100">
            <span className="hover:text-white transition-colors">Mirpur, Azad Kashmir</span>
            <span>•</span>
            <span className="hover:text-white transition-colors">Official Airline Ticket Booking</span>
            <span>•</span>
            <span className="hover:text-white transition-colors">Hajj & Umrah Services</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* COMPANY INFO MODAL (About Us, Vision, Mission)           */}
      {/* ======================================================== */}
      <AnimatePresence>
        {modalContent && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-white"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={closeModal}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
                aria-label="Close modal"
              >
                <HiOutlineXMark className="text-xl" />
              </button>

              {modalContent === 'about' && (
                <div className="space-y-3.5">
                  <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 text-2xl">
                    <FaBuilding />
                  </div>
                  <h3 className="text-xl font-bold text-white">About AK Travels</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    AK Travels is a leading, government-registered travel agency located in the heart of Mirpur, Azad Kashmir. With years of experience in the aviation and tourism sectors, we specialize in offering confirmed group tickets, individual flight reservations, bespoke holiday packages, and comprehensive Umrah and Hajj services.
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Our dedicated team in Mirpur ensures transparent pricing, smooth itinerary planning, and personalized 24/7 customer care for every passenger traveling across the world.
                  </p>
                </div>
              )}

              {modalContent === 'vision' && (
                <div className="space-y-3.5">
                  <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 text-2xl">
                    <FaEye />
                  </div>
                  <h3 className="text-xl font-bold text-white">Our Vision</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    To be the most trusted, dependable, and forward-looking travel agency in Azad Kashmir and Pakistan, connecting individuals and families to the world with unparalleled comfort, integrity, and exceptional service.
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    We aim to lead the digital transformation of travel ticketing in the region while staying true to the highest standards of passenger hospitality and care.
                  </p>
                </div>
              )}

              {modalContent === 'mission' && (
                <div className="space-y-3.5">
                  <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 text-2xl">
                    <FaBullseye />
                  </div>
                  <h3 className="text-xl font-bold text-white">Our Mission</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Our mission is to simplify air travel and pilgrimage journeys for our community by offering competitive airline fares, guaranteed ticket availability, transparent booking policies, and round-the-clock advisory support.
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    We treat every traveler's journey as our own, ensuring safety, reliability, and peace of mind from departure to return.
                  </p>
                </div>
              )}

              {/* Modal Tabs / Footer Switcher */}
              <div className="pt-4 mt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-500 uppercase tracking-wider">Explore More:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openCompanyModal('about')}
                    className={`px-2.5 py-1 rounded-md transition-colors ${modalContent === 'about' ? 'bg-sky-500 text-white font-semibold' : 'hover:text-white'}`}
                  >
                    About
                  </button>
                  <button
                    type="button"
                    onClick={() => openCompanyModal('vision')}
                    className={`px-2.5 py-1 rounded-md transition-colors ${modalContent === 'vision' ? 'bg-sky-500 text-white font-semibold' : 'hover:text-white'}`}
                  >
                    Vision
                  </button>
                  <button
                    type="button"
                    onClick={() => openCompanyModal('mission')}
                    className={`px-2.5 py-1 rounded-md transition-colors ${modalContent === 'mission' ? 'bg-sky-500 text-white font-semibold' : 'hover:text-white'}`}
                  >
                    Mission
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </footer>
  );
}
