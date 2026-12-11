import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  FaFacebookF, 
  FaInstagram, 
  FaXTwitter, 
  FaWhatsapp, 
  FaLinkedinIn 
} from 'react-icons/fa6';
import { 
  HiOutlinePhone, 
  HiOutlineEnvelope, 
  HiOutlineMapPin, 
  HiOutlineBars3, 
  HiOutlineXMark, 
  HiOutlineUser,
  HiOutlineArrowRightOnRectangle,
  HiOutlineSquares2X2
} from 'react-icons/hi2';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import logoImg from '../assets/Images/Logo BG Transparent.png';

const navItems = [
  { name: 'Home', href: '/', isRoute: true },
  { name: 'Group Tickets', href: '/tickets', isRoute: true },
  { name: 'Hajj & Umrah', href: '/umrah', isRoute: true },
  { name: 'Contact Us', href: '/contact', isRoute: true },
];

const socialLinks = [
  { name: 'Facebook', href: 'https://facebook.com', icon: FaFacebookF, label: 'Facebook' },
  { name: 'Instagram', href: 'https://instagram.com', icon: FaInstagram, label: 'Instagram' },
  { name: 'Twitter/X', href: 'https://twitter.com', icon: FaXTwitter, label: 'Twitter/X' },
  { name: 'WhatsApp', href: 'https://whatsapp.com', icon: FaWhatsapp, label: 'WhatsApp' },
  { name: 'LinkedIn', href: 'https://linkedin.com', icon: FaLinkedinIn, label: 'LinkedIn' },
];

