import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

// Admin Components
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar';
import AdminProfileModal from '../components/admin/AdminProfileModal';
import StatCards from '../components/admin/StatCards';
import AdminAnalyticsGraph from '../components/admin/AdminAnalyticsGraph';
import ManageUsersView from '../components/admin/ManageUsersView';
import ManageTicketsView from '../components/admin/ManageTicketsView';
import ManageUmrahGroupsView from '../components/admin/ManageUmrahGroupsView';
import ManageMessagesView from '../components/admin/ManageMessagesView';
import SEO from '../components/SEO';

export default function AdminDashboard() {
  const { user, logoutUser } = useAuthStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = () => {
    logoutUser(() => {
      navigate('/login');
    });
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-800 font-sans selection:bg-sky-500 selection:text-white relative">
      <SEO 
        title="Admin Dispatch Dashboard"
        description="AK Travels Administrative Dispatch and Flight Management System. Authorized personnel only."
        canonicalPath="/admin"
        noindex={true}
      />
      
      {/* Lightweight Ambient Tint Background (No GPU-heavy Gaussian filters) */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100" />
      <div className="fixed inset-0 pointer-events-none z-0 opacity-20 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* 1. Stationary Fixed Sidebar (Stays fixed in place while content scrolls) */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        user={user}
        onLogout={handleLogout}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      {/* 2. Main Scrollable Container (Offset by fixed sidebar on desktop, only this scrolls) */}
      <div className={`flex flex-col min-w-0 relative z-10 min-h-screen transition-[margin-left] duration-300 ease-in-out ${
        collapsed ? 'md:ml-20' : 'md:ml-64'
      }`}>
        
        {/* Top Sticky Navbar */}
        <AdminNavbar
          activeTab={activeTab}
          onNavigateTab={setActiveTab}
          onOpenMobileSidebar={() => setMobileOpen(true)}
        />

        {/* Dynamic Main Body Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl w-full mx-auto">
          
          {/* A. Dashboard Overview Tab: Total Statistics Cards */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 sm:space-y-5"
            >
              <StatCards onNavigateTab={setActiveTab} />
              <AdminAnalyticsGraph onNavigateTab={setActiveTab} />
            </motion.div>
          )}

          {/* B. Manage Tickets Tab */}
          {activeTab === 'tickets' && (
            <motion.div
              key="tickets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ManageTicketsView />
            </motion.div>
          )}

          {/* Umrah Groups Tab */}
          {activeTab === 'umrah' && (
            <motion.div
              key="umrah"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ManageUmrahGroupsView />
            </motion.div>
          )}

          {/* C. Manage Users Tab */}
          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ManageUsersView />
            </motion.div>
          )}

          {/* D. Manage Messages Tab */}
          {activeTab === 'messages' && (
            <motion.div
              key="messages"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ManageMessagesView />
            </motion.div>
          )}

        </main>

        {/* Admin Footer */}
        <footer className="p-4 sm:p-6 border-t border-slate-200 text-center text-xs text-slate-500 bg-white">
          <span>&copy; {new Date().getFullYear()} AK Travels Administration & Aviation Dispatch Center. Authorized Personnel Only.</span>
        </footer>

      </div>

      {/* 3. Admin Profile Modal Panel */}
      <AdminProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

    </div>
  );
}
