import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiArrowRight } from 'react-icons/hi2';
import { 
  FaUserCheck,
  FaPlaneDeparture, 
  FaKaaba,
  FaEarthAmericas, 
  FaHeadset
} from 'react-icons/fa6';

import Header from '../components/Header';
import Footer from '../components/Footer';
import HomeFeatures from '../components/HomeFeatures';
import HomeGroupTickets from '../components/HomeGroupTickets';
import HomeUmrahPackages from '../components/HomeUmrahPackages';
import HomePromotions from '../components/HomePromotions';
import SEO from '../components/SEO';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

// Brand Logo for Right Side Banner Showcase
import logoImg from '../assets/Images/Logo Banner Transparent.png';

// Exactly 5 image assets from src/assets/Images
import travelerImg from '../assets/Images/Traveler.png';
import takeoffImg from '../assets/Images/Takeoff Plain.jpeg';
import airport03Img from '../assets/Images/Airport Waiting Area 03.jpeg';
import toursImg from '../assets/Images/Airport Waiting Area.jpeg';
import airport02Img from '../assets/Images/Airport Waiting Area 02.jpeg';

const bannerSlides = [
  {
    id: 1,
    category: 'Exclusive Member Privileges',
    icon: FaUserCheck,
    image: travelerImg,
    alt: 'Travelers booking international flight tickets with AK Travels Mirpur Azad Kashmir',
    headline: 'Unlock Special Fares & Travel With Comfort',
    description: 'Enjoy special discounts, personalized itinerary assistance, and priority flight updates for all your journeys.',
    ctaText: 'Login',
    ctaLink: '/login',
    badge: 'Member Privileges',
  },
  {
    id: 2,
    category: 'Airline Ticketing & Flights',
    icon: FaPlaneDeparture,
    image: takeoffImg,
    alt: 'International commercial airline flight takeoff - Cheap ticket booking AK Travels Mirpur',
    headline: 'Your Journey Begins with the Right Ticket',
    description: 'Find convenient flight options for your next adventure. Let us help you plan a comfortable and hassle-free journey.',
    ctaText: 'Group Tickets',
    ctaLink: '/tickets',
    badge: 'Instant Confirmation',
  },
  {
    id: 3,
    category: 'Hajj & Umrah Pilgrimage',
    icon: FaKaaba,
    image: airport03Img,
    alt: 'Hajj and Umrah pilgrimage travel packages from Mirpur Azad Kashmir - AK Travels',
    headline: 'A Blessed Pilgrimage, Planned with Care',
    description: 'Prepare for your spiritual journey with confidence. We help make your Hajj and Umrah travel arrangements simple and convenient.',
    ctaText: 'View Packages',
    ctaLink: '/umrah',
    badge: 'Spiritual Peace',
  },
  {
    id: 4,
    category: 'Worldwide Tours & Holidays',
    icon: FaEarthAmericas,
    image: toursImg,
    alt: 'Worldwide holiday tour packages and tourist visa consulting by AK Travels Mirpur',
    headline: 'Discover New Places, Create Beautiful Memories',
    description: 'Explore exciting destinations with travel options designed around your needs. Your next unforgettable trip starts here.',
    ctaText: 'About Us',
    ctaLink: '/about',
    badge: 'Trusted Agency',
  },
  {
    id: 5,
    category: 'Dedicated Customer Support',
    icon: FaHeadset,
    image: airport02Img,
    alt: 'AK Travels customer support specialists assisting passengers at the airport lounge',
    headline: 'Plan Your Next Trip with Our Travel Experts',
    description: 'Have questions about flights, visas, or vacation packages? Our friendly travel specialists are always here to guide you.',
    ctaText: 'Contact Us',
    ctaLink: '/contact',
    badge: 'Dedicated Assistance',
  },
];

