import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaWhatsapp, 
  FaFacebookF, 
  FaInstagram, 
  FaXTwitter, 
  FaLinkedinIn,
  FaPaperPlane,
  FaCircleCheck,
  FaLocationDot
} from 'react-icons/fa6';
import { 
  HiOutlinePhone, 
  HiOutlineEnvelope, 
  HiOutlineMapPin, 
  HiOutlineClock, 
  HiOutlineChatBubbleLeftRight,
  HiOutlineArrowTopRightOnSquare,
  HiSparkles
} from 'react-icons/hi2';

import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import contactBannerImg from '../assets/Images/Airport Waiting Area 02.jpeg';
import { useContactStore } from '../store/useContactStore';
import { useAuthStore } from '../store/useAuthStore';
import { validateEmail, validatePakistaniPhone } from '../utils/validation';

// Official Contact Configuration
const WHATSAPP_NUMBER = '923008509184';
const WHATSAPP_DISPLAY = '0300 8509184';
const LANDLINE_NUMBER = '05827-437381-82-83';
const TICKETING_EMAIL = 'ticketing.aktravels@yahoo.com';
const OFFICE_ADDRESS = 'Office # 12-A, Quaid-e-Azam Stadium, Opposite Toyota Azad Motors, Sector F-2, Mirpur, Azad Kashmir.';
const GOOGLE_MAPS_LINK = 'https://maps.app.goo.gl/AR3UwKtQubzDSsSA8?g_st=aw';

const socialLinks = [
  { name: 'Facebook', href: 'https://facebook.com', icon: FaFacebookF, label: 'Facebook' },
  { name: 'Instagram', href: 'https://instagram.com', icon: FaInstagram, label: 'Instagram' },
  { name: 'Twitter/X', href: 'https://twitter.com', icon: FaXTwitter, label: 'Twitter/X' },
  { name: 'WhatsApp', href: `https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20AK%20Travels!%20I%20have%20an%20inquiry.`, icon: FaWhatsapp, label: 'WhatsApp' },
  { name: 'LinkedIn', href: 'https://linkedin.com', icon: FaLinkedinIn, label: 'LinkedIn' },
];

