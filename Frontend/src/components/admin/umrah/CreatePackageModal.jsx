import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineXMark,
  HiOutlineTag,
  HiOutlineCalendar,
  HiOutlineCurrencyDollar,
  HiOutlineInformationCircle,
} from 'react-icons/hi2';
import { FaKaaba, FaMosque } from 'react-icons/fa6';
import { useUmrahStore } from '../../../store/useUmrahStore';

export default function CreatePackageModal({ isOpen, onClose, group, packageToEdit }) {
  const { createPackage, updatePackage, hotels, fetchMetadata } = useUmrahStore();
  const [loading, setLoading] = useState(false);

  const makkahHotels = hotels.filter((h) => h.city === 'Makkah');
  const madinahHotels = hotels.filter((h) => h.city === 'Madinah');

  const [formData, setFormData] = useState({
    packageId: '',
    packageName: '',
    makkahHotelId: '',
    madinahHotelId: '',
    totalMakkahNights: '',
    totalMadinahNights: '',
    totalDuration: '',
    sharingPrice: '',
    quadPrice: '',
    triplePrice: '',
    doublePrice: '',
    childWithoutBedPrice: '',
    infantPrice: '',
    notes: '',
    isAvailable: true,
  });

  useEffect(() => {
    if (hotels.length === 0) {
      fetchMetadata();
    }
  }, [hotels.length, fetchMetadata]);

  // Keep fields empty by default; in edit mode, populate only with actual existing record data
  useEffect(() => {
    if (packageToEdit) {
      const p = packageToEdit.pricing || {};
      setFormData({
        packageId: packageToEdit.packageId || '',
        packageName: packageToEdit.packageName || '',
        makkahHotelId: packageToEdit.makkahHotel?._id || packageToEdit.makkahHotel || '',
        madinahHotelId: packageToEdit.madinahHotel?._id || packageToEdit.madinahHotel || '',
        totalMakkahNights:
          packageToEdit.totalMakkahNights !== undefined ? packageToEdit.totalMakkahNights : '',
        totalMadinahNights:
          packageToEdit.totalMadinahNights !== undefined ? packageToEdit.totalMadinahNights : '',
        totalDuration:
          packageToEdit.totalDuration !== undefined ? packageToEdit.totalDuration : '',
        sharingPrice: p.sharingPrice !== undefined ? p.sharingPrice : '',
        quadPrice: p.quadPrice !== undefined ? p.quadPrice : '',
        triplePrice: p.triplePrice !== undefined ? p.triplePrice : '',
        doublePrice: p.doublePrice !== undefined ? p.doublePrice : '',
        childWithoutBedPrice:
          p.childWithoutBedPrice !== undefined ? p.childWithoutBedPrice : '',
        infantPrice: p.infantPrice !== undefined ? p.infantPrice : '',
        notes: packageToEdit.notes || '',
        isAvailable: packageToEdit.isAvailable ?? true,
      });
    } else {
      setFormData({
        packageId: '',
        packageName: '',
        makkahHotelId: '',
        madinahHotelId: '',
        totalMakkahNights: '',
        totalMadinahNights: '',
        totalDuration: '',
        sharingPrice: '',
        quadPrice: '',
        triplePrice: '',
        doublePrice: '',
        childWithoutBedPrice: '',
        infantPrice: '',
        notes: '',
        isAvailable: true,
      });
    }
  }, [packageToEdit, group, isOpen]);

  if (!isOpen || !group) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (packageToEdit) {
        await updatePackage(packageToEdit._id, {
          packageId: formData.packageId.trim(),
          packageName: formData.packageName.trim(),
          makkahHotelId: formData.makkahHotelId,
          madinahHotelId: formData.madinahHotelId,
          totalMakkahNights: Number(formData.totalMakkahNights),
          totalMadinahNights: Number(formData.totalMadinahNights),
          totalDuration: Number(formData.totalDuration),
          notes: formData.notes.trim(),
          isAvailable: formData.isAvailable,
        });
      } else {
        await createPackage({
          umrahGroupId: group._id,
          packageId: formData.packageId.trim(),
          packageName: formData.packageName.trim(),
          makkahHotelId: formData.makkahHotelId,
          madinahHotelId: formData.madinahHotelId,
          totalMakkahNights: Number(formData.totalMakkahNights),
          totalMadinahNights: Number(formData.totalMadinahNights),
          totalDuration: Number(formData.totalDuration),
          sharingPrice: Number(formData.sharingPrice),
          quadPrice: Number(formData.quadPrice),
          triplePrice: Number(formData.triplePrice),
          doublePrice: Number(formData.doublePrice),
          childWithoutBedPrice: Number(formData.childWithoutBedPrice || 0),
          infantPrice: Number(formData.infantPrice || 0),
          notes: formData.notes.trim(),
          isAvailable: formData.isAvailable,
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
          className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-sky-600 via-sky-700 to-slate-800 text-white flex items-center justify-between shrink-0">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg tracking-tight">
                {packageToEdit ? `Edit Package: ${formData.packageId || ''}` : 'Add Hotel Package to Group'}
              </h3>
              <span className="text-xs text-sky-100 block">
                Target Group: <strong className="text-amber-300 font-mono">{group.groupCode}</strong> ({group.sector}) • Flight: {group.flight?.flightNumber || 'Scheduled'}
              </span>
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
            <div className="p-6 space-y-5">
              {/* ======================================================== */}
              {/* 1. Package Identification                                */}
              {/* ======================================================== */}
              <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200/70 pb-2">
                  <HiOutlineTag className="text-sky-600 text-base" />
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    1. Package Identification
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Package ID <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.packageId}
                      onChange={(e) =>
                        setFormData({ ...formData, packageId: e.target.value.toUpperCase() })
                      }
                      className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
                      placeholder="e.g. UP-116651"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Unique identifier shown in package details column
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Package Title / Tier
                    </label>
                    <input
                      type="text"
                      value={formData.packageName}
                      onChange={(e) =>
                        setFormData({ ...formData, packageName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
                      placeholder="e.g. Economy 3-Star Umrah Package"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Accommodation tier or marketing label
                    </p>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* 2. Hotel Accommodations & Nights Separation               */}
              {/* ======================================================== */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Makkah Hotel Card */}
                <div className="bg-[#fffdf7] border border-amber-200/90 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 border-b border-amber-200/70 pb-2">
                    <FaKaaba className="text-amber-600 text-base" />
                    <h4 className="text-xs font-extrabold text-amber-950 uppercase tracking-wider">
                      2A. Makkah Accommodation
                    </h4>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Makkah Hotel <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.makkahHotelId}
                      onChange={(e) =>
                        setFormData({ ...formData, makkahHotelId: e.target.value })
                      }
                      className="cursor-pointer w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-900 bg-white"
                    >
                      <option value="">Select Makkah Hotel</option>
                      {makkahHotels.map((h) => (
                        <option key={h._id} value={h._id}>
                          {h.name} {h.distanceFromHaram ? `(${h.distanceFromHaram})` : ''}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1">
                      e.g. Ajwa Ziyafa Hotel Makkah
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Makkah Stay Duration <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        required
                        value={formData.totalMakkahNights}
                        onChange={(e) => {
                          const mNights = e.target.value;
                          const mdNights = formData.totalMadinahNights || 0;
                          setFormData({
                            ...formData,
                            totalMakkahNights: mNights,
                            totalDuration:
                              mNights !== '' ? Number(mNights) + Number(mdNights) : '',
                          });
                        }}
                        className="w-full px-3 py-2 pr-14 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        placeholder="e.g. 11"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                        Nights
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Number of nights in Makkah</p>
                  </div>
                </div>

                {/* Madinah Hotel Card */}
                <div className="bg-[#f6fcf8] border border-emerald-200/90 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 border-b border-emerald-200/70 pb-2">
                    <FaMosque className="text-emerald-600 text-base" />
                    <h4 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
                      2B. Madinah Accommodation
                    </h4>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Madinah Hotel <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.madinahHotelId}
                      onChange={(e) =>
                        setFormData({ ...formData, madinahHotelId: e.target.value })
                      }
                      className="cursor-pointer w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white"
                    >
                      <option value="">Select Madinah Hotel</option>
                      {madinahHotels.map((h) => (
                        <option key={h._id} value={h._id}>
                          {h.name} {h.distanceFromMasjidNabawi ? `(${h.distanceFromMasjidNabawi})` : ''}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1">
                      e.g. Kinan / Dar Ajyal / Similar Hotel Madina
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Madinah Stay Duration <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        required
                        value={formData.totalMadinahNights}
                        onChange={(e) => {
                          const mdNights = e.target.value;
                          const mNights = formData.totalMakkahNights || 0;
                          setFormData({
                            ...formData,
                            totalMadinahNights: mdNights,
                            totalDuration:
                              mdNights !== '' ? Number(mNights) + Number(mdNights) : '',
                          });
                        }}
                        className="w-full px-3 py-2 pr-14 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g. 8"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                        Nights
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Number of nights in Madinah</p>
                  </div>
                </div>
              </div>

              {/* Total Combined Duration Indicator */}
              <div className="bg-sky-50 border border-sky-200/90 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-sky-950 block">
                    Total Package Duration (Nights)
                  </span>
                  <span className="text-[10px] text-sky-700 block">
                    Combined Makkah ({formData.totalMakkahNights || 0}) + Madinah ({formData.totalMadinahNights || 0}) nights
                  </span>
                </div>
                <div className="w-32 relative">
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.totalDuration}
                    onChange={(e) =>
                      setFormData({ ...formData, totalDuration: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 pr-14 text-xs font-bold border border-sky-300 rounded-lg bg-white text-slate-900 text-center"
                    placeholder="e.g. 19"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-sky-600">
                    Nights
                  </span>
                </div>
              </div>

              {/* ======================================================== */}
              {/* 3. Package Pricing in PKR (Creation Mode)                 */}
              {/* ======================================================== */}
              {!packageToEdit && (
                <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-4.5 space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                    <div className="flex items-center gap-2">
                      <HiOutlineCurrencyDollar className="text-emerald-600 text-base" />
                      <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                        3. Room Category Pricing (in PKR)
                      </h4>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Currency: PKR
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Sharing Price */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Sharing Price (PKR) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          required
                          value={formData.sharingPrice}
                          onChange={(e) =>
                            setFormData({ ...formData, sharingPrice: e.target.value })
                          }
                          className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          placeholder="e.g. 260289.5"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          PKR
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Base accommodation rate shown on "From PKR ..."
                      </p>
                    </div>

                    {/* Quad Price */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Quad Room Price (PKR) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          required
                          value={formData.quadPrice}
                          onChange={(e) =>
                            setFormData({ ...formData, quadPrice: e.target.value })
                          }
                          className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          placeholder="e.g. 265943.125"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          PKR
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Rate for 4 persons per room occupancy
                      </p>
                    </div>

                    {/* Triple Price */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Triple Room Price (PKR) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          required
                          value={formData.triplePrice}
                          onChange={(e) =>
                            setFormData({ ...formData, triplePrice: e.target.value })
                          }
                          className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          placeholder="e.g. 275349.167"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          PKR
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Rate for 3 persons per room occupancy
                      </p>
                    </div>

                    {/* Double Price */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Double Room Price (PKR) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          required
                          value={formData.doublePrice}
                          onChange={(e) =>
                            setFormData({ ...formData, doublePrice: e.target.value })
                          }
                          className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          placeholder="e.g. 294161.25"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          PKR
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Rate for 2 persons per room occupancy
                      </p>
                    </div>

                    {/* Child Without Bed */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Child Without Bed Price (PKR)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          value={formData.childWithoutBedPrice}
                          onChange={(e) =>
                            setFormData({ ...formData, childWithoutBedPrice: e.target.value })
                          }
                          className="w-full px-3 py-2 pr-14 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          placeholder="e.g. 237000"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          PKR
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Rate for child sharing parents' bed
                      </p>
                    </div>

                    {/* Infant Price */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Infant Price (PKR)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          value={formData.infantPrice}
                          onChange={(e) =>
                            setFormData({ ...formData, infantPrice: e.target.value })
                          }
                          className="w-full px-3 py-2 pr-14 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          placeholder="e.g. 94000"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          PKR
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Ticket rate for infant under 2 years
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* 4. Notes & Availability Toggle                           */}
              {/* ======================================================== */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Package Notes & Shuttle Details
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900"
                    placeholder="e.g. Ajwa Ziyafa Hotel Makkah with 24/7 shuttle service (500 Meters from Haram)"
                  />
                  <p className="text-[10px] text-slate-500">
                    Additional notes displayed under hotel details or voucher printouts
                  </p>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Package Availability Status
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Enable or disable booking for this specific hotel package tier
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isAvailable}
                      onChange={(e) =>
                        setFormData({ ...formData, isAvailable: e.target.checked })
                      }
                      className="cursor-pointer sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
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
                {loading
                  ? 'Saving Package...'
                  : packageToEdit
                  ? 'Save Package'
                  : 'Add Package to Group'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
