import React, { useState, useEffect, useRef } from 'react';
import { 
  HiOutlineBars3, 
  HiOutlineBell, 
  HiOutlineArrowTopRightOnSquare,
  HiOutlineClock,
  HiOutlineCalendarDays,
  HiOutlineEnvelope,
  HiOutlineCheck,
  HiOutlineCheckCircle,
  HiOutlineArrowRight,
  HiOutlineXMark,
  HiOutlineChatBubbleLeftRight
} from 'react-icons/hi2';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useContactStore } from '../../store/useContactStore';

export default function AdminNavbar({
  activeTab = 'dashboard',
  onOpenMobileSidebar,
  onNavigateTab,
}) {
  const {
    adminMessages: messages,
    unreadCount,
    fetchAdminMessages,
    markMessageAsRead,
    markAllMessagesAsRead,
    setSelectedMessage,
  } = useContactStore();

  const [currentDateTime, setCurrentDateTime] = useState({
    date: '',
    time: '',
  });

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Live real-time clock and current date
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentDateTime({
        date: now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        time: now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }),
      });
    };
    updateDateTime();
    const timer = setInterval(updateDateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch admin messages on mount and poll periodically
  useEffect(() => {
    fetchAdminMessages();
    const interval = setInterval(() => {
      fetchAdminMessages();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchAdminMessages]);

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };

    if (isNotificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationsOpen]);

  // Click notification item to navigate and view
  const handleNotificationClick = (msg) => {
    setSelectedMessage(msg);
    setIsNotificationsOpen(false);
    if (onNavigateTab) {
      onNavigateTab('messages');
    }
  };

  // Map active tab to page title in UPPERCASE
  const tabTitles = {
    dashboard: 'DASHBOARD',
    tickets: 'MANAGE TICKETS',
    users: 'MANAGE USERS',
    messages: 'MANAGE MESSAGES',
  };

  const pageTitle = (tabTitles[activeTab] || activeTab).toUpperCase();

  // Get recent inquiries (prioritizing unread ones)
  const recentInquiries = [...messages]
    .sort((a, b) => {
      if (!a.isRead && b.isRead) return -1;
      if (a.isRead && !b.isRead) return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    })
    .slice(0, 5);

  return (
    <header className="sticky top-0 z-20 w-full bg-white/95 border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left: Mobile Toggle & Current Page Name in UPPERCASE */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 md:hidden transition-colors duration-150 cursor-pointer"
            aria-label="Open sidebar menu"
          >
            <HiOutlineBars3 className="text-xl" />
          </button>

          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-wider uppercase font-sans">
              {pageTitle}
            </h1>
          </div>
        </div>

        {/* Center: Live Current Date & Time Widget */}
        <div className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <HiOutlineCalendarDays className="text-sky-600 text-sm" />
            <span>{currentDateTime.date || 'Today'}</span>
          </div>
          <span className="text-slate-300 font-light">|</span>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <HiOutlineClock className="text-sky-600 text-sm" />
            <span>{currentDateTime.time || '12:00:00 PM'}</span>
          </div>
        </div>

        {/* Right: Quick Portal Link & Notification Bell */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 relative" ref={dropdownRef}>
          
          {/* Mobile date/time pill */}
          <div className="flex md:hidden items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700">
            <HiOutlineClock className="text-sky-600 text-xs" />
            <span>{currentDateTime.time}</span>
          </div>

          {/* Quick link to public client website */}
          <Link
            to="/"
            className="p-2 sm:px-3 sm:py-2 rounded-xl text-slate-700 hover:text-sky-600 hover:bg-sky-50 border border-slate-200 transition-colors duration-150 cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            title="Open Live Public Website"
          >
            <HiOutlineArrowTopRightOnSquare className="text-base text-sky-600" />
            <span className="hidden sm:inline">Live Site</span>
          </Link>

          {/* Notification Bell Button */}
          <button
            type="button"
            onClick={() => setIsNotificationsOpen((prev) => !prev)}
            className={`p-2 sm:p-2.5 rounded-xl border transition-colors duration-150 cursor-pointer relative ${
              isNotificationsOpen 
                ? 'bg-sky-50 border-sky-300 text-sky-600' 
                : 'text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border-slate-200'
            }`}
            title="Customer Inquiries & Alerts"
            aria-label="Notifications"
          >
            <HiOutlineBell className="text-lg text-slate-700" />
            
            {/* Pulsing indicator & unread count badge */}
            {unreadCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow-xs ring-2 ring-white animate-pulse">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            ) : null}
          </button>

          {/* ======================================================= */}
          {/* NOTIFICATIONS DROPDOWN PANEL                            */}
          {/* ======================================================= */}
          <AnimatePresence>
            {isNotificationsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden"
              >
                
                {/* Dropdown Header */}
                <div className="p-3.5 sm:p-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-black text-slate-900">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-700">
                        {unreadCount} new
                      </span>
                    )}
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllMessagesAsRead()}
                      className="text-[11px] font-bold text-sky-600 hover:text-sky-700 transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <HiOutlineCheck className="text-xs" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                {/* Notifications List */}
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {recentInquiries.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                        <HiOutlineChatBubbleLeftRight className="text-lg" />
                      </div>
                      <p className="text-xs font-semibold text-slate-700">No Notifications</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        You have no incoming contact inquiries.
                      </p>
                    </div>
                  ) : (
                    recentInquiries.map((msg) => {
                      const isUnread = !msg.isRead;
                      const timeStr = new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      });
                      const dateStr = new Date(msg.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      });

                      return (
                        <div
                          key={msg.id || msg._id}
                          onClick={() => handleNotificationClick(msg)}
                          className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
                            isUnread 
                              ? 'bg-sky-50/50 hover:bg-sky-50' 
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                            isUnread 
                              ? 'bg-rose-100 text-rose-600' 
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            <HiOutlineEnvelope className="text-base" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className={`text-xs truncate ${isUnread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                                {msg.email}
                              </span>
                              <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                {dateStr}, {timeStr}
                              </span>
                            </div>

                            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {msg.message}
                            </p>

                            <div className="flex items-center justify-between mt-1.5">
                              <span className="text-[10px] text-slate-400">
                                Phone: {msg.phone}
                              </span>
                              {isUnread && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                  New
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Dropdown Footer */}
                <div className="p-3 bg-slate-50 border-t border-slate-200/80 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      if (onNavigateTab) {
                        onNavigateTab('messages');
                      }
                    }}
                    className="w-full py-1.5 px-3 rounded-xl text-xs font-bold text-sky-600 hover:text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>View all in Manage Messages</span>
                    <HiOutlineArrowRight className="text-xs" />
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </header>
  );
}
