import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineXMark, HiOutlineCurrencyDollar } from 'react-icons/hi2';
import { FaKaaba, FaMosque } from 'react-icons/fa6';
import { useUmrahStore } from '../../../store/useUmrahStore';

export default function EditPackagePricingModal({ isOpen, onClose, packageItem }) {
  const { updatePackagePricing } = useUmrahStore();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    sharingPrice: '',
    quadPrice: '',
    triplePrice: '',
    doublePrice: '',
    childWithoutBedPrice: '',
    infantPrice: '',
    isAvailable: true,
  });

  useEffect(() => {
    if (packageItem) {
      const p = packageItem.pricing || {};
      setFormData({
        sharingPrice: p.sharingPrice !== undefined ? p.sharingPrice : '',
        quadPrice: p.quadPrice !== undefined ? p.quadPrice : '',
        triplePrice: p.triplePrice !== undefined ? p.triplePrice : '',
        doublePrice: p.doublePrice !== undefined ? p.doublePrice : '',
        childWithoutBedPrice:
          p.childWithoutBedPrice !== undefined ? p.childWithoutBedPrice : '',
        infantPrice: p.infantPrice !== undefined ? p.infantPrice : '',
        isAvailable: packageItem.isAvailable !== undefined ? packageItem.isAvailable : true,
      });
    } else {
      setFormData({
        sharingPrice: '',
        quadPrice: '',
        triplePrice: '',
        doublePrice: '',
        childWithoutBedPrice: '',
        infantPrice: '',
        isAvailable: true,
      });
    }
  }, [packageItem, isOpen]);

  if (!isOpen || !packageItem) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updatePackagePricing(packageItem._id, {
        sharingPrice: Number(formData.sharingPrice),
        quadPrice: Number(formData.quadPrice),
        triplePrice: Number(formData.triplePrice),
        doublePrice: Number(formData.doublePrice),
        childWithoutBedPrice: Number(formData.childWithoutBedPrice || 0),
        infantPrice: Number(formData.infantPrice || 0),
        isAvailable: formData.isAvailable,
      });
      onClose();
    } catch (err) {
      // toast shown in store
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
          className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-sky-600 to-sky-700 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <HiOutlineCurrencyDollar className="text-2xl text-amber-300" />
              </div>
              <div>
                <h3 className="font-extrabold text-base tracking-tight">
                  Update Package Pricing (PKR)
                </h3>
                <span className="text-xs text-sky-100 block">
                  Package ID: <strong className="text-amber-300 font-mono">{packageItem.packageId}</strong>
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
            <div className="p-6 space-y-4">
              {/* Hotel Summary Card */}
              <div className="bg-sky-50/80 border border-sky-100 rounded-xl p-3.5 text-xs text-slate-700">
                <div className="flex items-center gap-2 font-bold text-sky-950 mb-1">
                  <span>🏨 {packageItem.packageName || 'Package Accommodations'}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 mt-2">
                  <div className="flex items-center gap-1.5">
                    <FaKaaba className="text-amber-600" />
                    <span>{packageItem.makkahHotel?.name || 'Makkah Hotel'} ({packageItem.totalMakkahNights || 0}N)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FaMosque className="text-emerald-600" />
                    <span>{packageItem.madinahHotel?.name || 'Madinah Hotel'} ({packageItem.totalMadinahNights || 0}N)</span>
                  </div>
                </div>
              </div>

              {/* 4 Primary Room Pricing Categories */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Room Category Rates
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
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
                        min="0"
                        value={formData.sharingPrice}
                        onChange={(e) =>
                          setFormData({ ...formData, sharingPrice: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
                        placeholder="e.g. 260289.5"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                        PKR
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Base rate per person on ticket banner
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
                        min="0"
                        value={formData.quadPrice}
                        onChange={(e) =>
                          setFormData({ ...formData, quadPrice: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
                        placeholder="e.g. 265943.125"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                        PKR
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Rate per person in 4-bed room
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
                        min="0"
                        value={formData.triplePrice}
                        onChange={(e) =>
                          setFormData({ ...formData, triplePrice: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
                        placeholder="e.g. 275349.167"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                        PKR
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Rate per person in 3-bed room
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
                        min="0"
                        value={formData.doublePrice}
                        onChange={(e) =>
                          setFormData({ ...formData, doublePrice: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-14 text-xs font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
                        placeholder="e.g. 294161.25"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                        PKR
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Rate per person in 2-bed room
                    </p>
                  </div>
                </div>
              </div>

              {/* Child & Infant Prices */}
              <div className="space-y-3 pt-2">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block border-b border-slate-100 pb-1.5">
                  Child & Infant Pricing
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Child Without Bed Price (PKR)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={formData.childWithoutBedPrice}
                        onChange={(e) =>
                          setFormData({ ...formData, childWithoutBedPrice: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-14 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
                        placeholder="e.g. 237000"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                        PKR
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Rate for child sharing existing bed
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Infant Price (PKR)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={formData.infantPrice}
                        onChange={(e) =>
                          setFormData({ ...formData, infantPrice: e.target.value })
                        }
                        className="w-full px-3 py-2 pr-14 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 bg-white"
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

              {/* Package Availability Toggle */}
              <div className="pt-2 flex items-center justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    Package Availability Status
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    Enable or disable booking for this specific package tier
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

            {/* Footer */}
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
                {loading ? 'Saving Pricing...' : 'Save Pricing'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
