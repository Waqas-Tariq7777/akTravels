import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  HiOutlineUser,
  HiOutlineEnvelope, 
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineLockClosed, 
  HiOutlineEye, 
  HiOutlineEyeSlash, 
  HiOutlineArrowLeft 
} from 'react-icons/hi2';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/useAuthStore';
import PlaneLoader from '../components/PlaneLoader';
import SEO from '../components/SEO';
import {
  validateUsername,
  validateEmail,
  validatePakistaniPhone,
  validateCity,
  validatePassword,
  validateConfirmPassword,
} from '../utils/validation';

import logoImg from '../assets/Images/Logo BG Transparent.png';
import signupImg from '../assets/Images/Signup.jpeg';

export default function Register() {
  const navigate = useNavigate();
  const { registerUser, loading } = useAuthStore();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phoneNumber: '',
    city: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  const [touched, setTouched] = useState({
    username: false,
    email: false,
    phoneNumber: false,
    city: false,
    password: false,
    confirmPassword: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Real-time error evaluation for all fields
  const errors = {
    username: validateUsername(formData.username),
    email: validateEmail(formData.email),
    phoneNumber: validatePakistaniPhone(formData.phoneNumber),
    city: validateCity(formData.city),
    password: validatePassword(formData.password),
    confirmPassword: validateConfirmPassword(formData.confirmPassword, formData.password),
  };

  const showUsernameError = (touched.username || submitted) && !!errors.username;
  const showEmailError = (touched.email || submitted) && !!errors.email;
  const showPhoneError = (touched.phoneNumber || submitted) && !!errors.phoneNumber;
  const showCityError = (touched.city || submitted) && !!errors.city;
  const showPasswordError = (touched.password || submitted) && !!errors.password;
  const showConfirmPasswordError = (touched.confirmPassword || submitted) && !!errors.confirmPassword;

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

    const firstError = Object.values(errors).find((err) => !!err);
    if (firstError) {
      toast.error(firstError);
      return;
    }

    if (!formData.agreeTerms) {
      toast.error('Please agree to the Terms of Service & Privacy Policy');
      return;
    }

    const cleanPhone = formData.phoneNumber.replace(/[\s-]/g, '');

    await registerUser(
      {
        username: formData.username.trim(),
        email: formData.email.trim(),
        phoneNumber: cleanPhone,
        city: formData.city.trim(),
        password: formData.password,
      },
      () => {
        navigate('/login');
      }
    );
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-slate-900 font-sans">
      <SEO 
        title="Sign Up - Create Account"
        description="Join AK Travels Mirpur to unlock member-only flight ticket fares, Umrah pilgrimage packages, and seamless travel booking."
        canonicalPath="/register"
        noindex={true}
      />
      
      {/* Visual Image Side */}
      <div className="relative w-full lg:w-1/2 min-h-[320px] sm:min-h-[400px] lg:min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-hidden">
        {/* Background image */}
        <img 
          src={signupImg} 
          alt="AK Travels Umrah and Travel Scene" 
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
            Discover Sacred Umrah Packages & Flight Tickets
          </h1>
          <p className="mt-3 text-slate-200 text-sm sm:text-base leading-relaxed">
            Create an account to explore our special Umrah offerings, view airline ticket options, and begin your journey.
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
            <span>Already registered? </span>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-semibold text-sky-600 hover:text-sky-700 transition-colors focus:outline-none cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>

        {/* Form Container */}
        <div className="my-auto max-w-md w-full mx-auto py-6">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Create Account
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign up to explore our Umrah packages and flight tickets.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            
            {/* Username & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label 
                  htmlFor="username" 
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1"
                >
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineUser className="text-base" />
                  </div>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    value={formData.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. alex_traveler"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      showUsernameError
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                    }`}
                  />
                </div>
                {showUsernameError && (
                  <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.username}
                  </p>
                )}
              </div>

              <div>
                <label 
                  htmlFor="email" 
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1"
                >
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineEnvelope className="text-base" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="alex@example.com"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      showEmailError
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                    }`}
                  />
                </div>
                {showEmailError && (
                  <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Phone & City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label 
                  htmlFor="phoneNumber" 
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <HiOutlinePhone className="text-base" />
                  </div>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    required
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="+92 301 2345678"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      showPhoneError
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                    }`}
                  />
                </div>
                {showPhoneError && (
                  <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              <div>
                <label 
                  htmlFor="city" 
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1"
                >
                  City
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineMapPin className="text-base" />
                  </div>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. Mirpur"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      showCityError
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                    }`}
                  />
                </div>
                {showCityError && (
                  <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.city}
                  </p>
                )}
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label 
                  htmlFor="password" 
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineLockClosed className="text-base" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Create password"
                    className={`w-full pl-9 pr-9 py-2.5 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      showPasswordError
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer transition-colors"
                  >
                    {showPassword ? (
                      <HiOutlineEyeSlash className="text-base" />
                    ) : (
                      <HiOutlineEye className="text-base" />
                    )}
                  </button>
                </div>
                {showPasswordError && (
                  <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.password}
                  </p>
                )}
              </div>

              <div>
                <label 
                  htmlFor="confirmPassword" 
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineLockClosed className="text-base" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Confirm password"
                    className={`w-full pl-9 pr-9 py-2.5 rounded-xl border bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      showConfirmPasswordError
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer transition-colors"
                  >
                    {showConfirmPassword ? (
                      <HiOutlineEyeSlash className="text-base" />
                    ) : (
                      <HiOutlineEye className="text-base" />
                    )}
                  </button>
                </div>
                {showConfirmPasswordError && (
                  <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Terms Agreement */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  id="agreeTerms"
                  name="agreeTerms"
                  type="checkbox"
                  required
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 rounded text-sky-600 border-slate-300 focus:ring-sky-500 focus:ring-offset-0 transition-colors cursor-pointer"
                />
                <span className="text-xs text-slate-600">
                  I agree to the Terms of Service and Privacy Policy.
                </span>
              </label>
            </div>

            {/* Submit Button with Modern Gradient & Pointer */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:via-sky-700 hover:to-blue-700 active:scale-[0.99] shadow-md hover:shadow-lg hover:shadow-sky-500/25 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500/40 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <PlaneLoader size="sm" text="Creating Account..." light /> : 'Create Account'}
              </button>
            </div>
          </form>

          {/* Switch to Sign In */}
          <div className="mt-5 text-center text-xs sm:text-sm text-slate-500">
            <span>Already have an account? </span>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-semibold text-sky-600 hover:text-sky-700 transition-colors focus:outline-none cursor-pointer"
            >
              Sign In
            </button>
          </div>

        </div>

        {/* Minimal Copyright */}
        <div className="pt-4 text-center text-xs text-slate-400">
          <span>&copy; {new Date().getFullYear()} AK Travels. All rights reserved.</span>
        </div>

      </div>

    </div>
  );
}
