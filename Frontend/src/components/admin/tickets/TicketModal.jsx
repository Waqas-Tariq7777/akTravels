import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineXMark, 
  HiOutlineCheck,
  HiOutlineArrowPath,
  HiOutlineTicket,
  HiOutlineCalendarDays,
  HiOutlineClock
} from 'react-icons/hi2';
import { toast } from 'react-toastify';
import { useTicketStore } from '../../../store/useTicketStore';

export default function TicketModal({
  isOpen,
  onClose,
  onSuccess,
  ticketToEdit = null,
  categories = [],
  subcategories = [],
  selectedCategoryId = '',
  selectedSubcategoryId = '',
}) {
  const isEditing = Boolean(ticketToEdit);

  const [formData, setFormData] = useState({
    categoryId: '',
    subcategoryId: '',
    flightNumber: '',
    returnFlightNumber: '',
    departureAirport: '',
    destinationAirport: '',
    returnDepartureAirport: '',
    returnDestinationAirport: '',
    returnOriginAirport: '',
    departureDate: '',
    returnDate: '',
    departureTime: '',
    arrivalTime: '',
    returnDepartureTime: '',
    returnArrivalTime: '',
    tripType: 'one-way',
    baggage: '20+07 KG',
    returnBaggage: '20+07 KG',
    sameBaggage: true,
    meal: 'Yes',
    price: '',
    currency: 'PKR',
    availableSeats: 10,
    notes: '',
    isActive: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Format date string for <input type="date"> (YYYY-MM-DD)
  const formatDateForInput = (dateVal) => {
    if (!dateVal) return '';
    try {
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return '';
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  useEffect(() => {
    if (ticketToEdit) {
      setFormData({
        categoryId: ticketToEdit.category?._id || ticketToEdit.category || '',
        subcategoryId: ticketToEdit.subcategory?._id || ticketToEdit.subcategory || '',
        flightNumber: ticketToEdit.flightNumber || '',
        returnFlightNumber: ticketToEdit.returnFlightNumber || '',
        departureAirport: ticketToEdit.departureAirport || '',
        destinationAirport: ticketToEdit.destinationAirport || '',
        returnDepartureAirport: ticketToEdit.returnDepartureAirport || ticketToEdit.returnOriginAirport || '',
        returnDestinationAirport: ticketToEdit.returnDestinationAirport || '',
        returnOriginAirport: ticketToEdit.returnOriginAirport || ticketToEdit.returnDepartureAirport || '',
        departureDate: formatDateForInput(ticketToEdit.departureDate),
        returnDate: formatDateForInput(ticketToEdit.returnDate),
        departureTime: ticketToEdit.departureTime || '',
        arrivalTime: ticketToEdit.arrivalTime || '',
        returnDepartureTime: ticketToEdit.returnDepartureTime || '',
        returnArrivalTime: ticketToEdit.returnArrivalTime || '',
        tripType: ticketToEdit.tripType || (ticketToEdit.returnDate ? 'two-way' : 'one-way'),
        baggage: ticketToEdit.baggage || '20+07 KG',
        returnBaggage: ticketToEdit.returnBaggage || ticketToEdit.baggage || '20+07 KG',
        sameBaggage: !Boolean(ticketToEdit.returnBaggage && ticketToEdit.returnBaggage !== ticketToEdit.baggage),
        meal: ticketToEdit.meal || 'Yes',
        price: ticketToEdit.price !== undefined ? ticketToEdit.price : '',
        currency: ticketToEdit.currency || 'PKR',
        availableSeats: ticketToEdit.availableSeats ?? 10,
        notes: ticketToEdit.notes || '',
        isActive: ticketToEdit.isActive ?? true,
      });
    } else {
      const initialCat = selectedCategoryId || (categories[0]?._id || '');
      // Only retain selectedSubcategoryId if it matches the initial category
      const matchingSub = selectedSubcategoryId
        ? subcategories.find(
            (s) =>
              s._id === selectedSubcategoryId &&
              (!initialCat || String(s.category?._id || s.category) === String(initialCat))
          )
        : null;
      // Do not auto-select first subcategory; require manual selection
      const initialSub = matchingSub ? matchingSub._id : '';
      const foundSub = matchingSub;

      setFormData({
        categoryId: initialCat,
        subcategoryId: initialSub,
        flightNumber: '',
        returnFlightNumber: '',
        departureAirport: foundSub?.origin || '',
        destinationAirport: foundSub?.destination || '',
        returnDepartureAirport: foundSub?.destination || '',
        returnDestinationAirport: foundSub?.origin || '',
        returnOriginAirport: foundSub?.destination || '',
        departureDate: '',
        returnDate: '',
        departureTime: '',
        arrivalTime: '',
        returnDepartureTime: '',
        returnArrivalTime: '',
        tripType: foundSub?.tripType || 'one-way',
        baggage: '20+07 KG',
        returnBaggage: '20+07 KG',
        sameBaggage: true,
        meal: 'Yes',
        price: '',
        currency: 'PKR',
        availableSeats: 10,
        notes: '',
        isActive: true,
      });
    }
    setErrorMessage('');
  }, [ticketToEdit, isOpen, categories, subcategories, selectedCategoryId, selectedSubcategoryId]);

  if (!isOpen) return null;

  // Show only subcategories associated with the currently selected main category
  const filteredSubcategories = subcategories.filter(
    (s) => formData.categoryId && String(s.category?._id || s.category) === String(formData.categoryId)
  );

  const handleCategoryChange = (e) => {
    const newCatId = e.target.value;

    // Clear the selected subcategory whenever the main category changes
    setFormData((prev) => ({
      ...prev,
      categoryId: newCatId,
      subcategoryId: '',
    }));
  };

  const handleSubcategoryChange = (e) => {
    const newSubId = e.target.value;
    const selectedSub = subcategories.find((s) => s._id === newSubId);
    setFormData((prev) => ({
      ...prev,
      subcategoryId: newSubId,
      categoryId: selectedSub?.category?._id || selectedSub?.category || prev.categoryId,
      departureAirport: selectedSub?.origin || prev.departureAirport,
      destinationAirport: selectedSub?.destination || prev.destinationAirport,
      tripType: selectedSub?.tripType || prev.tripType,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.subcategoryId) {
      setErrorMessage('Please select a route subcategory');
      return;
    }

    if (!formData.flightNumber.trim()) {
      setErrorMessage('Flight number is required (e.g. PK 713)');
      return;
    }

    if (!formData.departureAirport.trim() || !formData.destinationAirport.trim()) {
      setErrorMessage('Departure and destination airports are required');
      return;
    }

    if (!formData.departureDate) {
      setErrorMessage('Departure date is required');
      return;
    }

    if (formData.tripType === 'two-way' && !formData.returnDate) {
      setErrorMessage('Return date is required for two-way tickets');
      return;
    }

    if (formData.tripType === 'two-way' && formData.returnDate < formData.departureDate) {
      setErrorMessage('Return date cannot be earlier than departure date');
      return;
    }

    if (!formData.departureTime.trim() || !formData.arrivalTime.trim()) {
      setErrorMessage('Departure and arrival times are required');
      return;
    }

    if (formData.price === '' || isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      setErrorMessage('Please enter a valid ticket price');
      return;
    }

    setSubmitting(true);
    try {
      const isTwoWay = formData.tripType === 'two-way' || Boolean(formData.returnDate);
      const payload = {
        ...formData,
        price: Number(formData.price),
        availableSeats: Number(formData.availableSeats || 0),
        returnDate: isTwoWay && formData.returnDate ? formData.returnDate : null,
        returnDepartureAirport: isTwoWay ? (formData.returnDepartureAirport || formData.returnOriginAirport || formData.destinationAirport || '').trim().toUpperCase() : '',
        returnDestinationAirport: isTwoWay ? (formData.returnDestinationAirport || formData.departureAirport || '').trim().toUpperCase() : '',
        returnOriginAirport: isTwoWay ? (formData.returnOriginAirport || formData.returnDepartureAirport || formData.destinationAirport || '').trim().toUpperCase() : '',
        returnBaggage: isTwoWay
          ? (formData.sameBaggage !== false
              ? (formData.baggage ? formData.baggage.trim() : '20+07 KG')
              : (formData.returnBaggage ? formData.returnBaggage.trim() : (formData.baggage ? formData.baggage.trim() : '20+07 KG')))
          : '',
      };

      const { createTicket, updateTicket } = useTicketStore.getState();
      if (isEditing) {
        await updateTicket(ticketToEdit._id, payload);
      } else {
        await createTicket(payload);
      }

      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save ticket entry';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto overscroll-contain animate-fadeIn"
        role="dialog"
        aria-modal="true"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => !submitting && onClose()}
          className="fixed inset-0 bg-slate-950/60"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -12 }}
          transition={{ duration: 0.18 }}
          className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 z-10 text-slate-800 my-8 max-h-[92vh] overflow-y-auto custom-scrollbar"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4 sticky top-0 bg-white z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
                <HiOutlineTicket className="text-xl" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  {isEditing ? 'Edit Ticket Entry' : 'Create New Ticket Entry'}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {isEditing ? 'Update flight scheduling, pricing, and availability' : 'Configure scheduled airline ticket details for the live booking table'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
            >
              <HiOutlineXMark className="text-lg" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            {/* 1. Category & Subcategory Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Main Category <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={handleCategoryChange}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150"
                >
                  <option value="" disabled>Select Category...</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name} {!cat.isActive ? ' (Hidden)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Route Subcategory <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={formData.subcategoryId}
                  onChange={handleSubcategoryChange}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150 font-semibold"
                >
                  <option value="" disabled>Select Subcategory...</option>
                  {filteredSubcategories.map((sub) => (
                    <option key={sub._id} value={sub._id}>
                      {sub.name} ({sub.airlineName}) {!sub.isActive ? ' (Hidden)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Trip Type Toggle & Flight Numbers */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Flight & Route Details
                </span>
                <div className="inline-flex rounded-xl bg-slate-200/70 p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, tripType: 'one-way' }))}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      formData.tripType === 'one-way'
                        ? 'bg-white text-sky-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    One Way
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, tripType: 'two-way' }))}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      formData.tripType === 'two-way'
                        ? 'bg-white text-sky-700 shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900 font-medium'
                    }`}
                  >
                    Two Way
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Outbound Flight# <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.flightNumber}
                    onChange={(e) => setFormData((p) => ({ ...p, flightNumber: e.target.value.toUpperCase() }))}
                    placeholder="e.g. PK 713 or PF 784"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-bold uppercase"
                  />
                </div>

                {formData.tripType === 'two-way' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Inbound Return Flight#
                    </label>
                    <input
                      type="text"
                      value={formData.returnFlightNumber}
                      onChange={(e) => setFormData((p) => ({ ...p, returnFlightNumber: e.target.value.toUpperCase() }))}
                      placeholder="e.g. PK 714"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-bold uppercase"
                    />
                  </div>
                )}
              </div>

              {/* Origin & Destination */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Departure Airport (Origin) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.departureAirport}
                    onChange={(e) => setFormData((p) => ({ ...p, departureAirport: e.target.value.toUpperCase() }))}
                    placeholder="e.g. ISB"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-semibold uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Destination Airport <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.destinationAirport}
                    onChange={(e) => setFormData((p) => ({ ...p, destinationAirport: e.target.value.toUpperCase() }))}
                    placeholder="e.g. MED or DXB"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-semibold uppercase"
                  />
                </div>
              </div>

              {/* Additional Return Journey Airports (When Two-Way) */}
              {formData.tripType === 'two-way' && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Return Origin Airport
                    </label>
                    <input
                      type="text"
                      value={formData.returnDepartureAirport || formData.returnOriginAirport || ''}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setFormData((p) => ({ ...p, returnDepartureAirport: val, returnOriginAirport: val }));
                      }}
                      placeholder={formData.destinationAirport ? `e.g. ${formData.destinationAirport}` : "e.g. MED or DXB"}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-semibold uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Return Destination Airport
                    </label>
                    <input
                      type="text"
                      value={formData.returnDestinationAirport || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, returnDestinationAirport: e.target.value.toUpperCase() }))}
                      placeholder={formData.departureAirport ? `e.g. ${formData.departureAirport}` : "e.g. ISB"}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-semibold uppercase"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 3. Dates & Times */}
            <div className="p-3.5 rounded-2xl bg-sky-50/50 border border-sky-100 space-y-3">
              <span className="text-xs font-bold text-sky-800 uppercase tracking-wider block">
                Schedule & Timings
              </span>

              {/* Outbound Date, Dep Time, Arr Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <HiOutlineCalendarDays className="text-sky-600 text-sm" />
                    <span>Departure Date</span> <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.departureDate}
                    onChange={(e) => setFormData((p) => ({ ...p, departureDate: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <HiOutlineClock className="text-sky-600 text-sm" />
                    <span>Departure Time</span> <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.departureTime}
                    onChange={(e) => setFormData((p) => ({ ...p, departureTime: e.target.value }))}
                    placeholder="e.g. 04:35 or 12:10"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <HiOutlineClock className="text-sky-600 text-sm" />
                    <span>Arrival Time</span> <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.arrivalTime}
                    onChange={(e) => setFormData((p) => ({ ...p, arrivalTime: e.target.value }))}
                    placeholder="e.g. 08:00 or 14:55"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-medium"
                  />
                </div>
              </div>

              {/* Inbound Return Section (Only if two-way) */}
              {formData.tripType === 'two-way' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-sky-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <HiOutlineCalendarDays className="text-sky-600 text-sm" />
                      <span>Return Date</span> <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required={formData.tripType === 'two-way'}
                      value={formData.returnDate}
                      min={formData.departureDate || undefined}
                      onChange={(e) => setFormData((p) => ({ ...p, returnDate: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <HiOutlineClock className="text-sky-600 text-sm" />
                      <span>Return Dep Time</span>
                    </label>
                    <input
                      type="text"
                      value={formData.returnDepartureTime}
                      onChange={(e) => setFormData((p) => ({ ...p, returnDepartureTime: e.target.value }))}
                      placeholder="e.g. 14:50"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <HiOutlineClock className="text-sky-600 text-sm" />
                      <span>Return Arr Time</span>
                    </label>
                    <input
                      type="text"
                      value={formData.returnArrivalTime}
                      onChange={(e) => setFormData((p) => ({ ...p, returnArrivalTime: e.target.value }))}
                      placeholder="e.g. 21:50"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Two-Way Baggage Section (Separately for onward & return, or same for both) */}
            {formData.tripType === 'two-way' ? (
              <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-black uppercase tracking-wider text-sky-950 flex items-center gap-1.5">
                    <span>Two-Way Baggage Allowance</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.sameBaggage !== false}
                      onChange={(e) => {
                        const isSame = e.target.checked;
                        setFormData((p) => ({
                          ...p,
                          sameBaggage: isSame,
                          returnBaggage: isSame ? p.baggage : p.returnBaggage,
                        }));
                      }}
                      className="rounded text-sky-600 focus:ring-sky-500 w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>Same baggage for both journeys</span>
                  </label>
                </div>

                <div className={`grid gap-3 ${formData.sameBaggage !== false ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {formData.sameBaggage !== false ? 'Baggage Allowance (Both Journeys)' : 'Onward Journey Baggage'}{' '}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.baggage}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((p) => ({
                          ...p,
                          baggage: val,
                          returnBaggage: p.sameBaggage !== false ? val : p.returnBaggage,
                        }));
                      }}
                      placeholder="e.g. 20+07 KG"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-medium focus:outline-none focus:border-sky-500"
                    />
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400 font-medium">Quick pick:</span>
                      {['20+07 KG', '30+07 KG', '40+07 KG', '2 Pieces'].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setFormData((p) => ({
                              ...p,
                              baggage: preset,
                              returnBaggage: p.sameBaggage !== false ? preset : p.returnBaggage,
                            }));
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                            formData.baggage === preset
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formData.sameBaggage === false && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Return Journey Baggage <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.returnBaggage || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, returnBaggage: e.target.value }))}
                        placeholder="e.g. 30+07 KG"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-medium focus:outline-none focus:border-sky-500"
                      />
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="text-[10px] text-slate-400 font-medium">Quick pick:</span>
                        {['20+07 KG', '30+07 KG', '40+07 KG', '2 Pieces'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setFormData((p) => ({ ...p, returnBaggage: preset }))}
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                              formData.returnBaggage === preset
                                ? 'bg-sky-600 text-white border-sky-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {/* 4. Pricing, Baggage (One Way), Meal, Available Seats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Price (PKR) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))}
                  placeholder="e.g. 160000"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-extrabold"
                />
              </div>

              {formData.tripType !== 'two-way' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Baggage <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.baggage}
                    onChange={(e) => setFormData((p) => ({ ...p, baggage: e.target.value }))}
                    placeholder="e.g. 30+07 KG"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {['20+07 KG', '30+07 KG', '40+07 KG'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, baggage: preset }))}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold border bg-white text-slate-600 border-slate-200 hover:border-sky-300 cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Meal
                </label>
                <select
                  value={formData.meal}
                  onChange={(e) => setFormData((p) => ({ ...p, meal: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white"
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Available Seats
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.availableSeats}
                  onChange={(e) => setFormData((p) => ({ ...p, availableSeats: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-semibold"
                />
              </div>
            </div>

            {/* 5. Notes & Visibility Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Flight Notes / Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="e.g. Umrah Visa approved, non-refundable"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Status
                </label>
                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, isActive: !p.isActive }))}
                  className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    formData.isActive 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${formData.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                  <span>{formData.isActive ? 'Active (Live)' : 'Disabled'}</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 sticky bottom-0 bg-white">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 transition-colors duration-150 shadow-sm shadow-sky-500/25 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <HiOutlineArrowPath className="animate-spin text-sm" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <HiOutlineCheck className="text-sm" />
                    <span>{isEditing ? 'Save Changes' : 'Create Ticket'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
