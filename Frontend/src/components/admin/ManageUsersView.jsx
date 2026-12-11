import React, { useState, useEffect } from 'react';
import { 
  HiOutlineMagnifyingGlass, 
  HiOutlineTrash,
  HiOutlineKey,
  HiOutlineShieldCheck,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineExclamationTriangle,
  HiOutlineXMark,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineArrowPath,
  HiOutlineCheck
} from 'react-icons/hi2';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { validatePassword, validateConfirmPassword } from '../../utils/validation';
import { useAdminStore } from '../../store/useAdminStore';

const USERS_PER_PAGE_LIMIT = 30;

export default function ManageUsersView() {
  const {
    users,
    loadingUsers: loading,
    isDeletingUser: isDeleting,
    isResettingPassword: isResetting,
    fetchUsers,
    deleteUser,
    resetUserPassword,
  } = useAdminStore();

  const [searchEmail, setSearchEmail] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Delete Action Modal State
  const [userToDelete, setUserToDelete] = useState(null);

  // Reset Password Modal State
  const [userToReset, setUserToReset] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    newPassword: false,
    confirmPassword: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Real-time error evaluation matching registration rules
  const newPassError = validatePassword(newPassword);
  const confirmPassError = validateConfirmPassword(confirmPassword, newPassword);

  const showNewPassError = (touched.newPassword || submitted) && !!newPassError;
  const showConfirmPassError = (touched.confirmPassword || submitted) && !!confirmPassError;

  // Debounced search on email input
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(searchEmail);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchEmail, fetchUsers]);

  // Execute User Deletion
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      const userId = userToDelete.id || userToDelete._id;
      await deleteUser(userId);
      setUserToDelete(null);
    } catch (err) {
      // error handled in store
    }
  };

  // Execute Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setPasswordError('');

    if (newPassError) {
      setPasswordError(newPassError);
      return;
    }

    if (confirmPassError) {
      setPasswordError(confirmPassError);
      return;
    }

    try {
      const userId = userToReset.id || userToReset._id;
      await resetUserPassword(userId, {
        password: newPassword,
        newPassword,
        confirmPassword,
      });
      closeResetModal();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to reset password";
      setPasswordError(msg);
    }
  };

  const openResetModal = (u) => {
    setUserToReset(u);
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPass(false);
    setShowConfirmPass(false);
    setPasswordError('');
    setSubmitted(false);
    setTouched({ newPassword: false, confirmPassword: false });
  };

  const handlePasswordBlur = (field) => {
    if (!touched[field]) {
      setTouched((prev) => ({ ...prev, [field]: true }));
    }
  };

  const closeResetModal = () => {
    setUserToReset(null);
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPass(false);
    setShowConfirmPass(false);
    setPasswordError('');
    setSubmitted(false);
    setTouched({ newPassword: false, confirmPassword: false });
  };

  // View more / View less logic:
  // Only display View More button when total number of users exceeds 30.
  // Initially show 30 users, and show all when isExpanded is true.
  const displayedUsers = users.length > USERS_PER_PAGE_LIMIT && !isExpanded 
    ? users.slice(0, USERS_PER_PAGE_LIMIT) 
    : users;

  return (
    <div className="space-y-6">
      
      {/* 1. Top Banner / Header */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Passenger & Traveler Accounts</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-50 text-sky-700 border border-sky-200">
              {users.length} {users.length === 1 ? 'User' : 'Users'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time traveler directory with live email search, secure administrative password resets, and account controls.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchUsers(searchEmail)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-sky-600 border border-slate-200 transition-colors duration-150 cursor-pointer text-xs font-bold self-start sm:self-auto shadow-2xs"
          title="Refresh Users List"
        >
          <HiOutlineArrowPath className={`text-base ${loading ? 'animate-spin text-sky-600' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* 2. Live Email Search Bar with Debounce */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base pointer-events-none" />
          <input
            type="text"
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            placeholder="Live search travelers by email address..."
            className="w-full pl-10 pr-10 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150"
          />
          {searchEmail && (
            <button
              type="button"
              onClick={() => setSearchEmail('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer transition-colors duration-150"
              title="Clear Search"
            >
              <HiOutlineXMark className="text-sm" />
            </button>
          )}
        </div>

        {/* Live Search status feedback */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {loading ? (
            <span className="flex items-center gap-1.5 text-sky-600 font-semibold animate-pulse">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
              Searching database...
            </span>
          ) : (
            <span>
              Showing {displayedUsers.length} of {users.length} {users.length === 1 ? 'user' : 'users'}
            </span>
          )}
        </div>
      </div>

      {/* 3. Users Management Table with Smooth Horizontal Scrolling */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto w-full custom-scrollbar touch-pan-x">
          <table className="min-w-[850px] w-full text-left text-xs sm:text-sm text-slate-600 divide-y divide-slate-100">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider font-bold bg-slate-50/80">
                <th className="py-3.5 px-4 sm:px-6">Traveler Profile</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Phone Number</th>
                <th className="py-3.5 px-4">City</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Registered</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {/* A. Loading Skeleton State */}
              {loading && users.length === 0 ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200" />
                        <div className="space-y-1">
                          <div className="w-24 h-3 rounded bg-slate-200" />
                          <div className="w-16 h-2 rounded bg-slate-100" />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4"><div className="w-32 h-3 rounded bg-slate-200" /></td>
                    <td className="py-4 px-4"><div className="w-24 h-3 rounded bg-slate-200" /></td>
                    <td className="py-4 px-4"><div className="w-16 h-3 rounded bg-slate-200" /></td>
                    <td className="py-4 px-4"><div className="w-16 h-4 rounded-full bg-slate-200" /></td>
                    <td className="py-4 px-4"><div className="w-20 h-3 rounded bg-slate-200" /></td>
                    <td className="py-4 px-4 sm:px-6 text-right"><div className="w-16 h-8 rounded bg-slate-200 ml-auto" /></td>
                  </tr>
                ))
              ) : displayedUsers.length > 0 ? (
                /* B. Displayed Users Rows */
                displayedUsers.map((u) => {
                  const uid = u.id || u._id;
                  const joinedDate = u.createdAt 
                    ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'Recent';

                  return (
                    <tr key={uid} className="hover:bg-slate-50/80 transition-colors duration-100 group">
                      
                      {/* User Profile Avatar & Username */}
                      <td className="py-3.5 sm:py-4 px-4 sm:px-6 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.profilePic?.url || "https://www.svgrepo.com/show/355688/user-a-solid.svg"}
                            alt={u.username}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-sky-500/20 group-hover:ring-sky-500 transition-colors duration-150 flex-shrink-0"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block group-hover:text-sky-600 transition-colors duration-150">
                              {u.username}
                            </span>
                            <span className="text-slate-400 text-xs">
                              ID: {String(uid).slice(-5)}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Email Address */}
                      <td className="py-3.5 sm:py-4 px-4 whitespace-nowrap">
                        <span className="text-slate-800 font-medium font-mono text-xs">
                          {u.email}
                        </span>
                      </td>

                      {/* Phone Number */}
                      <td className="py-3.5 sm:py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <HiOutlinePhone className="text-sky-600 text-xs flex-shrink-0" />
                          <span>{u.phoneNumber || 'N/A'}</span>
                        </div>
                      </td>

                      {/* City */}
                      <td className="py-3.5 sm:py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <HiOutlineMapPin className="text-sky-600 text-xs flex-shrink-0" />
                          <span>{u.city || 'N/A'}</span>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3.5 sm:py-4 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          u.isAdmin
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-sky-50 text-sky-700 border-sky-200'
                        }`}>
                          <HiOutlineShieldCheck className="text-xs" />
                          {u.isAdmin ? 'Super Admin' : 'Traveler'}
                        </span>
                      </td>

                      {/* Registered Date */}
                      <td className="py-3.5 sm:py-4 px-4 whitespace-nowrap text-slate-500 text-xs">
                        {joinedDate}
                      </td>

                      {/* Actions: Reset Password + Delete */}
                      <td className="py-3.5 sm:py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Reset Password Action Button */}
                          <button
                            type="button"
                            onClick={() => openResetModal(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-600 hover:text-sky-700 hover:bg-sky-50 border border-slate-200/80 hover:border-sky-300 transition-colors duration-150 cursor-pointer group/btn"
                            title={`Reset password for ${u.username}`}
                          >
                            <HiOutlineKey className="text-sm text-sky-600 group-hover/btn:rotate-45 transition-transform duration-150" />
                            <span className="text-xs font-semibold">Reset</span>
                          </button>

                          {/* Delete Action Button */}
                          <button
                            type="button"
                            onClick={() => setUserToDelete(u)}
                            className="inline-flex items-center gap-1 p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors duration-150 cursor-pointer"
                            title={`Delete account for ${u.username}`}
                          >
                            <HiOutlineTrash className="text-base text-rose-500" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                /* C. Empty State */
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <div className="max-w-xs mx-auto space-y-2">
                      <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-xl">
                        <HiOutlineMagnifyingGlass />
                      </div>
                      <h4 className="text-sm font-bold text-slate-700">No Travelers Found</h4>
                      <p className="text-xs text-slate-400">
                        {searchEmail 
                          ? `No user records matched "${searchEmail}". Try searching with another email.`
                          : "No registered travelers exist in the database yet."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 4. View More / View Less Toggle Button (ONLY when users count exceeds 30) */}
        {users.length > USERS_PER_PAGE_LIMIT && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-center bg-slate-50/50">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-sky-600 font-bold text-xs sm:text-sm shadow-2xs hover:shadow-xs transition-colors duration-150 cursor-pointer group"
            >
              {isExpanded ? (
                <>
                  <span>View Less</span>
                  <HiOutlineChevronUp className="text-base text-sky-600 group-hover:-translate-y-0.5 transition-transform duration-150" />
                </>
              ) : (
                <>
                  <span>View More ({users.length - USERS_PER_PAGE_LIMIT} more travelers)</span>
                  <HiOutlineChevronDown className="text-base text-sky-600 group-hover:translate-y-0.5 transition-transform duration-150" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 5. Modern Reset Password Popup Modal */}
      <AnimatePresence>
        {userToReset && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => !isResetting && closeResetModal()}
              className="absolute inset-0 bg-slate-950/45"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -12 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 z-10 text-slate-800"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
                    <HiOutlineKey className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 tracking-tight">
                      Reset Password
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium">
                      User: <strong className="text-slate-800">@{userToReset.username}</strong>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeResetModal}
                  disabled={isResetting}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                >
                  <HiOutlineXMark className="text-lg" />
                </button>
              </div>

              <form onSubmit={handleResetPassword} className="mt-4 space-y-4" noValidate>
                {passwordError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <HiOutlineExclamationTriangle className="text-base flex-shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (!touched.newPassword) {
                          setTouched((prev) => ({ ...prev, newPassword: true }));
                        }
                        if (passwordError) setPasswordError('');
                      }}
                      onBlur={() => handlePasswordBlur('newPassword')}
                      placeholder="Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special..."
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-800 text-xs focus:outline-none transition-colors duration-150 pr-10 ${
                        showNewPassError
                          ? 'border-red-500 bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                          : 'border-slate-200 bg-slate-50 focus:border-sky-500 focus:bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
                    >
                      {showNewPass ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                    </button>
                  </div>
                  {showNewPassError && (
                    <p className="mt-1 text-xs text-red-500 font-medium">
                      {newPassError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (!touched.confirmPassword) {
                          setTouched((prev) => ({ ...prev, confirmPassword: true }));
                        }
                        if (passwordError) setPasswordError('');
                      }}
                      onBlur={() => handlePasswordBlur('confirmPassword')}
                      placeholder="Re-enter password..."
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-800 text-xs focus:outline-none transition-colors duration-150 pr-10 ${
                        showConfirmPassError
                          ? 'border-red-500 bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                          : 'border-slate-200 bg-slate-50 focus:border-sky-500 focus:bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
                    >
                      {showConfirmPass ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                    </button>
                  </div>
                  {showConfirmPassError && (
                    <p className="mt-1 text-xs text-red-500 font-medium">
                      {confirmPassError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={closeResetModal}
                    disabled={isResetting}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors duration-150 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isResetting}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 transition-colors duration-150 shadow-sm shadow-sky-500/25 cursor-pointer flex items-center gap-1.5"
                  >
                    {isResetting ? (
                      <>
                        <HiOutlineArrowPath className="animate-spin text-sm" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <>
                        <HiOutlineCheck className="text-sm" />
                        <span>Set Password</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Delete Confirmation Modal */}
      <AnimatePresence>
        {userToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => !isDeleting && setUserToDelete(null)}
              className="absolute inset-0 bg-slate-950/45"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -12 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 z-10 text-slate-800"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 flex-shrink-0">
                  <HiOutlineTrash className="text-xl" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight">
                    Confirm Account Deletion
                  </h3>
                  <p className="text-xs text-slate-500">
                    Are you sure you want to delete this traveler account?
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 mb-4 text-xs space-y-1">
                <p><strong>Username:</strong> {userToDelete.username}</p>
                <p><strong>Email:</strong> {userToDelete.email}</p>
                <p className="text-rose-600 font-semibold pt-1">
                  This action is permanent and cannot be undone.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUserToDelete(null)}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors duration-150 shadow-sm shadow-rose-500/25 cursor-pointer flex items-center gap-1.5"
                >
                  {isDeleting ? (
                    <>
                      <HiOutlineArrowPath className="animate-spin text-sm" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Delete User</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
