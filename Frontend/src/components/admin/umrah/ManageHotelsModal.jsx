import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineXMark,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlinePencilSquare,
} from 'react-icons/hi2';
import { FaKaaba, FaMosque } from 'react-icons/fa6';
import { useUmrahStore } from '../../../store/useUmrahStore';
import DeleteConfirmModal from '../tickets/DeleteConfirmModal';

export default function ManageHotelsModal({ isOpen, onClose }) {
  const { hotels, createHotel, updateHotel, deleteHotel } = useUmrahStore();
  const [activeCity, setActiveCity] = useState('Makkah');
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);

  const [newHotel, setNewHotel] = useState({
    name: '',
    city: 'Makkah',
    distanceFromHaram: '',
    distanceFromMasjidNabawi: '',
    shuttleAvailable: false,
    shuttleDetails: '',
    address: '',
    starRating: 4,
  });

  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    hotel: null,
    isDeleting: false,
  });

  if (!isOpen) return null;

  const filteredHotels = hotels.filter((h) => h.city === activeCity);

  const handleStartEdit = (hotel) => {
    setEditingHotel(hotel);
    setActiveCity(hotel.city || 'Makkah');
    setNewHotel({
      name: hotel.name || '',
      city: hotel.city || 'Makkah',
      distanceFromHaram: hotel.distanceFromHaram || '',
      distanceFromMasjidNabawi: hotel.distanceFromMasjidNabawi || '',
      shuttleAvailable: hotel.shuttleService?.available || false,
      shuttleDetails: hotel.shuttleService?.details || '',
      address: hotel.location?.address || '',
      starRating: hotel.starRating || 4,
    });
    setShowAddForm(true);
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingHotel(null);
    setNewHotel({
      name: '',
      city: activeCity,
      distanceFromHaram: '',
      distanceFromMasjidNabawi: '',
      shuttleAvailable: false,
      shuttleDetails: '',
      address: '',
      starRating: 4,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: newHotel.name.trim(),
        city: activeCity,
        distanceFromHaram: activeCity === 'Makkah' ? newHotel.distanceFromHaram.trim() : '',
        distanceFromMasjidNabawi:
          activeCity === 'Madinah' ? newHotel.distanceFromMasjidNabawi.trim() : '',
        distance:
          activeCity === 'Makkah'
            ? newHotel.distanceFromHaram.trim()
            : newHotel.distanceFromMasjidNabawi.trim(),
        shuttleService: {
          available: newHotel.shuttleAvailable,
          details: newHotel.shuttleDetails.trim(),
        },
        location: {
          address: newHotel.address.trim(),
        },
        starRating: Number(newHotel.starRating),
      };

      if (editingHotel) {
        await updateHotel(editingHotel._id, payload);
      } else {
        await createHotel(payload);
      }
      handleCancelForm();
    } catch (err) {
      // handled in store
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (hotel) => {
    setDeleteModalState({
      isOpen: true,
      hotel,
      isDeleting: false,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalState.hotel || deleteModalState.isDeleting) return;
    setDeleteModalState((prev) => ({ ...prev, isDeleting: true }));
    try {
      await deleteHotel(deleteModalState.hotel._id);
      setDeleteModalState({ isOpen: false, hotel: null, isDeleting: false });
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
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-sky-600 to-sky-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">🕋</span>
                <div>
                  <h3 className="font-bold text-base tracking-tight">
                    Manage Umrah Hotels
                  </h3>
                  <span className="text-xs text-sky-100 block">
                    Add, edit, and configure Makkah and Madinah hotel properties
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

            {/* Subheader / Tabs */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveCity('Makkah');
                    handleCancelForm();
                  }}
                  className={`cursor-pointer flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeCity === 'Makkah'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <FaKaaba /> Makkah Hotels ({hotels.filter((h) => h.city === 'Makkah').length})
                </button>

                <button
                  onClick={() => {
                    setActiveCity('Madinah');
                    handleCancelForm();
                  }}
                  className={`cursor-pointer flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeCity === 'Madinah'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <FaMosque /> Madinah Hotels ({hotels.filter((h) => h.city === 'Madinah').length})
                </button>
              </div>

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
                <HiOutlinePlus /> {showAddForm ? 'Cancel' : `Add ${activeCity} Hotel`}
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {/* Add / Edit Hotel Inline Form */}
              {showAddForm && (
                <form
                  onSubmit={handleSubmit}
                  className="bg-sky-50/70 border border-sky-200/90 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-sky-200/70 pb-2">
                    <h4 className="text-xs font-bold text-sky-950 uppercase tracking-wider">
                      {editingHotel
                        ? `Edit ${activeCity} Hotel: ${editingHotel.name}`
                        : `Add New ${activeCity} Hotel`}
                    </h4>
                    {editingHotel && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                        Edit Mode
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hotel Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newHotel.name}
                      onChange={(e) => setNewHotel({ ...newHotel, name: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      placeholder={
                        activeCity === 'Makkah'
                          ? 'e.g. Ajwa Ziyafa Hotel Makkah'
                          : 'e.g. Kinan / Dar Ajyal / Similar Hotel Madina'
                      }
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Full hotel name shown on package details
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {activeCity === 'Makkah' ? 'Distance from Haram' : 'Distance from Masjid Nabawi'}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={
                            activeCity === 'Makkah'
                              ? newHotel.distanceFromHaram
                              : newHotel.distanceFromMasjidNabawi
                          }
                          onChange={(e) =>
                            activeCity === 'Makkah'
                              ? setNewHotel({ ...newHotel, distanceFromHaram: e.target.value })
                              : setNewHotel({ ...newHotel, distanceFromMasjidNabawi: e.target.value })
                          }
                          className="w-full px-3 py-1.5 pr-14 text-xs border border-slate-300 rounded-lg bg-white"
                          placeholder={
                            activeCity === 'Makkah' ? 'e.g. 500 Meters' : 'e.g. 750-900 Meters'
                          }
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                          Meters
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Walking distance or shuttle meter range
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Star Rating
                      </label>
                      <select
                        value={newHotel.starRating}
                        onChange={(e) => setNewHotel({ ...newHotel, starRating: e.target.value })}
                        className="cursor-pointer w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="3">3 Star Standard</option>
                        <option value="4">4 Star Premium</option>
                        <option value="5">5 Star Luxury</option>
                      </select>
                      <p className="text-[10px] text-slate-500 mt-1">Property rating tier</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newHotel.shuttleAvailable}
                        onChange={(e) =>
                          setNewHotel({ ...newHotel, shuttleAvailable: e.target.checked })
                        }
                        className="cursor-pointer rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                      Shuttle Service Available
                    </label>

                    {newHotel.shuttleAvailable && (
                      <input
                        type="text"
                        value={newHotel.shuttleDetails}
                        onChange={(e) =>
                          setNewHotel({ ...newHotel, shuttleDetails: e.target.value })
                        }
                        className="flex-1 px-3 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                        placeholder="e.g. 24/7 Complimentary Shuttle to Haram"
                      />
                    )}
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
                        ? editingHotel
                          ? 'Updating...'
                          : 'Adding...'
                        : editingHotel
                        ? 'Update Hotel'
                        : 'Save Hotel'}
                    </button>
                  </div>
                </form>
              )}

              {/* List of Hotels */}
              <div className="space-y-2">
                {filteredHotels.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No {activeCity} hotels found. Click "Add {activeCity} Hotel" above to add one.
                  </div>
                ) : (
                  filteredHotels.map((hotel) => (
                    <div
                      key={hotel._id}
                      className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl hover:bg-slate-100/70 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900">
                            {hotel.name}
                          </span>
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                            {'★'.repeat(hotel.starRating || 3)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
                          <span>
                            Distance:{' '}
                            <strong className="text-slate-700">
                              {hotel.city === 'Makkah'
                                ? hotel.distanceFromHaram || 'Near Haram'
                                : hotel.distanceFromMasjidNabawi || 'Near Mosque'}
                            </strong>
                          </span>
                          <span>•</span>
                          <span>
                            Shuttle:{' '}
                            <strong className="text-slate-700">
                              {hotel.shuttleService?.available ? 'Yes' : 'No'}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStartEdit(hotel)}
                          title="Edit Hotel"
                          className="cursor-pointer p-1.5 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                        >
                          <HiOutlinePencilSquare className="text-sm" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(hotel)}
                          title="Delete Hotel"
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
          setDeleteModalState({ isOpen: false, hotel: null, isDeleting: false })
        }
        onConfirm={handleConfirmDelete}
        title={`Delete ${deleteModalState.hotel?.city || ''} Hotel`}
        itemTitle={deleteModalState.hotel?.name || ''}
        message={
          deleteModalState.hotel
            ? `Are you sure you want to delete hotel "${deleteModalState.hotel.name}"? This action cannot be undone.`
            : ''
        }
        warningNote="WARNING: Deleting this hotel will also remove any packages linked to it."
        isDeleting={deleteModalState.isDeleting}
      />
    </>
  );
}
