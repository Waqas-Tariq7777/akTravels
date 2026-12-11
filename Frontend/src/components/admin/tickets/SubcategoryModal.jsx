import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineXMark, 
  HiOutlineCheck,
  HiOutlineArrowPath,
  HiOutlinePhoto,
  HiOutlineArrowUpTray,
  HiOutlineTrash
} from 'react-icons/hi2';
import { FaPlaneDeparture } from 'react-icons/fa6';
import { toast } from 'react-toastify';
import { useTicketStore } from '../../../store/useTicketStore';

export default function SubcategoryModal({
  isOpen,
  onClose,
  onSuccess,
  subcategoryToEdit = null,
  categories = [],
  initialCategoryId = '',
}) {
  const isEditing = Boolean(subcategoryToEdit);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    categoryId: '',
    name: '',
    airlineName: '',
    tripType: 'one-way',
    origin: '',
    destination: '',
    description: '',
    displayOrder: 0,
    isActive: true,
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [removeLogo, setRemoveLogo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (subcategoryToEdit) {
      setFormData({
        categoryId: subcategoryToEdit.category?._id || subcategoryToEdit.category || '',
        name: subcategoryToEdit.name || '',
        airlineName: subcategoryToEdit.airlineName || '',
        tripType: subcategoryToEdit.tripType || 'one-way',
        origin: subcategoryToEdit.origin || '',
        destination: subcategoryToEdit.destination || '',
        description: subcategoryToEdit.description || '',
        displayOrder: subcategoryToEdit.displayOrder ?? 0,
        isActive: subcategoryToEdit.isActive ?? true,
      });
      setLogoPreview(subcategoryToEdit.airlineLogo?.url || '');
      setLogoFile(null);
      setRemoveLogo(false);
    } else {
      setFormData({
        categoryId: initialCategoryId || (categories[0]?._id || ''),
        name: '',
        airlineName: '',
        tripType: 'one-way',
        origin: '',
        destination: '',
        description: '',
        displayOrder: 0,
        isActive: true,
      });
      setLogoPreview('');
      setLogoFile(null);
      setRemoveLogo(false);
    }
    setErrorMessage('');
  }, [subcategoryToEdit, isOpen, initialCategoryId, categories]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      toast.error('Only JPG, PNG, WebP, or SVG logo images are allowed');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Logo image must be under 5MB');
      return;
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setRemoveLogo(false);
  };

  const handleClearLogo = () => {
    setLogoFile(null);
    setLogoPreview('');
    setRemoveLogo(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.categoryId) {
      setErrorMessage('Please select a parent category');
      return;
    }

    if (!formData.name.trim()) {
      setErrorMessage('Route name is required (e.g. ISB-DXB or ISB-MED-ISB)');
      return;
    }

    if (!formData.airlineName.trim()) {
      setErrorMessage('Airline name is required (e.g. Pakistan International Airlines, AirSial)');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('categoryId', formData.categoryId);
      data.append('name', formData.name.trim());
      data.append('airlineName', formData.airlineName.trim());
      data.append('tripType', formData.tripType);
      data.append('origin', formData.origin.trim().toUpperCase());
      data.append('destination', formData.destination.trim().toUpperCase());
      data.append('description', formData.description.trim());
      data.append('displayOrder', formData.displayOrder);
      data.append('isActive', formData.isActive ? 'true' : 'false');

      if (logoFile) {
        data.append('airlineLogo', logoFile);
      }
      if (removeLogo) {
        data.append('removeLogo', 'true');
      }

      const { createSubcategory, updateSubcategory } = useTicketStore.getState();
      if (isEditing) {
        await updateSubcategory(subcategoryToEdit._id, data);
      } else {
        await createSubcategory(data);
      }

      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save subcategory';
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
          className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 z-10 text-slate-800 my-8 max-h-[90vh] overflow-y-auto custom-scrollbar"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4 sticky top-0 bg-white z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
                <FaPlaneDeparture className="text-lg" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  {isEditing ? 'Edit Route Subcategory' : 'Add Route Subcategory'}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {isEditing ? 'Modify airline and route configuration' : 'Configure airline name, logo, and flight route'}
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

            {/* Parent Category Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Parent Category <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => setFormData((prev) => ({ ...prev, categoryId: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150"
              >
                <option value="" disabled>Select Parent Category...</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name} {!cat.isActive ? ' (Hidden)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Route Name & Airline Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Route Name / Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. ISB-DXB or ISB-MED-ISB"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150 font-semibold uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Airline Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.airlineName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, airlineName: e.target.value }))}
                  placeholder="e.g. Pakistan International Airlines, AirSial"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150"
                />
              </div>
            </div>

            {/* Airline Logo Upload Area with Live Preview */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Airline Logo (Upload to Cloudinary)
              </label>
              
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                {/* Logo Preview Card */}
                <div className="w-20 h-16 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center p-1.5 flex-shrink-0 relative overflow-hidden">
                  {logoPreview ? (
                    <img 
                      src={logoPreview} 
                      alt="Airline Logo Preview" 
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <HiOutlinePhoto className="text-2xl" />
                      <span className="text-[9px] font-medium mt-0.5">No Logo</span>
                    </div>
                  )}
                </div>

                {/* Upload & Clear Controls */}
                <div className="flex-1 w-full space-y-1.5">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                    className="hidden"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                    >
                      <HiOutlineArrowUpTray className="text-sm" />
                      <span>{logoPreview ? 'Change Logo' : 'Upload Logo'}</span>
                    </button>

                    {logoPreview && (
                      <button
                        type="button"
                        onClick={handleClearLogo}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                        title="Remove logo"
                      >
                        <HiOutlineTrash className="text-sm" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Supports PNG, JPG, WebP, SVG format up to 5MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Trip Type, Origin, Destination */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Trip Type
                </label>
                <select
                  value={formData.tripType}
                  onChange={(e) => setFormData((prev) => ({ ...prev, tripType: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150"
                >
                  <option value="one-way">One Way</option>
                  <option value="two-way">Two Way</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Origin Airport
                </label>
                <input
                  type="text"
                  value={formData.origin}
                  onChange={(e) => setFormData((prev) => ({ ...prev, origin: e.target.value.toUpperCase() }))}
                  placeholder="e.g. ISB"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150 uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Destination Airport
                </label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) => setFormData((prev) => ({ ...prev, destination: e.target.value.toUpperCase() }))}
                  placeholder="e.g. DXB / MED"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150 uppercase"
                />
              </div>
            </div>

            {/* Display Order & Active Toggle */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData((prev) => ({ ...prev, displayOrder: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors duration-150"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Route Status
                </label>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
                  className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    formData.isActive 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${formData.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  <span>{formData.isActive ? 'Active (Visible)' : 'Disabled (Hidden)'}</span>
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
                    <span>{isEditing ? 'Save Changes' : 'Create Subcategory'}</span>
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
