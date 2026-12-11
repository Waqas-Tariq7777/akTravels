import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineMapPin,
  HiOutlineCurrencyDollar,
  HiOutlineArrowPath,
  HiOutlineBuildingOffice2,
  HiOutlineArrowUpTray,
} from 'react-icons/hi2';
import { FaPlane } from 'react-icons/fa6';
import { useUmrahStore } from '../../store/useUmrahStore';

// Modals
import CreateUmrahGroupModal from './umrah/CreateUmrahGroupModal';
import CreatePackageModal from './umrah/CreatePackageModal';
import EditPackagePricingModal from './umrah/EditPackagePricingModal';
import HotelLocationModal from './umrah/HotelLocationModal';
import ManageHotelsModal from './umrah/ManageHotelsModal';
import ManageAirlinesModal from './umrah/ManageAirlinesModal';
import DeleteConfirmModal from './tickets/DeleteConfirmModal';
import UmrahCSVImportModal from './umrah/UmrahCSVImportModal';
import BulkDeleteConfirmModal from './umrah/BulkDeleteConfirmModal';

export default function ManageUmrahGroupsView() {
  const {
    groups,
    stats,
    loading,
    airlines,
    filters,
    setFilter,
    resetFilters,
    fetchAdminGroups,
    fetchStats,
    fetchMetadata,
    deleteGroup,
    deletePackage,
    bulkDelete,
  } = useUmrahStore();

  // Bulk Selection & Deletion State
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedGroupIds, setSelectedGroupIds] = useState(new Set());
  const [selectedPackageIds, setSelectedPackageIds] = useState(new Set());
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Expanded Groups state (by groupId: boolean)
  const [expandedGroups, setExpandedGroups] = useState({});

  // Modals state
  const [createGroupModalOpen, setCreateGroupModalOpen] = useState(false);
  const [groupToEdit, setGroupToEdit] = useState(null);

  const [createPackageModalOpen, setCreatePackageModalOpen] = useState(false);
  const [selectedGroupForPackage, setSelectedGroupForPackage] = useState(null);
  const [packageToEdit, setPackageToEdit] = useState(null);

  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [packageForPricing, setPackageForPricing] = useState(null);

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [selectedHotelForLocation, setSelectedHotelForLocation] = useState(null);

  const [hotelsModalOpen, setHotelsModalOpen] = useState(false);
  const [airlinesModalOpen, setAirlinesModalOpen] = useState(false);
  const [csvImportModalOpen, setCsvImportModalOpen] = useState(false);

  // Delete Confirmation Modal State
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    type: null, // 'group' | 'package'
    item: null,
    isDeleting: false,
  });

  const handleDeleteGroupClick = (group) => {
    setDeleteModalState({
      isOpen: true,
      type: 'group',
      item: group,
      isDeleting: false,
    });
  };

  const handleDeletePackageClick = (pkg) => {
    setDeleteModalState({
      isOpen: true,
      type: 'package',
      item: pkg,
      isDeleting: false,
    });
  };

  const handleConfirmDelete = async () => {
    const { type, item } = deleteModalState;
    if (!item || deleteModalState.isDeleting) return;

    setDeleteModalState((prev) => ({ ...prev, isDeleting: true }));
    try {
      if (type === 'group') {
        await deleteGroup(item._id);
      } else if (type === 'package') {
        await deletePackage(item._id);
      }
      setDeleteModalState({ isOpen: false, type: null, item: null, isDeleting: false });
    } catch (err) {
      setDeleteModalState((prev) => ({ ...prev, isDeleting: false }));
    }
  };

  // Total packages count across loaded groups
  const totalPackagesCount = useMemo(() => {
    return groups.reduce((acc, g) => acc + (g.packages?.length || 0), 0);
  }, [groups]);

  // Check if all groups are selected
  const isAllSelected = useMemo(() => {
    if (groups.length === 0) return false;
    return groups.every((g) => selectedGroupIds.has(g._id));
  }, [groups, selectedGroupIds]);

  // Toggle group selection
  const handleToggleGroup = (group) => {
    const groupId = group._id;
    const newGroupIds = new Set(selectedGroupIds);
    const newPackageIds = new Set(selectedPackageIds);
    const groupPackages = group.packages || [];

    if (newGroupIds.has(groupId)) {
      newGroupIds.delete(groupId);
      // Remove all its subpackages from selectedPackageIds
      groupPackages.forEach((pkg) => {
        newPackageIds.delete(pkg._id);
      });
    } else {
      newGroupIds.add(groupId);
      // Add all its subpackages to selectedPackageIds
      groupPackages.forEach((pkg) => {
        newPackageIds.add(pkg._id);
      });
    }

    setSelectedGroupIds(newGroupIds);
    setSelectedPackageIds(newPackageIds);
  };

  // Toggle individual subpackage selection
  const handleTogglePackage = (pkg, parentGroup) => {
    // If the parent group is selected, subpackage is locked and cannot be toggled independently
    if (selectedGroupIds.has(parentGroup._id)) return;

    const newPackageIds = new Set(selectedPackageIds);
    if (newPackageIds.has(pkg._id)) {
      newPackageIds.delete(pkg._id);
    } else {
      newPackageIds.add(pkg._id);
    }
    setSelectedPackageIds(newPackageIds);
  };

  // Toggle select all groups and all subpackages
  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedGroupIds(new Set());
      setSelectedPackageIds(new Set());
    } else {
      const allGroupIds = new Set();
      const allPackageIds = new Set();
      groups.forEach((g) => {
        allGroupIds.add(g._id);
        (g.packages || []).forEach((pkg) => {
          allPackageIds.add(pkg._id);
        });
      });
      setSelectedGroupIds(allGroupIds);
      setSelectedPackageIds(allPackageIds);
    }
  };

  // Confirm bulk delete
  const handleConfirmBulkDelete = async () => {
    if (isBulkDeleting) return;
    if (selectedGroupIds.size === 0 && selectedPackageIds.size === 0) return;

    setIsBulkDeleting(true);
    try {
      await bulkDelete({
        groupIds: Array.from(selectedGroupIds),
        packageIds: Array.from(selectedPackageIds),
      });
      setSelectedGroupIds(new Set());
      setSelectedPackageIds(new Set());
      setBulkDeleteModalOpen(false);
      setIsSelectionMode(false);
    } catch (err) {
      // Toast notification is handled in store
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchStats();
    fetchMetadata();
    fetchAdminGroups();
  }, []);

  // Expand first group by default once loaded
  useEffect(() => {
    if (groups.length > 0 && Object.keys(expandedGroups).length === 0) {
      setExpandedGroups({ [groups[0]._id]: true });
    }
  }, [groups]);

  // 1. Dynamic Sectors: Extracted strictly from groups created in database
  const dynamicSectors = useMemo(() => {
    const set = new Set();
    groups.forEach((g) => {
      if (g.sector && g.sector.trim()) {
        set.add(g.sector.trim().toUpperCase());
      }
    });
    return Array.from(set);
  }, [groups]);

  // 2. Dynamic Durations: Extracted strictly from groups created in database
  const dynamicDurations = useMemo(() => {
    const set = new Set();
    groups.forEach((g) => {
      if (g.durationDays) {
        set.add(g.durationDays);
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [groups]);

  // 3. Dynamic Travel Dates: Extracted from database groups without duplicates
  const dynamicTravelDates = useMemo(() => {
    const map = new Map();
    if (filters.travelDate && filters.travelDate !== 'Any') {
      map.set(
        filters.travelDate,
        new Date(filters.travelDate).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
        })
      );
    }
    groups.forEach((g) => {
      if (g.departureDate) {
        const dateStr = new Date(g.departureDate).toISOString().split('T')[0];
        if (!map.has(dateStr)) {
          map.set(
            dateStr,
            new Date(g.departureDate).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
            })
          );
        }
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [groups, filters.travelDate]);

  // Format price helper
  const formatPrice = (val) => {
    if (val === undefined || val === null || val === '') return 'PKR 0';
    return `PKR ${Number(val).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 3 })}`;
  };

  const toggleGroupExpand = (groupId) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Handle Sector tab selection
  const handleSectorChange = (sector) => {
    setFilter('sector', sector === 'All' ? 'ALL' : sector);
    fetchAdminGroups({ sector: sector === 'All' ? 'ALL' : sector });
  };

  // Handle Duration select
  const handleDurationChange = (e) => {
    const val = e.target.value;
    const durNum = val === 'All' ? 'All' : parseInt(val, 10);
    setFilter('duration', durNum);
    fetchAdminGroups({ duration: durNum });
  };

  // Handle Sort By
  const handleSortChange = (e) => {
    const val = e.target.value;
    setFilter('sort', val);
    fetchAdminGroups({ sort: val });
  };

  // Handle Airline Filter
  const handleAirlineFilterChange = (airlineName) => {
    setFilter('airline', airlineName);
    fetchAdminGroups({ airline: airlineName });
  };

  return (
    <div className="space-y-5">
      {/* 1. Header Title & Dynamic Metric Badges Area */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            Umrah Groups:
          </h1>

          {/* Dynamic Summary Pill from Database Records */}
          <div className="inline-flex items-center gap-1.5 bg-[#e4f2fd] border border-sky-200/70 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-800 shadow-xs">
            <span className="bg-amber-400 text-slate-900 font-extrabold px-2.5 py-0.5 rounded-full text-xs shadow-xs">
              {stats.totalUmrahFlights || 0}
            </span>
            <span className="font-semibold text-slate-700">Flights with</span>
            <span className="bg-amber-400 text-slate-900 font-extrabold px-2.5 py-0.5 rounded-full text-xs shadow-xs">
              {stats.totalAvailablePackages || 0}
            </span>
            <span className="font-semibold text-slate-700">Packages</span>
          </div>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHotelsModalOpen(true)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg shadow-xs transition-colors"
          >
            <HiOutlineBuildingOffice2 className="text-sm text-sky-600" />
            <span>Hotels</span>
          </button>

          <button
            onClick={() => setAirlinesModalOpen(true)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg shadow-xs transition-colors"
          >
            <FaPlane className="text-xs text-sky-600" />
            <span>Airlines</span>
          </button>

          <button
            onClick={() => setCsvImportModalOpen(true)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-50 border border-sky-300 hover:bg-sky-100 text-sky-800 text-xs font-bold rounded-lg shadow-xs transition-colors"
          >
            <HiOutlineArrowUpTray className="text-sm text-sky-600" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={() => {
              setGroupToEdit(null);
              setCreateGroupModalOpen(true);
            }}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
          >
            <HiOutlinePlus className="text-sm" />
            <span>Add Group</span>
          </button>

          <button
            onClick={() => {
              if (isSelectionMode) {
                setIsSelectionMode(false);
                setSelectedGroupIds(new Set());
                setSelectedPackageIds(new Set());
              } else {
                setIsSelectionMode(true);
              }
            }}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 border text-xs font-bold rounded-lg shadow-xs transition-colors ${
              isSelectionMode
                ? 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
                : 'bg-white border-slate-300 hover:bg-rose-50 text-slate-700 hover:text-rose-600'
            }`}
          >
            <HiOutlineTrash className="text-sm text-rose-600" />
            <span>{isSelectionMode ? 'Cancel Selection' : 'Delete'}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Filter Bar (All filters consolidated into responsive topbar) */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs">
        <div className="flex flex-wrap items-end gap-3">
          {/* A. Dynamic Sector Button Group: Generated only from available sectors in database */}
          <div className="flex-1 min-w-[240px]">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Sector
            </label>
            <div className="inline-flex rounded-md shadow-xs overflow-hidden border border-slate-300 bg-white flex-wrap">
              <button
                type="button"
                onClick={() => handleSectorChange('All')}
                className={`cursor-pointer px-3 py-1.5 text-xs font-semibold transition-colors border-r last:border-r-0 border-slate-300 ${
                  filters.sector === 'ALL'
                    ? 'bg-slate-700 text-white font-bold'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                All
              </button>

              {dynamicSectors.map((sec) => {
                const isSelected = filters.sector === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleSectorChange(sec)}
                    className={`cursor-pointer px-3 py-1.5 text-xs font-semibold transition-colors border-r last:border-r-0 border-slate-300 ${
                      isSelected
                        ? 'bg-slate-700 text-white font-bold'
                        : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>

          {/* B. Airline Dropdown (Moved from sidebar) */}
          <div className="w-full sm:w-44">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Airline
            </label>
            <select
              value={filters.airline}
              onChange={(e) => handleAirlineFilterChange(e.target.value)}
              className="cursor-pointer w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value="ALL">All Airlines</option>
              {airlines.map((airline) => (
                <option key={airline._id} value={airline.name}>
                  {airline.code ? `${airline.code} - ${airline.name}` : airline.name}
                </option>
              ))}
            </select>
          </div>

          {/* C. Duration Dropdown (Dynamic) */}
          <div className="w-full sm:w-32">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Duration
            </label>
            <select
              value={filters.duration}
              onChange={handleDurationChange}
              className="cursor-pointer w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value="All">All</option>
              {dynamicDurations.map((dur) => (
                <option key={dur} value={dur}>
                  {dur} Days
                </option>
              ))}
            </select>
          </div>

          {/* D. Travel Date Dropdown (Dynamic from database records) */}
          <div className="w-full sm:w-36">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Travel Date
            </label>
            <select
              value={filters.travelDate}
              onChange={(e) => {
                setFilter('travelDate', e.target.value);
                fetchAdminGroups({ travelDate: e.target.value });
              }}
              className="cursor-pointer w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value="Any">Any</option>
              {dynamicTravelDates.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* E. Sort By Dropdown */}
          <div className="w-full sm:w-44">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Sort By
            </label>
            <select
              value={filters.sort}
              onChange={handleSortChange}
              className="cursor-pointer w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value="nearest_date">Travel Date (Nearest)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="seats_desc">Available Seats</option>
              <option value="duration_asc">Duration: Shortest</option>
            </select>
          </div>

          {/* F. Filter Actions: Reset & Refresh */}
          <div className="flex items-center gap-1.5 self-end">
            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer px-3 py-1.5 text-xs font-semibold border border-slate-300 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
              title="Reset all filters"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => fetchAdminGroups()}
              className="cursor-pointer p-2 border border-slate-300 text-slate-600 hover:text-sky-600 hover:bg-slate-50 rounded-md transition-colors"
              title="Refresh groups"
            >
              <HiOutlineArrowPath className={`text-sm ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Umrah Packages Listing Area */}
      <div className="space-y-5">
          {/* Selection Mode Toolbar / Action Bar */}
          {isSelectionMode && (
            <div className="bg-rose-50/90 border border-rose-200/90 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200">
              <div className="flex flex-wrap items-center gap-3">
                {/* Select All Checkbox */}
                <label className="cursor-pointer flex items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleToggleSelectAll}
                    className="w-4 h-4 rounded text-rose-600 border-rose-300 focus:ring-rose-500 cursor-pointer"
                  />
                  <span className="text-xs font-extrabold text-slate-800">
                    Select All ({groups.length} Main Packages, {totalPackagesCount} Subpackages)
                  </span>
                </label>

                {/* Selected Counts Pill */}
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 border-l border-rose-200 pl-3">
                  <span className="font-bold text-rose-700 bg-rose-100/90 px-2.5 py-0.5 rounded-full">
                    {selectedGroupIds.size} Main Packages
                  </span>
                  <span className="font-bold text-amber-800 bg-amber-100/90 px-2.5 py-0.5 rounded-full">
                    {selectedPackageIds.size} Subpackages
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSelectionMode(false);
                    setSelectedGroupIds(new Set());
                    setSelectedPackageIds(new Set());
                  }}
                  className="cursor-pointer px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={selectedGroupIds.size === 0 && selectedPackageIds.size === 0}
                  onClick={() => setBulkDeleteModalOpen(true)}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <HiOutlineTrash className="text-sm" />
                  <span>
                    Delete Selected ({selectedGroupIds.size + selectedPackageIds.size})
                  </span>
                </button>
              </div>
            </div>
          )}

          {loading && groups.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <HiOutlineArrowPath className="animate-spin text-3xl text-sky-600 mx-auto mb-2" />
              <span className="text-sm font-semibold text-slate-600">
                Loading Umrah Groups from database...
              </span>
            </div>
          ) : groups.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <span className="text-4xl block">🕋</span>
              <h3 className="text-base font-bold text-slate-800">No Umrah Groups Found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No Umrah groups exist in the database matching your criteria. Click "Add Group" above to create one.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => {
                    setGroupToEdit(null);
                    setCreateGroupModalOpen(true);
                  }}
                  className="cursor-pointer px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
                >
                  Create New Umrah Group
                </button>
              </div>
            </div>
          ) : (
            groups.map((group) => {
              const isExpanded = !!expandedGroups[group._id];
              const flight = group.flight || {};
              const airline = group.airline || {};
              const packages = group.packages || [];
              const isGroupSelected = selectedGroupIds.has(group._id);

              const depDateFormatted = group.departureDate
                ? new Date(group.departureDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                  })
                : '';

              const retDateFormatted = group.returnDate
                ? new Date(group.returnDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                  })
                : '';

              const bannerText =
                group.description ||
                `${depDateFormatted.toUpperCase()}(${flight.flightNumber || ''}) ${retDateFormatted.toUpperCase()}(${flight.returnFlightNumber || ''})(${group.sector})(${group.durationDays || 0}-DAYS)(${flight.flightReferenceNumber || ''})`;

              return (
                <div
                  key={group._id}
                  className={`border rounded-2xl p-4 sm:p-5 shadow-xs transition-all hover:shadow-md ${
                    isSelectionMode && isGroupSelected
                      ? 'bg-rose-50/40 border-rose-300 ring-2 ring-rose-200'
                      : 'bg-[#f0f7fc] border-sky-200/60'
                  }`}
                >
                  {/* Selection Mode Group Header Checkbox */}
                  {isSelectionMode && (
                    <div className="mb-3 pb-2.5 border-b border-rose-200/80 flex flex-wrap items-center justify-between gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-2.5 select-none">
                        <input
                          type="checkbox"
                          checked={isGroupSelected}
                          onChange={() => handleToggleGroup(group)}
                          className="w-4 h-4 rounded text-rose-600 border-rose-300 focus:ring-rose-500 cursor-pointer"
                        />
                        <span className="text-xs font-black text-slate-800">
                          Select Main Package ({group.groupCode || 'Group'} - {group.sector})
                        </span>
                      </label>

                      {isGroupSelected ? (
                        <span className="text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">
                          All {packages.length} subpackages selected & locked
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-500">
                          Click to select this main package & all {packages.length} subpackages
                        </span>
                      )}
                    </div>
                  )}

                  {/* Top Row: Left Brand, Center Flight Banner, Right Price */}
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Left Column: Airline Logo + Sector Pill + Date + Group Code */}
                    <div className="w-full md:w-32 flex md:flex-col items-center justify-between md:justify-center text-center gap-1">
                      {/* Logo Container */}
                      <div className="w-16 h-10 bg-white rounded-lg border border-slate-200/80 flex items-center justify-center p-1 shadow-2xs">
                        {airline.airlineLogo?.url ? (
                          <img
                            src={airline.airlineLogo.url}
                            alt={airline.name || 'Airline'}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <span className="font-extrabold text-xs text-emerald-700 truncate px-1">
                            {airline.code || airline.name || 'AIR'}
                          </span>
                        )}
                      </div>

                      {/* Sector Badge (Yellow pill) */}
                      <span className="bg-amber-400 text-slate-900 font-extrabold text-xs px-3 py-0.5 rounded-full shadow-2xs">
                        {group.sector}
                      </span>

                      {/* Departure Date */}
                      <span className="font-extrabold text-slate-800 text-sm">
                        {depDateFormatted}
                      </span>

                      {/* Group Code Pill */}
                      <span className="bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full shadow-2xs">
                        {group.groupCode}
                      </span>
                    </div>

                    {/* Center Column: Blue Flight Banner */}
                    <div className="flex-1 w-full bg-[#5da0de] rounded-xl text-white overflow-hidden shadow-xs">
                      {/* Top Strip */}
                      <div className="bg-[#4686c5] py-1 px-3 text-center text-[10px] sm:text-xs font-bold tracking-wide uppercase truncate border-b border-white/10">
                        {bannerText}
                      </div>

                      {/* Body Content */}
                      <div className="px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
                        {/* Nights Badge (Yellow) */}
                        <div className="flex flex-col items-center justify-center min-w-[50px]">
                          <span className="text-xl sm:text-2xl font-black leading-none">
                            {group.totalNights || 0}
                          </span>
                          <span className="bg-amber-400 text-slate-900 font-extrabold text-[9px] px-2 py-0.5 rounded-full mt-1">
                            Nights
                          </span>
                        </div>

                        {/* Flights List */}
                        <div className="flex-1 space-y-1.5 min-w-0">
                          {/* Inbound Flight */}
                          <div className="bg-white/95 text-slate-900 text-xs px-3 py-1.5 rounded-md flex items-center justify-between gap-2 shadow-2xs">
                            <span className="font-bold whitespace-nowrap">
                              {flight.flightNumber || ''} {depDateFormatted}
                            </span>
                            <span className="font-semibold text-slate-700 truncate">
                              <strong>{flight.departureAirport || ''}-{flight.arrivalAirport || ''}</strong>{' '}
                              {flight.departureTime || ''} {flight.arrivalTime ? `- ${flight.arrivalTime}` : ''}
                            </span>
                            <span className="font-bold text-slate-800 whitespace-nowrap">
                              {flight.baggageAllowance ? `Baggage: ${flight.baggageAllowance}` : ''}
                            </span>
                          </div>

                          {/* Return Flight */}
                          {flight.returnFlightNumber && (
                            <div className="bg-white/95 text-slate-900 text-xs px-3 py-1.5 rounded-md flex items-center justify-between gap-2 shadow-2xs">
                              <span className="font-bold whitespace-nowrap">
                                {flight.returnFlightNumber} {retDateFormatted}
                              </span>
                              <span className="font-semibold text-slate-700 truncate">
                                <strong>{flight.returnDepartureAirport || ''}-{flight.returnArrivalAirport || ''}</strong>{' '}
                                {flight.returnDepartureTime || ''} {flight.returnArrivalTime ? `- ${flight.returnArrivalTime}` : ''}
                              </span>
                              <span className="font-bold text-slate-800 whitespace-nowrap">
                                {flight.returnBaggageAllowance ? `Baggage: ${flight.returnBaggageAllowance}` : ''}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Seats Badge (Green) */}
                        <div className="flex flex-col items-center justify-center min-w-[50px]">
                          <span className="text-xl sm:text-2xl font-black leading-none">
                            {group.availableSeats ?? 0}
                          </span>
                          <span className="bg-emerald-600 text-white font-extrabold text-[9px] px-2.5 py-0.5 rounded-full mt-1">
                            Seats
                          </span>
                        </div>
                      </div>

                      {/* Bottom Strip */}
                      <div className="bg-[#4686c5] py-1 px-3 text-center text-[10px] sm:text-xs font-bold tracking-wide uppercase truncate border-t border-white/10">
                        {bannerText}
                      </div>
                    </div>

                    {/* Right Column: Price + Details Toggle + Packages Count */}
                    <div className="w-full md:w-36 flex md:flex-col items-center md:items-end justify-between md:justify-center gap-1.5">
                      <div className="text-left md:text-right">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          From
                        </span>
                        <span className="text-lg sm:text-xl font-black text-sky-700 block">
                          {formatPrice(group.minSharingPrice)}
                        </span>
                      </div>

                      {/* Expand / Hide Details Button */}
                      <button
                        onClick={() => toggleGroupExpand(group._id)}
                        className="cursor-pointer px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        {isExpanded ? (
                          <>
                            <HiOutlineChevronUp className="text-sm" />
                            <span>Hide Details</span>
                          </>
                        ) : (
                          <>
                            <HiOutlineChevronDown className="text-sm" />
                            <span>View Details</span>
                          </>
                        )}
                      </button>

                      {/* Packages Count Pill */}
                      <span className="border border-emerald-500 text-emerald-700 bg-emerald-50 text-[11px] font-bold px-3 py-0.5 rounded-full text-center">
                        {packages.length} Packages
                      </span>

                      {/* Admin Quick Action Controls */}
                      <div className="flex items-center gap-1 pt-1">
                        <button
                          onClick={() => {
                            setSelectedGroupForPackage(group);
                            setPackageToEdit(null);
                            setCreatePackageModalOpen(true);
                          }}
                          title="Add Package to Group"
                          className="cursor-pointer p-1 bg-white hover:bg-sky-50 text-sky-600 border border-slate-200 rounded-md text-xs font-bold transition-colors"
                        >
                          <HiOutlinePlus />
                        </button>
                        <button
                          onClick={() => {
                            setGroupToEdit(group);
                            setCreateGroupModalOpen(true);
                          }}
                          title="Edit Group"
                          className="cursor-pointer p-1 bg-white hover:bg-amber-50 text-amber-600 border border-slate-200 rounded-md text-xs transition-colors"
                        >
                          <HiOutlinePencilSquare />
                        </button>
                        <button
                          onClick={() => handleDeleteGroupClick(group)}
                          title="Delete Group"
                          className="cursor-pointer p-1 bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 rounded-md text-xs transition-colors"
                        >
                          <HiOutlineTrash />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* ========================================================= */}
                  {/* EXPANDED PACKAGE DETAILS TABLE                           */}
                  {/* ========================================================= */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-sky-200/80 overflow-hidden"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-extrabold text-sm text-slate-800 tracking-tight">
                            Package Details
                          </h4>
                          <button
                            onClick={() => {
                              setSelectedGroupForPackage(group);
                              setPackageToEdit(null);
                              setCreatePackageModalOpen(true);
                            }}
                            className="cursor-pointer text-xs font-bold text-sky-700 hover:text-sky-800 flex items-center gap-1"
                          >
                            <HiOutlinePlus />
                            <span>Add Hotel Package</span>
                          </button>
                        </div>

                        {packages.length === 0 ? (
                          <div className="p-6 text-center bg-white rounded-xl border border-slate-200">
                            <span className="text-xs text-slate-500 block mb-2">
                              No packages added to this group yet.
                            </span>
                            <button
                              onClick={() => {
                                setSelectedGroupForPackage(group);
                                setPackageToEdit(null);
                                setCreatePackageModalOpen(true);
                              }}
                              className="cursor-pointer px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
                            >
                              Add First Package
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white rounded-xl border border-sky-100 overflow-x-auto shadow-xs">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-[#e4f2fd] text-slate-700 font-extrabold border-b border-sky-200">
                                  {isSelectionMode && (
                                    <th className="py-2.5 px-3 w-10 text-center">
                                      <span className="sr-only">Select</span>
                                    </th>
                                  )}
                                  <th className="py-2.5 px-3 min-w-[140px]">Package</th>
                                  <th className="py-2.5 px-3 min-w-[200px]">Makkah Hotel</th>
                                  <th className="py-2.5 px-3 min-w-[200px]">Madinah Hotel</th>
                                  <th className="py-2.5 px-3 text-center min-w-[110px]">Sharing</th>
                                  <th className="py-2.5 px-3 text-center min-w-[110px]">Quad</th>
                                  <th className="py-2.5 px-3 text-center min-w-[110px]">Triple</th>
                                  <th className="py-2.5 px-3 text-center min-w-[110px]">Double</th>
                                  <th className="py-2.5 px-3 text-right">Actions</th>
                                </tr>
                              </thead>

                              <tbody className="divide-y divide-slate-100">
                                {packages.map((pkg) => {
                                  const pricing = pkg.pricing || {};
                                  const mHotel = pkg.makkahHotel || {};
                                  const mdHotel = pkg.madinahHotel || {};
                                  const isPkgSelected = selectedPackageIds.has(pkg._id);

                                  return (
                                    <React.Fragment key={pkg._id}>
                                      {/* Main Package Data Row */}
                                      <tr className={`transition-colors ${
                                        isSelectionMode && isPkgSelected
                                          ? 'bg-rose-50/50 hover:bg-rose-50/70'
                                          : 'hover:bg-slate-50/70'
                                      }`}>
                                        {isSelectionMode && (
                                          <td className="py-3 px-3 align-top text-center">
                                            <input
                                              type="checkbox"
                                              checked={isPkgSelected}
                                              disabled={isGroupSelected}
                                              onChange={() => handleTogglePackage(pkg, group)}
                                              title={
                                                isGroupSelected
                                                  ? 'Locked because main package is selected'
                                                  : 'Select subpackage'
                                              }
                                              className={`w-4 h-4 rounded text-rose-600 border-slate-300 focus:ring-rose-500 ${
                                                isGroupSelected
                                                  ? 'cursor-not-allowed opacity-60'
                                                  : 'cursor-pointer'
                                              }`}
                                            />
                                          </td>
                                        )}
                                        {/* 1. Package Column */}
                                        <td className="py-3 px-3 align-top">
                                          <span className="font-extrabold text-slate-900 block font-mono">
                                            {pkg.packageId}
                                          </span>
                                          <span className="text-[11px] text-slate-500 block mt-0.5">
                                            Makkah: {pkg.totalMakkahNights || 0} Nights
                                          </span>
                                          <span className="text-[11px] text-slate-500 block">
                                            Madinah: {pkg.totalMadinahNights || 0} Nights
                                          </span>
                                          <span className="text-[11px] font-extrabold text-sky-700 block mt-0.5">
                                            Total: {pkg.totalDuration || 0} Nights
                                          </span>
                                        </td>

                                        {/* 2. Makkah Hotel Column */}
                                        <td className="py-3 px-3 align-top">
                                          <div className="flex items-start gap-1.5">
                                            <span className="text-base flex-shrink-0 mt-0.5">🕋</span>
                                            <div>
                                              <span className="font-extrabold text-slate-800 block text-xs uppercase leading-tight">
                                                {mHotel.name || 'Makkah Hotel'}
                                              </span>
                                              <span className="text-[11px] text-slate-500 block mt-1">
                                                {mHotel.distanceFromHaram || mHotel.distance || ''}
                                              </span>
                                              {mHotel._id && (
                                                <button
                                                  onClick={() => {
                                                    setSelectedHotelForLocation(mHotel);
                                                    setLocationModalOpen(true);
                                                  }}
                                                  className="cursor-pointer inline-flex items-center gap-1 mt-1.5 px-2.5 py-1 bg-[#e0effa] hover:bg-[#cde4f7] text-sky-800 font-bold text-[10px] rounded-md transition-colors"
                                                >
                                                  <HiOutlineMapPin className="text-xs" />
                                                  <span>Show Location</span>
                                                </button>
                                              )}
                                            </div>
                                          </div>
                                        </td>

                                        {/* 3. Madinah Hotel Column */}
                                        <td className="py-3 px-3 align-top">
                                          <div className="flex items-start gap-1.5">
                                            <span className="text-base flex-shrink-0 mt-0.5">🕌</span>
                                            <div>
                                              <span className="font-extrabold text-slate-800 block text-xs uppercase leading-tight">
                                                {mdHotel.name || 'Madinah Hotel'}
                                              </span>
                                              <span className="text-[11px] text-slate-500 block mt-1">
                                                {mdHotel.distanceFromMasjidNabawi || mdHotel.distance || ''}
                                              </span>
                                              {mdHotel._id && (
                                                <button
                                                  onClick={() => {
                                                    setSelectedHotelForLocation(mdHotel);
                                                    setLocationModalOpen(true);
                                                  }}
                                                  className="cursor-pointer inline-flex items-center gap-1 mt-1.5 px-2.5 py-1 bg-[#e0effa] hover:bg-[#cde4f7] text-sky-800 font-bold text-[10px] rounded-md transition-colors"
                                                >
                                                  <HiOutlineMapPin className="text-xs" />
                                                  <span>Show Location</span>
                                                </button>
                                              )}
                                            </div>
                                          </div>
                                        </td>

                                        {/* 4. Sharing Price Column */}
                                        <td className="py-3 px-3 align-top text-center">
                                          <span className="font-extrabold text-slate-900 block text-xs">
                                            {formatPrice(pricing.sharingPrice)}
                                          </span>
                                          
                                        </td>

                                        {/* 5. Quad Price Column */}
                                        <td className="py-3 px-3 align-top text-center">
                                          <span className="font-extrabold text-slate-900 block text-xs">
                                            {formatPrice(pricing.quadPrice)}
                                          </span>
                                          
                                        </td>

                                        {/* 6. Triple Price Column */}
                                        <td className="py-3 px-3 align-top text-center">
                                          <span className="font-extrabold text-slate-900 block text-xs">
                                            {formatPrice(pricing.triplePrice)}
                                          </span>
                                          
                                        </td>

                                        {/* 7. Double Price Column */}
                                        <td className="py-3 px-3 align-top text-center">
                                          <span className="font-extrabold text-slate-900 block text-xs">
                                            {formatPrice(pricing.doublePrice)}
                                          </span>
                                          
                                        </td>

                                        {/* 8. Admin Package Actions */}
                                        <td className="py-3 px-3 align-top text-right">
                                          <div className="flex items-center justify-end gap-1">
                                            <button
                                              onClick={() => {
                                                setPackageForPricing(pkg);
                                                setPricingModalOpen(true);
                                              }}
                                              title="Update Pricing Independently"
                                              className="cursor-pointer p-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-md text-xs font-bold transition-colors"
                                            >
                                              <HiOutlineCurrencyDollar className="text-sm" />
                                            </button>
                                            <button
                                              onClick={() => {
                                                setSelectedGroupForPackage(group);
                                                setPackageToEdit(pkg);
                                                setCreatePackageModalOpen(true);
                                              }}
                                              title="Edit Package Details"
                                              className="cursor-pointer p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-md text-xs transition-colors"
                                            >
                                              <HiOutlinePencilSquare className="text-sm" />
                                            </button>
                                            <button
                                              onClick={() => handleDeletePackageClick(pkg)}
                                              title="Delete Package"
                                              className="cursor-pointer p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-md text-xs transition-colors"
                                            >
                                              <HiOutlineTrash className="text-sm" />
                                            </button>
                                          </div>
                                        </td>
                                      </tr>

                                      {/* Sub-row: Child & Infant Price */}
                                      <tr className="bg-slate-50/50 text-[11px] text-slate-700 border-b border-slate-200">
                                        <td colSpan={isSelectionMode ? 9 : 8} className="py-2 px-3">
                                          <span>
                                            Child Without Bed :{' '}
                                            <strong className="text-slate-900">
                                              {formatPrice(pricing.childWithoutBedPrice)}
                                            </strong>
                                            , Infant Price :{' '}
                                            <strong className="text-slate-900">
                                              {formatPrice(pricing.infantPrice)}
                                            </strong>
                                          </span>
                                        </td>
                                      </tr>
                                    </React.Fragment>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

      {/* ========================================================= */}
      {/* MODALS */}
      {/* ========================================================= */}
      {/* 1. Create / Edit Umrah Group Modal */}
      <CreateUmrahGroupModal
        isOpen={createGroupModalOpen}
        onClose={() => setCreateGroupModalOpen(false)}
        groupToEdit={groupToEdit}
      />

      {/* 2. Create / Edit Package Modal */}
      <CreatePackageModal
        isOpen={createPackageModalOpen}
        onClose={() => setCreatePackageModalOpen(false)}
        group={selectedGroupForPackage}
        packageToEdit={packageToEdit}
      />

      {/* 3. Dedicated Independent Pricing Modal */}
      <EditPackagePricingModal
        isOpen={pricingModalOpen}
        onClose={() => setPricingModalOpen(false)}
        packageItem={packageForPricing}
      />

      {/* 4. Hotel Location & Map Modal */}
      <HotelLocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        hotel={selectedHotelForLocation}
      />

      {/* 5. Manage Hotels Modal */}
      <ManageHotelsModal
        isOpen={hotelsModalOpen}
        onClose={() => setHotelsModalOpen(false)}
      />

      {/* 6. Manage Airlines Modal */}
      <ManageAirlinesModal
        isOpen={airlinesModalOpen}
        onClose={() => setAirlinesModalOpen(false)}
      />
    
      {/* 7. Cascade Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalState.isOpen}
        onClose={() =>
          !deleteModalState.isDeleting &&
          setDeleteModalState({ isOpen: false, type: null, item: null, isDeleting: false })
        }
        onConfirm={handleConfirmDelete}
        title={
          deleteModalState.type === 'group'
            ? 'Delete Umrah Group'
            : 'Delete Hotel Package'
        }
        itemTitle={
          deleteModalState.type === 'group'
            ? `${deleteModalState.item?.groupCode || ''} (${deleteModalState.item?.sector || ''})`
            : deleteModalState.item?.packageId
        }
        message={
          deleteModalState.type === 'group'
            ? `Are you sure you want to permanently delete Umrah group "${deleteModalState.item?.groupCode || ''}"? This will also delete all associated hotel packages.`
            : `Are you sure you want to delete package "${deleteModalState.item?.packageId || ''}"? This action cannot be undone.`
        }
        warningNote={
          deleteModalState.type === 'group'
            ? 'WARNING: All package tiers and pricing records linked to this group will also be permanently deleted.'
            : ''
        }
        isDeleting={deleteModalState.isDeleting}
      />

      {/* 8. Bulk CSV Import Modal */}
      <UmrahCSVImportModal
        isOpen={csvImportModalOpen}
        onClose={() => setCsvImportModalOpen(false)}
      />

      {/* 9. Bulk Delete Confirmation Modal */}
      <BulkDeleteConfirmModal
        isOpen={bulkDeleteModalOpen}
        onClose={() => !isBulkDeleting && setBulkDeleteModalOpen(false)}
        onConfirm={handleConfirmBulkDelete}
        selectedGroupsCount={selectedGroupIds.size}
        selectedPackagesCount={selectedPackageIds.size}
        selectedGroupsList={groups.filter((g) => selectedGroupIds.has(g._id))}
        isDeleting={isBulkDeleting}
      />
    </div>
  );
}
