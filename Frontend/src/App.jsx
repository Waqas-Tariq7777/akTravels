import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Home from './pages/Home';
import GroupTickets from './pages/GroupTickets';
import UmrahPackages from './pages/UmrahPackages';
import Contact from './pages/Contact';
import About from './pages/About';
import Vision from './pages/Vision';
import Mission from './pages/Mission';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import PlaneLoader from './components/PlaneLoader';

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
function App() {
  return (
    <BrowserRouter>
      {/* Automatically reset scroll position to top on route change */}
      <ScrollToTop />
      <main className="min-h-screen bg-white text-slate-800 antialiased selection:bg-sky-500 selection:text-white">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/tickets" element={<GroupTickets />} />
          <Route path="/group-tickets" element={<Navigate to="/tickets" replace />} />
          <Route path="/main-ticket" element={<Navigate to="/tickets" replace />} />
          <Route path="/umrah" element={<UmrahPackages />} />
          <Route path="/umrah-packages" element={<Navigate to="/umrah" replace />} />
          <Route path="/hajj-umrah" element={<Navigate to="/umrah" replace />} />
          <Route path="/about" element={<About />} />
          <Route path="/about-us" element={<Navigate to="/about" replace />} />
          <Route path="/vision" element={<Vision />} />
          <Route path="/our-vision" element={<Navigate to="/vision" replace />} />
          <Route path="/mission" element={<Mission />} />
          <Route path="/our-mission" element={<Navigate to="/mission" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/signup" element={<Navigate to="/register" replace />} />

          {/* Protected User Routes (Only accessible to authenticated regular users) */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute role="user">
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route path="/my-profile" element={<Navigate to="/profile" replace />} />

          {/* Protected Admin Routes (Only accessible to authenticated admins) */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute role="admin">
                <Suspense
                  fallback={
                    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-white p-6">
                      <PlaneLoader size="lg" text="Loading Admin Dashboard..." light={true} />
                    </div>
                  }
                >
                  <AdminDashboard />
                </Suspense>
              </ProtectedRoute>
            } 
          />

          {/* Custom 404 Catch-All for Invalid URLs */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Global Notifications with React Toastify */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        style={{ zIndex: 99999 }}
      />
    </BrowserRouter>
  );
}

export default App;