export default function Contact() {
  const {
    loading: isSubmitting,
    isSuccess: isStoreSuccess,
    fieldErrors: storeFieldErrors,
    submitContactMessage,
    resetStatus,
  } = useContactStore();

  const { user, isAdmin } = useAuthStore();

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isLocalSuccess, setIsLocalSuccess] = useState(false);

  // Auto-fill regular user's email and phone if logged in
  useEffect(() => {
    if (user && !isAdmin) {
      setFormData((prev) => ({
        email: prev.email || user.email || '',
        phone: prev.phone || user.phoneNumber || '',
        message: prev.message,
      }));
    }
  }, [user, isAdmin]);

  const isSuccess = isLocalSuccess || isStoreSuccess;
  const activeErrors = { ...storeFieldErrors, ...errors };

  // Field change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on type
    if (errors[name] || storeFieldErrors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Frontend validation
  const validateForm = () => {
    const newErrors = {};

    // Email validation
    const emailErr = validateEmail(formData.email);
    if (emailErr) {
      newErrors.email = emailErr;
    }

    // Phone validation (Pakistani phone number)
    const phoneErr = validatePakistaniPhone(formData.phone);
    if (phoneErr) {
      newErrors.phone = phoneErr;
    }

    // Message validation
    const trimmedMessage = formData.message.trim();
    if (!trimmedMessage) {
      newErrors.message = 'Please enter your message.';
    } else if (trimmedMessage.length < 10) {
      newErrors.message = 'Message must be at least 10 characters long.';
    } else if (trimmedMessage.length > 2000) {
      newErrors.message = 'Message cannot exceed 2000 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    // Prevent duplicate submissions
    if (isSubmitting) return;

    if (!validateForm()) return;

    const res = await submitContactMessage({
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      message: formData.message.trim(),
    });

    if (res.success) {
      setIsLocalSuccess(true);
      // Clear form ONLY after successful submission
      setFormData({
        email: user && !isAdmin ? user.email || '' : '',
        phone: user && !isAdmin ? user.phoneNumber || '' : '',
        message: '',
      });
      setErrors({});

      // Clear success notification after 6 seconds
      setTimeout(() => {
        setIsLocalSuccess(false);
        resetStatus();
      }, 6000);
    } else if (res.errors && typeof res.errors === 'object') {
      setErrors((prev) => ({ ...prev, ...res.errors }));
    }
  };

  const scrollToMap = (e) => {
    e.preventDefault();
    const mapSection = document.getElementById('office-map-section');
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      {/* SEO Metadata */}
      <SEO 
        title="Contact Us - Travel Agency Mirpur Azad Kashmir"
        description="Contact AK Travels in Mirpur Azad Kashmir. Inquire about confirmed group airline tickets, cheap international flights, Umrah packages, and worldwide holiday tours."
        keywords="Contact AK Travels Mirpur, AK Travels Phone Number, Travel Agency Mirpur Azad Kashmir, Umrah Booking Mirpur, Cheap Flights Azad Kashmir"
        canonicalPath="/contact"
      />

      {/* Top Header Navigation */}
      <Header />

      {/* Main Page Content */}
      <main className="flex-1 w-full relative z-10 flex flex-col">
        
        {/* ======================================================== */}
        {/* 1. CONTACT BANNER SECTION (Details Left, Form Right)     */}
        {/* ======================================================== */}
        <section 
          aria-label="Contact AK Travels Banner and Form"
          className="relative w-full min-h-[640px] lg:min-h-[700px] flex items-center overflow-hidden py-12 sm:py-16 lg:py-20"
        >
          {/* Background Travel Image with Dark Sky-Blue Gradients */}
          <div className="absolute inset-0 w-full h-full">
            <img 
              src={contactBannerImg} 
              alt="AK Travels customer support specialists assisting passengers at the airport lounge"
              className="w-full h-full object-cover object-center"
              loading="eager"
            />
            {/* Multi-layered gradient overlay for crisp readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-sky-950/80" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/50" />
            
            {/* Subtle atmospheric blue glows */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Container Grid: Details Left (7 cols on lg), Form Right (5 cols on lg) */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              
              {/* ---------------------------------------------------- */}
              {/* LEFT: Contact Information Details (lg:col-span-6/7)  */}
              {/* ---------------------------------------------------- */}
              <motion.div 
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="lg:col-span-7 space-y-6 text-white"
              >
                {/* Pill Tag */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md">
                  <HiSparkles className="text-sky-300 text-xs sm:text-sm" />
                  <span>Dedicated Assistance</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                  <span className="text-white/80 font-normal border-l border-sky-400/30 pl-2">
                    AK Travels Mirpur
                  </span>
                </div>

                {/* Section Main Heading */}
                <div className="space-y-2.5">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.18] drop-shadow-md">
                    Get in Touch With Our Travel Specialists
                  </h1>
                  <p className="text-sm sm:text-base md:text-lg text-slate-200/90 leading-relaxed max-w-xl font-normal drop-shadow">
                    Have questions about confirmed group flight tickets, Umrah & Hajj packages, or worldwide holidays? Our experienced team in Mirpur is ready to assist you.
                  </p>
                </div>

                {/* Contact Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 pt-1">
                  
                  {/* Card 1: Office Address */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md transition-all duration-300 shadow-sm group">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-500/25 border border-sky-400/30 flex items-center justify-center text-sky-300 text-base flex-shrink-0 group-hover:scale-110 transition-transform">
                        <HiOutlineMapPin />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-xs font-bold text-sky-300 uppercase tracking-wider">Our Head Office</h2>
                        <p className="text-xs sm:text-sm text-slate-100 leading-snug">
                          {OFFICE_ADDRESS}
                        </p>
                        <a 
                          href="#office-map-section" 
                          onClick={scrollToMap}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 hover:text-white pt-1 transition-colors"
                        >
                          <span>View on Live Map</span>
                          <span aria-hidden="true">&darr;</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Phone Lines */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md transition-all duration-300 shadow-sm group">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-500/25 border border-sky-400/30 flex items-center justify-center text-sky-300 text-base flex-shrink-0 group-hover:scale-110 transition-transform">
                        <HiOutlinePhone />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-xs font-bold text-sky-300 uppercase tracking-wider">Office Landlines</h2>
                        <a 
                          href={`tel:${LANDLINE_NUMBER.replace(/[^0-9]/g, '')}`}
                          className="block text-xs sm:text-sm text-white font-semibold hover:text-sky-300 transition-colors"
                          title="Call Landline"
                        >
                          {LANDLINE_NUMBER}
                        </a>
                        <p className="text-[11px] text-slate-300">
                          Direct agency desk lines
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: WhatsApp Support */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md transition-all duration-300 shadow-sm group">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/25 border border-emerald-400/35 flex items-center justify-center text-emerald-300 text-lg flex-shrink-0 group-hover:scale-110 transition-transform">
                        <FaWhatsapp />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">WhatsApp Chat</h2>
                        <a 
                          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello AK Travels! I would like to inquire about airline tickets.')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs sm:text-sm text-emerald-300 font-bold hover:text-emerald-200 transition-colors"
                          title="Chat on WhatsApp"
                        >
                          {WHATSAPP_DISPLAY}
                        </a>
                        <p className="text-[11px] text-slate-300">
                          Instant booking & seat confirmation
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Official Email Address */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md transition-all duration-300 shadow-sm group">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-500/25 border border-sky-400/30 flex items-center justify-center text-sky-300 text-base flex-shrink-0 group-hover:scale-110 transition-transform">
                        <HiOutlineEnvelope />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-xs font-bold text-sky-300 uppercase tracking-wider">Email Address</h2>
                        <a 
                          href={`mailto:${TICKETING_EMAIL}`}
                          className="block text-xs sm:text-sm text-white hover:text-sky-300 transition-colors break-all font-medium"
                          title="Official Ticketing Email"
                        >
                          {TICKETING_EMAIL}
                        </a>
                        <p className="text-[11px] text-slate-300">
                          For ticket queries & corporate bookings
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Working Hours & Social Bar */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/15">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                    <HiOutlineClock className="text-sky-400 text-base flex-shrink-0" />
                    <span>Mon - Sat: 9:00 AM - 8:00 PM (AJK Time)</span>
                  </div>

                  {/* Social Buttons */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 mr-1 hidden sm:inline">Follow Us:</span>
                    {socialLinks.map((social) => {
                      const Icon = social.icon;
                      return (
                        <a
                          key={social.name}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.label}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-sky-500 border border-white/15 text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <Icon className="text-xs" />
                        </a>
                      );
                    })}
                  </div>
                </div>

              </motion.div>

              {/* ---------------------------------------------------- */}
              {/* RIGHT: Contact Form (lg:col-span-5)                  */}
              {/* ---------------------------------------------------- */}
              <motion.div 
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
                className="lg:col-span-5"
              >
                <div className="bg-white/95 sm:bg-white/98 text-slate-800 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-2xl border border-sky-100 backdrop-blur-lg relative">
                  
                  {/* Decorative top accent gradient */}
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-400 via-sky-500 to-blue-600 rounded-t-2xl sm:rounded-t-3xl" />

                  <div className="space-y-1.5 mb-6">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      Send Us a Message
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Fill out the form below and our team will get back to you promptly.
                    </p>
                  </div>

                  {/* Success Banner */}
                  <AnimatePresence>
                    {isSuccess && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-emerald-800 text-xs sm:text-sm"
                      >
                        <FaCircleCheck className="text-emerald-500 text-base mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-bold">Message Sent Successfully!</p>
                          <p className="text-emerald-700 text-xs mt-0.5">
                            Thank you for contacting AK Travels. A travel specialist will follow up with you shortly.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    
                    {/* Field 1: Email Address */}
                    <div>
                      <label 
                        htmlFor="email" 
                        className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1"
                      >
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <HiOutlineEnvelope className="text-base" />
                        </div>
                        <input
                          id="email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="your.email@example.com"
                          className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl border text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 ${
                            activeErrors.email 
                              ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-200' 
                              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:bg-white focus:border-sky-500 focus:ring-sky-100'
                          }`}
                        />
                      </div>
                      {activeErrors.email && (
                        <p className="mt-1 text-[11px] font-medium text-rose-500">
                          {activeErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Field 2: Phone Number */}
                    <div>
                      <label 
                        htmlFor="phone" 
                        className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1"
                      >
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <HiOutlinePhone className="text-base" />
                        </div>
                        <input
                          id="phone"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="e.g. 0300 8509184"
                          className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl border text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 ${
                            activeErrors.phone 
                              ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-200' 
                              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:bg-white focus:border-sky-500 focus:ring-sky-100'
                          }`}
                        />
                      </div>
                      {activeErrors.phone && (
                        <p className="mt-1 text-[11px] font-medium text-rose-500">
                          {activeErrors.phone}
                        </p>
                      )}
                    </div>

                    {/* Field 3: Message */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label 
                          htmlFor="message" 
                          className="block text-xs sm:text-sm font-semibold text-slate-700"
                        >
                          Your Message <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[11px] text-slate-400">
                          {formData.message.length} chars
                        </span>
                      </div>
                      <div className="relative">
                        <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
                          <HiOutlineChatBubbleLeftRight className="text-base" />
                        </div>
                        <textarea
                          id="message"
                          name="message"
                          rows={4}
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="Tell us about your flight inquiry, ticket requirements, or travel destinations..."
                          className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl border text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 resize-none ${
                            activeErrors.message 
                              ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-200' 
                              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:bg-white focus:border-sky-500 focus:ring-sky-100'
                          }`}
                        />
                      </div>
                      {activeErrors.message && (
                        <p className="mt-1 text-[11px] font-medium text-rose-500">
                          {activeErrors.message}
                        </p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 sm:py-3.5 px-6 rounded-xl font-bold text-xs sm:text-sm md:text-base text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-lg shadow-sky-500/30 hover:shadow-xl hover:shadow-sky-500/40 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-75 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Sending Message...</span>
                          </>
                        ) : (
                          <>
                            <FaPaperPlane className="text-xs sm:text-sm text-sky-200" />
                            <span>Send Message</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Disclaimer */}
                    <p className="text-[11px] text-center text-slate-400 pt-1">
                      Your information is protected. We will only contact you regarding your travel inquiry.
                    </p>

                  </form>

                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 2. FULL-WIDTH LIVE INTERACTIVE MAP SECTION               */}
        {/* ======================================================== */}
        <section 
          id="office-map-section"
          aria-label="AK Travels Office Location Map"
          className="relative w-full py-12 sm:py-16 bg-slate-50 border-t border-slate-200 scroll-mt-10 overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Section Header */}
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-bold tracking-wide">
                <FaLocationDot className="text-xs text-sky-600" />
                <span>Our Office Location</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Find AK Travels in Mirpur, Azad Kashmir
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
                Visit our head office at Quaid-e-Azam Stadium, opposite Toyota Azad Motors in Sector F-2. Easily accessible with convenient visitor parking.
              </p>
            </div>

            {/* Interactive Live Map Card Container */}
            <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-white">
              
              {/* Google Maps Live Interactive Iframe */}
              <div className="relative w-full h-[400px] sm:h-[480px] lg:h-[540px]">
                <iframe
                  title="AK Travels Head Office Location Map"
                  src="https://maps.google.com/maps?q=AK+Travels,+Quaid-e-Azam+Stadium,+Sector+F-2,+New+Mirpur+City,+Azad+Kashmir&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full"
                />

                {/* Overlaid Location Badge Card (Positioned neatly on map) */}
                <div className="absolute top-4 left-4 z-10 max-w-xs sm:max-w-sm bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-lg border border-slate-200/80 pointer-events-auto">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-sky-500 text-white flex items-center justify-center text-lg flex-shrink-0 shadow-md shadow-sky-500/30">
                      <FaLocationDot />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">
                        AK Travels Head Office
                      </h3>
                      <p className="text-xs text-slate-600 leading-snug">
                        {OFFICE_ADDRESS}
                      </p>
                      <div className="pt-1.5 flex flex-wrap gap-2">
                        <a
                          href={GOOGLE_MAPS_LINK}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-xs transition-colors"
                        >
                          <span>Open in Google Maps</span>
                          <HiOutlineArrowTopRightOnSquare className="text-xs" />
                        </a>
                        <a
                          href={`tel:${LANDLINE_NUMBER.replace(/[^0-9]/g, '')}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          <HiOutlinePhone className="text-xs text-slate-500" />
                          <span>Call Us</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Bottom Quick-Action Bar for Directions & Parking */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5 text-center sm:text-left">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                  <span className="text-slate-200">
                    Open for in-person consultations: <strong>Monday to Saturday (9:00 AM – 8:00 PM)</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={GOOGLE_MAPS_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-white underline underline-offset-4 transition-colors"
                  >
                    <span>Get Turn-by-Turn Directions</span>
                    <HiOutlineArrowTopRightOnSquare className="text-xs" />
                  </a>
                </div>
              </div>

            </div>

          </div>
        </section>

      </main>

      {/* Website Footer */}
      <Footer />
    </div>
  );
}
