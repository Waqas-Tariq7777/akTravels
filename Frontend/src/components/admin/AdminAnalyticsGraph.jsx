import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineTicket, 
  HiOutlineBriefcase, 
  HiOutlineUsers, 
  HiOutlineArrowPath,
  HiOutlineChartBar,
  HiOutlineCalendar,
  HiOutlineArrowUpRight
} from 'react-icons/hi2';
import { useAdminStore } from '../../store/useAdminStore';

export default function AdminAnalyticsGraph({ onNavigateTab }) {
  const { analytics, loadingAnalytics, fetchAdminAnalytics } = useAdminStore();
  const [activeDayIndex, setActiveDayIndex] = useState(null);
  const [visibleCategories, setVisibleCategories] = useState({
    tickets: true,
    packages: true,
    users: true,
  });

  useEffect(() => {
    fetchAdminAnalytics();
  }, [fetchAdminAnalytics]);

  // Fallback / default data structure if analytics is still loading or empty
  const weekData = useMemo(() => {
    if (analytics?.week?.days && analytics.week.days.length === 7) {
      return analytics.week.days;
    }
    const defaultDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return defaultDays.map((day) => ({
      day,
      date: day,
      fullDate: '',
      isToday: false,
      tickets: 0,
      packages: 0,
      users: 0,
      total: 0,
    }));
  }, [analytics]);

  const monthSummary = useMemo(() => {
    return analytics?.month || {
      monthName: new Date().toLocaleString('en-US', { month: 'long' }),
      year: new Date().getFullYear(),
      tickets: 0,
      packages: 0,
      users: 0,
      combined: 0,
    };
  }, [analytics]);

  const weekTotals = useMemo(() => {
    return analytics?.week?.totals || {
      tickets: 0,
      packages: 0,
      users: 0,
      combined: 0,
    };
  }, [analytics]);

  // Compute maximum value for dynamic Y-axis scaling
  const maxVal = useMemo(() => {
    let highest = 0;
    weekData.forEach((d) => {
      if (visibleCategories.tickets && d.tickets > highest) highest = d.tickets;
      if (visibleCategories.packages && d.packages > highest) highest = d.packages;
      if (visibleCategories.users && d.users > highest) highest = d.users;
    });
    // Ensure clean minimum step (at least 10)
    return Math.max(10, Math.ceil(highest / 5) * 5);
  }, [weekData, visibleCategories]);

  // Y-axis grid scale increments (5 horizontal steps: 0, 25%, 50%, 75%, 100%)
  const yTicks = [maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0];

  const toggleCategory = (cat) => {
    setVisibleCategories((prev) => {
      const next = { ...prev, [cat]: !prev[cat] };
      // Prevent disabling all categories simultaneously
      if (!next.tickets && !next.packages && !next.users) return prev;
      return next;
    });
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs relative overflow-hidden text-slate-800">
      
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Database Analytics
            </span>
            <span className="text-slate-300 text-xs hidden sm:inline">•</span>
            <span className="text-slate-500 text-xs font-semibold flex items-center gap-1 hidden sm:inline-flex">
              <HiOutlineCalendar className="text-slate-400 text-sm" />
              Current Week ({weekData[0]?.date || 'Mon'} – {weekData[6]?.date || 'Sun'})
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HiOutlineChartBar className="text-sky-600 text-xl sm:text-2xl" />
            <span>Activity Analytics & Trends</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time daily activity tracking for tickets added, Umrah packages, and traveler sign-ins.
          </p>
        </div>

        {/* Legend / Category Toggles & Refresh */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Tickets Legend */}
          <button
            type="button"
            onClick={() => toggleCategory('tickets')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              visibleCategories.tickets
                ? 'bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs'
                : 'bg-slate-100 text-slate-400 border border-slate-200 line-through opacity-60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500 shadow-2xs shadow-amber-500/50" />
            <HiOutlineTicket className="text-sm text-amber-600" />
            <span>Tickets ({weekTotals.tickets})</span>
          </button>

          {/* Umrah Packages Legend */}
          <button
            type="button"
            onClick={() => toggleCategory('packages')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              visibleCategories.packages
                ? 'bg-purple-50 text-purple-800 border border-purple-300 shadow-2xs'
                : 'bg-slate-100 text-slate-400 border border-slate-200 line-through opacity-60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-600 shadow-2xs shadow-purple-600/50" />
            <HiOutlineBriefcase className="text-sm text-purple-600" />
            <span>Packages ({weekTotals.packages})</span>
          </button>

          {/* Users Legend */}
          <button
            type="button"
            onClick={() => toggleCategory('users')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              visibleCategories.users
                ? 'bg-sky-50 text-sky-800 border border-sky-300 shadow-2xs'
                : 'bg-slate-100 text-slate-400 border border-slate-200 line-through opacity-60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-sky-500 shadow-2xs shadow-sky-500/50" />
            <HiOutlineUsers className="text-sm text-sky-600" />
            <span>Users ({weekTotals.users})</span>
          </button>

          {/* Refresh Action */}
          <button
            type="button"
            onClick={() => fetchAdminAnalytics()}
            title="Refresh Analytics"
            className="cursor-pointer p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-sky-600 hover:border-sky-300 hover:bg-sky-50 transition-colors shadow-2xs ml-0.5"
          >
            <HiOutlineArrowPath className={`text-base ${loadingAnalytics ? 'animate-spin text-sky-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Grid: Left = Weekly Graph (8 cols), Right = Monthly Summary (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 sm:gap-4 pt-3.5 relative z-10 items-stretch">
        
        {/* ================================================================= */}
        {/* LEFT: WEEKLY ANALYTICS GRAPH (Separate colorful vertical lines)   */}
        {/* ================================================================= */}
        <div className="xl:col-span-8 bg-white border border-slate-200/90 rounded-xl p-3.5 sm:p-4 flex flex-col justify-between relative shadow-2xs">
          
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Weekly Activity Breakdown
              </span>
              <span className="text-sm sm:text-base font-extrabold text-slate-800">
                Daily Output (Mon – Sun)
              </span>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-slate-400 font-semibold block">
                Total Week Actions
              </span>
              <span className="text-base sm:text-lg font-black text-slate-900">
                {Number(weekTotals.combined).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Graph Canvas Container */}
          <div className="relative pt-3 pb-1 min-h-[220px] sm:min-h-[240px] flex flex-col justify-between overflow-x-auto custom-scrollbar touch-pan-x">
            <div className="min-w-[460px] sm:min-w-0 flex-1 flex flex-col justify-between">
              
              {/* Y-Axis Grid Lines & Canvas */}
              <div className="relative flex-1 flex items-stretch">
                
                {/* Y-Axis Tick Labels */}
                <div className="w-8 pr-1.5 flex flex-col justify-between text-right text-[10px] font-mono text-slate-400 select-none pb-6">
                  {yTicks.map((val, idx) => (
                    <span key={idx} className="leading-none">
                      {val}
                    </span>
                  ))}
                </div>

                {/* Graph Columns Area */}
                <div className="flex-1 relative pb-6">
                  {/* Horizontal Grid Guide Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6">
                    {yTicks.map((_, idx) => (
                      <div 
                        key={idx} 
                        className={`w-full border-b ${idx === yTicks.length - 1 ? 'border-slate-300' : 'border-slate-100'}`} 
                      />
                    ))}
                  </div>

                  {/* 7 Daily Clustered Vertical Line Columns */}
                  <div className="absolute inset-0 grid grid-cols-7 gap-1.5 sm:gap-2.5 pb-6 items-end">
                    {weekData.map((dayData, idx) => {
                      const isHovered = activeDayIndex === idx;
                      const isToday = dayData.isToday;

                      // Heights as percentage of maxVal
                      const ticketHeight = maxVal > 0 ? (dayData.tickets / maxVal) * 100 : 0;
                      const packageHeight = maxVal > 0 ? (dayData.packages / maxVal) * 100 : 0;
                      const userHeight = maxVal > 0 ? (dayData.users / maxVal) * 100 : 0;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() => setActiveDayIndex(idx)}
                          onMouseLeave={() => setActiveDayIndex(null)}
                          onClick={() => setActiveDayIndex(idx === activeDayIndex ? null : idx)}
                          className={`relative h-full flex flex-col justify-end items-center group cursor-pointer rounded-lg transition-all duration-150 px-1 ${
                            isHovered 
                              ? 'bg-slate-100 shadow-sm ring-1 ring-slate-200' 
                              : isToday 
                                ? 'bg-sky-50/60' 
                                : 'hover:bg-slate-50'
                          }`}
                        >
                          {/* Day Total Badge visible on hover */}
                          <div className={`absolute -top-7 transition-all duration-200 pointer-events-none z-30 ${
                            isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                          }`}>
                            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-white font-mono font-bold text-[10px] shadow-md">
                              Total: {dayData.total}
                            </span>
                          </div>

                          {/* Cluster of 3 Separate, Colorful Vertical Lines */}
                          <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full z-10 pt-3">
                            
                            {/* 1. Tickets Vertical Line (Amber) */}
                            {visibleCategories.tickets && (
                              <div className="flex-1 max-w-[10px] h-full flex items-end justify-center">
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: `${Math.max(ticketHeight > 0 ? ticketHeight : 3, 3)}%` }}
                                  transition={{ duration: 0.5, delay: idx * 0.03 }}
                                  className={`w-full rounded-t-full transition-all duration-150 ${
                                    dayData.tickets > 0
                                      ? 'bg-gradient-to-t from-amber-500 via-amber-400 to-amber-300 shadow-2xs shadow-amber-500/30'
                                      : 'bg-slate-200 opacity-60'
                                  }`}
                                  title={`Tickets: ${dayData.tickets}`}
                                />
                              </div>
                            )}

                            {/* 2. Umrah Packages Vertical Line (Purple) */}
                            {visibleCategories.packages && (
                              <div className="flex-1 max-w-[10px] h-full flex items-end justify-center">
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: `${Math.max(packageHeight > 0 ? packageHeight : 3, 3)}%` }}
                                  transition={{ duration: 0.5, delay: idx * 0.03 + 0.04 }}
                                  className={`w-full rounded-t-full transition-all duration-150 ${
                                    dayData.packages > 0
                                      ? 'bg-gradient-to-t from-purple-600 via-purple-500 to-purple-400 shadow-2xs shadow-purple-500/30'
                                      : 'bg-slate-200 opacity-60'
                                  }`}
                                  title={`Umrah Packages: ${dayData.packages}`}
                                />
                              </div>
                            )}

                            {/* 3. Users Signed In Vertical Line (Sky Blue) */}
                            {visibleCategories.users && (
                              <div className="flex-1 max-w-[10px] h-full flex items-end justify-center">
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: `${Math.max(userHeight > 0 ? userHeight : 3, 3)}%` }}
                                  transition={{ duration: 0.5, delay: idx * 0.03 + 0.08 }}
                                  className={`w-full rounded-t-full transition-all duration-150 ${
                                    dayData.users > 0
                                      ? 'bg-gradient-to-t from-sky-500 via-sky-400 to-sky-300 shadow-2xs shadow-sky-500/30'
                                      : 'bg-slate-200 opacity-60'
                                  }`}
                                  title={`Users Signed In: ${dayData.users}`}
                                />
                              </div>
                            )}
                          </div>

                          {/* Floating Interactive Tooltip */}
                          <AnimatePresence>
                            {isHovered && (
                              <motion.div
                                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 4, scale: 0.95 }}
                                transition={{ duration: 0.12 }}
                                className="absolute bottom-12 sm:bottom-16 z-40 w-44 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 shadow-2xl text-left pointer-events-none"
                              >
                                <div className="border-b border-slate-800 pb-1 mb-1.5 flex items-center justify-between">
                                  <span className="font-extrabold text-xs text-white">
                                    {dayData.day}, {dayData.date}
                                  </span>
                                  {isToday && (
                                    <span className="text-[9px] font-extrabold px-1.5 py-0.2 bg-emerald-500 text-slate-950 rounded uppercase">
                                      Today
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-1 text-xs font-semibold">
                                  <div className="flex items-center justify-between text-amber-300">
                                    <span className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                      Tickets:
                                    </span>
                                    <span className="font-mono font-bold text-white">
                                      {dayData.tickets}
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between text-purple-300">
                                    <span className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                                      Packages:
                                    </span>
                                    <span className="font-mono font-bold text-white">
                                      {dayData.packages}
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between text-sky-300">
                                    <span className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                                      Users:
                                    </span>
                                    <span className="font-mono font-bold text-white">
                                      {dayData.users}
                                    </span>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* X-Axis Labels (Day name & date) */}
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 pl-8 text-center">
                {weekData.map((d, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <span className={`text-xs font-black block leading-tight ${
                      d.isToday ? 'text-sky-600' : 'text-slate-700'
                    }`}>
                      {d.day}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                      {d.date}
                    </span>
                    {d.isToday && (
                      <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-sky-600 shadow-2xs shadow-sky-500/80 animate-ping" />
                    )}
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* Graph Subtext Indicator */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-400 mt-1.5">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Hover over any day column for itemized metrics and totals.</span>
            </span>
            <span className="font-mono text-slate-400 hidden sm:inline text-[10px]">
              Live DB Sync
            </span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* RIGHT: MONTHLY TOTAL ACTIVITY SUMMARY (Alongside weekly graph)    */}
        {/* ================================================================= */}
        <div className="xl:col-span-4 bg-white border border-slate-200/90 rounded-xl p-3.5 sm:p-4 flex flex-col justify-between space-y-3 shadow-2xs">
          
          {/* Monthly Card Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Monthly Summary
              </span>
              <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                {monthSummary.monthName} {monthSummary.year}
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">
              30-Day Totals
            </span>
          </div>

          {/* 3 Activity Category Summary Metric Cards */}
          <div className="space-y-2">
            
            {/* Category 1: Tickets Added This Month */}
            <div 
              onClick={() => onNavigateTab && onNavigateTab('tickets')}
              className="p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80 hover:border-amber-300 hover:bg-amber-50/20 transition-all duration-150 cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center text-sm shadow-2xs">
                    <HiOutlineTicket />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-800 block leading-tight group-hover:text-amber-700 transition-colors">
                      Tickets Added
                    </span>
                    <span className="text-[10px] text-slate-400">
                      This month activity
                    </span>
                  </div>
                </div>

                <div className="text-right flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-slate-900 group-hover:text-amber-700 transition-colors">
                    {Number(monthSummary.tickets).toLocaleString()}
                  </span>
                  <HiOutlineArrowUpRight className="text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-xs" />
                </div>
              </div>

              {/* Progress bar indication */}
              <div className="mt-2 w-full bg-slate-200/70 rounded-full h-1 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(10, (weekTotals.tickets / Math.max(1, monthSummary.tickets)) * 100))}%` }} 
                />
              </div>
              <span className="block text-[10px] text-slate-500 mt-1 font-medium">
                {weekTotals.tickets} added during current week
              </span>
            </div>

            {/* Category 2: Umrah Packages Added This Month */}
            <div 
              onClick={() => onNavigateTab && onNavigateTab('umrah')}
              className="p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80 hover:border-purple-300 hover:bg-purple-50/20 transition-all duration-150 cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center text-sm shadow-2xs">
                    <HiOutlineBriefcase />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-800 block leading-tight group-hover:text-purple-700 transition-colors">
                      Umrah Packages Added
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Live package listings
                    </span>
                  </div>
                </div>

                <div className="text-right flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-slate-900 group-hover:text-purple-700 transition-colors">
                    {Number(monthSummary.packages).toLocaleString()}
                  </span>
                  <HiOutlineArrowUpRight className="text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-xs" />
                </div>
              </div>

              {/* Progress bar indication */}
              <div className="mt-2 w-full bg-slate-200/70 rounded-full h-1 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-purple-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(10, (weekTotals.packages / Math.max(1, monthSummary.packages)) * 100))}%` }} 
                />
              </div>
              <span className="block text-[10px] text-slate-500 mt-1 font-medium">
                {weekTotals.packages} added during current week
              </span>
            </div>

            {/* Category 3: Users Signed In This Month */}
            <div 
              onClick={() => onNavigateTab && onNavigateTab('users')}
              className="p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80 hover:border-sky-300 hover:bg-sky-50/20 transition-all duration-150 cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center text-sm shadow-2xs">
                    <HiOutlineUsers />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-800 block leading-tight group-hover:text-sky-700 transition-colors">
                      Users Signed In
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Active travelers & accounts
                    </span>
                  </div>
                </div>

                <div className="text-right flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-slate-900 group-hover:text-sky-700 transition-colors">
                    {Number(monthSummary.users).toLocaleString()}
                  </span>
                  <HiOutlineArrowUpRight className="text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-xs" />
                </div>
              </div>

              {/* Progress bar indication */}
              <div className="mt-2 w-full bg-slate-200/70 rounded-full h-1 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-sky-500 to-sky-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(10, (weekTotals.users / Math.max(1, monthSummary.users)) * 100))}%` }} 
                />
              </div>
              <span className="block text-[10px] text-slate-500 mt-1 font-medium">
                {weekTotals.users} active/signed in this week
              </span>
            </div>

          </div>

          {/* All-Time Database Totals Strip */}
          <div className="pt-2 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              All-Time Database Records
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="bg-slate-50/80 p-1.5 rounded-md border border-slate-200/70">
                <span className="block text-[10px] text-slate-400">Tickets</span>
                <span className="font-black text-xs sm:text-sm text-amber-600">
                  {Number(analytics?.allTime?.tickets || 0).toLocaleString()}
                </span>
              </div>
              <div className="bg-slate-50/80 p-1.5 rounded-md border border-slate-200/70">
                <span className="block text-[10px] text-slate-400">Packages</span>
                <span className="font-black text-xs sm:text-sm text-purple-600">
                  {Number(analytics?.allTime?.packages || 0).toLocaleString()}
                </span>
              </div>
              <div className="bg-slate-50/80 p-1.5 rounded-md border border-slate-200/70">
                <span className="block text-[10px] text-slate-400">Travelers</span>
                <span className="font-black text-xs sm:text-sm text-sky-600">
                  {Number(analytics?.allTime?.users || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
