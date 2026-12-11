import React from 'react';
import { motion } from 'framer-motion';
import { FaWhatsapp, FaPlaneDeparture, FaEarthAmericas, FaGem, FaMountainSun } from 'react-icons/fa6';
import { HiArrowRight } from 'react-icons/hi2';

// 4 Promotional image assets from src/assets/Images
import firstFullImg from '../assets/Images/First Full.jpeg';
import half01Img from '../assets/Images/Half 01.jpeg';
import half02Img from '../assets/Images/Half 02.jpeg';
import lastFullImg from '../assets/Images/Last Full.jpeg';

// Official AK Travels WhatsApp business contact
const WHATSAPP_NUMBER = '923008509184';

export default function HomePromotions() {
  const openWhatsApp = (inquiryContext) => {
    const message = encodeURIComponent(
      `Hello AK Travels! ${inquiryContext}\nPlease share details and available packages.`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section 
      aria-label="Promotional Travel Showcase" 
      className="w-full pt-6 sm:pt-10 md:pt-12 pb-12 sm:pb-16 md:pb-20 bg-white text-slate-800 select-none overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-5 lg:space-y-6">
        
        {/* 1. First Full-Width Promotional Banner (Natural 4.1:1 panoramic ratio, compact height) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative w-full h-[180px] sm:h-[220px] md:h-[260px] lg:h-[290px] rounded-lg sm:rounded-xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 border border-slate-200/70 group"
        >
          {/* Background Image: Full panoramic view without heavy zoom */}
          <img
            src={firstFullImg}
            alt="Explore iconic international destinations and vibrant city skylines with AK Travels"
            className="w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:brightness-105 group-hover:scale-[1.01]"
            loading="lazy"
          />

          {/* Contrast Gradients: Keeps Singapore skyline and Ferris wheel visible while text is clear */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent sm:bg-gradient-to-r sm:from-slate-950/85 sm:via-slate-900/50 sm:to-transparent" />

          {/* Overlay Promotional Content */}
          <div className="absolute inset-0 flex flex-col justify-end sm:justify-center p-3.5 sm:p-6 md:p-8 z-10">
            <div className="max-w-md sm:max-w-lg md:max-w-xl space-y-1.5 sm:space-y-2.5">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/25 border border-sky-400/35 text-sky-200 text-[11px] sm:text-xs font-semibold backdrop-blur-md">
                <FaEarthAmericas className="text-[10px] sm:text-xs text-sky-300" />
                <span>Worldwide Exploration</span>
              </div>

              {/* Attractive Heading */}
              <h3 className="text-base sm:text-xl md:text-2xl lg:text-[26px] font-black text-white tracking-tight leading-snug drop-shadow-md">
                Explore Destinations Around the World
              </h3>

              {/* Short Travel Description */}
              <p className="text-[11px] sm:text-xs md:text-sm text-slate-200 leading-relaxed font-normal drop-shadow line-clamp-2 max-w-lg">
                Discover iconic world skylines, rich cultural wonders, and memorable trips with our premium international flight deals.
              </p>

              {/* Contact Us WhatsApp CTA Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => openWhatsApp('I would like to inquire about international flight bookings and travel packages to top global destinations.')}
                  className="inline-flex items-center gap-2 px-3.5 sm:px-4.5 py-1.5 sm:py-2 rounded-full font-semibold text-xs sm:text-sm text-white bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-md shadow-emerald-600/25 hover:shadow-lg hover:shadow-emerald-600/35 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
                  aria-label="Contact AK Travels on WhatsApp for international travel inquiry"
                >
                  <FaWhatsapp className="text-sm sm:text-base text-emerald-200" />
                  <span>Contact Us</span>
                  <HiArrowRight className="text-xs text-white/80 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

            </div>
          </div>
        </motion.div>

        {/* 2. Side-by-Side Half-Width Cards (Compact height, 16:9 ratio, full image visible) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
          
          {/* Half 01: First-Class Flights & Luxury Travel */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            className="relative w-full h-[190px] sm:h-[230px] md:h-[260px] lg:h-[290px] rounded-lg sm:rounded-xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 border border-slate-200/70 group"
          >
            {/* Background Image: Full 16:9 cabin view without heavy zoom */}
            <img
              src={half01Img}
              alt="Experience comfortable travel and luxury first-class flights with AK Travels"
              className="w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:brightness-105 group-hover:scale-[1.01]"
              loading="lazy"
            />

            {/* Contrast Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />

            {/* Overlay Promotional Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-3.5 sm:p-5 md:p-6 z-10">
              <div className="space-y-1 sm:space-y-2">
                
                {/* Badge */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/35 text-amber-200 text-[11px] sm:text-xs font-semibold backdrop-blur-md">
                  <FaGem className="text-[10px] sm:text-xs text-amber-300" />
                  <span>First-Class Comfort</span>
                </div>

                {/* Attractive Heading */}
                <h3 className="text-sm sm:text-lg md:text-xl font-bold text-white tracking-tight leading-snug drop-shadow-md">
                  Fly First Class with Premium Comfort
                </h3>

                {/* Short Description */}
                <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-normal drop-shadow line-clamp-2 max-w-sm">
                  Enjoy spacious seating, personalized in-flight care, and relaxing journeys that make every flight feel effortless.
                </p>

                {/* Contact Us WhatsApp CTA Button */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => openWhatsApp('I am interested in first-class flight bookings and comfortable travel options.')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold text-xs text-white bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-md shadow-emerald-600/25 hover:shadow-lg hover:shadow-emerald-600/35 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
                    aria-label="Contact AK Travels on WhatsApp for first-class flights inquiry"
                  >
                    <FaWhatsapp className="text-sm text-emerald-200" />
                    <span>Contact Us</span>
                    <HiArrowRight className="text-[11px] text-white/80" />
                  </button>
                </div>

              </div>
            </div>
          </motion.div>

          {/* Half 02: Travel Unbound & Worldwide Adventures */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
            className="relative w-full h-[190px] sm:h-[230px] md:h-[260px] lg:h-[290px] rounded-lg sm:rounded-xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 border border-slate-200/70 group"
          >
            {/* Background Image: Full 16:9 retro illustration without heavy zoom */}
            <img
              src={half02Img}
              alt="Plan exciting travel adventures with guaranteed airline tickets by AK Travels"
              className="w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:brightness-105 group-hover:scale-[1.01]"
              loading="lazy"
            />

            {/* Contrast Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />

            {/* Overlay Promotional Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-3.5 sm:p-5 md:p-6 z-10">
              <div className="space-y-1 sm:space-y-2">
                
                {/* Badge */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/25 border border-sky-400/35 text-sky-200 text-[11px] sm:text-xs font-semibold backdrop-blur-md">
                  <FaPlaneDeparture className="text-[10px] sm:text-xs text-sky-300" />
                  <span>Seamless Reservations</span>
                </div>

                {/* Attractive Heading */}
                <h3 className="text-sm sm:text-lg md:text-xl font-bold text-white tracking-tight leading-snug drop-shadow-md">
                  Travel Unbound to Beautiful Places
                </h3>

                {/* Short Description */}
                <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-normal drop-shadow line-clamp-2 max-w-sm">
                  Enjoy hassle-free flight bookings, instant electronic boarding passes, and connections to the world's most exciting cities.
                </p>

                {/* Contact Us WhatsApp CTA Button */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => openWhatsApp('I want to plan my next travel adventure and book flight tickets.')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold text-xs text-white bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-md shadow-emerald-600/25 hover:shadow-lg hover:shadow-emerald-600/35 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
                    aria-label="Contact AK Travels on WhatsApp for travel adventure inquiry"
                  >
                    <FaWhatsapp className="text-sm text-emerald-200" />
                    <span>Contact Us</span>
                    <HiArrowRight className="text-[11px] text-white/80" />
                  </button>
                </div>

              </div>
            </div>
          </motion.div>

        </div>

        {/* 3. Last Full-Width Promotional Banner (Natural 4.1:1 panoramic ratio, compact height) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
          className="relative w-full h-[180px] sm:h-[220px] md:h-[260px] lg:h-[290px] rounded-lg sm:rounded-xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 border border-slate-200/70 group"
        >
          {/* Background Image: Full triptych panoramic view without heavy zoom */}
          <img
            src={lastFullImg}
            alt="Visit world wonders including Cinque Terre, Machu Picchu, and Mount Everest with AK Travels"
            className="w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:brightness-105 group-hover:scale-[1.01]"
            loading="lazy"
          />

          {/* Contrast Gradients: Keeps Cinque Terre, Machu Picchu, and Everest clearly visible */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent sm:bg-gradient-to-r sm:from-slate-950/85 sm:via-slate-900/50 sm:to-transparent" />

          {/* Overlay Promotional Content */}
          <div className="absolute inset-0 flex flex-col justify-end sm:justify-center p-3.5 sm:p-6 md:p-8 z-10">
            <div className="max-w-md sm:max-w-lg md:max-w-xl space-y-1.5 sm:space-y-2.5">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/35 text-rose-200 text-[11px] sm:text-xs font-semibold backdrop-blur-md">
                <FaMountainSun className="text-[10px] sm:text-xs text-rose-300" />
                <span>Iconic World Wonders</span>
              </div>

              {/* Attractive Heading */}
              <h3 className="text-base sm:text-xl md:text-2xl lg:text-[26px] font-black text-white tracking-tight leading-snug drop-shadow-md">
                Visit the World's Most Beautiful Places
              </h3>

              {/* Short Travel Description */}
              <p className="text-[11px] sm:text-xs md:text-sm text-slate-200 leading-relaxed font-normal drop-shadow line-clamp-2 max-w-lg">
                From the coastal cliffs of Cinque Terre to the ruins of Machu Picchu and the peaks of Mount Everest — embark on the journey of a lifetime.
              </p>

              {/* Contact Us WhatsApp CTA Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => openWhatsApp('I would like to inquire about holiday tours and packages to world wonders and scenic destinations.')}
                  className="inline-flex items-center gap-2 px-3.5 sm:px-4.5 py-1.5 sm:py-2 rounded-full font-semibold text-xs sm:text-sm text-white bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-md shadow-emerald-600/25 hover:shadow-lg hover:shadow-emerald-600/35 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
                  aria-label="Contact AK Travels on WhatsApp for scenic tour packages"
                >
                  <FaWhatsapp className="text-sm sm:text-base text-emerald-200" />
                  <span>Contact Us</span>
                  <HiArrowRight className="text-xs text-white/80 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