export default function Home() {
  const { user } = useAuthStore();
  const [currentSlide, setCurrentSlide] = useState(0);

  const totalSlides = bannerSlides.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Continuous automatic rotation with smooth Framer Motion transitions (every 5.5s)
  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 5500);
    return () => clearInterval(interval);
  }, [nextSlide]);

  const slide = bannerSlides[currentSlide];
  const CategoryIcon = slide.icon;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      {/* Search Engine Optimization Metadata */}
      <SEO 
        title="Home - Umrah Packages & Cheap Flight Tickets"
        description="AK Travels Mirpur is the premier travel agency in Azad Kashmir for verified Umrah & Hajj packages, worldwide airline ticket bookings, holiday tours, and visa consulting."
        keywords="Umrah Packages Mirpur AJK, Cheap Flights Pakistan, Travel Agency Mirpur Azad Kashmir, Hajj Packages 2026, PIA Tickets Mirpur, UK to Pakistan Flights, International Flight Booking, Azad Kashmir Travel Services"
        canonicalPath="/"
        noindex={false}
      />

      {/* 1. Header component imported into Home page */}
      <Header />

      {/* 2. Main Page Content */}
      <main className="flex-1 w-full relative z-10 flex flex-col">
        
        {/* Home Page Hero Banner Slider */}
        <section
          aria-label="Travel Agency Hero Banner"
          className="relative z-10 w-full min-h-[460px] sm:min-h-[500px] lg:h-[500px] xl:h-[540px] flex items-center overflow-hidden select-none"
        >
          <div className="absolute top-3 right-4 z-30 px-3 py-1 rounded-full bg-emerald-500/90 text-white text-xs font-bold shadow-md">
            Auto-deploy test live
          </div>
          {/* Animated Background Image Slider with smooth cross-fade */}
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <AnimatePresence mode="sync">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.8, ease: 'easeInOut' },
                }}
                className="absolute inset-0 w-full h-full"
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full object-cover object-center"
                  loading="eager"
                />
              </motion.div>
            </AnimatePresence>

            {/* Gradient Overlays for optimal readability and modern aesthetic */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-900/75 to-slate-900/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/30" />
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Banner Text Content Container (Two-Column: Left Slider, Right Clean Brand Showcase) */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-10 pb-20 sm:pb-24 lg:pb-28 w-full">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 lg:gap-12 items-center">
              
              {/* Left Column: Dynamic Slider Headline & CTA */}
              <div className="md:col-span-7 lg:col-span-7 xl:col-span-7 max-w-xl lg:max-w-2xl">
                
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`content-${slide.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="space-y-3 sm:space-y-4 lg:space-y-5"
                  >
                    {/* Category & Tag Badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md">
                      <CategoryIcon className="text-xs sm:text-sm text-sky-400" />
                      <span>{slide.category}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                      <span className="text-white/80 font-normal border-l border-sky-400/30 pl-2">
                        {slide.badge}
                      </span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.18] drop-shadow-sm">
                      {slide.headline}
                    </h1>

                    {/* Short Attractive Description */}
                    <p className="text-sm sm:text-base md:text-lg text-slate-200/90 leading-relaxed font-normal max-w-xl drop-shadow">
                      {slide.description}
                    </p>

                    {/* Single Relevant CTA Button per slide */}
                    <div className="pt-2 sm:pt-3">
                      {user && (slide.ctaText === 'Login' || slide.ctaLink === '/login') ? (
                        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="inline-block">
                          <Link
                            to="/profile"
                            className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 rounded-full font-semibold text-sm sm:text-base text-white bg-gradient-to-r from-emerald-500 via-sky-600 to-blue-600 hover:from-emerald-400 hover:to-blue-500 shadow-lg shadow-sky-500/30 hover:shadow-xl hover:shadow-sky-500/45 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 focus:ring-offset-slate-900 cursor-pointer"
                          >
                            <FaUserCheck className="text-base text-emerald-200" />
                            <span>Welcome, {user.username}</span>
                            <HiArrowRight className="text-base" />
                          </Link>
                        </motion.div>
                      ) : slide.ctaLink.startsWith('/') ? (
                        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="inline-block">
                          <Link
                            to={slide.ctaLink}
                            className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-full font-semibold text-sm sm:text-base text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-lg shadow-sky-500/30 hover:shadow-xl hover:shadow-sky-500/45 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 focus:ring-offset-slate-900 cursor-pointer"
                          >
                            <span>{slide.ctaText}</span>
                            <HiArrowRight className="text-base" />
                          </Link>
                        </motion.div>
                      ) : (
                        <motion.a
                          href={slide.ctaLink}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.97 }}
                          className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-full font-semibold text-sm sm:text-base text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-lg shadow-sky-500/30 hover:shadow-xl hover:shadow-sky-500/45 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 focus:ring-offset-slate-900 cursor-pointer"
                        >
                          <span>{slide.ctaText}</span>
                          <HiArrowRight className="text-base" />
                        </motion.a>
                      )}
                    </div>

                  </motion.div>
                </AnimatePresence>

              </div>

              {/* Right Column: Prominent Standalone Brand Logo (Slides with Banner) */}
              <div className="md:col-span-5 lg:col-span-5 xl:col-span-5 flex items-center justify-center md:justify-end">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`brand-${slide.id}`}
                    initial={{ opacity: 0, x: 28, scale: 0.94 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.94 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="flex items-center justify-center select-none"
                  >
                    {/* Standalone Extra-Prominent 3D Embossed Logo */}
                    <img
                      src={logoImg}
                      alt="AK Travels Mirpur AJK"
                      className="h-36 sm:h-48 md:h-56 lg:h-64 xl:h-72 w-auto max-w-full object-contain navbar-logo-3d filter drop-shadow-[0_16px_32px_rgba(0,0,0,0.65)] hover:scale-105 transition-transform duration-300"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

            </div>
          </div>

          {/* Slide Indicator Dots and Progress Counter (Positioned neatly above overlapping cards) */}
          <div className="absolute bottom-10 sm:bottom-12 lg:bottom-14 inset-x-0 z-20 flex items-center justify-center pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/50 border border-white/10 backdrop-blur-md">
              {bannerSlides.map((item, idx) => {
                const isActive = idx === currentSlide;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${item.category}`}
                    className={`h-2 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                      isActive 
                        ? 'w-7 sm:w-8 bg-gradient-to-r from-sky-400 to-sky-500 shadow-sm shadow-sky-500/50' 
                        : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                );
              })}

              <span className="text-[11px] font-mono text-white/75 pl-2 border-l border-white/20">
                0{currentSlide + 1} / 0{totalSlides}
              </span>
            </div>
          </div>

          {/* Continuous auto-play progress bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20 overflow-hidden">
            <motion.div
              key={`progress-${currentSlide}`}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 5.5, ease: 'linear' }}
              className="h-full bg-gradient-to-r from-sky-400 to-blue-500"
            />
          </div>

        </section>

        {/* 3. Modernized Key Features & Qualities Section */}
        <HomeFeatures />

        {/* 4. Complete Modern, Colorful & Animated Group Tickets Section */}
        <HomeGroupTickets />

        {/* 5. Parallax Umrah Packages Carousel Section */}
        <HomeUmrahPackages />

        {/* 6. Promotional Travel Showcase Section (No Heading) */}
        <HomePromotions />
      </main>

      {/* 3. Modern, Responsive Footer with existing color theme */}
      <Footer />
    </div>
  );
}