export default function Header() {
  const { user, isAdmin, logoutUser } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState(() => {
    if (location.pathname === '/profile') return 'My Profile';
    if (location.pathname === '/tickets' || location.pathname === '/group-tickets' || location.pathname === '/main-ticket') return 'Group Tickets';
    if (location.pathname === '/umrah' || location.pathname === '/umrah-packages' || location.pathname === '/hajj-umrah') return 'Hajj & Umrah';
    if (location.pathname === '/about' || location.pathname === '/about-us') return 'About Us';
    if (location.pathname === '/contact' || location.pathname === '/contact-us') return 'Contact Us';
    return 'Home';
  });

  React.useEffect(() => {
    if (location.pathname === '/profile') {
      setActiveNav('My Profile');
    } else if (location.pathname === '/tickets' || location.pathname === '/group-tickets' || location.pathname === '/main-ticket') {
      setActiveNav('Group Tickets');
    } else if (location.pathname === '/umrah' || location.pathname === '/umrah-packages' || location.pathname === '/hajj-umrah') {
      setActiveNav('Hajj & Umrah');
    } else if (location.pathname === '/about' || location.pathname === '/about-us') {
      setActiveNav('About Us');
    } else if (location.pathname === '/contact' || location.pathname === '/contact-us') {
      setActiveNav('Contact Us');
    } else if (location.pathname === '/') {
      setActiveNav('Home');
    }
  }, [location.pathname]);

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  const allNavItems = [
    ...navItems,
    ...(user && !isAdmin ? [{ name: 'My Profile', href: '/profile', isRoute: true }] : []),
  ];

  return (
    <>
      {/* 1. Top Information Bar (Non-sticky: scrolls naturally with page) */}
      <div className="w-full bg-slate-900 text-slate-200 text-xs border-b border-slate-800 relative z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 sm:py-2">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4">
            
            {/* Contact Details */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 sm:gap-x-6 gap-y-1">
              <a 
                href="tel:05827437381" 
                className="inline-flex items-center gap-1.5 hover:text-sky-400 transition-colors"
                title="Customer Support"
              >
                <HiOutlinePhone className="text-sky-400 text-xs flex-shrink-0" />
                <span className="font-medium">05827-437381-82-83</span>
              </a>

              <a 
                href="mailto:ticketing.aktravels@yahoo.com" 
                className="inline-flex items-center gap-1.5 hover:text-sky-400 transition-colors"
                title="Email Support"
              >
                <HiOutlineEnvelope className="text-sky-400 text-xs flex-shrink-0" />
                <span>ticketing.aktravels@yahoo.com</span>
              </a>

              <div 
                className="hidden lg:inline-flex items-center gap-1.5 text-slate-300"
                title="Head Office Location"
              >
                <HiOutlineMapPin className="text-sky-400 text-xs flex-shrink-0" />
                <span>Office # 12-A, Quaid-e-Azam Stadium, Opposite Toyota Azad Motors, A.K.</span>
              </div>
            </div>

            {/* Social Media Links (Visible for design, non-clickable with interactive hover effects) */}
            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-slate-400 text-[11px] mr-1">Follow Us:</span>
              <div className="flex items-center gap-1.5 select-none">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <span
                      key={social.name}
                      aria-label={social.label}
                      title={social.label}
                      className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 hover:bg-emerald-500 hover:text-white hover:scale-115 hover:shadow-sm hover:shadow-emerald-500/30 flex items-center justify-center transition-all duration-200 cursor-default select-none"
                    >
                      <Icon className="text-[10px]" />
                    </span>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar (Sticky top-0: docks at top when scrolling, z-[100] above all page content) */}
      <header className="w-full flex-shrink-0 sticky top-0 z-[100] bg-white border-b border-sky-100 shadow-sm transition-shadow">
        <nav className="w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20 sm:h-22 lg:h-24">
            
            {/* Logo with 3D Embossed Depth & Standout Sizing */}
            <Link 
              to="/" 
              className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-sky-500/50 rounded-xl group py-1.5"
              aria-label="AK Travels Home"
            >
              <img 
                src={logoImg} 
                alt="AK Travels - Explore The Wonderful World" 
                className="h-14 sm:h-16 lg:h-20 w-auto object-contain navbar-logo-3d select-none"
              />
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
              {allNavItems.map((item) => {
                const isActive = activeNav === item.name;
                const linkClass = `relative px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'text-sky-600 font-semibold' 
                    : 'text-slate-700 hover:text-sky-600 hover:bg-sky-50/70'
                }`;

                if (item.isRoute) {
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setActiveNav(item.name)}
                      className={linkClass}
                    >
                      {item.name}
                      {isActive && (
                        <motion.div
                          layoutId="activeNavIndicator"
                          className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-sky-400 to-sky-600 rounded-full"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}
                    </Link>
                  );
                }

                return (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={() => setActiveNav(item.name)}
                    className={linkClass}
                  >
                    {item.name}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-sky-400 to-sky-600 rounded-full"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </a>
                );
              })}
            </div>

            {/* Desktop CTA / User Profile & Auth */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-2.5">
                  {isAdmin ? (
                    /* Admin: Modern "Admin Panel" Button with proper icon and smooth hover animations */
                    <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                      <Link
                        to="/admin"
                        className="inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-sm hover:shadow-md hover:shadow-sky-500/30 border border-sky-400/20 transition-all duration-200 cursor-pointer group"
                        title="Navigate to Admin Dashboard"
                      >
                        <HiOutlineSquares2X2 className="text-base sm:text-lg group-hover:rotate-12 transition-transform duration-200 text-sky-100" />
                        <span>Admin Panel</span>
                      </Link>
                    </motion.div>
                  ) : (
                    /* Regular User Profile Area: Navigates to My Profile */
                    <Link
                      to="/profile"
                      onClick={() => setActiveNav('My Profile')}
                      className="inline-flex items-center gap-2.5 py-1 px-2.5 rounded-full bg-slate-50 hover:bg-sky-50/80 border border-slate-200 hover:border-sky-300 transition-all duration-200 group cursor-pointer shadow-xs"
                      title="View My Profile"
                    >
                      <img
                        src={user?.profilePic?.url || "https://www.svgrepo.com/show/355688/user-a-solid.svg"}
                        alt={user?.username || "Profile"}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-sky-500/30 group-hover:ring-sky-500 transition-all"
                      />
                      <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-sky-600 transition-colors max-w-[120px] truncate">
                        {user.username}
                      </span>
                    </Link>
                  )}

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => logoutUser(() => navigate('/login'))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold text-xs text-rose-600 bg-rose-50/90 hover:bg-gradient-to-r hover:from-rose-500 hover:to-red-600 hover:text-white border border-rose-200/80 hover:border-transparent shadow-xs hover:shadow-md hover:shadow-rose-500/20 transition-all duration-200 cursor-pointer group"
                    title="Sign out of your account"
                  >
                    <HiOutlineArrowRightOnRectangle className="text-sm group-hover:translate-x-0.5 transition-transform" />
                    <span>Logout</span>
                  </motion.button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-sm hover:shadow-md hover:shadow-sky-500/30 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 cursor-pointer"
                >
                  <HiOutlineUser className="text-base" />
                  <span>Login</span>
                </Link>
              )}
            </div>

            {/* Mobile Hamburger Toggle Button */}
            <div className="flex items-center md:hidden">
              <button
                type="button"
                onClick={toggleMobileMenu}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
                className="p-2 rounded-xl text-slate-700 hover:text-sky-600 hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-colors"
              >
                <HiOutlineBars3 className="h-6 w-6" />
              </button>
            </div>

          </div>
        </div>
      </nav>

      {/* 3. Mobile Navigation Drawer: Rendered via Portal directly to body for 100% viewport coverage */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-[9999] md:hidden" role="dialog" aria-modal="true">
              {/* Backdrop Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={closeMobileMenu}
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
                aria-hidden="true"
              />

              {/* Side Drawer (covers half screen ~50-60% width and slides from left) */}
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                className="relative w-[65vw] sm:w-[50vw] max-w-xs h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto border-r border-sky-100 z-10"
                aria-label="Mobile Navigation Drawer"
              >
                {/* Drawer Top / Header */}
                <div>
                  <div className="flex items-center justify-between px-4 py-4 border-b border-slate-100">
                    <img 
                      src={logoImg} 
                      alt="AK Travels" 
                      className="h-12 sm:h-13 w-auto object-contain navbar-logo-3d select-none"
                    />
                    <button
                      type="button"
                      onClick={closeMobileMenu}
                      aria-label="Close navigation menu"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                    >
                      <HiOutlineXMark className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Mobile Admin Panel button or Traveler Profile Card */}
                  {user && (
                    isAdmin ? (
                      <div className="p-3 mx-3 mt-3">
                        <Link
                          to="/admin"
                          onClick={closeMobileMenu}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-md shadow-sky-500/25 transition-all cursor-pointer group"
                        >
                          <HiOutlineSquares2X2 className="text-lg group-hover:rotate-12 transition-transform duration-200" />
                          <span>Admin Panel</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="p-3 mx-3 mt-3 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50/50 border border-sky-100 flex items-center gap-3">
                        <img
                          src={user?.profilePic?.url || "https://www.svgrepo.com/show/355688/user-a-solid.svg"}
                          alt={user?.username}
                          className="w-11 h-11 rounded-full object-cover ring-2 ring-sky-500/40 shadow-xs flex-shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {user?.username}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {user?.email}
                          </p>
                          <Link
                            to="/profile"
                            onClick={closeMobileMenu}
                            className="inline-block mt-0.5 text-xs font-semibold text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
                          >
                            My Profile &rarr;
                          </Link>
                        </div>
                      </div>
                    )
                  )}

                  {/* Navigation Links */}
                  <div className="p-3 space-y-1">
                    {allNavItems.map((item) => {
                      const isActive = activeNav === item.name;
                      const itemClass = `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-sky-50 text-sky-600 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-sky-600'
                      }`;

                      if (item.isRoute) {
                        return (
                          <Link
                            key={item.name}
                            to={item.href}
                            onClick={() => {
                              setActiveNav(item.name);
                              closeMobileMenu();
                            }}
                            className={itemClass}
                          >
                            <span>{item.name}</span>
                            {isActive && (
                              <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                            )}
                          </Link>
                        );
                      }

                      return (
                        <a
                          key={item.name}
                          href={item.href}
                          onClick={() => {
                            setActiveNav(item.name);
                            closeMobileMenu();
                          }}
                          className={itemClass}
                        >
                          <span>{item.name}</span>
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                          )}
                        </a>
                      );
                    })}
                  </div>

                  {/* Mobile Auth Button */}
                  <div className="px-3 pt-2">
                    {user ? (
                      <div className="space-y-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            closeMobileMenu();
                            logoutUser(() => navigate('/login'));
                          }}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-rose-500 via-rose-600 to-red-600 hover:from-rose-600 hover:to-red-700 shadow-md shadow-rose-500/20 transition-all cursor-pointer"
                        >
                          <HiOutlineArrowRightOnRectangle className="text-base" />
                          <span>Logout ({user.username})</span>
                        </motion.button>
                      </div>
                    ) : (
                      <Link
                        to="/login"
                        onClick={closeMobileMenu}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-sm transition-all text-center cursor-pointer"
                      >
                        <HiOutlineUser className="text-base" />
                        <span>Login</span>
                      </Link>
                    )}
                  </div>
                </div>

                {/* Drawer Footer Contact Info */}
                <div className="p-4 border-t border-slate-100 text-xs text-slate-500 space-y-2.5 bg-slate-50/70">
                  <div className="flex items-center gap-2 text-slate-700">
                    <HiOutlinePhone className="text-sky-500 text-sm flex-shrink-0" />
                    <a href="tel:05827437381" className="hover:text-sky-600 truncate font-medium">
                      05827-437381-82-83
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <HiOutlineEnvelope className="text-sky-500 text-sm flex-shrink-0" />
                    <a href="mailto:ticketing.aktravels@yahoo.com" className="hover:text-sky-600 truncate">
                      ticketing.aktravels@yahoo.com
                    </a>
                  </div>
                  <div className="flex items-start gap-2 text-slate-700 pt-0.5">
                    <HiOutlineMapPin className="text-sky-500 text-sm flex-shrink-0 mt-0.5" />
                    <span className="text-[11px] leading-tight text-slate-600">
                      Office # 12-A, Quaid-e-Azam Stadium, Opposite Toyota Azad Motors, A.K.
                    </span>
                  </div>
                </div>

              </motion.aside>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
      </header>
    </>
  );
}
