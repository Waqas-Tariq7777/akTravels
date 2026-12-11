import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineXMark,
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineInformationCircle,
  HiOutlineTag,
} from 'react-icons/hi2';
import { FaPlane, FaPlaneDeparture, FaPlaneArrival } from 'react-icons/fa6';
import { useUmrahStore } from '../../../store/useUmrahStore';

export default function CreateUmrahGroupModal({ isOpen, onClose, groupToEdit }) {
  const { createGroup, updateGroup, updateFlight, airlines, groups, fetchMetadata } =
    useUmrahStore();
  const [loading, setLoading] = useState(false);

  // Collect distinct existing sectors dynamically from groups
  const existingSectors = Array.from(
    new Set(groups.map((g) => g.sector).filter(Boolean))
  );

  const [formData, setFormData] = useState({
    groupCode: '',
    title: '',
    sector: '',
    airlineId: '',
    durationDays: '',
    totalNights: '',
    totalSeats: '',
    availableSeats: '',
    status: 'active',
    description: '',
    // Flight details
    flightReferenceNumber: '',
    flightNumber: '',
    returnFlightNumber: '',
    departureAirport: '',
    arrivalAirport: '',
    departureDate: '',
    returnDate: '',
    departureTime: '',
    arrivalTime: '',
    returnDepartureTime: '',
    returnArrivalTime: '',
    baggageAllowance: '',
    returnBaggageAllowance: '',
  });

  useEffect(() => {
    if (airlines.length === 0) {
      fetchMetadata();
    }
  }, [airlines.length, fetchMetadata]);

  // Keep fields empty by default; in edit mode, populate only with actual existing record data
  useEffect(() => {
    if (groupToEdit) {
      const flight = groupToEdit.flight || {};
      const depDate = groupToEdit.departureDate
        ? new Date(groupToEdit.departureDate).toISOString().split('T')[0]
        : flight.departureDate
        ? new Date(flight.departureDate).toISOString().split('T')[0]
        : '';
      const retDate = groupToEdit.returnDate
        ? new Date(groupToEdit.returnDate).toISOString().split('T')[0]
        : flight.returnDate
        ? new Date(flight.returnDate).toISOString().split('T')[0]
        : '';

      setFormData({
        groupCode: groupToEdit.groupCode || '',
        title: groupToEdit.title || '',
        sector: groupToEdit.sector || '',
        airlineId: groupToEdit.airline?._id || groupToEdit.airline || '',
        durationDays: groupToEdit.durationDays !== undefined ? groupToEdit.durationDays : '',
        totalNights: groupToEdit.totalNights !== undefined ? groupToEdit.totalNights : '',
        totalSeats: groupToEdit.totalSeats !== undefined ? groupToEdit.totalSeats : '',
        availableSeats: groupToEdit.availableSeats !== undefined ? groupToEdit.availableSeats : '',
        status: groupToEdit.status || 'active',
        description: groupToEdit.description || '',
        flightReferenceNumber: flight.flightReferenceNumber || '',
        flightNumber: flight.flightNumber || '',
        returnFlightNumber: flight.returnFlightNumber || '',
        departureAirport: flight.departureAirport || '',
        arrivalAirport: flight.arrivalAirport || '',
        departureDate: depDate,
        returnDate: retDate,
        departureTime: flight.departureTime || '',
        arrivalTime: flight.arrivalTime || '',
        returnDepartureTime: flight.returnDepartureTime || '',
        returnArrivalTime: flight.returnArrivalTime || '',
        baggageAllowance: flight.baggageAllowance || '',
        returnBaggageAllowance: flight.returnBaggageAllowance || '',
      });
    } else {
      setFormData({
        groupCode: '',
        title: '',
        sector: '',
        airlineId: '',
        durationDays: '',
        totalNights: '',
        totalSeats: '',
        availableSeats: '',
        status: 'active',
        description: '',
        flightReferenceNumber: '',
        flightNumber: '',
        returnFlightNumber: '',
        departureAirport: '',
        arrivalAirport: '',
        departureDate: '',
        returnDate: '',
        departureTime: '',
        arrivalTime: '',
        returnDepartureTime: '',
        returnArrivalTime: '',
        baggageAllowance: '',
        returnBaggageAllowance: '',
      });
    }
  }, [groupToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (groupToEdit) {
        // Update main group details
        await updateGroup(groupToEdit._id, {
          groupCode: formData.groupCode.trim(),
          title: formData.title.trim(),
          sector: formData.sector.trim().toUpperCase(),
          airlineId: formData.airlineId,
          durationDays: Number(formData.durationDays),
          totalNights: Number(formData.totalNights),
          totalSeats: Number(formData.totalSeats),
          availableSeats: Number(formData.availableSeats),
          status: formData.status,
          description: formData.description.trim(),
        });

        // Also update linked flight record if available
        if (groupToEdit.flight?._id && updateFlight) {
          await updateFlight(groupToEdit.flight._id, {
            airline: formData.airlineId,
            flightReferenceNumber: formData.flightReferenceNumber.trim().toUpperCase(),
            flightNumber: formData.flightNumber.trim().toUpperCase(),
            returnFlightNumber: formData.returnFlightNumber.trim().toUpperCase(),
            departureAirport: formData.departureAirport.trim().toUpperCase(),
            arrivalAirport: formData.arrivalAirport.trim().toUpperCase(),
            departureDate: formData.departureDate,
            returnDate: formData.returnDate || null,
            departureTime: formData.departureTime.trim(),
            arrivalTime: formData.arrivalTime.trim(),
            returnDepartureTime: formData.returnDepartureTime.trim(),
            returnArrivalTime: formData.returnArrivalTime.trim(),
            baggageAllowance: formData.baggageAllowance.trim(),
            returnBaggageAllowance: formData.returnBaggageAllowance.trim(),
            totalNights: Number(formData.totalNights),
            totalSeats: Number(formData.totalSeats),
            availableSeats: Number(formData.availableSeats),
          });
        }
      } else {
        await createGroup({
          groupCode: formData.groupCode.trim(),
          title: formData.title.trim(),
          sector: formData.sector.trim().toUpperCase(),
          airlineId: formData.airlineId,
          durationDays: Number(formData.durationDays),
          totalNights: Number(formData.totalNights),
          totalSeats: Number(formData.totalSeats),
          availableSeats: Number(formData.availableSeats),
          status: formData.status,
          description: formData.description.trim(),
          flightData: {
            airlineId: formData.airlineId,
            flightReferenceNumber: formData.flightReferenceNumber.trim(),
            flightNumber: formData.flightNumber.trim().toUpperCase(),
            returnFlightNumber: formData.returnFlightNumber.trim().toUpperCase(),
            departureAirport: formData.departureAirport.trim().toUpperCase(),
            arrivalAirport: formData.arrivalAirport.trim().toUpperCase(),
            departureDate: formData.departureDate,
            returnDate: formData.returnDate || null,
            departureTime: formData.departureTime.trim(),
            arrivalTime: formData.arrivalTime.trim(),
            returnDepartureTime: formData.returnDepartureTime.trim(),
            returnArrivalTime: formData.returnArrivalTime.trim(),
            baggageAllowance: formData.baggageAllowance.trim(),
            returnBaggageAllowance: formData.returnBaggageAllowance.trim(),
            totalNights: Number(formData.totalNights),
            totalSeats: Number(formData.totalSeats),
            availableSeats: Number(formData.availableSeats),
          },
        });
      }
      onClose();
    } catch (err) {
      // error handled in store
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-sky-600 via-sky-700 to-slate-800 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/20">
                <FaPlane className="text-xl text-amber-300" />
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">
                  {groupToEdit ? `Edit Umrah Group: ${formData.groupCode || ''}` : 'Create New Umrah Group'}
                </h3>
                <span className="text-xs text-sky-100 block">
                  Configure group ticketing, sector flight schedules, and capacity allocations
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="cursor-pointer p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <HiOutlineXMark className="text-xl" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* ======================================================== */}
              {/* 1. Group Identification & Route Details                 */}
              {/* ======================================================== */}
              <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-4.5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-200/70 pb-2">
                  <HiOutlineTag className="text-sky-600 text-base" />
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    1. Group Identification & Airline Sector
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {/* Group Code */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Group Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.groupCode}
                      onChange={(e) =>
                        setFormData({ ...formData, groupCode: e.target.value.toUpperCase() })
                      }
                      className="w-full px-3 py-2 text-xs font-bold font-mono border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      placeholder="e.g. UG-101372"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Unique reference code shown on tickets & packages
                    </p>
                  </div>

                  {/* Group Title */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Group Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      placeholder="e.g. 20-Days Umrah Group Nov 2026"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Clear title describing this group departure
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {/* Sector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Flight Sector <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      list="dynamic-sectors-list"
                      value={formData.sector}
                      onChange={(e) =>
                        setFormData({ ...formData, sector: e.target.value.toUpperCase() })
                      }
                      className="w-full px-3 py-2 text-xs font-bold border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      placeholder="e.g. ISB-JED"
                    />
                    {existingSectors.length > 0 && (
                      <datalist id="dynamic-sectors-list">
                        {existingSectors.map((s) => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
                    )}
                    <p className="text-[10px] text-slate-500 mt-1">
                      e.g. ISB-JED, KHI-JED, LHE-JED-MED
                    </p>
                  </div>

                  {/* Operating Airline */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Operating Airline <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.airlineId}
                      onChange={(e) => setFormData({ ...formData, airlineId: e.target.value })}
                      className="cursor-pointer w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="">Select Partner Airline</option>
                      {airlines.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.name} {a.code ? `(${a.code})` : ''}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Partner carrier (PIA, Saudia, etc.)
                    </p>
                  </div>

                  {/* Booking Status */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Group Status <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="cursor-pointer w-full px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="active">Active (Open for Booking)</option>
                      <option value="closed">Closed</option>
                      <option value="sold-out">Sold Out</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="draft">Draft (Hidden)</option>
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Controls visibility in travelers listing
                    </p>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* 2. Group Duration & Seat Capacity                        */}
              {/* ======================================================== */}
              <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-4.5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-200/70 pb-2">
                  <HiOutlineCalendar className="text-sky-600 text-base" />
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    2. Duration & Seat Capacity
                  </h4>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                  {/* Duration */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Total Days <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        required
                        value={formData.durationDays}
                        onChange={(e) =>
                          setFormData({ ...formData, durationDays: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-12 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                        placeholder="e.g. 20"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        Days
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Total trip days</p>
                  </div>

                  {/* Total Nights */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Total Nights <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        required
                        value={formData.totalNights}
                        onChange={(e) =>
                          setFormData({ ...formData, totalNights: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-14 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                        placeholder="e.g. 19"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        Nights
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Stay in Saudi Arabia</p>
                  </div>

                  {/* Total Seats */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Total Group Seats <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        required
                        value={formData.totalSeats}
                        onChange={(e) =>
                          setFormData({ ...formData, totalSeats: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-12 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                        placeholder="e.g. 50"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        Seats
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Airline allocation</p>
                  </div>

                  {/* Available Seats */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Available Seats <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        required
                        value={formData.availableSeats}
                        onChange={(e) =>
                          setFormData({ ...formData, availableSeats: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-12 text-xs font-extrabold text-emerald-700 border border-slate-300 rounded-lg bg-emerald-50/60 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g. 1"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-600 bg-emerald-100/80 px-1.5 py-0.5 rounded">
                        Seats
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Unsold capacity badge</p>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* 3. Flight Itinerary Schedule                             */}
              {/* ======================================================== */}
              <div className="bg-[#f0f8ff] border border-sky-200/90 rounded-xl p-4.5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200 pb-2">
                  <div className="flex items-center gap-2">
                    <FaPlaneDeparture className="text-sky-600 text-base" />
                    <h4 className="text-xs font-extrabold text-sky-950 uppercase tracking-wider">
                      3. Flight Schedule & Itinerary
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-sky-700">
                    Matches outbound and return airline tickets
                  </span>
                </div>

                {/* Flight Reference Code */}
                <div className="w-full sm:w-1/2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Flight Reference (PNR / Ref #) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.flightReferenceNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        flightReferenceNumber: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="e.g. GP-0148"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Airline booking group reference number
                  </p>
                </div>

                {/* Outbound Flight Sub-Card */}
                <div className="bg-white border border-sky-200/80 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
                    <FaPlaneDeparture className="text-sky-600" />
                    <span>Outbound Flight (Pakistan → Saudi Arabia)</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Outbound Flight # <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.flightNumber}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            flightNumber: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-md bg-white text-slate-900"
                        placeholder="e.g. PK-741"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Departure Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.departureDate}
                        onChange={(e) =>
                          setFormData({ ...formData, departureDate: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Outbound Baggage <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={formData.baggageAllowance}
                          onChange={(e) =>
                            setFormData({ ...formData, baggageAllowance: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 pr-10 text-xs border border-slate-300 rounded-md bg-white text-slate-900"
                          placeholder="e.g. 40 KG"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          KG
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Departure Airport <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.departureAirport}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            departureAirport: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-md bg-white text-slate-900 text-center"
                        placeholder="e.g. ISB"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Arrival Airport <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.arrivalAirport}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            arrivalAirport: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-md bg-white text-slate-900 text-center"
                        placeholder="e.g. JED"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Departure Time <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.departureTime}
                        onChange={(e) =>
                          setFormData({ ...formData, departureTime: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900 text-center"
                        placeholder="e.g. 01:20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Arrival Time <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.arrivalTime}
                        onChange={(e) =>
                          setFormData({ ...formData, arrivalTime: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900 text-center"
                        placeholder="e.g. 05:15"
                      />
                    </div>
                  </div>
                </div>

                {/* Return Flight Sub-Card */}
                <div className="bg-white border border-sky-200/80 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
                    <FaPlaneArrival className="text-emerald-600" />
                    <span>Return Flight (Saudi Arabia → Pakistan)</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Return Flight #
                      </label>
                      <input
                        type="text"
                        value={formData.returnFlightNumber}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            returnFlightNumber: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-md bg-white text-slate-900"
                        placeholder="e.g. PK-742"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Return Date
                      </label>
                      <input
                        type="date"
                        value={formData.returnDate}
                        onChange={(e) =>
                          setFormData({ ...formData, returnDate: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Return Baggage
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={formData.returnBaggageAllowance}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              returnBaggageAllowance: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 pr-10 text-xs border border-slate-300 rounded-md bg-white text-slate-900"
                          placeholder="e.g. 30 KG"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          KG
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Return Departure Time
                      </label>
                      <input
                        type="text"
                        value={formData.returnDepartureTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            returnDepartureTime: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900 text-center"
                        placeholder="e.g. 07:00"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Return Arrival Time
                      </label>
                      <input
                        type="text"
                        value={formData.returnArrivalTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            returnArrivalTime: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900 text-center"
                        placeholder="e.g. 14:10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* 4. Ticket Banner Headline / Note                         */}
              {/* ======================================================== */}
              <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-4.5 space-y-2">
                <div className="flex items-center gap-2">
                  <HiOutlineInformationCircle className="text-sky-600 text-base" />
                  <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                    4. Ticket Card Banner Headline / Summary Note
                  </label>
                </div>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="e.g. 03-NOV(PK-741)22-NOV(PK-742)(ISB-JED)(20-DAYS)(GP-0148)"
                />
                <p className="text-[10px] text-slate-500">
                  Headline displayed prominently inside the blue ticket banner at the top of the group card
                </p>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="cursor-pointer px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/80 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="cursor-pointer px-6 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {loading ? 'Saving Group...' : groupToEdit ? 'Save Changes' : 'Create Umrah Group'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
