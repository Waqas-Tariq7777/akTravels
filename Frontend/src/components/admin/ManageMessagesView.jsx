import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineEnvelope,
  HiOutlineEnvelopeOpen,
  HiOutlinePhone,
  HiOutlineCalendarDays,
  HiOutlineMagnifyingGlass,
  HiOutlineTrash,
  HiOutlineCheck,
  HiOutlineCheckCircle,
  HiOutlineEye,
  HiOutlineXMark,
  HiOutlineArrowPath,
  HiOutlineExclamationTriangle,
  HiOutlineClock,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClipboardDocument,
  HiOutlineUser
} from 'react-icons/hi2';
import { toast } from 'react-toastify';
import { useContactStore } from '../../store/useContactStore';

export default function ManageMessagesView() {
  const {
    adminMessages: messages,
    unreadCount,
    totalMessages,
    loadingMessages: loading,
    isMarkingRead,
    isDeletingMessage,
    selectedMessage,
    fetchAdminMessages,
    markMessageAsRead,
    markAllMessagesAsRead,
    deleteAdminMessage,
    setSelectedMessage,
  } = useContactStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'unread' | 'read'
  const [messageToDelete, setMessageToDelete] = useState(null);
  const [copiedField, setCopiedField] = useState('');

  // Initial load and debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAdminMessages({
        search: searchQuery,
        isRead: filterStatus === 'unread' ? false : filterStatus === 'read' ? true : undefined,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, filterStatus, fetchAdminMessages]);

  // Copy to clipboard helper
  const handleCopy = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.info(`Copied ${fieldName} to clipboard`);
    setTimeout(() => setCopiedField(''), 2000);
  };

  // Confirm delete handler
  const handleConfirmDelete = async () => {
    if (!messageToDelete) return;
    const id = messageToDelete.id || messageToDelete._id;
    const success = await deleteAdminMessage(id);
    if (success) {
      setMessageToDelete(null);
    }
  };

  // Filter messages locally for instant responsive UI
  const filteredMessages = messages.filter((msg) => {
    if (filterStatus === 'unread' && msg.isRead) return false;
    if (filterStatus === 'read' && !msg.isRead) return false;
    if (!searchQuery.trim()) return true;

    const query = searchQuery.toLowerCase();
    const emailMatch = msg.email?.toLowerCase().includes(query);
    const phoneMatch = msg.phone?.toLowerCase().includes(query);
    const messageMatch = msg.message?.toLowerCase().includes(query);
    return emailMatch || phoneMatch || messageMatch;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Top Header Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Contact Us Inquiries</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-50 text-sky-700 border border-sky-200">
              {totalMessages} Total
            </span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Incoming flight inquiries and messages from regular travelers and website visitors.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {unreadCount > 0 && (
            <button
              type="button"
              disabled={isMarkingRead}
              onClick={() => markAllMessagesAsRead()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              title="Mark all messages as read"
            >
              <HiOutlineCheckCircle className="text-base text-sky-600" />
              <span className="hidden sm:inline">Mark All as Read</span>
              <span className="sm:hidden">Mark Read</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fetchAdminMessages({ search: searchQuery })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-sky-600 border border-slate-200 transition-colors cursor-pointer text-xs font-bold shadow-2xs"
            title="Refresh Messages"
          >
            <HiOutlineArrowPath className={`text-base ${loading ? 'animate-spin text-sky-600' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by sender email, phone, or message content..."
            className="w-full pl-10 pr-10 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              title="Clear Search"
            >
              <HiOutlineXMark className="text-sm" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100/80 border border-slate-200 text-xs font-semibold self-start md:self-auto">
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              filterStatus === 'all'
                ? 'bg-white text-slate-900 font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({totalMessages})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('unread')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              filterStatus === 'unread'
                ? 'bg-white text-rose-600 font-bold shadow-xs'
                : 'text-slate-600 hover:text-rose-600'
            }`}
          >
            {unreadCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
            Unread ({unreadCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('read')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              filterStatus === 'read'
                ? 'bg-white text-slate-900 font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Read ({Math.max(0, totalMessages - unreadCount)})
          </button>
        </div>

      </div>

      {/* 3. Messages Table Container */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="min-w-[850px] w-full text-left text-xs sm:text-sm text-slate-600 divide-y divide-slate-100">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider font-bold bg-slate-50/80">
                <th className="py-3.5 px-4 sm:px-6 w-32">Status</th>
                <th className="py-3.5 px-4 w-60">Sender Info</th>
                <th className="py-3.5 px-4">Message Snippet</th>
                <th className="py-3.5 px-4 w-44">Received Date</th>
                <th className="py-3.5 px-4 sm:px-6 text-right w-36">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              
              {/* A. Loading Skeleton State */}
              {loading && messages.length === 0 && (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="w-20 h-5 rounded-full bg-slate-200" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="space-y-1.5">
                        <div className="w-36 h-3.5 rounded bg-slate-200" />
                        <div className="w-24 h-2.5 rounded bg-slate-100" />
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-full max-w-sm h-3 rounded bg-slate-200" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-28 h-3 rounded bg-slate-200" />
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right">
                      <div className="w-20 h-7 rounded bg-slate-200 ml-auto" />
                    </td>
                  </tr>
                ))
              )}

              {/* B. Empty State */}
              {!loading && filteredMessages.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-14 px-4 text-center">
                    <div className="max-w-sm mx-auto flex flex-col items-center">
                      <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 mb-3 shadow-xs">
                        <HiOutlineChatBubbleLeftRight className="text-2xl" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-800">No Messages Found</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {searchQuery 
                          ? `No messages matched the search "${searchQuery}".` 
                          : filterStatus === 'unread'
                            ? 'All caught up! There are no unread inquiries.'
                            : 'No customer contact inquiries have been submitted yet.'
                        }
                      </p>
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="mt-3 text-xs font-semibold text-sky-600 hover:text-sky-700 underline cursor-pointer"
                        >
                          Clear search query
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {/* C. Rendered Messages List */}
              {filteredMessages.map((msg) => {
                const id = msg.id || msg._id;
                const isUnread = !msg.isRead;
                const formattedDate = new Date(msg.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <tr
                    key={id}
                    onClick={() => setSelectedMessage(msg)}
                    className={`transition-colors duration-150 cursor-pointer ${
                      isUnread 
                        ? 'bg-sky-50/40 hover:bg-sky-50/80 font-medium' 
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    
                    {/* 1. Status Pill */}
                    <td className="py-4 px-4 sm:px-6">
                      {isUnread ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200/80">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                          Unread
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          <HiOutlineCheck className="text-xs text-emerald-600" />
                          Read
                        </span>
                      )}
                    </td>

                    {/* 2. Sender Details */}
                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        <span className={`text-xs sm:text-sm text-slate-900 truncate ${isUnread ? 'font-bold' : 'font-medium'}`}>
                          {msg.email}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                          <HiOutlinePhone className="text-slate-400 text-xs flex-shrink-0" />
                          <span>{msg.phone}</span>
                        </div>
                        {msg.user && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-100 self-start font-medium">
                            <HiOutlineUser className="text-[10px]" /> Registered User
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 3. Message Snippet */}
                    <td className="py-4 px-4">
                      <p className={`line-clamp-2 text-xs sm:text-sm text-slate-700 max-w-md ${isUnread ? 'font-semibold' : ''}`}>
                        {msg.message}
                      </p>
                    </td>

                    {/* 4. Timestamp */}
                    <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-slate-400 mb-0.5">
                        <HiOutlineCalendarDays className="text-xs" />
                        <span>{formattedDate}</span>
                      </div>
                    </td>

                    {/* 5. Row Action Buttons */}
                    <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* View Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedMessage(msg)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50 transition-colors cursor-pointer"
                          title="View Full Message"
                        >
                          <HiOutlineEye className="text-base" />
                        </button>

                        {/* Mark as Read Button */}
                        {isUnread && (
                          <button
                            type="button"
                            onClick={() => markMessageAsRead(id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="Mark as Read"
                          >
                            <HiOutlineCheck className="text-base" />
                          </button>
                        )}

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => setMessageToDelete(msg)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Message"
                        >
                          <HiOutlineTrash className="text-base" />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}

            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. MESSAGE DETAILS MODAL                                  */}
      {/* ========================================================= */}
      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden"
            >
              
              {/* Modal Header */}
              <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center">
                    <HiOutlineEnvelopeOpen className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      Inquiry Details
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Received {new Date(selectedMessage.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <HiOutlineXMark className="text-xl" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 sm:p-6 space-y-4">
                
                {/* Sender Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {/* Email Card */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sender Email</span>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="text-xs font-semibold text-slate-900 truncate" title={selectedMessage.email}>
                        {selectedMessage.email}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedMessage.email, 'Email')}
                        className="p-1 rounded text-slate-400 hover:text-sky-600 transition-colors cursor-pointer"
                        title="Copy Email"
                      >
                        <HiOutlineClipboardDocument className="text-sm" />
                      </button>
                    </div>
                  </div>

                  {/* Phone Card */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</span>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <a
                        href={`tel:${selectedMessage.phone}`}
                        className="text-xs font-semibold text-sky-600 hover:underline truncate"
                      >
                        {selectedMessage.phone}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedMessage.phone, 'Phone')}
                        className="p-1 rounded text-slate-400 hover:text-sky-600 transition-colors cursor-pointer"
                        title="Copy Phone"
                      >
                        <HiOutlineClipboardDocument className="text-sm" />
                      </button>
                    </div>
                  </div>

                </div>

                {/* Status indicator row */}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 text-xs border border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500">Status:</span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <HiOutlineCheck className="text-xs" /> Read
                    </span>
                  </div>
                  {selectedMessage.readAt && (
                    <span className="text-[11px] text-slate-400">
                      Read at {new Date(selectedMessage.readAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>

                {/* Full Message Body */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                    Message Content
                  </label>
                  <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                    {selectedMessage.message}
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:p-5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    const msg = selectedMessage;
                    setSelectedMessage(null);
                    setMessageToDelete(msg);
                  }}
                  className="px-3.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <HiOutlineTrash className="text-sm" />
                  <span>Delete Inquiry</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 5. DELETE CONFIRMATION MODAL                              */}
      {/* ========================================================= */}
      <AnimatePresence>
        {messageToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-5 sm:p-6"
            >
              <div className="flex items-center gap-3 text-rose-600 mb-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center flex-shrink-0">
                  <HiOutlineExclamationTriangle className="text-xl" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Delete Contact Inquiry?</h3>
                  <span className="text-xs text-slate-500">This action cannot be undone.</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                Are you sure you want to delete the message from <strong className="text-slate-800">{messageToDelete.email}</strong>?
              </p>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setMessageToDelete(null)}
                  disabled={isDeletingMessage}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeletingMessage}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isDeletingMessage ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Yes, Delete</span>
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
