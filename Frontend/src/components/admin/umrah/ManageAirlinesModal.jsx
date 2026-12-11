import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineXMark,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlinePencilSquare,
} from 'react-icons/hi2';
import { FaPlane } from 'react-icons/fa6';
import { useUmrahStore } from '../../../store/useUmrahStore';
import DeleteConfirmModal from '../tickets/DeleteConfirmModal';

export default function ManageAirlinesModal({ isOpen, onClose }) {
  const { airlines, createAirline, updateAirline, deleteAirline } = useUmrahStore();
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAirline, setEditingAirline] = useState(null);

  const [newAirline, setNewAirline] = useState({
    name: '',
    code: '',
    country: '',
  });
  const [logoFile, setLogoFile] = useState(null);

  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    airline: null,
    isDeleting: false,
  });

  if (!isOpen) return null;

  const handleStartEdit = (airline) => {
    setEditingAirline(airline);
    setNewAirline({
      name: airline.name || '',
      code: airline.code || '',
      country: airline.country || '',
    });
    setLogoFile(null);
    setShowAddForm(true);
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingAirline(null);
    setNewAirline({ name: '', code: '', country: '' });
    setLogoFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', newAirline.name.trim());
      formData.append('code', newAirline.code.trim().toUpperCase());
      formData.append('country', newAirline.country.trim());
      if (logoFile) {
        formData.append('airlineLogo', logoFile);
      }

      if (editingAirline) {
        await updateAirline(editingAirline._id, formData);
      } else {
        await createAirline(formData);
      }
      handleCancelForm();
    } catch (err) {
      // handled in store
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (airline) => {
    setDeleteModalState({
      isOpen: true,
      airline,
      isDeleting: false,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalState.airline || deleteModalState.isDeleting) return;
    setDeleteModalState((prev) => ({ ...prev, isDeleting: true }));
    try {
      await deleteAirline(deleteModalState.airline._id);
      setDeleteModalState({ isOpen: false, airline: null, isDeleting: false });
    } catch (err) {
      setDeleteModalState((prev) => ({ ...prev, isDeleting: false }));
    }
  };

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-sky-600 to-sky-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaPlane className="text-lg text-amber-300" />
                <div>
                  <h3 className="font-bold text-base tracking-tight">
                    Manage Airlines
                  </h3>
                  <span className="text-xs text-sky-100 block">
                    Add, edit, and configure partner airlines and carriers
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

            {/* Action Bar */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Total Airlines: {airlines.length}
              </span>
              <button
                onClick={() => {
                  if (showAddForm) {
                    handleCancelForm();
                  } else {
                    handleCancelForm();
                    setShowAddForm(true);
                  }
                }}
                className="cursor-pointer px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-xs transition-colors"
              >
                <HiOutlinePlus /> {showAddForm ? 'Cancel' : 'Add Airline'}
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {showAddForm && (
                <form
                  onSubmit={handleSubmit}
                  className="bg-sky-50/70 border border-sky-200/90 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-sky-200/70 pb-2">
                    <h4 className="text-xs font-bold text-sky-950 uppercase tracking-wider">
                      {editingAirline ? `Edit Airline: ${editingAirline.name}` : 'Add New Airline'}
                    </h4>
                    {editingAirline && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                        Edit Mode
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Airline Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={newAirline.name}
                        onChange={(e) =>
                          setNewAirline({ ...newAirline, name: e.target.value })
                        }
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        placeholder="e.g. Pakistan International Airlines"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        Full partner airline name
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Code (IATA) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={newAirline.code}
                        onChange={(e) =>
                          setNewAirline({
                            ...newAirline,
                            code: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full px-3 py-1.5 text-xs font-mono font-bold border border-slate-300 rounded-lg bg-white"
                        placeholder="e.g. PK"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        2-letter carrier code (e.g. PK, SV)
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      value={newAirline.country}
                      onChange={(e) =>
                        setNewAirline({ ...newAirline, country: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      placeholder="e.g. Pakistan"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Airline country of origin (e.g. Pakistan, Saudi Arabia)
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Airline Logo Image
                    </label>
                    {editingAirline?.airlineLogo?.url && (
                      <div className="flex items-center gap-2 mb-2 p-2 bg-white rounded-lg border border-slate-200">
                        <img
                          src={editingAirline.airlineLogo.url}
                          alt={editingAirline.name}
                          className="w-8 h-8 object-contain"
                        />
                        <span className="text-[11px] text-slate-500">
                          Current logo active. Select a new file below to replace it.
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setLogoFile(e.target.files[0])}
                      className="cursor-pointer w-full text-xs text-slate-600 file:cursor-pointer file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-sky-600 file:text-white hover:file:bg-sky-700"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Square or transparent PNG/JPEG logo for flight cards
                    </p>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCancelForm}
                      className="cursor-pointer px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200/80 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="cursor-pointer px-4 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg disabled:opacity-50"
                    >
                      {loading
                        ? editingAirline
                          ? 'Updating...'
                          : 'Adding...'
                        : editingAirline
                        ? 'Update Airline'
                        : 'Save Airline'}
                    </button>
                  </div>
                </form>
              )}

              {/* List */}
              <div className="space-y-2">
                {airlines.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No airlines found. Click "Add Airline" above to add one.
                  </div>
                ) : (
                  airlines.map((airline) => (
                    <div
                      key={airline._id}
                      className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl hover:bg-slate-100/70 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-9 bg-white border border-slate-200 rounded-lg flex items-center justify-center p-1">
                          {airline.airlineLogo?.url ? (
                            <img
                              src={airline.airlineLogo.url}
                              alt={airline.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <FaPlane className="text-slate-400 text-sm" />
                          )}
                        </div>
                        <div>
                          <span className="font-bold text-xs text-slate-900 block">
                            {airline.name}
                          </span>
                          <span className="text-[11px] font-mono font-semibold text-slate-500">
                            {airline.code ? `Code: ${airline.code} • ` : ''}
                            {airline.country || 'International'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStartEdit(airline)}
                          title="Edit Airline"
                          className="cursor-pointer p-1.5 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                        >
                          <HiOutlinePencilSquare className="text-sm" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(airline)}
                          title="Delete Airline"
                          className="cursor-pointer p-1.5 text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        >
                          <HiOutlineTrash className="text-sm" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={onClose}
                className="cursor-pointer px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200/80 rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalState.isOpen}
        onClose={() =>
          !deleteModalState.isDeleting &&
          setDeleteModalState({ isOpen: false, airline: null, isDeleting: false })
        }
        onConfirm={handleConfirmDelete}
        title="Delete Partner Airline"
        itemTitle={
          deleteModalState.airline
            ? `${deleteModalState.airline.name} (${deleteModalState.airline.code || 'N/A'})`
            : ''
        }
        message={
          deleteModalState.airline
            ? `Are you sure you want to delete airline "${deleteModalState.airline.name}"? This action cannot be undone.`
            : ''
        }
        warningNote="WARNING: Deleting this airline will also remove any flights and groups associated with it."
        isDeleting={deleteModalState.isDeleting}
      />
    </>
  );
}
