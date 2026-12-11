import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  HiOutlineEnvelope, 
  HiOutlineLockClosed, 
  HiOutlineEye, 
  HiOutlineEyeSlash, 
  HiOutlineArrowLeft 
} from 'react-icons/hi2';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/useAuthStore';
import PlaneLoader from '../components/PlaneLoader';
import SEO from '../components/SEO';
import ForgotPasswordModal from '../components/ForgotPasswordModal';
import { validateLoginIdentifier, validateLoginPassword } from '../utils/validation';

import logoImg from '../assets/Images/Logo BG Transparent.png';
import loginImg from '../assets/Images/Login.jpeg';

export default function Login() {
  const navigate = useNavigate();
  const { loginUser, loading } = useAuthStore();

  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    rememberMe: false,
  });

  const [touched, setTouched] = useState({
    identifier: false,
    password: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Real-time error evaluation
  const errors = {
    identifier: validateLoginIdentifier(formData.identifier),
    password: validateLoginPassword(formData.password),
  };

  const showIdentifierError = (touched.identifier || submitted) && !!errors.identifier;
  const showPasswordError = (touched.password || submitted) && !!errors.password;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (!touched[name]) {
      setTouched((prev) => ({ ...prev, [name]: true }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name && !touched[name]) {
      setTouched((prev) => ({ ...prev, [name]: true }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (errors.identifier || errors.password) {
      if (errors.identifier) toast.error(errors.identifier);
      else if (errors.password) toast.error(errors.password);
      return;
    }

    await loginUser(
      { email: formData.identifier.trim(), password: formData.password },
      (userData) => {
        if (userData?.isAdmin) {
          navigate('/admin');
        } else {
          navigate('/');
        }
      }
    );
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-slate-900 font-sans">
      <SEO 
        title="Sign In - Traveler Account"
        description="Login to your AK Travels account to manage flight bookings, Umrah packages, and personal travel itineraries."
        canonicalPath="/login"
        noindex={true}
      />
      
      {/* Visual Image Side */}
      <div className="relative w-full lg:w-1/2 min-h-[320px] sm:min-h-[400px] lg:min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-hidden">
        {/* Background image */}
        <img 
          src={loginImg} 
          alt="AK Travels Flight and Travel Scene" 
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Clean, subtle dark gradient for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/20" />

        {/* Top Logo */}
        <div className="relative z-10">
          <button 
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-left focus:outline-none cursor-pointer group"
          >
            <img 
              src={logoImg} 
              alt="AK Travels" 
              className="h-14 sm:h-16 lg:h-18 w-auto object-contain drop-shadow-xl transition-transform duration-200 group-hover:scale-105 select-none"
            />
            <div>
              <span className="block text-white font-bold text-lg leading-tight tracking-wide group-hover:text-sky-300 transition-colors">
                AK Travels
              </span>
              <span className="block text-sky-300 text-xs font-medium">
                Explore The Wonderful World
              </span>
            </div>
          </button>
        </div>

        {/* Clean Heading & Short Description Only */}
        <div className="relative z-10 max-w-lg pb-4 sm:pb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight">
            Explore Flight Tickets & Sacred Umrah Packages
          </h1>
          <p className="mt-3 text-slate-200 text-sm sm:text-base leading-relaxed">
            Log in to view available flights, discover our special Umrah packages, and plan your journey with ease.
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between bg-white p-6 sm:p-10 lg:p-14 overflow-y-auto">
        
        {/* Top Action Bar */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-sky-600 transition-colors focus:outline-none cursor-pointer"
          >
            <HiOutlineArrowLeft className="text-base" />
            <span>Back to Home</span>
          </button>

          <div className="text-xs sm:text-sm text-slate-600">
            <span>New user? </span>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="font-semibold text-sky-600 hover:text-sky-700 transition-colors focus:outline-none cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Form Container */}
        <div className="my-auto max-w-md w-full mx-auto py-8">
          <div className="mb-7">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Sign In
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Welcome back! Please enter your details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            
            {/* Email / Username */}
            <div>
              <label 
                htmlFor="identifier" 
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Email or Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <HiOutlineEnvelope className="text-lg" />
                </div>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  required
                  value={formData.identifier}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="name@example.com or username"
                  className={`w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    showIdentifierError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                  }`}
                />
              </div>
              {showIdentifierError && (
                <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                  {errors.identifier}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label 
                  htmlFor="password" 
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors focus:outline-none cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <HiOutlineLockClosed className="text-lg" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-11 py-2.5 sm:py-3 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    showPasswordError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer transition-colors"
                >
                  {showPassword ? (
                    <HiOutlineEyeSlash className="text-lg" />
                  ) : (
                    <HiOutlineEye className="text-lg" />
                  )}
                </button>
              </div>
              {showPasswordError && (
                <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded text-sky-600 border-slate-300 focus:ring-sky-500 focus:ring-offset-0 transition-colors cursor-pointer"
                />
                <span className="text-xs sm:text-sm text-slate-600">Remember me</span>
              </label>
            </div>

            {/* Submit Button with Modern Gradient & Pointer */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:via-sky-700 hover:to-blue-700 active:scale-[0.99] shadow-md hover:shadow-lg hover:shadow-sky-500/25 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500/40 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <PlaneLoader size="sm" text="Signing In..." light /> : 'Sign In'}
              </button>
            </div>
          </form>

          {/* Switch to Register */}
          <div className="mt-6 text-center text-xs sm:text-sm text-slate-500">
            <span>Don't have an account? </span>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="font-semibold text-sky-600 hover:text-sky-700 transition-colors focus:outline-none cursor-pointer"
            >
              Sign Up
            </button>
          </div>

        </div>

        {/* Minimal Copyright */}
        <div className="pt-4 text-center text-xs text-slate-400">
          <span>&copy; {new Date().getFullYear()} AK Travels. All rights reserved.</span>
        </div>

      </div>

      {/* Reusable Forgot Password Popup Modal */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
      />
    </div>
  );
}
