import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { HiOutlineArrowLeft, HiOutlineHome } from 'react-icons/hi2';
import { FaPlaneDeparture, FaCompass } from 'react-icons/fa6';
import { useAuthStore } from '../store/useAuthStore';
import SEO from '../components/SEO';
import logoImg from '../assets/Images/Logo BG Transparent.png';

export default function NotFound() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuthStore();

  const handleGoHome = () => {
    if (isAdmin) {
      navigate('/admin');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-slate-950 text-white font-sans selection:bg-sky-500 selection:text-white relative overflow-hidden p-6 sm:p-10">
      <SEO 
        title="404 - Page Not Found"
        description="The requested page could not be located. Return to AK Travels Mirpur home page."
        canonicalPath="/404"
        noindex={true}
      />
      
      {/* Background ambient lighting and radar circles */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      {/* Top Header Logo */}
      <header className="relative z-10 flex items-center justify-between max-w-6xl w-full mx-auto">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-3 focus:outline-none cursor-pointer group"
        >
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 group-hover:bg-white/20 shadow-md transition-all">
            <img 
              src={logoImg} 
              alt="AK Travels" 
              className="h-12 sm:h-14 lg:h-16 w-auto object-contain drop-shadow-md select-none"
            />
          </div>
          <div className="text-left">
            <span className="block text-white font-bold text-base sm:text-lg leading-tight group-hover:text-sky-300 transition-colors">
              AK Travels
            </span>
            <span className="block text-sky-400 text-xs font-medium">
              Aviation & Global Tours
            </span>
          </div>
        </button>

        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-400 font-medium">
          <FaCompass className="text-sky-400 text-xs" />
          <span>Flight Navigation System</span>
        </span>
      </header>

      {/* Center 404 Content */}
      <main className="relative z-10 max-w-xl w-full mx-auto my-auto py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {/* Animated Airplane In Circular Orbit */}
          <div className="relative w-28 h-28 mx-auto mb-8 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-sky-500/30 animate-[spin_12s_linear_infinite]" />
            <div className="absolute inset-2 rounded-full border border-sky-400/20" />
            
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
              className="absolute inset-0 flex items-start justify-center"
            >
              <div className="-mt-3 transform rotate-45">
                <FaPlaneDeparture className="text-2xl text-sky-400 drop-shadow-[0_0_12px_rgba(56,189,248,0.8)]" />
              </div>
            </motion.div>

            <span className="text-2xl font-black text-white/30 tracking-widest">
              AK
            </span>
          </div>

          {/* Large 404 Display */}
          <div className="relative inline-block">
            <h1 className="text-7xl sm:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-sky-200 to-sky-500/20 drop-shadow-2xl select-none">
              404
            </h1>
          </div>

          {/* Clear Required Heading */}
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-2">
            404 – Page Not Found
          </h2>

          {/* Friendly Description */}
          <p className="mt-3.5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md mx-auto">
            The destination you are trying to reach doesn't exist, has departed, or is restricted from view. Let's get you safely back on course.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <motion.button
              type="button"
              onClick={handleGoHome}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-lg shadow-sky-500/30 hover:shadow-sky-500/50 transition-all duration-200 cursor-pointer"
            >
              <HiOutlineHome className="text-lg" />
              <span>{isAdmin ? 'Return to Admin Dashboard' : 'Return to Home Page'}</span>
            </motion.button>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer"
            >
              <HiOutlineArrowLeft className="text-base" />
              <span>Go Back</span>
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer info */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto text-center py-4 border-t border-white/10 text-xs text-slate-400">
        <span>&copy; {new Date().getFullYear()} AK Travels Inc. Safe Travel Guarantees.</span>
      </footer>

    </div>
  );
}
