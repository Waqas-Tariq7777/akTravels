import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  HiOutlineUsers,
  HiOutlineBriefcase,
  HiOutlineChatBubbleLeftRight,
  HiOutlineTicket,
} from 'react-icons/hi2';
import { adminStats } from '../../data/adminDummyData';
import { useAdminStore } from '../../store/useAdminStore';
import { useTicketStore } from '../../store/useTicketStore';
import airportWaiting1 from '../../assets/Images/Airport Waiting Area.jpeg';
import airportWaiting2 from '../../assets/Images/Airport Waiting Area 02.jpeg';
import airportWaiting3 from '../../assets/Images/Airport Waiting Area 03.jpeg';
import takeoffPlane from '../../assets/Images/Takeoff Plain.jpeg';

const iconMap = {
  users: HiOutlineUsers,
  tickets: HiOutlineTicket,
  packages: HiOutlineBriefcase,
  messages: HiOutlineChatBubbleLeftRight,
  bookings: HiOutlineChatBubbleLeftRight,
};

const cardHeadings = {
  users: 'Users',
  tickets: 'Total Tickets',
  packages: 'Packages',
  messages: 'Total Messages',
  bookings: 'Total Messages',
};

const cardStyles = {
  users: {
    border: 'border-sky-500/40 hover:border-sky-400/80',
    iconBg: 'bg-sky-500 text-white shadow-lg shadow-sky-500/40',
    accentBar: 'bg-sky-400',
    bgImage: airportWaiting1,
    overlay: 'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-sky-950/40',
  },
  tickets: {
    border: 'border-amber-500/40 hover:border-amber-400/80',
    iconBg: 'bg-amber-500 text-white shadow-lg shadow-amber-500/40',
    accentBar: 'bg-amber-400',
    bgImage: takeoffPlane,
    overlay: 'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-amber-950/40',
  },
  packages: {
    border: 'border-purple-500/40 hover:border-purple-400/80',
    iconBg: 'bg-purple-600 text-white shadow-lg shadow-purple-500/40',
    accentBar: 'bg-purple-400',
    bgImage: airportWaiting3,
    overlay: 'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-purple-950/40',
  },
  messages: {
    border: 'border-emerald-500/40 hover:border-emerald-400/80',
    iconBg: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40',
    accentBar: 'bg-emerald-400',
    bgImage: airportWaiting2,
    overlay: 'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-emerald-950/40',
  },
  bookings: {
    border: 'border-emerald-500/40 hover:border-emerald-400/80',
    iconBg: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40',
    accentBar: 'bg-emerald-400',
    bgImage: airportWaiting2,
    overlay: 'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-emerald-950/40',
  },
};

export default function StatCards({ onNavigateTab }) {
  const { stats: liveStats, loadingStats: loading, fetchAdminStats } = useAdminStore();
  const { adminTickets } = useTicketStore();

  useEffect(() => {
    fetchAdminStats();
  }, [fetchAdminStats, adminTickets?.length]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {adminStats.map((stat, idx) => {
        const Icon = iconMap[stat.id] || HiOutlineUsers;
        const style = cardStyles[stat.id] || cardStyles.users;

        const isUsersCard = stat.id === 'users';
        const isTicketsCard = stat.id === 'tickets';
        const isPackagesCard = stat.id === 'packages';
        const isMessagesCard = stat.id === 'messages' || stat.id === 'bookings';
        
        // Dynamically computed value for statistics cards
        const displayValue = isUsersCard
          ? (loading && liveStats.monthlyRegisteredUsers === null
              ? '...'
              : Number(liveStats.monthlyRegisteredUsers || 0).toLocaleString())
          : isTicketsCard
            ? (liveStats.totalTickets !== null && liveStats.totalTickets !== undefined
                ? Number(liveStats.totalTickets).toLocaleString()
                : (adminTickets?.length !== undefined ? Number(adminTickets.length).toLocaleString() : stat.value))
            : isPackagesCard
              ? (liveStats.totalUmrahPackages !== undefined
                  ? Number(liveStats.totalUmrahPackages).toLocaleString()
                  : stat.value)
              : isMessagesCard
                ? (liveStats.totalMessages !== undefined && liveStats.totalMessages !== null
                    ? Number(liveStats.totalMessages).toLocaleString()
                    : '0')
                : stat.value;

        // Descriptive label
        const displayTitle = isUsersCard
          ? `Registered This Month`
          : isTicketsCard
            ? `Total Tickets`
            : isPackagesCard
              ? `Active Umrah Packages`
              : isMessagesCard
                ? `Customer Inquiries`
                : stat.title;

        // Timeframe info indicating breakdown or database context
        const displayTimeframe = isUsersCard
          ? `Excluding admin accounts • ${liveStats.monthName || 'Current month'}`
          : isTicketsCard
            ? `Active flight schedules in database`
            : isPackagesCard
              ? `Live database tour packages`
              : isMessagesCard
                ? `Read: ${liveStats.readMessages ?? 0} • Unread: ${liveStats.unreadMessages ?? 0}`
                : stat.timeframe;

        return (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            onClick={() => {
              if (onNavigateTab) {
                if (stat.id === 'tickets') onNavigateTab('tickets');
                if (stat.id === 'users') onNavigateTab('users');
                if (stat.id === 'packages') onNavigateTab('umrah');
                if (stat.id === 'messages' || stat.id === 'bookings') onNavigateTab('messages');
              }
            }}
            className={`relative rounded-xl p-3.5 sm:p-4 bg-slate-950 border ${style.border} shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-150 overflow-hidden group select-none flex flex-col justify-between ${
              onNavigateTab && (stat.id === 'tickets' || stat.id === 'users' || stat.id === 'packages' || stat.id === 'messages' || stat.id === 'bookings') ? 'cursor-pointer' : ''
            }`}
          >
            {/* Background Image visible through dark overlay */}
            <img
              src={style.bgImage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none opacity-70 group-hover:opacity-85 group-hover:scale-105 transition-all duration-500 ease-out"
            />

            {/* Dark Scrim Overlay (Denser at bottom to guarantee 100% text readability) */}
            <div 
              aria-hidden="true"
              className={`absolute inset-0 ${style.overlay} group-hover:opacity-85 transition-opacity duration-300 pointer-events-none`} 
            />

            {/* Foreground Content with High Contrast Text */}
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                {/* Top Row: Icon + Card Heading */}
                <div className="flex items-center gap-2.5 mb-2">
                  <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${style.iconBg} shadow-sm flex-shrink-0`}>
                    <Icon className="text-base sm:text-lg text-white" />
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-white tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] truncate">
                    {cardHeadings[stat.id] || stat.id}
                  </h3>
                </div>

                {/* Metric Value & Description */}
                <div>
                  <span className="block text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] leading-tight">
                    {displayValue}
                  </span>
                  <span className="block text-xs font-bold text-white mt-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] truncate">
                    {displayTitle}
                  </span>
                  <span className="block text-[11px] text-slate-200/95 font-medium mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] truncate">
                    {displayTimeframe}
                  </span>
                </div>
              </div>

              {/* Bottom accent progress line */}
              <div className="mt-3 w-full bg-white/20 rounded-full h-1 overflow-hidden">
                <div className={`h-full rounded-full ${style.accentBar} w-3/4 opacity-90 group-hover:opacity-100 transition-opacity duration-150`} />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
