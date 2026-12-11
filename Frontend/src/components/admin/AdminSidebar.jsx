import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  HiOutlineSquares2X2,
  HiOutlineUsers,
  HiOutlineChevronDoubleLeft,
  HiOutlineChevronDoubleRight,
  HiOutlineArrowLeftOnRectangle,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineXMark,
  HiOutlineEnvelope
} from 'react-icons/hi2';
import { FaPlaneDeparture, FaShieldHalved, FaKaaba } from 'react-icons/fa6';
import logoImg from '../../assets/Images/Logo BG Transparent.png';
import { useContactStore } from '../../store/useContactStore';

export default function AdminSidebar({
  activeTab = 'dashboard',
  setActiveTab,
  collapsed = false,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
  user,
  onLogout,
  onOpenProfile,
}) {
  const isCollapsed = collapsed;
  const { unreadCount } = useContactStore();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: HiOutlineSquares2X2, badge: null },
    { id: 'tickets', label: 'Manage Tickets', icon: FaPlaneDeparture, badge: null },
    { id: 'umrah', label: 'Umrah Groups', icon: FaKaaba, badge: null },
    { id: 'users', label: 'Manage Users', icon: HiOutlineUsers, badge: null },
    { 
      id: 'messages', 
      label: 'Manage Messages', 
      icon: HiOutlineEnvelope, 
      badge: unreadCount > 0 ? unreadCount : null 
    },
  ];

  return (
    <>
      {/* 1. Desktop Persistent Sidebar with Fixed Position (Stationary while page scrolls) */}
      <aside
        className={`hidden md:flex flex-col justify-between fixed top-0 left-0 bottom-0 h-screen z-30 bg-white border-r border-slate-200 select-none transition-[width] duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-full flex flex-col justify-between p-3.5 overflow-hidden">
          
          {/* Top Section: Branding & Navigation */}
          <div>
            
            {/* Header: Logo, Brand Text, and Collapse/Expand Toggle */}
            <div className="pb-3.5 border-b border-slate-100 flex flex-col gap-2">
              <div className="flex items-center justify-between min-h-[42px]">
                <Link 
                  to="/" 
                  className={`flex items-center min-w-0 group focus:outline-none ${
                    isCollapsed ? 'mx-auto' : ''
                  }`}
                  title="AK Travels Home"
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center flex-shrink-0 group-hover:border-emerald-400 shadow-2xs transition-colors duration-150">
                    <img 
                      src={logoImg} 
                      alt="AK Travels" 
                      className="h-8 w-auto object-contain transition-transform duration-150 group-hover:scale-108"
                    />
                  </div>
                  <div className={`overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap ${
                    isCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[140px] opacity-100 ml-2.5'
                  }`}>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-sm tracking-tight text-slate-900 group-hover:text-sky-600 transition-colors duration-150">
                        AK Travels
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-sky-100 text-sky-700">
                        Admin
                      </span>
                    </div>
                    <span className="block text-[10px] text-slate-400 font-medium">
                      Aviation Portal
                    </span>
                  </div>
                </Link>

                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={() => setCollapsed(true)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition-colors duration-150 cursor-pointer flex-shrink-0"
                    title="Collapse Sidebar"
                    aria-label="Collapse Sidebar"
                  >
                    <HiOutlineChevronDoubleLeft className="text-base" />
                  </button>
                )}
              </div>

              {/* In Collapsed state: Centered Expand Button */}
              {isCollapsed && (
                <button
                  type="button"
                  onClick={() => setCollapsed(false)}
                  className="w-full py-1.5 flex items-center justify-center rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-600 border border-sky-200 transition-colors duration-150 cursor-pointer"
                  title="Expand Sidebar"
                  aria-label="Expand Sidebar"
                >
                  <HiOutlineChevronDoubleRight className="text-sm" />
                </button>
              )}
            </div>

            {/* Navigation Menu (Smooth Unified Buttons with Immediate Hover) */}
            <div className="mt-4 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center rounded-xl py-2.5 transition-colors duration-150 cursor-pointer group relative ${
                      isCollapsed ? 'justify-center px-0' : 'px-3'
                    } ${
                      isActive
                        ? 'text-white bg-gradient-to-r from-sky-500 to-blue-600 shadow-sm shadow-sky-500/20'
                        : 'text-slate-600 hover:text-sky-600 hover:bg-sky-50'
                    }`}
                    title={isCollapsed ? item.label : undefined}
                    aria-label={item.label}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="text-xl" />
                    </div>

                    <span
                      className={`overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap text-xs sm:text-sm font-semibold tracking-wide ${
                        isCollapsed ? 'max-w-0 opacity-0 ml-0 pointer-events-none' : 'max-w-[150px] opacity-100 ml-2.5'
                      }`}
                    >
                      {item.label}
                    </span>

                    {/* Unread badge count when expanded */}
                    {!isCollapsed && item.badge && (
                      <span className="ml-auto mr-1 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white shadow-xs">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}

                    {/* Active indicator dot or unread dot when collapsed */}
                    {isCollapsed && item.badge && !isActive && (
                      <span className="absolute right-1.5 top-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
                    )}
                    {isActive && isCollapsed && (
                      <span className="absolute right-1.5 top-1.5 w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Section: Website Link & Admin Identity */}
          <div className="pt-3.5 border-t border-slate-100 space-y-2">
            
            {/* Live Client Website Shortcut */}
            <Link
              to="/"
              className={`w-full flex items-center rounded-xl py-2 transition-colors duration-150 cursor-pointer group ${
                isCollapsed ? 'justify-center px-0' : 'px-3 justify-between'
              } text-slate-600 hover:text-sky-600 bg-slate-50 hover:bg-sky-50 border border-slate-200/80`}
              title="Visit Live Client Website"
            >
              <div className="flex items-center min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sky-600">
                  <FaPlaneDeparture className="text-sm" />
                </div>
                <span className={`overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap text-xs font-semibold ${
                  isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[120px] opacity-100 ml-2'
                }`}>
                  Live Website
                </span>
              </div>
              {!isCollapsed && <HiOutlineArrowTopRightOnSquare className="text-xs text-slate-400 flex-shrink-0" />}
            </Link>

            {/* Admin Profile Area */}
            <div className={`p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center ${
              isCollapsed ? 'justify-center flex-col gap-2' : 'justify-between'
            }`}>
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center min-w-0 text-left cursor-pointer group"
                title="View Admin Profile Panel"
              >
                <div className="relative flex-shrink-0">
                  <img
                    src={user?.profilePic?.url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
                    alt={user?.username || "Admin"}
                    className="w-8 h-8 rounded-lg object-cover ring-2 ring-sky-500/30 group-hover:ring-sky-500 transition-all duration-150"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                </div>

                <div className={`overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap ${
                  isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[120px] opacity-100 ml-2.5'
                }`}>
                  <span className="block text-xs font-bold text-slate-900 group-hover:text-sky-600 transition-colors duration-150 truncate">
                    {user?.username || 'Super Admin'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-sky-700 font-semibold truncate">
                    <FaShieldHalved className="text-[9px]" /> Full Access
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors duration-150 cursor-pointer flex-shrink-0"
                title="Logout from Admin Dashboard"
              >
                <HiOutlineArrowLeftOnRectangle className="text-base" />
              </button>
            </div>

          </div>

        </div>
      </aside>

      {/* 2. Mobile Responsive Slide-in Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
            {/* Dark Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-slate-950/40"
            />

            {/* Slide-in Drawer Container */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 shadow-2xl z-10 p-5 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 shadow-2xs">
                      <img src={logoImg} alt="AK Travels" className="h-9 w-auto object-contain" />
                    </div>
                    <div>
                      <span className="font-extrabold text-base text-slate-900 block">AK Travels</span>
                      <span className="text-xs text-sky-600 font-semibold">Admin Dispatch</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                    aria-label="Close Sidebar"
                  >
                    <HiOutlineXMark className="text-xl" />
                  </button>
                </div>

                {/* Mobile Nav Links */}
                <div className="mt-6 space-y-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'text-white bg-gradient-to-r from-sky-500 to-blue-600 shadow-sm shadow-sky-500/25'
                            : 'text-slate-600 hover:text-sky-600 hover:bg-sky-50'
                        }`}
                      >
                        <Icon className="text-xl" />
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white shadow-xs">
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Bottom Links */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <Link
                  to="/"
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-sky-600 bg-slate-50 border border-slate-200 transition-colors duration-150 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <FaPlaneDeparture className="text-sky-600 text-xs" />
                    <span>Live Travel Website</span>
                  </div>
                  <HiOutlineArrowTopRightOnSquare className="text-xs text-slate-400" />
                </Link>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <img
                      src={user?.profilePic?.url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
                      alt={user?.username || "Admin"}
                      className="w-9 h-9 rounded-lg object-cover ring-2 ring-sky-500/30"
                    />
                    <div className="overflow-hidden">
                      <span className="block text-xs font-bold text-slate-900 truncate">{user?.username || 'Admin'}</span>
                      <span className="text-[10px] text-sky-600 font-medium">Administrator</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors duration-150 cursor-pointer"
                    title="Logout"
                  >
                    <HiOutlineArrowLeftOnRectangle className="text-lg" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
