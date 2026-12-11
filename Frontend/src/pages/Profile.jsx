import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 
  HiOutlineUser, 
  HiOutlineEnvelope, 
  HiOutlinePhone, 
  HiOutlineMapPin, 
  HiOutlineLockClosed, 
  HiOutlineEye, 
  HiOutlineEyeSlash, 
  HiOutlinePencilSquare, 
  HiOutlineCheck, 
  HiOutlineXMark,
  HiOutlineCamera,
  HiOutlineShieldCheck,
  HiOutlineCalendarDays,
  HiOutlineHome,
  HiOutlineChevronRight,
  HiOutlineSparkles
} from 'react-icons/hi2';
import { FaPlaneDeparture, FaShieldHalved } from 'react-icons/fa6';
import { toast } from 'react-toastify';

import Header from '../components/Header';
import SEO from '../components/SEO';
import PlaneLoader from '../components/PlaneLoader';
import FlightLoaderModal from '../components/FlightLoaderModal';
import ForgotPasswordModal from '../components/ForgotPasswordModal';
import { useAuthStore } from '../store/useAuthStore';
import {
  validateUsername,
  validateEmail,
  validatePakistaniPhone,
  validateCity,
  validatePassword,
  validateConfirmPassword,
} from '../utils/validation';

export default function Profile() {
  const navigate = useNavigate();
  const { user, updateUserProfile, loading, fetchUserProfile } = useAuthStore();
  const fileInputRef = useRef(null);

  // Redirect to login if user is not authenticated
  useEffect(() => {
    if (!user) {
      toast.info('Please log in to view your profile');
      navigate('/login');
    } else {
      // Sync latest profile data from backend
      fetchUserProfile();
    }
  }, []);

  const [isEditing, setIsEditing] = useState(false);
  const [preparingEdit, setPreparingEdit] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || '',
    city: user?.city || '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  // Track touched state for real-time validation
  const [touched, setTouched] = useState({
    username: false,
    email: false,
    phoneNumber: false,
    city: false,
    currentPassword: false,
    newPassword: false,
    confirmNewPassword: false,
  });

  const [submitted, setSubmitted] = useState(false);

  // Selected avatar file and local preview URL
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.profilePic?.url || null);

  // Password visibility toggles
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Determine if password change is currently active
  const isChangingPassword = showPasswordSection || !!formData.currentPassword || !!formData.newPassword || !!formData.confirmNewPassword;

  // Real-time error evaluation reusing standard validation functions
  const errors = {
    username: validateUsername(formData.username),
    email: validateEmail(formData.email),
    phoneNumber: validatePakistaniPhone(formData.phoneNumber),
    city: validateCity(formData.city),
    currentPassword: isChangingPassword && !formData.currentPassword ? 'Current password is required to change password' : '',
    newPassword: isChangingPassword ? validatePassword(formData.newPassword) : '',
    confirmNewPassword: isChangingPassword ? validateConfirmPassword(formData.confirmNewPassword, formData.newPassword) : '',
  };

  const showUsernameError = isEditing && (touched.username || submitted) && !!errors.username;
  const showEmailError = isEditing && (touched.email || submitted) && !!errors.email;
  const showPhoneError = isEditing && (touched.phoneNumber || submitted) && !!errors.phoneNumber;
  const showCityError = isEditing && (touched.city || submitted) && !!errors.city;
  const showCurrentPassError = isEditing && isChangingPassword && (touched.currentPassword || submitted) && !!errors.currentPassword;
  const showNewPassError = isEditing && isChangingPassword && (touched.newPassword || submitted) && !!errors.newPassword;
  const showConfirmPassError = isEditing && isChangingPassword && (touched.confirmNewPassword || submitted) && !!errors.confirmNewPassword;

  // Smooth travel-inspired preparation transition when entering edit mode
  const handleStartEdit = () => {
    setPreparingEdit(true);
    setSubmitted(false);
    setTouched({
      username: false,
      email: false,
      phoneNumber: false,
      city: false,
      currentPassword: false,
      newPassword: false,
      confirmNewPassword: false,
    });
    setTimeout(() => {
      setIsEditing(true);
      setPreparingEdit(false);
    }, 650);
  };

  // Keep form in sync when user data updates in store
  useEffect(() => {
    if (user && !isEditing) {
      setFormData((prev) => ({
        ...prev,
        username: user.username || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        city: user.city || '',
      }));
      setAvatarPreview(user?.profilePic?.url || null);
    }
  }, [user, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate image type
    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
      toast.error('Only JPG, PNG, and WebP images are supported');
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setAvatarFile(file);
    const objectUrl = URL.createObjectURL(file);
    setAvatarPreview(objectUrl);
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setShowPasswordSection(false);
    setAvatarFile(null);
    setAvatarPreview(user?.profilePic?.url || null);
    setSubmitted(false);
    setTouched({
      username: false,
      email: false,
      phoneNumber: false,
      city: false,
      currentPassword: false,
      newPassword: false,
      confirmNewPassword: false,
    });
    setFormData({
      username: user?.username || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
      city: user?.city || '',
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (errors.username) {
      toast.error(errors.username);
      return;
    }
    if (errors.email) {
      toast.error(errors.email);
      return;
    }
    if (errors.phoneNumber) {
      toast.error(errors.phoneNumber);
      return;
    }
    if (errors.city) {
      toast.error(errors.city);
      return;
    }
    if (isChangingPassword) {
      if (errors.currentPassword) {
        toast.error(errors.currentPassword);
        return;
      }
      if (errors.newPassword) {
        toast.error(errors.newPassword);
        return;
      }
      if (errors.confirmNewPassword) {
        toast.error(errors.confirmNewPassword);
        return;
      }
    }

    try {
      const data = new FormData();
      data.append('username', formData.username.trim());
      data.append('email', formData.email.trim());
      data.append('phoneNumber', formData.phoneNumber.replace(/[\s-]/g, ''));
      data.append('city', formData.city.trim());

      if (avatarFile) {
        data.append('profilePic', avatarFile);
      }

      if (isChangingPassword && formData.newPassword) {
        data.append('currentPassword', formData.currentPassword);
        data.append('newPassword', formData.newPassword);
      }

      await updateUserProfile(data, () => {
        setIsEditing(false);
        setShowPasswordSection(false);
        setAvatarFile(null);
        setSubmitted(false);
        setTouched({
          username: false,
          email: false,
          phoneNumber: false,
          city: false,
          currentPassword: false,
          newPassword: false,
          confirmNewPassword: false,
        });
        setFormData((prev) => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmNewPassword: '',
        }));
      });
    } catch (err) {
      // toast already handled by store
    }
  };

  const defaultAvatar = "https://www.svgrepo.com/show/355688/user-a-solid.svg";
  const displayAvatar = avatarPreview || user?.profilePic?.url || defaultAvatar;

  return (
    <div className="min-h-screen bg-slate-50/70 font-sans selection:bg-sky-500 selection:text-white flex flex-col">
      <SEO 
        title="My Profile - Traveler Dashboard"
        description="Manage your personal passenger details, contact information, and travel account security."
        canonicalPath="/profile"
        noindex={true}
      />
      {/* Universal Top Navigation Header */}
      <Header />

      {/* Main Profile Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        
        {/* Breadcrumb Navigation with functional Home link */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6 font-medium">
          <Link 
            to="/" 
            className="inline-flex items-center gap-1.5 hover:text-sky-600 transition-colors cursor-pointer group"
          >
            <HiOutlineHome className="text-base text-slate-400 group-hover:text-sky-600 transition-colors" />
            <span>Home</span>
          </Link>
          <HiOutlineChevronRight className="text-xs text-slate-300" />
          <span className="text-sky-600 font-semibold">My Profile</span>
        </nav>

        {/* Profile Card Container with Modern Aesthetics */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
        >
          
          {/* Header Banner: Cleanly separated from avatar to avoid any overlap */}
          <div className="relative bg-gradient-to-r from-slate-950 via-sky-950 to-blue-950 p-6 sm:p-8 lg:p-10 text-white overflow-hidden">
            {/* Atmospheric Background Lighting */}
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px]" />
            <div className="absolute -right-16 -bottom-16 w-72 h-72 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-0 right-1/4 w-60 h-60 bg-blue-600/15 rounded-full blur-2xl pointer-events-none" />

            {/* Top row: Role Badge & Edit Toggle */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sky-200 text-xs font-semibold">
                  <FaShieldHalved className="text-xs text-sky-400" />
                  <span>{user?.isAdmin ? 'Administrator' : 'Verified Traveler'}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active
                </span>
              </div>

              {!isEditing ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleStartEdit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold backdrop-blur-md border border-white/25 transition-all shadow-md hover:shadow-sky-500/20 cursor-pointer"
                >
                  <HiOutlinePencilSquare className="text-base text-sky-300" />
                  <span>Edit Profile</span>
                </motion.button>
              ) : (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/20 border border-amber-300/40 text-amber-200 text-xs font-bold backdrop-blur-md">
                  <HiOutlineSparkles className="text-sm text-amber-300 animate-spin" />
                  <span>Editing Mode Active</span>
                </div>
              )}
            </div>

            {/* “AK Travels Traveler Account” Title - Prominently balanced and positioned with no overlap */}
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-bold tracking-wider uppercase mb-2">
                <FaPlaneDeparture className="text-xs text-sky-400" />
                <span>AK Travels Traveler Account</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                {user?.username}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                Manage your global travel bookings, contact credentials, and verified profile.
              </p>
            </div>
          </div>

          {/* Profile Overview Bar: Avatar + Summary Info cleanly laid out */}
          <div className="relative px-6 sm:px-8 lg:px-10 py-6 bg-slate-50/80 border-b border-slate-100">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              
              {/* Profile Picture with Animated Border */}
              <div className="relative group flex-shrink-0 flex flex-col items-center">
                <div 
                  onClick={() => isEditing && fileInputRef.current?.click()}
                  className={`w-28 h-28 sm:w-32 sm:h-32 rounded-3xl p-1 bg-gradient-to-tr from-sky-400 via-blue-500 to-indigo-600 shadow-xl shadow-sky-500/20 relative transition-transform duration-200 ${
                    isEditing ? 'cursor-pointer hover:scale-102 hover:shadow-sky-500/35' : ''
                  }`}
                  title={isEditing ? 'Click to select profile picture' : ''}
                >
                  <div className="w-full h-full rounded-[22px] bg-white overflow-hidden relative">
                    {/* Clear, sharp image preview without any blur */}
                    <img
                      src={displayAvatar}
                      alt={user?.username || 'Traveler Avatar'}
                      className="w-full h-full object-cover object-center"
                    />

                    {/* Subtle hover prompt in edit mode (only on hover, zero blur, does not block view) */}
                    {isEditing && (
                      <div className="absolute inset-0 bg-slate-950/25 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white pointer-events-none">
                        <HiOutlineCamera className="text-2xl text-white drop-shadow-md" />
                        <span className="text-[10px] font-bold text-white drop-shadow-md mt-0.5">
                          Change Photo
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Corner Camera Button in Edit Mode */}
                  {isEditing && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="absolute -bottom-1 -right-1 p-2 rounded-full bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-lg shadow-sky-500/40 border-2 border-white hover:scale-110 active:scale-95 transition-all cursor-pointer z-10"
                      title="Choose new profile photo"
                    >
                      <HiOutlineCamera className="text-sm" />
                    </button>
                  )}
                </div>

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                />

                {/* Active Status Indicator when not editing */}
                {!isEditing && (
                  <div 
                    className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 ring-2 ring-white shadow-xs" 
                    title="Online and verified" 
                  />
                )}

                {/* Notification pill when a new picture is selected */}
                {avatarFile && isEditing && (
                  <div className="mt-2 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Previewing Selected Picture
                    </span>
                  </div>
                )}
              </div>

              {/* User Identity Details & Metric Cards */}
              <div className="flex-1 w-full text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-1">
                  <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {user?.username}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-sky-700 bg-sky-100/80 px-2.5 py-0.5 rounded-full font-bold border border-sky-200">
                    <HiOutlineShieldCheck className="text-sm text-sky-600" /> Verified
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  {user?.email}
                </p>

                {/* 4 Colorful Quick Cards */}
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                  <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-sky-200 transition-colors">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Role</span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block mt-0.5">
                      {user?.isAdmin ? 'Administrator' : 'Traveler'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-sky-200 transition-colors">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">City</span>
                    <span className="text-xs sm:text-sm font-extrabold text-sky-600 truncate block mt-0.5">
                      {user?.city || 'Not specified'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-sky-200 transition-colors">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phone</span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block mt-0.5">
                      {user?.phoneNumber || 'Not specified'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-sky-200 transition-colors">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Member Since</span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate block mt-0.5">
                      {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* Form / Profile Content Section */}
          <form onSubmit={handleSave} className="p-6 sm:p-10">
            
            {/* Section Heading */}
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  Passenger & Contact Details
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your official information used for flight booking confirmations and visa documentation.
                </p>
              </div>
            </div>

            {/* Profile Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              
              {/* Username Field */}
              <div>
                <label 
                  htmlFor="username" 
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineUser className="text-lg text-sky-500" />
                  </div>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    disabled={!isEditing}
                    value={formData.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. travel_explorer"
                    className={`w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl text-sm transition-all duration-200 ${
                      isEditing
                        ? showUsernameError
                          ? 'bg-white border border-red-500 text-slate-900 focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 shadow-xs'
                        : 'bg-slate-50/80 border border-slate-200/80 text-slate-700 cursor-not-allowed select-none'
                    }`}
                  />
                </div>
                {showUsernameError && (
                  <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.username}
                  </p>
                )}
              </div>

              {/* Email Address Field */}
              <div>
                <label 
                  htmlFor="email" 
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineEnvelope className="text-lg text-sky-500" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    disabled={!isEditing}
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="name@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl text-sm transition-all duration-200 ${
                      isEditing
                        ? showEmailError
                          ? 'bg-white border border-red-500 text-slate-900 focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 shadow-xs'
                        : 'bg-slate-50/80 border border-slate-200/80 text-slate-700 cursor-not-allowed select-none'
                    }`}
                  />
                </div>
                {showEmailError && (
                  <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone Number Field */}
              <div>
                <label 
                  htmlFor="phoneNumber" 
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <HiOutlinePhone className="text-lg text-sky-500" />
                  </div>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    disabled={!isEditing}
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="03XXXXXXXXX or +923XXXXXXXXX"
                    className={`w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl text-sm transition-all duration-200 ${
                      isEditing
                        ? showPhoneError
                          ? 'bg-white border border-red-500 text-slate-900 focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 shadow-xs'
                        : 'bg-slate-50/80 border border-slate-200/80 text-slate-700 cursor-not-allowed select-none'
                    }`}
                  />
                </div>
                {showPhoneError ? (
                  <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.phoneNumber}
                  </p>
                ) : (
                  isEditing && (
                    <p className="text-[11px] text-slate-400 mt-1">
                      Accepts 03001234567 or +923001234567 format.
                    </p>
                  )
                )}
              </div>

              {/* City Field */}
              <div>
                <label 
                  htmlFor="city" 
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  City / Location
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <HiOutlineMapPin className="text-lg text-sky-500" />
                  </div>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    disabled={!isEditing}
                    value={formData.city}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. Lahore, Karachi, Islamabad"
                    className={`w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl text-sm transition-all duration-200 ${
                      isEditing
                        ? showCityError
                          ? 'bg-white border border-red-500 text-slate-900 focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 shadow-xs'
                        : 'bg-slate-50/80 border border-slate-200/80 text-slate-700 cursor-not-allowed select-none'
                    }`}
                  />
                </div>
                {showCityError && (
                  <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.city}
                  </p>
                )}
              </div>

            </div>

            {/* Account Security Row in Viewing Mode */}
            {!isEditing && (
              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center flex-shrink-0">
                    <HiOutlineLockClosed className="text-lg" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Security & Password
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Need assistance with your password or forgotten credentials?
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-sky-700 bg-white hover:bg-sky-50 border border-sky-200 shadow-2xs hover:shadow-xs transition-all cursor-pointer self-start sm:self-auto"
                >
                  <span>Forgot Password?</span>
                </button>
              </div>
            )}

            {/* Password Update Toggle in Edit Mode */}
            {isEditing && (
              <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <HiOutlineLockClosed className="text-lg text-slate-700" />
                    <span className="text-sm font-bold text-slate-900">
                      Security & Password
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs font-semibold text-slate-500 hover:text-sky-600 transition-colors cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordSection(!showPasswordSection);
                        if (!showPasswordSection) {
                          setTouched((prev) => ({
                            ...prev,
                            currentPassword: false,
                            newPassword: false,
                            confirmNewPassword: false,
                          }));
                        }
                      }}
                      className="text-xs font-semibold text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
                    >
                      {showPasswordSection ? 'Cancel Password Change' : 'Update Password?'}
                    </button>
                  </div>
                </div>

                {/* Password Fields Dropdown */}
                <AnimatePresence>
                  {showPasswordSection && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-5 rounded-2xl bg-gradient-to-br from-sky-50/50 to-blue-50/30 border border-sky-100 space-y-4"
                    >
                      <p className="text-xs text-slate-500 mb-2">
                        Must contain at least 8 characters, with uppercase, lowercase, number, and special character.
                      </p>

                      {/* Current Password */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label 
                            htmlFor="currentPassword" 
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Current Password <span className="text-rose-500">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowForgotModal(true)}
                            className="text-[11px] font-semibold text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
                          >
                            Forgot Password?
                          </button>
                        </div>
                        <div className="relative">
                          <input
                            id="currentPassword"
                            name="currentPassword"
                            type={showCurrentPass ? 'text' : 'password'}
                            value={formData.currentPassword}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Enter current password"
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none transition-all pr-10 ${
                              showCurrentPassError
                                ? 'border-red-500 bg-white text-slate-900 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                : 'border-slate-300 bg-white text-slate-900 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPass(!showCurrentPass)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {showCurrentPass ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                          </button>
                        </div>
                        {showCurrentPassError && (
                          <p className="mt-1 text-xs text-red-500 font-medium">
                            {errors.currentPassword}
                          </p>
                        )}
                      </div>

                      {/* New Password & Confirm New Password */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label 
                            htmlFor="newPassword" 
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            New Password <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <input
                              id="newPassword"
                              name="newPassword"
                              type={showNewPass ? 'text' : 'password'}
                              value={formData.newPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              placeholder="Create strong new password"
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none transition-all pr-10 ${
                                showNewPassError
                                  ? 'border-red-500 bg-white text-slate-900 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                  : 'border-slate-300 bg-white text-slate-900 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPass(!showNewPass)}
                              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                              {showNewPass ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                            </button>
                          </div>
                          {showNewPassError && (
                            <p className="mt-1 text-xs text-red-500 font-medium">
                              {errors.newPassword}
                            </p>
                          )}
                        </div>

                        <div>
                          <label 
                            htmlFor="confirmNewPassword" 
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Confirm New Password <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <input
                              id="confirmNewPassword"
                              name="confirmNewPassword"
                              type={showConfirmPass ? 'text' : 'password'}
                              value={formData.confirmNewPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              placeholder="Confirm new password"
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none transition-all pr-10 ${
                                showConfirmPassError
                                  ? 'border-red-500 bg-white text-slate-900 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                  : 'border-slate-300 bg-white text-slate-900 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPass(!showConfirmPass)}
                              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                              {showConfirmPass ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                            </button>
                          </div>
                          {showConfirmPassError && (
                            <p className="mt-1 text-xs text-red-500 font-medium">
                              {errors.confirmNewPassword}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Action Buttons in Edit Mode */}
            {isEditing && (
              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-all cursor-pointer disabled:opacity-60"
                >
                  <HiOutlineXMark className="text-base" />
                  <span>Cancel</span>
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:via-sky-700 hover:to-blue-700 active:scale-[0.99] shadow-md hover:shadow-lg hover:shadow-sky-500/25 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500/40 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <PlaneLoader size="sm" text="Saving Changes..." light />
                  ) : (
                    <>
                      <HiOutlineCheck className="text-base" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            )}

          </form>

        </motion.div>

      </main>

      {/* Travel-Inspired Airplane Loader Modal */}
      <FlightLoaderModal
        isOpen={preparingEdit || loading}
        title={preparingEdit ? "Preparing Your Profile..." : "Saving Your Profile..."}
        message={
          preparingEdit
            ? "Getting things ready for profile editing..."
            : "Updating your verified travel records with AK Travels..."
        }
      />

      {/* Reusable Forgot Password Popup Modal */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
      />
    </div>
  );
}
