import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaPlaneDeparture, 
  FaEarthAmericas, 
  FaKaaba, 
  FaHeart, 
  FaArrowRight, 
  FaRegCompass,
  FaLightbulb,
  FaAward,
  FaShieldHalved
} from 'react-icons/fa6';
import { 
  HiOutlineSparkles, 
  HiOutlineGlobeAlt, 
  HiOutlineEye,
  HiOutlineStar,
  HiOutlineCheckCircle,
  HiOutlineRocketLaunch
} from 'react-icons/hi2';

import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';

export default function Vision() {
  const visionPillars = [
    {
      icon: HiOutlineGlobeAlt,
      title: 'Global Connectivity',
      desc: 'Bridging distances between our diaspora in the UK, Europe, Middle East, and their homeland with affordable and direct flight connections.',
      gradient: 'from-sky-500 to-blue-600',
    },
    {
      icon: FaShieldHalved,
      title: 'Aviation Fare Transparency',
      desc: 'Eliminating hidden airline surcharges and speculative markups by providing guaranteed group allocations at honest prices.',
      gradient: 'from-blue-600 to-indigo-600',
    },
    {
      icon: FaKaaba,
      title: 'Sacred Pilgrimage Serenity',
      desc: 'Becoming the leading sanctuary for Umrah and Hajj pilgrims, where every detail is taken care of with reverence and care.',
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      icon: HiOutlineRocketLaunch,
      title: 'Digital Ease & Personal Care',
      desc: 'Blending modern online dispatch with traditional Kashmiri hospitality, giving travelers instant booking and human support.',
      gradient: 'from-purple-500 to-indigo-600',
    },
  ];

  const milestones = [
    {
      year: 'Always Ahead',
      title: 'Confirmed Group Seat Blocks',
      desc: 'Securing dedicated allocations across PIA, Emirates, Qatar Airways, Saudia, and British Airways.',
    },
    {
      year: 'Community First',
      title: 'Overseas Diaspora Support',
      desc: 'Specialized arrangements for multi-generational families flying between the UK and Pakistan.',
    },
    {
      year: 'Zero Compromise',
      title: '100% Verified Ticketing',
      desc: 'Instant PNR generation and verified airline credentials with every booking confirmation.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      
      {/* SEO Configuration */}
      <SEO 
        title="Our Vision - Inspiring Travel & Aviation | AK Travels Mirpur"
        description="Discover the vision of AK Travels in Mirpur Azad Kashmir. Connecting our community with the world through transparent air travel and sacred pilgrimage services."
        keywords="Our Vision AK Travels, Travel Vision Mirpur, Cheap Flights Vision, Hajj Umrah Agency Mirpur Azad Kashmir"
        canonicalPath="/vision"
      />

      <Header />

      <main className="flex-1">
        
        {/* ======================================================== */}
        {/* 1. SKY-BLUE BANNER WITH SUBTLE WHITE SHINING DOTS        */}
        {/* ======================================================== */}
        <section className="relative min-h-[360px] sm:min-h-[420px] lg:min-h-[460px] flex items-center justify-center overflow-hidden bg-gradient-to-r from-sky-600 via-sky-500 to-blue-700">
          
          {/* Subtle White Shining Dots Pattern */}
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_center,#ffffff_1.5px,transparent_1.5px)] [background-size:24px_24px] pointer-events-none" />
          
          {/* Ambient Lighting & Radiant Sparkles */}
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-white/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-300/20 rounded-full blur-3xl pointer-events-none" />

          {/* Shimmering Animated Sparkle Dots */}
          {[
            { top: '20%', left: '15%', size: 'w-2 h-2', delay: 0 },
            { top: '35%', left: '80%', size: 'w-2.5 h-2.5', delay: 0.8 },
            { top: '65%', left: '25%', size: 'w-1.5 h-1.5', delay: 1.4 },
            { top: '75%', left: '70%', size: 'w-2 h-2', delay: 0.4 },
            { top: '25%', left: '50%', size: 'w-1.5 h-1.5', delay: 1.8 },
          ].map((dot, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0.2, scale: 0.8 }}
              animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.8, 1.3, 0.8] }}
              transition={{ duration: 2.8, repeat: Infinity, delay: dot.delay, ease: 'easeInOut' }}
              style={{ top: dot.top, left: dot.left }}
              className={`absolute ${dot.size} rounded-full bg-white shadow-sm shadow-white pointer-events-none`}
            />
          ))}

          {/* Banner Hero Content */}
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center text-white">
            
            {/* Tag Badge */}
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-sky-100 text-xs sm:text-sm font-bold tracking-wide uppercase mb-4 backdrop-blur-md"
            >
              <HiOutlineEye className="text-base text-white" />
              <span>Future Horizons</span>
            </motion.div>

            {/* Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-4"
            >
              Our <span className="text-white drop-shadow-md">Vision</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-sm sm:text-base md:text-lg text-sky-50 max-w-2xl mx-auto font-normal leading-relaxed mb-6"
            >
              Empowering every passenger with seamless, dependable, and heart-centered travel connections from Mirpur Azad Kashmir to the world.
            </motion.p>

            {/* Breadcrumb */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex items-center justify-center gap-2 text-xs sm:text-sm text-sky-100"
            >
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <span className="text-white font-bold">Our Vision</span>
            </motion.div>

          </div>

          {/* Bottom subtle divider */}
          <div className="absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-white to-transparent pointer-events-none" />
        </section>

        {/* ======================================================== */}
        {/* 2. GRAND VISION STATEMENT CARD                           */}
        {/* ======================================================== */}
        <section className="relative -mt-8 z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="p-7 sm:p-10 rounded-3xl bg-white border border-sky-100 shadow-2xl shadow-sky-500/10 text-center relative overflow-hidden"
          >
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 border border-sky-100 mx-auto flex items-center justify-center mb-5 text-2xl shadow-xs">
              <HiOutlineSparkles />
            </div>

            <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-3">
              The Guiding Light of AK Travels
            </span>

            <blockquote className="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 leading-relaxed max-w-3xl mx-auto">
              “To be the most trusted and preferred travel consultancy in Azad Kashmir and beyond — recognized for integrity, unbeatable group fares, and effortless travel experiences that bring families together and facilitate sacred pilgrimages.”
            </blockquote>

            <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-center gap-4 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1.5 text-sky-700">
                <HiOutlineCheckCircle className="text-base text-sky-600" />
                Integrity in Every Fare
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5 text-sky-700">
                <HiOutlineCheckCircle className="text-base text-sky-600" />
                Human-Centered Care
              </span>
            </div>
          </motion.div>
        </section>

        {/* ======================================================== */}
        {/* 3. FOUR STRATEGIC VISION PILLARS                         */}
        {/* ======================================================== */}
        <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-2">
              Strategic Horizons
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              How We Are Shaping Tomorrow's Travel
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Our vision is rooted in actionable commitments that make international flights and holy journeys smooth and accessible.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {visionPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  whileHover={{ y: -6 }}
                  className="p-7 sm:p-8 rounded-3xl bg-white border border-slate-200/80 hover:border-sky-300 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
                >
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${pillar.gradient} text-white flex items-center justify-center mb-5 text-2xl shadow-md group-hover:scale-105 transition-transform`}>
                    <Icon />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {pillar.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

        </section>

        {/* ======================================================== */}
        {/* 4. VISION IN ACTION TIMELINE                             */}
        {/* ======================================================== */}
        <section className="py-14 sm:py-20 bg-slate-50 border-y border-slate-200/80">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center max-w-xl mx-auto mb-12">
              <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-2">
                Our Blueprint
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Vision Turned Into Action
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {milestones.map((m, i) => (
                <div 
                  key={i} 
                  className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-shadow relative"
                >
                  <span className="inline-block px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-[11px] font-extrabold tracking-wide mb-3">
                    {m.year}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mb-2">
                    {m.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* ======================================================== */}
        {/* 5. CALL TO ACTION SECTION                                */}
        {/* ======================================================== */}
        <section className="py-12 sm:py-16 bg-gradient-to-r from-sky-600 via-sky-500 to-blue-700 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">
              Experience the AK Travels Standard
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl mx-auto">
              Plan your next trip with guaranteed flight seats or contact our Mirpur team today.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/tickets"
                className="px-6 py-3 rounded-full bg-white text-sky-700 hover:bg-sky-50 font-bold text-xs sm:text-sm shadow-lg shadow-black/10 transition-all hover:scale-105"
              >
                Browse Group Tickets
              </Link>
              <Link
                to="/mission"
                className="px-6 py-3 rounded-full bg-sky-800/60 hover:bg-sky-800/90 text-white border border-white/20 font-bold text-xs sm:text-sm transition-all hover:scale-105"
              >
                Read Our Mission
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
