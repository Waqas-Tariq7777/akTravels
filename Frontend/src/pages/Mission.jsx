import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaPlaneDeparture, 
  FaKaaba, 
  FaShieldHalved, 
  FaHeadset, 
  FaHandshakeAngle,
  FaHeart,
  FaCircleCheck,
  FaArrowRight,
  FaStar,
  FaBullseye
} from 'react-icons/fa6';
import { 
  HiOutlineSparkles, 
  HiOutlineShieldCheck, 
  HiOutlineTicket, 
  HiOutlineCurrencyDollar,
  HiOutlineUserGroup,
  HiOutlineClock
} from 'react-icons/hi2';

import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';

export default function Mission() {
  const missionCommitments = [
    {
      icon: HiOutlineShieldCheck,
      title: 'Guaranteed Ticket & Seat Integrity',
      desc: 'Every airline booking issued by AK Travels is backed by official airline PNR confirmations, confirmed seat assignments, and generous baggage allowances.',
      gradient: 'from-sky-500 to-blue-600',
    },
    {
      icon: HiOutlineCurrencyDollar,
      title: 'Absolute Pricing Honesty',
      desc: 'No hidden taxes, surprise checkout surcharges, or inflated seasonal spikes. We offer transparent fares and honest group allocation rates.',
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      icon: HiOutlineUserGroup,
      title: 'Compassionate Passenger Advocacy',
      desc: 'Whether assisting elderly pilgrims, young students, or multi-member families traveling together, we handle every booking with personal warmth and respect.',
      gradient: 'from-blue-600 to-indigo-600',
    },
    {
      icon: FaHeadset,
      title: 'Continuous 24/7 Journey Support',
      desc: 'Our relationship does not end at ticket issuance. We stand by you during airport transit, flight adjustments, and through to your safe return home.',
      gradient: 'from-amber-500 to-orange-600',
    },
  ];

  const journeySteps = [
    {
      step: '01',
      title: 'Personalized Consultation',
      desc: 'We listen to your travel dates, preferred carriers, and budget to find the best verified group allocation.',
    },
    {
      step: '02',
      title: 'Guaranteed PNR Dispatch',
      desc: 'Your ticket is issued directly through verified airline portals with immediate PNR and baggage confirmation.',
    },
    {
      step: '03',
      title: 'Stress-Free Departure & Return',
      desc: 'Direct helpline assistance throughout your journey for flight updates, check-in, and peaceful transit.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      
      {/* SEO Configuration */}
      <SEO 
        title="Our Mission - Dependable Travel Solutions | AK Travels Mirpur"
        description="Read the mission of AK Travels in Mirpur Azad Kashmir. Providing guaranteed airline tickets, honest pricing, and compassionate 24/7 customer support."
        keywords="Our Mission AK Travels, Travel Agency Mission Mirpur, Guaranteed Flight Tickets, Umrah Mission Statement"
        canonicalPath="/mission"
      />

      <Header />

      <main className="flex-1">
        
        {/* ======================================================== */}
        {/* 1. SKY-BLUE BANNER WITH SUBTLE WHITE SHINING DOTS        */}
        {/* ======================================================== */}
        <section className="relative min-h-[360px] sm:min-h-[420px] lg:min-h-[460px] flex items-center justify-center overflow-hidden bg-gradient-to-r from-sky-600 via-sky-500 to-blue-700">
          
          {/* Subtle White Shining Dots Pattern */}
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_center,#ffffff_1.5px,transparent_1.5px)] [background-size:24px_24px] pointer-events-none" />
          
          {/* Ambient Lighting & Glow */}
          <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-white/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-sky-300/20 rounded-full blur-3xl pointer-events-none" />

          {/* Shimmering Animated Sparkle Dots */}
          {[
            { top: '25%', left: '18%', size: 'w-2 h-2', delay: 0.2 },
            { top: '40%', left: '75%', size: 'w-2.5 h-2.5', delay: 1.0 },
            { top: '70%', left: '30%', size: 'w-1.5 h-1.5', delay: 1.6 },
            { top: '80%', left: '65%', size: 'w-2 h-2', delay: 0.5 },
            { top: '30%', left: '45%', size: 'w-1.5 h-1.5', delay: 1.2 },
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
              <FaBullseye className="text-base text-white" />
              <span>Our Purpose & Promise</span>
            </motion.div>

            {/* Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-4"
            >
              Our <span className="text-white drop-shadow-md">Mission</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-sm sm:text-base md:text-lg text-sky-50 max-w-2xl mx-auto font-normal leading-relaxed mb-6"
            >
              Delivering dependable, affordable, and compassionate travel solutions that turn journeys into joyous reunions and sacred milestones.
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
              <span className="text-white font-bold">Our Mission</span>
            </motion.div>

          </div>

          {/* Bottom subtle divider */}
          <div className="absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-white to-transparent pointer-events-none" />
        </section>

        {/* ======================================================== */}
        {/* 2. CORE MISSION STATEMENT CARD                           */}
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
              The Daily Commitment of AK Travels
            </span>

            <blockquote className="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 leading-relaxed max-w-3xl mx-auto">
              “Our mission is to simplify air travel and spiritual pilgrimage for our passengers by providing guaranteed airline tickets, absolute pricing honesty, and steadfast 24/7 support throughout every mile of their journey.”
            </blockquote>

            <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-center gap-4 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1.5 text-sky-700">
                <FaCircleCheck className="text-sm text-sky-600" />
                No Hidden Surprises
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5 text-sky-700">
                <FaCircleCheck className="text-sm text-sky-600" />
                100% Verified PNRs
              </span>
            </div>
          </motion.div>
        </section>

        {/* ======================================================== */}
        {/* 3. FOUR CORE MISSION COMMITMENTS                         */}
        {/* ======================================================== */}
        <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-2">
              Our Commitments
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              What We Deliver on Every Ticket
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              We hold ourselves to rigorous standards so you can board your flights with absolute confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {missionCommitments.map((item, idx) => {
              const Icon = item.icon;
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
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center mb-5 text-2xl shadow-md group-hover:scale-105 transition-transform`}>
                    <Icon />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

        </section>

        {/* ======================================================== */}
        {/* 4. THE 3-STEP JOURNEY PROMISE                            */}
        {/* ======================================================== */}
        <section className="py-14 sm:py-20 bg-slate-50 border-y border-slate-200/80">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center max-w-xl mx-auto mb-12">
              <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-2">
                The Journey Cycle
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                The AK Travels Experience
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {journeySteps.map((step, i) => (
                <div 
                  key={i} 
                  className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-shadow relative"
                >
                  <span className="text-3xl font-black text-sky-600/30 block mb-2 font-mono">
                    {step.step}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mb-2">
                    {step.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {step.desc}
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
              Ready to Travel With Peace of Mind?
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl mx-auto">
              Explore our current group ticket allocations or learn more about our company background.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/tickets"
                className="px-6 py-3 rounded-full bg-white text-sky-700 hover:bg-sky-50 font-bold text-xs sm:text-sm shadow-lg shadow-black/10 transition-all hover:scale-105"
              >
                View Available Tickets
              </Link>
              <Link
                to="/about"
                className="px-6 py-3 rounded-full bg-sky-800/60 hover:bg-sky-800/90 text-white border border-white/20 font-bold text-xs sm:text-sm transition-all hover:scale-105"
              >
                Learn About Us
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
