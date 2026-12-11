import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaPlaneDeparture, 
  FaKaaba, 
  FaEarthAmericas, 
  FaShieldHalved, 
  FaHeadset, 
  FaUsers, 
  FaAward, 
  FaStar,
  FaArrowRight,
  FaCircleCheck,
  FaLocationDot
} from 'react-icons/fa6';
import { 
  HiOutlineSparkles, 
  HiOutlineTicket, 
  HiOutlineShieldCheck,
  HiOutlineClock,
  HiOutlineHeart,
  HiOutlineCheckBadge
} from 'react-icons/hi2';

import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import aboutBannerImg from '../assets/Images/First Full.jpeg';

/**
 * Live animated stat counter that smoothly counts up to `target` whenever in view.
 * Automatically restarts every time the element enters or re-enters the viewport.
 */
function StatCounter({ target, suffix = '', isInView, duration = 1800 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) {
      setCount(0);
      return;
    }

    let startTime = null;
    let animationFrameId = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth cubic-out easing curve for natural deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(easeOut * target);

      setCount(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isInView, target, duration]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}

export default function About() {
  const statsSectionRef = useRef(null);
  const isStatsInView = useInView(statsSectionRef, { amount: 0.25, once: false });

  const stats = [
    { target: 15, suffix: '+', value: '15+', label: 'Years Experience', desc: 'Aviation & travel excellence' },
    { target: 50, suffix: 'K+', value: '50K+', label: 'Happy Passengers', desc: 'Flown safely worldwide' },
    { target: 25, suffix: '+', value: '25+', label: 'Airline Partners', desc: 'PIA, Emirates, Saudia & more' },
    { target: 100, suffix: '%', value: '100%', label: 'Confirmed Fares', desc: 'Guaranteed group seats' },
  ];

  const services = [
    {
      icon: HiOutlineTicket,
      title: 'Confirmed Group Airline Tickets',
      desc: 'Exclusive airline allocations on peak international routes with guaranteed seat reservations and full luggage allowances.',
      accent: 'from-sky-500 to-blue-600',
    },
    {
      icon: FaKaaba,
      title: 'Sacred Umrah & Hajj Pilgrimages',
      desc: 'End-to-end spiritual travel packages with verified visa consulting, luxury ground transport, and close-to-Haram hotels.',
      accent: 'from-emerald-500 to-teal-600',
    },
    {
      icon: FaEarthAmericas,
      title: 'Worldwide Flights & Tours',
      desc: 'Direct and connecting flights to the UK, Europe, Middle East, and North America tailored to the overseas Pakistani diaspora.',
      accent: 'from-indigo-500 to-purple-600',
    },
    {
      icon: FaHeadset,
      title: '24/7 Dedicated Passenger Support',
      desc: 'Direct access to friendly travel specialists in Mirpur Azad Kashmir ready to assist with flight changes and inquiries.',
      accent: 'from-amber-500 to-orange-600',
    },
  ];

  const values = [
    {
      title: 'Integrity First',
      desc: 'Transparent pricing with zero hidden fees. The fare we quote is the exact fare you pay.',
      icon: HiOutlineShieldCheck,
    },
    {
      title: 'Traveler-Centric Care',
      desc: 'From first-time travelers to families and senior citizens, we treat every passenger like family.',
      icon: HiOutlineHeart,
    },
    {
      title: 'Local Presence & Trust',
      desc: 'A physical walk-in office located opposite Toyota Azad Motors at Sector F-2, Mirpur Azad Kashmir.',
      icon: FaLocationDot,
    },
    {
      title: 'Direct Airline Allocations',
      desc: 'Official ticketing partner for leading international carriers ensuring verified PNR confirmations.',
      icon: HiOutlineCheckBadge,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      
      {/* SEO Configuration */}
      <SEO 
        title="About Us - Leading Travel Agency in Mirpur Azad Kashmir"
        description="Learn about AK Travels in Mirpur Azad Kashmir. Over 15 years providing confirmed group tickets, cheap international flights, Umrah packages, and worldwide tours."
        keywords="About AK Travels, Travel Agency Mirpur Azad Kashmir, Confirmed Group Tickets, Umrah Packages Mirpur, Flights from Islamabad to UK, AK Travels History"
        canonicalPath="/about"
      />

      <Header />

      <main className="flex-1">
        
        {/* ======================================================== */}
        {/* 1. HERO BANNER WITH TRAVEL IMAGE & TEXT OVERLAY          */}
        {/* ======================================================== */}
        <section className="relative min-h-[380px] sm:min-h-[440px] lg:min-h-[480px] flex items-center justify-center overflow-hidden bg-slate-950">
          
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <img 
              src={aboutBannerImg} 
              alt="AK Travels Airport and Aircraft Terminal"
              className="w-full h-full object-cover object-center scale-105"
            />
            {/* Dark & Gradient Overlay for optimal readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/80 to-sky-950/70" />
            <div className="absolute inset-0 bg-slate-950/30" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center text-white">
            
            {/* Tag badge */}
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs sm:text-sm font-bold tracking-wide uppercase mb-4 backdrop-blur-md"
            >
              <HiOutlineSparkles className="text-base text-sky-400" />
              <span>Established & Trusted Travel Agency</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-4"
            >
              About <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-sky-300 to-blue-400">AK Travels</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-sm sm:text-base md:text-lg text-slate-200 max-w-3xl mx-auto font-normal leading-relaxed mb-6"
            >
              Your premier aviation consultancy and flight ticketing partner in Mirpur Azad Kashmir. Connecting families, pilgrims, and global adventurers with unmatched reliability and care.
            </motion.p>

            {/* Breadcrumb Links */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-300"
            >
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <span className="text-sky-400 font-semibold">About Us</span>
            </motion.div>

          </div>

          {/* Bottom Wave/Curve separator */}
          <div className="absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-white to-transparent pointer-events-none" />
        </section>

        {/* ======================================================== */}
        {/* 2. STATS BANNER SECTION                                  */}
        {/* ======================================================== */}
        <section ref={statsSectionRef} className="relative -mt-6 z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 rounded-2xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100">
            {stats.map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="text-center p-3 sm:p-4 rounded-xl hover:bg-sky-50/50 transition-colors"
              >
                <span className="block text-2xl sm:text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-blue-700">
                  <StatCounter 
                    target={item.target} 
                    suffix={item.suffix} 
                    isInView={isStatsInView} 
                  />
                </span>
                <span className="block text-xs sm:text-sm font-bold text-slate-800 mt-1">
                  {item.label}
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  {item.desc}
                </span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ======================================================== */}
        {/* 3. OUR STORY & PROFILE NARRATIVE                         */}
        {/* ======================================================== */}
        <section className="py-14 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold uppercase tracking-wider">
                <FaAward className="text-sky-600" />
                <span>Our Heritage</span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-snug">
                Dedicated to Serving Mirpur & Global Travelers with Integrity
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Founded in the heart of Mirpur, Azad Kashmir, <strong>AK Travels</strong> was established with a singular vision: to bring simplicity, transparency, and dependable service to international flight ticketing and pilgrimage travel.
              </p>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Over the past 15 years, our agency has grown into one of the most recognized travel houses in the region. We work directly with major domestic and international airlines, securing dedicated group seat blocks that give our travelers verified bookings, fair pricing, and peace of mind.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm font-semibold text-slate-700">
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <FaCircleCheck className="text-sky-600 flex-shrink-0 text-base" />
                  <span>Licensed & Verified Ticketing</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <FaCircleCheck className="text-sky-600 flex-shrink-0 text-base" />
                  <span>Transparent Non-Surge Fares</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <FaCircleCheck className="text-sky-600 flex-shrink-0 text-base" />
                  <span>Experienced Visa Guidance</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <FaCircleCheck className="text-sky-600 flex-shrink-0 text-base" />
                  <span>Walk-in Mirpur Office Support</span>
                </div>
              </div>
            </div>

            {/* Right Card / Visual Callout */}
            <div className="lg:col-span-5">
              <div className="relative p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-sky-600 via-sky-700 to-blue-800 text-white shadow-2xl overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10 space-y-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-sky-200 text-xs font-bold uppercase tracking-wider">
                    Our Commitment
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold leading-tight">
                    "Every flight is more than a seat — it is a reunion with loved ones or a sacred journey of faith."
                  </h3>
                  <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
                    We understand how important travel is for the British-Pakistani community and overseas diaspora. Our team ensures that your booking is protected from start to finish.
                  </p>
                  <div className="pt-2 border-t border-white/20 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">AK Travels Mirpur</p>
                      <p className="text-[11px] text-sky-200">Sector F-2, Azad Kashmir</p>
                    </div>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-sky-700 hover:bg-sky-50 text-xs font-bold transition-all shadow-sm"
                    >
                      <span>Visit Us</span>
                      <FaArrowRight className="text-xs" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ======================================================== */}
        {/* 4. WHAT WE DO: CORE SERVICES                             */}
        {/* ======================================================== */}
        <section className="py-14 sm:py-20 bg-slate-50 border-y border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-2">
                What We Offer
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                Complete Aviation & Travel Solutions
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Crafted specifically for the travel needs of travelers in Mirpur and worldwide.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {services.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.1 }}
                    whileHover={{ y: -6 }}
                    className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-sky-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.accent} text-white flex items-center justify-center mb-4 shadow-md`}>
                        <Icon className="text-2xl" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center text-xs font-bold text-sky-600 hover:text-sky-700">
                      <Link to="/tickets" className="inline-flex items-center gap-1.5">
                        <span>Learn More</span>
                        <FaArrowRight className="text-xs" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>

          </div>
        </section>

        {/* ======================================================== */}
        {/* 5. OUR CORE VALUES                                       */}
        {/* ======================================================== */}
        <section className="py-14 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-2">
              Our Principles
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Why Travelers Choose AK Travels
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Built on transparency, authentic hospitality, and confirmed airline relationships.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div 
                  key={i} 
                  className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 shadow-2xs hover:shadow-md transition-all text-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 mx-auto flex items-center justify-center mb-4 border border-sky-100">
                    <Icon className="text-2xl" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2">
                    {v.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ======================================================== */}
        {/* 6. CALL TO ACTION SECTION                                */}
        {/* ======================================================== */}
        <section className="py-12 sm:py-16 bg-gradient-to-r from-sky-600 via-sky-500 to-blue-700 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">
              Ready to Book Your Next Journey?
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-2xl mx-auto">
              Check our verified confirmed group tickets or get in touch with an AK Travels representative right now.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/tickets"
                className="px-6 py-3 rounded-full bg-white text-sky-700 hover:bg-sky-50 font-bold text-xs sm:text-sm shadow-lg shadow-black/10 transition-all hover:scale-105"
              >
                View Group Tickets
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 rounded-full bg-sky-800/60 hover:bg-sky-800/90 text-white border border-white/20 font-bold text-xs sm:text-sm transition-all hover:scale-105"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
