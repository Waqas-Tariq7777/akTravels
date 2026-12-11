import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineXMark,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineDocumentDuplicate,
  HiOutlineMagnifyingGlass,
  HiOutlineFolderPlus,
  HiOutlinePhoto,
  HiOutlineClock,
  HiOutlineCalendarDays,
  HiOutlineArrowPath,
  HiOutlineCheckCircle,
  HiOutlineTag,
} from 'react-icons/hi2';
import { FaPlaneDeparture, FaPlaneArrival } from 'react-icons/fa6';
import { toast } from 'react-toastify';
import { useTicketStore } from '../../../store/useTicketStore';

const INITIAL_TICKET_ITEM = {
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
};

export default function UnifiedTicketCreationModal({
  isOpen,
  onClose,
  onSuccess,
  categories = [],
  subcategories = [],
  defaultCategoryId = '',
  defaultSubcategoryId = '',
}) {
  // Category Selection State
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [newCategoryData, setNewCategoryData] = useState({
    name: '',
    description: '',
  });

  // Subcategory Selection State
  const [isNewSubcategory, setIsNewSubcategory] = useState(false);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('');
  const [subcategorySearch, setSubcategorySearch] = useState('');
  const [subcategoryDropdownOpen, setSubcategoryDropdownOpen] = useState(false);
  const [newSubcategoryData, setNewSubcategoryData] = useState({
    name: '',
    airlineName: '',
    tripType: 'one-way',
    origin: '',
    destination: '',
    description: '',
  });
  const [airlineLogoFile, setAirlineLogoFile] = useState(null);
  const [airlineLogoPreview, setAirlineLogoPreview] = useState(null);

  // Tickets List State
  const [ticketsList, setTicketsList] = useState([{ ...INITIAL_TICKET_ITEM }]);

  // Submission & Validation State
  const [submitting, setSubmitting] = useState(false);
  const [submitStepText, setSubmitStepText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Dropdown click outside listeners
  const categoryDropdownRef = useRef(null);
  const subcategoryDropdownRef = useRef(null);

  // Initialize or reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      const initialCatId = defaultCategoryId || (categories[0]?._id || '');
      setSelectedCategoryId(initialCatId);
      setIsNewCategory(categories.length === 0);
      setNewCategoryData({ name: '', description: '' });
      setCategorySearch('');
      setCategoryDropdownOpen(false);

      // Only retain defaultSubcategoryId if it explicitly belongs to initialCatId
      const matchingSub = defaultSubcategoryId
        ? subcategories.find(
            (s) =>
              s._id === defaultSubcategoryId &&
              (!initialCatId || String(s.category?._id || s.category) === String(initialCatId))
          )
        : null;

      // Do NOT automatically select the first subcategory; require manual admin selection
      const initialSubId = matchingSub ? matchingSub._id : '';
      setSelectedSubcategoryId(initialSubId);
      setIsNewSubcategory(false);
      setSubcategorySearch('');
      setSubcategoryDropdownOpen(false);

      const foundSub = matchingSub;
      const derivedTripType = foundSub?.tripType || 'one-way';
      const derivedOrigin = foundSub?.origin || '';
      const derivedDest = foundSub?.destination || '';

      setNewSubcategoryData({
        name: '',
        airlineName: '',
        tripType: derivedTripType,
        origin: derivedOrigin,
        destination: derivedDest,
        description: '',
      });
      setAirlineLogoFile(null);
      setAirlineLogoPreview(null);

      setTicketsList([
        {
          ...INITIAL_TICKET_ITEM,
          tripType: derivedTripType,
          departureAirport: derivedOrigin,
          destinationAirport: derivedDest,
        },
      ]);
      setErrorMessage('');
      setSubmitStepText('');
    }
  }, [isOpen, categories, subcategories, defaultCategoryId, defaultSubcategoryId]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setCategoryDropdownOpen(false);
      }
      if (subcategoryDropdownRef.current && !subcategoryDropdownRef.current.contains(e.target)) {
        setSubcategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isOpen) return null;

  // Filtered categories for searchable dropdown
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  // Filtered subcategories for current category (only show subcategories for the selected main category)
  const subsForCategory = subcategories.filter((s) => {
    if (isNewCategory || !selectedCategoryId) return false;
    const catId = s.category?._id || s.category;
    return String(catId) === String(selectedCategoryId);
  });

  const filteredSubcategories = subsForCategory.filter(
    (sub) =>
      sub.name.toLowerCase().includes(subcategorySearch.toLowerCase()) ||
      sub.airlineName.toLowerCase().includes(subcategorySearch.toLowerCase())
  );

  // Active route trip type
  const activeTripType = isNewSubcategory
    ? newSubcategoryData.tripType
    : subcategories.find((s) => s._id === selectedSubcategoryId)?.tripType || 'one-way';

  // Handle category selection: reset subcategory to empty state and require manual selection
  const handleSelectCategory = (catId) => {
    setSelectedCategoryId(catId);
    setIsNewCategory(false);
    setCategoryDropdownOpen(false);

    // Automatically reset subcategory field to empty state
    setSelectedSubcategoryId('');
    setIsNewSubcategory(false);
    setSubcategorySearch('');
    setSubcategoryDropdownOpen(false);
    setNewSubcategoryData({
      name: '',
      airlineName: '',
      tripType: 'one-way',
      origin: '',
      destination: '',
      description: '',
    });
    setAirlineLogoFile(null);
    setAirlineLogoPreview(null);
  };

  // Handle subcategory selection
  const handleSelectSubcategory = (subId) => {
    setSelectedSubcategoryId(subId);
    setIsNewSubcategory(false);
    setSubcategoryDropdownOpen(false);

    const sub = subcategories.find((s) => s._id === subId);
    if (sub) {
      updateTicketsWithSubcategory(sub);
    }
  };

  // Sync ticket defaults with selected subcategory
  const updateTicketsWithSubcategory = (sub) => {
    const subTripType = sub.tripType || 'one-way';
    setTicketsList((prev) =>
      prev.map((t) => ({
        ...t,
        tripType: subTripType,
        departureAirport: t.departureAirport || sub.origin || '',
        destinationAirport: t.destinationAirport || sub.destination || '',
      }))
    );
  };

  // Handle Airline Logo file selection
  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (PNG, JPG, SVG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Airline logo file size must not exceed 5MB.');
      return;
    }

    setAirlineLogoFile(file);
    const objectUrl = URL.createObjectURL(file);
    setAirlineLogoPreview(objectUrl);
    setErrorMessage('');
  };

  // Handle adding another ticket entry
  const handleAddTicket = () => {
    const referenceTicket = ticketsList[ticketsList.length - 1] || INITIAL_TICKET_ITEM;
    setTicketsList((prev) => [
      ...prev,
      {
        ...INITIAL_TICKET_ITEM,
        tripType: activeTripType,
        departureAirport: referenceTicket.departureAirport || (isNewSubcategory ? newSubcategoryData.origin : ''),
        destinationAirport: referenceTicket.destinationAirport || (isNewSubcategory ? newSubcategoryData.destination : ''),
        returnDepartureAirport: referenceTicket.returnDepartureAirport || (isNewSubcategory ? newSubcategoryData.destination : ''),
        returnDestinationAirport: referenceTicket.returnDestinationAirport || (isNewSubcategory ? newSubcategoryData.origin : ''),
        returnOriginAirport: referenceTicket.returnOriginAirport || (isNewSubcategory ? newSubcategoryData.destination : ''),
        baggage: referenceTicket.baggage || '20+07 KG',
        returnBaggage: referenceTicket.returnBaggage || referenceTicket.baggage || '20+07 KG',
        sameBaggage: referenceTicket.sameBaggage !== false,
        meal: referenceTicket.meal || 'Yes',
        currency: 'PKR',
      },
    ]);
  };

  // Handle duplicating a ticket entry
  const handleDuplicateTicket = (index) => {
    const source = ticketsList[index];
    const cloned = {
      ...source,
      departureDate: '', // Admin usually changes the flight date on a duplicate
    };
    const nextList = [...ticketsList];
    nextList.splice(index + 1, 0, cloned);
    setTicketsList(nextList);
    toast.info(`Duplicated Flight #${index + 1} as Flight #${index + 2}`);
  };

  // Handle removing a ticket entry
  const handleRemoveTicket = (index) => {
    if (ticketsList.length <= 1) {
      toast.warning('At least one ticket entry is required');
      return;
    }
    setTicketsList((prev) => prev.filter((_, i) => i !== index));
  };

  // Update specific field on ticket item
  const handleTicketFieldChange = (index, field, value) => {
    setTicketsList((prev) => {
      const copy = [...prev];
      const item = { ...copy[index], [field]: value };
      if (field === 'baggage' && item.sameBaggage !== false) {
        item.returnBaggage = value;
      }
      copy[index] = item;
      return copy;
    });
  };

  // Parse route string like "ISB-MED" or "ISB-MED-ISB"
  const handleNewSubcategoryNameChange = (val) => {
    setNewSubcategoryData((prev) => {
      const next = { ...prev, name: val };
      const parts = val.split('-').map((s) => s.trim().toUpperCase()).filter(Boolean);
      if (parts.length >= 2) {
        next.origin = parts[0];
        next.destination = parts[1];
        if (parts.length >= 3 && parts[2] === parts[0]) {
          next.tripType = 'two-way';
        }
      }
      return next;
    });
  };

  // Main Submit Handler (Orchestrator for Category -> Subcategory -> Multi-Ticket)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // --- Validation Phase ---
    let finalCategoryId = selectedCategoryId;

    if (isNewCategory) {
      if (!newCategoryData.name.trim()) {
        setErrorMessage('Please enter a name for the new Main Category (e.g. UAE One Way, KSA Two Way).');
        return;
      }
    } else {
      if (!finalCategoryId) {
        setErrorMessage('Please select a Main Category or create a new one.');
        return;
      }
    }

    let finalSubcategoryId = selectedSubcategoryId;

    if (isNewSubcategory) {
      if (!newSubcategoryData.name.trim()) {
        setErrorMessage('Please enter a Route Subcategory name (e.g. ISB-MED-ISB).');
        return;
      }
      if (!newSubcategoryData.airlineName.trim()) {
        setErrorMessage('Please enter the Airline Name (e.g. Pakistan International Airlines, AirSial).');
        return;
      }
    } else {
      if (!finalSubcategoryId) {
        setErrorMessage('Please select a Route Subcategory or create a new one.');
        return;
      }
    }

    if (!ticketsList || ticketsList.length === 0) {
      setErrorMessage('At least one ticket detail entry is required.');
      return;
    }

    // Validate each ticket
    for (let i = 0; i < ticketsList.length; i++) {
      const t = ticketsList[i];
      const itemNum = i + 1;

      if (!t.flightNumber || !t.flightNumber.trim()) {
        setErrorMessage(`Flight #${itemNum}: Flight Number is required (e.g. PK 713).`);
        return;
      }
      if (!t.departureAirport || !t.departureAirport.trim()) {
        setErrorMessage(`Flight #${itemNum}: Departure Airport is required (e.g. ISB).`);
        return;
      }
      if (!t.destinationAirport || !t.destinationAirport.trim()) {
        setErrorMessage(`Flight #${itemNum}: Destination Airport is required (e.g. MED).`);
        return;
      }
      if (!t.departureDate) {
        setErrorMessage(`Flight #${itemNum}: Departure Date is required.`);
        return;
      }
      if (!t.departureTime || !t.departureTime.trim()) {
        setErrorMessage(`Flight #${itemNum}: Departure Time is required (e.g. 04:35).`);
        return;
      }
      if (!t.arrivalTime || !t.arrivalTime.trim()) {
        setErrorMessage(`Flight #${itemNum}: Arrival Time is required (e.g. 08:00).`);
        return;
      }
      if (t.price === '' || isNaN(Number(t.price)) || Number(t.price) < 0) {
        setErrorMessage(`Flight #${itemNum}: Valid positive ticket price is required.`);
        return;
      }

      if (activeTripType === 'two-way' && t.returnDate) {
        const depD = new Date(t.departureDate);
        const retD = new Date(t.returnDate);
        if (retD < depD) {
          setErrorMessage(`Flight #${itemNum}: Return Date cannot be earlier than Departure Date.`);
          return;
        }
      }
    }

    // Check for duplicate flight entries within the modal form:
    // One Way: duplicate if same flightNumber and departureDate in One Way
    // Two Way: duplicate if same flightNumber and departureDate in Two Way
    const seenFlightKeys = new Set();
    for (let i = 0; i < ticketsList.length; i++) {
      const t = ticketsList[i];
      const flightNum = t.flightNumber.trim().toUpperCase();
      const depDate = t.departureDate;
      const key = `${flightNum}_${depDate}_${activeTripType}`;
      if (seenFlightKeys.has(key)) {
        setErrorMessage(
          `Duplicate in form: Flight ${flightNum} (${activeTripType === 'two-way' ? 'Two Way' : 'One Way'}) on ${depDate} is entered more than once. Please adjust the flight number or departure date.`
        );
        return;
      }
      seenFlightKeys.add(key);
    }

    // Format and sanitize tickets payload
    const payloadTickets = ticketsList.map((t) => ({
      flightNumber: t.flightNumber.trim().toUpperCase(),
      returnFlightNumber: (t.returnFlightNumber || '').trim().toUpperCase(),
      departureAirport: t.departureAirport.trim().toUpperCase(),
      destinationAirport: t.destinationAirport.trim().toUpperCase(),
      returnDepartureAirport: activeTripType === 'two-way' ? (t.returnDepartureAirport || t.returnOriginAirport || t.destinationAirport || '').trim().toUpperCase() : '',
      returnDestinationAirport: activeTripType === 'two-way' ? (t.returnDestinationAirport || t.departureAirport || '').trim().toUpperCase() : '',
      returnOriginAirport: activeTripType === 'two-way' ? (t.returnOriginAirport || t.returnDepartureAirport || t.destinationAirport || '').trim().toUpperCase() : '',
      departureDate: t.departureDate,
      returnDate: activeTripType === 'two-way' ? (t.returnDate || null) : null,
      departureTime: t.departureTime.trim(),
      arrivalTime: t.arrivalTime.trim(),
      returnDepartureTime: activeTripType === 'two-way' ? (t.returnDepartureTime || '').trim() : '',
      returnArrivalTime: activeTripType === 'two-way' ? (t.returnArrivalTime || '').trim() : '',
      tripType: activeTripType,
      baggage: t.baggage ? t.baggage.trim() : '20+07 KG',
      returnBaggage: activeTripType === 'two-way' ? (t.returnBaggage || t.baggage || '').trim() : '',
      meal: t.meal || 'Yes',
      price: Number(t.price),
      currency: t.currency || 'PKR',
      availableSeats: Number(t.availableSeats) || 10,
      notes: (t.notes || '').trim(),
      isActive: t.isActive !== false,
    }));

    // --- Execution Phase ---
    setSubmitting(true);
    try {
      await useTicketStore.getState().createUnifiedTicket({
        isNewCategory,
        newCategoryData,
        categoryId: finalCategoryId,
        isNewSubcategory,
        newSubcategoryData,
        airlineLogoFile,
        subcategoryId: finalSubcategoryId,
        tickets: payloadTickets,
        onProgress: (stepText) => setSubmitStepText(stepText),
      });

      if (onSuccess) {
        await onSuccess();
      }
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to complete ticket creation workflow';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
      setSubmitStepText('');
    }
  };

  const selectedCategoryObj = categories.find((c) => c._id === selectedCategoryId);
  const selectedSubcategoryObj = subcategories.find((s) => s._id === selectedSubcategoryId);

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-slate-950/65 overscroll-contain animate-fadeIn"
      role="dialog"
      aria-modal="true"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col max-h-[92vh] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-950 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-sky-500/25">
              <FaPlaneDeparture className="text-lg" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-tight text-white">
                  New Flight Tickets
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase tracking-wider">
                  Unified Creation
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Select or create Category, Subcategory, and enter multiple flight tickets in one step.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close popup"
          >
            <HiOutlineXMark className="text-xl" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2.5">
              <span className="text-rose-500 text-base">&bull;</span>
              <span className="flex-1">{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage('')}
                className="text-rose-400 hover:text-rose-600 text-sm font-bold"
              >
                &times;
              </button>
            </div>
          )}

          {/* ============================================================== */}
          {/* 1. LEVEL 1: MAIN CATEGORY (Searchable Dropdown or Inline Create) */}
          {/* ============================================================== */}
          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-sky-600 text-white text-[11px] font-black flex items-center justify-center">
                  1
                </span>
                <label className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <HiOutlineTag className="text-sky-600 text-sm" />
                  <span>Main Category</span>
                  <span className="text-rose-500">*</span>
                </label>
              </div>

              {/* Toggle to create new category */}
              <button
                type="button"
                onClick={() => {
                  const nextIsNew = !isNewCategory;
                  setIsNewCategory(nextIsNew);
                  setErrorMessage('');
                  // Clear the selected subcategory whenever main category changes or a new main category is created
                  setSelectedSubcategoryId('');
                  setSubcategorySearch('');
                  setSubcategoryDropdownOpen(false);
                  if (nextIsNew) {
                    setSelectedCategoryId('');
                    setIsNewSubcategory(true);
                  } else {
                    setIsNewSubcategory(false);
                  }
                  setNewSubcategoryData({
                    name: '',
                    airlineName: '',
                    tripType: 'one-way',
                    origin: '',
                    destination: '',
                    description: '',
                  });
                  setAirlineLogoFile(null);
                  setAirlineLogoPreview(null);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isNewCategory
                    ? 'bg-sky-100 text-sky-800 border border-sky-300'
                    : 'bg-white text-slate-700 hover:text-sky-600 border border-slate-200 shadow-2xs'
                }`}
              >
                <HiOutlineFolderPlus className="text-sm text-sky-600" />
                <span>{isNewCategory ? 'Select Existing Category' : '+ Create New Category'}</span>
              </button>
            </div>

            {isNewCategory ? (
              /* Inline Create Category Form */
              <div className="p-3.5 bg-white rounded-xl border border-sky-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider flex items-center gap-1">
                    <HiOutlineCheckCircle className="text-sky-600" />
                    <span>Creating New Category In-Workflow</span>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Will be created automatically upon submission
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Category Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newCategoryData.name}
                      onChange={(e) =>
                        setNewCategoryData((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g. UAE One Way, KSA Two Way, UK Flights"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Short Description (Optional)
                    </label>
                    <input
                      type="text"
                      value={newCategoryData.description}
                      onChange={(e) =>
                        setNewCategoryData((p) => ({ ...p, description: e.target.value }))
                      }
                      placeholder="e.g. Scheduled one-way flights to UAE"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Searchable Dropdown for Existing Categories */
              <div className="relative" ref={categoryDropdownRef}>
                <div
                  onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-bold flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors shadow-2xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <HiOutlineTag className="text-sky-600 text-sm flex-shrink-0" />
                    <span className="truncate">
                      {selectedCategoryObj ? selectedCategoryObj.name : 'Select a Category...'}
                    </span>
                    {selectedCategoryObj && !selectedCategoryObj.isActive && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                        Hidden
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    Change &#9662;
                  </span>
                </div>

                {categoryDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl z-30 overflow-hidden">
                    {/* Search box inside dropdown */}
                    <div className="p-2 border-b border-slate-100 relative">
                      <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                      <input
                        type="text"
                        value={categorySearch}
                        onChange={(e) => setCategorySearch(e.target.value)}
                        placeholder="Search categories..."
                        autoFocus
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    {/* Category Options List */}
                    <div className="max-h-48 overflow-y-auto custom-scrollbar p-1">
                      {filteredCategories.length > 0 ? (
                        filteredCategories.map((cat) => {
                          const isSel = cat._id === selectedCategoryId;
                          return (
                            <button
                              key={cat._id}
                              type="button"
                              onClick={() => handleSelectCategory(cat._id)}
                              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                                isSel
                                  ? 'bg-sky-50 text-sky-800 font-bold'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span>{cat.name}</span>
                                {!cat.isActive && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                                    Hidden
                                  </span>
                                )}
                              </div>
                              {isSel && (
                                <HiOutlineCheckCircle className="text-sky-600 text-sm" />
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-3 text-center text-xs text-slate-400">
                          <span>No categories match "{categorySearch}". </span>
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewCategory(true);
                              setSelectedCategoryId('');
                              setSelectedSubcategoryId('');
                              setIsNewSubcategory(true);
                              setCategoryDropdownOpen(false);
                              setSubcategorySearch('');
                              setSubcategoryDropdownOpen(false);
                              setNewCategoryData({
                                name: categorySearch,
                                description: '',
                              });
                              setNewSubcategoryData({
                                name: '',
                                airlineName: '',
                                tripType: 'one-way',
                                origin: '',
                                destination: '',
                                description: '',
                              });
                              setAirlineLogoFile(null);
                              setAirlineLogoPreview(null);
                            }}
                            className="text-sky-600 font-bold hover:underline"
                          >
                            Create it now
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* 2. LEVEL 2: ROUTE SUBCATEGORY (Searchable Dropdown or Inline Create) */}
          {/* ============================================================== */}
          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-sky-600 text-white text-[11px] font-black flex items-center justify-center">
                  2
                </span>
                <label className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <FaPlaneDeparture className="text-sky-600 text-xs" />
                  <span>Route Subcategory & Airline</span>
                  <span className="text-rose-500">*</span>
                </label>
              </div>

              {/* Toggle to create new subcategory */}
              <button
                type="button"
                onClick={() => {
                  setIsNewSubcategory(!isNewSubcategory);
                  setErrorMessage('');
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isNewSubcategory
                    ? 'bg-sky-100 text-sky-800 border border-sky-300'
                    : 'bg-white text-slate-700 hover:text-sky-600 border border-slate-200 shadow-2xs'
                }`}
              >
                <FaPlaneDeparture className="text-xs text-sky-600" />
                <span>
                  {isNewSubcategory ? 'Select Existing Route' : '+ Create New Route'}
                </span>
              </button>
            </div>

            {isNewSubcategory ? (
              /* Inline Create Subcategory Form with Airline Logo Upload */
              <div className="p-4 bg-white rounded-xl border border-sky-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider flex items-center gap-1">
                    <HiOutlineCheckCircle className="text-sky-600" />
                    <span>Creating New Route Subcategory In-Workflow</span>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Includes Cloudinary Airline Logo Upload
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Route Subcategory Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newSubcategoryData.name}
                      onChange={(e) => handleNewSubcategoryNameChange(e.target.value)}
                      placeholder="e.g. ISB-MED-ISB or ISB-DXB"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Airline Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newSubcategoryData.airlineName}
                      onChange={(e) =>
                        setNewSubcategoryData((p) => ({ ...p, airlineName: e.target.value }))
                      }
                      placeholder="e.g. Pakistan International Airlines"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Trip Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={newSubcategoryData.tripType}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewSubcategoryData((p) => ({ ...p, tripType: val }));
                        setTicketsList((prev) =>
                          prev.map((t) => ({ ...t, tripType: val }))
                        );
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-semibold"
                    >
                      <option value="one-way">One Way</option>
                      <option value="two-way">Two Way</option>
                    </select>
                  </div>
                </div>

                {/* Origin / Destination & Airline Logo Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Origin Code (e.g. ISB)
                    </label>
                    <input
                      type="text"
                      value={newSubcategoryData.origin}
                      onChange={(e) =>
                        setNewSubcategoryData((p) => ({
                          ...p,
                          origin: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="ISB"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white uppercase font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Destination Code (e.g. MED)
                    </label>
                    <input
                      type="text"
                      value={newSubcategoryData.destination}
                      onChange={(e) =>
                        setNewSubcategoryData((p) => ({
                          ...p,
                          destination: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="MED"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white uppercase font-mono"
                    />
                  </div>

                  {/* Airline Logo Upload */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Airline Logo (Optional)</span>
                      {airlineLogoPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setAirlineLogoFile(null);
                            setAirlineLogoPreview(null);
                          }}
                          className="text-[10px] text-rose-500 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center p-1 overflow-hidden flex-shrink-0">
                        {airlineLogoPreview ? (
                          <img
                            src={airlineLogoPreview}
                            alt="Logo Preview"
                            className="max-w-full max-h-full object-contain"
                          />
                        ) : (
                          <HiOutlinePhoto className="text-slate-400 text-base" />
                        )}
                      </div>
                      <label className="flex-1 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer text-center truncate transition-colors">
                        <span>{airlineLogoFile ? airlineLogoFile.name : 'Upload Logo'}</span>
                        <input
                          type="file"
                          accept="image/png, image/jpeg, image/webp, image/svg+xml"
                          onChange={handleLogoFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Searchable Dropdown for Existing Subcategories */
              <div className="relative" ref={subcategoryDropdownRef}>
                <div
                  onClick={() => setSubcategoryDropdownOpen(!subcategoryDropdownOpen)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-bold flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors shadow-2xs"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    {selectedSubcategoryObj?.airlineLogo?.url ? (
                      <img
                        src={selectedSubcategoryObj.airlineLogo.url}
                        alt="Airline Logo"
                        className="w-6 h-5 object-contain flex-shrink-0"
                      />
                    ) : (
                      <FaPlaneDeparture className="text-sky-600 text-xs flex-shrink-0" />
                    )}
                    <span className="truncate">
                      {selectedSubcategoryObj
                        ? `${selectedSubcategoryObj.name} — ${selectedSubcategoryObj.airlineName} (${selectedSubcategoryObj.tripType === 'two-way' ? 'Two Way' : 'One Way'})`
                        : 'Select a Route Subcategory...'}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    Change &#9662;
                  </span>
                </div>

                {subcategoryDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl z-30 overflow-hidden">
                    {/* Search box inside dropdown */}
                    <div className="p-2 border-b border-slate-100 relative">
                      <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                      <input
                        type="text"
                        value={subcategorySearch}
                        onChange={(e) => setSubcategorySearch(e.target.value)}
                        placeholder="Search routes or airlines (e.g. ISB-MED, PIA, Saudia)..."
                        autoFocus
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    {/* Subcategories List */}
                    <div className="max-h-52 overflow-y-auto custom-scrollbar p-1">
                      {filteredSubcategories.length > 0 ? (
                        filteredSubcategories.map((sub) => {
                          const isSel = sub._id === selectedSubcategoryId;
                          return (
                            <button
                              key={sub._id}
                              type="button"
                              onClick={() => handleSelectSubcategory(sub._id)}
                              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                                isSel
                                  ? 'bg-sky-50 text-sky-800 font-bold'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                {sub.airlineLogo?.url && (
                                  <img
                                    src={sub.airlineLogo.url}
                                    alt={sub.airlineName}
                                    className="w-6 h-5 object-contain flex-shrink-0"
                                  />
                                )}
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="block font-bold text-slate-900 leading-tight">
                                      {sub.name}
                                    </span>
                                    {!sub.isActive && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                                        Hidden
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-slate-500 block truncate">
                                    {sub.airlineName} &bull; {sub.tripType === 'two-way' ? 'Two Way' : 'One Way'}
                                  </span>
                                </div>
                              </div>
                              {isSel && (
                                <HiOutlineCheckCircle className="text-sky-600 text-sm flex-shrink-0" />
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-3 text-center text-xs text-slate-400">
                          <span>No routes found. </span>
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewSubcategory(true);
                              setSubcategoryDropdownOpen(false);
                              handleNewSubcategoryNameChange(subcategorySearch);
                            }}
                            className="text-sky-600 font-bold hover:underline"
                          >
                            Create new route
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* 3. LEVEL 3: MULTIPLE FLIGHT TICKETS BUILDER */}
          {/* ============================================================== */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-sky-600 text-white text-[11px] font-black flex items-center justify-center">
                  3
                </span>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <span>Flight Ticket Entries</span>
                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                    {ticketsList.length} {ticketsList.length === 1 ? 'Flight' : 'Flights'}
                  </span>
                </h4>
              </div>

              {/* Add Ticket Button */}
              <button
                type="button"
                onClick={handleAddTicket}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold transition-all cursor-pointer shadow-2xs"
              >
                <HiOutlinePlus className="text-sm" />
                <span>Add Another Flight Ticket</span>
              </button>
            </div>

            {/* List of Ticket Entry Cards */}
            <div className="space-y-4">
              {ticketsList.map((ticket, index) => {
                const isRoundTrip = activeTripType === 'two-way';

                return (
                  <div
                    key={index}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4 relative group hover:border-sky-300 transition-colors"
                  >
                    {/* Ticket Header & Action Buttons */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-slate-900 text-white font-mono text-xs font-black flex items-center justify-center">
                          #{index + 1}
                        </span>
                        <span className="font-extrabold text-xs text-slate-900">
                          {ticket.flightNumber || 'Unassigned Flight'}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          isRoundTrip ? 'bg-sky-100 text-sky-800 border border-sky-300' : 'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}>
                          {isRoundTrip ? 'Two Way' : 'One Way'}
                        </span>
                      </div>

                      {/* Duplicate & Remove Actions */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDuplicateTicket(index)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-600 hover:text-sky-600 hover:bg-sky-50 border border-slate-200 text-[11px] font-bold transition-colors cursor-pointer"
                          title="Duplicate this flight ticket"
                        >
                          <HiOutlineDocumentDuplicate className="text-xs" />
                          <span>Duplicate</span>
                        </button>

                        {ticketsList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveTicket(index)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                            title="Remove flight ticket"
                          >
                            <HiOutlineTrash className="text-sm" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Row 1: Flight Numbers & Airports */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Flight # <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={ticket.flightNumber}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'flightNumber', e.target.value.toUpperCase())
                          }
                          placeholder="e.g. PK 713"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono font-bold focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>

                      {isRoundTrip && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Return Flight #
                          </label>
                          <input
                            type="text"
                            value={ticket.returnFlightNumber}
                            onChange={(e) =>
                              handleTicketFieldChange(index, 'returnFlightNumber', e.target.value.toUpperCase())
                            }
                            placeholder="e.g. PK 714"
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:border-sky-500 focus:bg-white"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Origin Airport <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={ticket.departureAirport}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'departureAirport', e.target.value.toUpperCase())
                          }
                          placeholder="e.g. ISB"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono font-bold focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Destination Airport <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={ticket.destinationAirport}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'destinationAirport', e.target.value.toUpperCase())
                          }
                          placeholder="e.g. MED or DXB"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono font-bold focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>
                    </div>

                    {/* Row 2: Dates and Times (Outbound) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-sky-50/40 rounded-xl border border-sky-100">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <HiOutlineCalendarDays className="text-sky-600 text-xs" />
                          <span>Departure Date</span> <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={ticket.departureDate}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'departureDate', e.target.value)
                          }
                          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <HiOutlineClock className="text-sky-600 text-xs" />
                          <span>Departure Time</span> <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={ticket.departureTime}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'departureTime', e.target.value)
                          }
                          placeholder="e.g. 04:35"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:border-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <HiOutlineClock className="text-sky-600 text-xs" />
                          <span>Arrival Time</span> <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={ticket.arrivalTime}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'arrivalTime', e.target.value)
                          }
                          placeholder="e.g. 08:00"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>

                    {/* Row 3: Return Flight Journey & Dates & Times (If Two-Way) */}
                    {isRoundTrip && (
                      <div className="p-3 bg-purple-50/40 rounded-xl border border-purple-100 space-y-3">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 uppercase tracking-wider">
                          <FaPlaneArrival className="text-purple-600 text-xs" />
                          <span>Return Journey Details</span>
                        </div>

                        {/* Return Origin & Destination Airports */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                              <span>Return Origin Airport</span>
                            </label>
                            <input
                              type="text"
                              value={ticket.returnDepartureAirport || ticket.returnOriginAirport || ''}
                              onChange={(e) => {
                                const val = e.target.value.toUpperCase();
                                handleTicketFieldChange(index, 'returnDepartureAirport', val);
                                handleTicketFieldChange(index, 'returnOriginAirport', val);
                              }}
                              placeholder={ticket.destinationAirport ? `e.g. ${ticket.destinationAirport}` : "e.g. MED or DXB"}
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono font-bold uppercase focus:outline-none focus:border-purple-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                              <span>Return Destination Airport</span>
                            </label>
                            <input
                              type="text"
                              value={ticket.returnDestinationAirport || ''}
                              onChange={(e) =>
                                handleTicketFieldChange(index, 'returnDestinationAirport', e.target.value.toUpperCase())
                              }
                              placeholder={ticket.departureAirport ? `e.g. ${ticket.departureAirport}` : "e.g. ISB"}
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono font-bold uppercase focus:outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        {/* Return Dates and Times */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                              <FaPlaneArrival className="text-purple-600 text-xs" />
                              <span>Return Date</span>
                            </label>
                            <input
                              type="date"
                              value={ticket.returnDate}
                              onChange={(e) =>
                                handleTicketFieldChange(index, 'returnDate', e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-purple-500 font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                              <HiOutlineClock className="text-purple-600 text-xs" />
                              <span>Return Dep Time</span>
                            </label>
                            <input
                              type="text"
                              value={ticket.returnDepartureTime}
                              onChange={(e) =>
                                handleTicketFieldChange(index, 'returnDepartureTime', e.target.value)
                              }
                              placeholder="e.g. 17:15"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:border-purple-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                              <HiOutlineClock className="text-purple-600 text-xs" />
                              <span>Return Arr Time</span>
                            </label>
                            <input
                              type="text"
                              value={ticket.returnArrivalTime}
                              onChange={(e) =>
                                handleTicketFieldChange(index, 'returnArrivalTime', e.target.value)
                              }
                              placeholder="e.g. 21:50"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Two-Way Baggage Section (Separately for onward & return, or same for both) */}
                    {activeTripType === 'two-way' ? (
                      <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-2.5">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <label className="text-[11px] font-black uppercase tracking-wider text-sky-950 flex items-center gap-1.5">
                            <HiOutlineTag className="text-sky-600 text-sm" />
                            <span>Two-Way Baggage Allowance</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={ticket.sameBaggage !== false}
                              onChange={(e) => {
                                const isSame = e.target.checked;
                                handleTicketFieldChange(index, 'sameBaggage', isSame);
                                if (isSame) {
                                  handleTicketFieldChange(index, 'returnBaggage', ticket.baggage || '20+07 KG');
                                }
                              }}
                              className="rounded text-sky-600 focus:ring-sky-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>Same baggage for both journeys</span>
                          </label>
                        </div>

                        <div className={`grid gap-3 ${ticket.sameBaggage !== false ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {ticket.sameBaggage !== false ? 'Baggage Allowance (Both Journeys)' : 'Onward Journey Baggage'}{' '}
                              <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={ticket.baggage}
                              onChange={(e) => handleTicketFieldChange(index, 'baggage', e.target.value)}
                              placeholder="e.g. 20+07 KG"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-medium focus:outline-none focus:border-sky-500"
                            />
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <span className="text-[10px] text-slate-400 font-medium">Quick pick:</span>
                              {['20+07 KG', '30+07 KG', '40+07 KG', '2 Pieces'].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => handleTicketFieldChange(index, 'baggage', preset)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                                    ticket.baggage === preset
                                      ? 'bg-sky-600 text-white border-sky-600'
                                      : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                          </div>

                          {ticket.sameBaggage === false && (
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Return Journey Baggage <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                required
                                value={ticket.returnBaggage || ''}
                                onChange={(e) => handleTicketFieldChange(index, 'returnBaggage', e.target.value)}
                                placeholder="e.g. 30+07 KG"
                                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-medium focus:outline-none focus:border-sky-500"
                              />
                              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                <span className="text-[10px] text-slate-400 font-medium">Quick pick:</span>
                                {['20+07 KG', '30+07 KG', '40+07 KG', '2 Pieces'].map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => handleTicketFieldChange(index, 'returnBaggage', preset)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                                      ticket.returnBaggage === preset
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

                    {/* Row: Price, Baggage (for One Way), Meal, Seats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Price (PKR) <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          required
                          value={ticket.price}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'price', e.target.value)
                          }
                          placeholder="e.g. 165000"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-extrabold focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>

                      {activeTripType !== 'two-way' ? (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Baggage <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={ticket.baggage}
                            onChange={(e) =>
                              handleTicketFieldChange(index, 'baggage', e.target.value)
                            }
                            placeholder="20+07 KG"
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-medium focus:outline-none focus:border-sky-500 focus:bg-white"
                          />
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            <span className="text-[10px] text-slate-400 font-medium">Quick pick:</span>
                            {['20+07 KG', '30+07 KG', '40+07 KG', '2 Pieces'].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => handleTicketFieldChange(index, 'baggage', preset)}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                                  ticket.baggage === preset
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Meal Included
                        </label>
                        <select
                          value={ticket.meal}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'meal', e.target.value)
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:bg-white"
                        >
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Available Seats
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={ticket.availableSeats}
                          onChange={(e) =>
                            handleTicketFieldChange(index, 'availableSeats', e.target.value)
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>
                    </div>

                    {/* Row 5: Flight Notes / Remarks */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Flight Notes / Remarks (Optional)
                      </label>
                      <input
                        type="text"
                        value={ticket.notes}
                        onChange={(e) =>
                          handleTicketFieldChange(index, 'notes', e.target.value)
                        }
                        placeholder="e.g. Non-refundable, Umrah direct flight, via Jeddah"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sticky Bottom Actions Bar */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              {submitStepText ? (
                <span className="flex items-center gap-2 text-sky-600 font-bold">
                  <HiOutlineArrowPath className="animate-spin text-sm" />
                  <span>{submitStepText}</span>
                </span>
              ) : (
                <span>
                  Ready to publish <strong>{ticketsList.length}</strong> flight ticket{ticketsList.length === 1 ? '' : 's'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-extrabold shadow-md shadow-sky-500/25 active:scale-98 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <HiOutlineArrowPath className="animate-spin text-sm" />
                    <span>Processing Workflow...</span>
                  </>
                ) : (
                  <>
                    <HiOutlinePlus className="text-sm" />
                    <span>Create Tickets ({ticketsList.length} Flights)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
