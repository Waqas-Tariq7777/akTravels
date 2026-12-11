import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import {
  HiOutlineXMark,
  HiOutlineArrowDownTray,
  HiOutlineArrowUpTray,
  HiOutlineDocumentText,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
  HiOutlineTag,
  HiOutlineInformationCircle,
  HiOutlineTicket,
} from 'react-icons/hi2';
import { FaPlaneDeparture, FaPlaneArrival } from 'react-icons/fa6';
import { toast } from 'react-toastify';
import { useTicketStore } from '../../../store/useTicketStore';

export default function TicketCSVImportModal({ isOpen, onClose, onSuccess }) {
  const {
    downloadTicketCsvTemplate,
    previewTicketCsvImport,
    executeTicketCsvImport,
  } = useTicketStore();

  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Flow step: 1 = Upload, 2 = Preview, 3 = Complete
  const [step, setStep] = useState(1);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loadingImport, setLoadingImport] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);

  // Preview Data
  const [previewData, setPreviewData] = useState(null);
  const [activeTab, setActiveTab] = useState('valid'); // 'valid' | 'invalid'

  // Final Import Result
  const [importResult, setImportResult] = useState(null);

  if (!isOpen) return null;

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewData(null);
    setImportResult(null);
    setStep(1);
    setActiveTab('valid');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    if (loadingPreview || loadingImport) return;
    handleReset();
    onClose();
  };

  // 1. Download Template Handler
  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await downloadTicketCsvTemplate();
    } finally {
      setDownloadingTemplate(false);
    }
  };

  // 2. File Selection & Drag/Drop
  const validateAndSetFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please select a valid .csv file.');
      return;
    }
    if (file.size === 0) {
      toast.error('The selected CSV file is empty.');
      return;
    }
    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  // 3. Trigger Validation Preview
  const handleValidateFile = async () => {
    if (!selectedFile || loadingPreview) return;
    setLoadingPreview(true);
    try {
      const data = await previewTicketCsvImport(selectedFile);
      if (data) {
        setPreviewData(data);
        setStep(2);
        setActiveTab(data.validRecords?.length > 0 ? 'valid' : 'invalid');
      }
    } catch (err) {
      console.error('Ticket CSV Preview failed:', err);
    } finally {
      setLoadingPreview(false);
    }
  };

  // 4. Trigger Execution of Valid Records
  const handleImportValidRecords = async () => {
    if (!previewData?.validRecords || previewData.validRecords.length === 0 || loadingImport) {
      return;
    }
    setLoadingImport(true);
    try {
      const result = await executeTicketCsvImport(previewData.validRecords);
      setImportResult(result);
      setStep(3);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Ticket CSV Import execution failed:', err);
    } finally {
      setLoadingImport(false);
    }
  };

  const formatPrice = (val, currency = 'PKR') => {
    if (val === undefined || val === null || val === '') return `${currency} 0`;
    return `${currency} ${Number(val).toLocaleString('en-US')}`;
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-sky-700 to-blue-800 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/15 rounded-xl backdrop-blur-xs">
              <HiOutlineArrowUpTray className="text-xl text-sky-200" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                Bulk Import Flight Tickets via CSV
              </h2>
              <p className="text-[11px] sm:text-xs text-sky-100/90">
                Auto-match or create Main Categories, Route Subcategories, and One-Way / Two-Way Tickets
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={loadingPreview || loadingImport}
            className="cursor-pointer p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors disabled:opacity-40"
          >
            <HiOutlineXMark className="text-xl" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-center gap-4 sm:gap-8 text-xs font-bold flex-shrink-0">
          <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-sky-700' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step >= 1 ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              1
            </span>
            <span>Upload & Template</span>
          </div>
          <div className="h-px w-8 bg-slate-300" />
          <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-sky-700' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step >= 2 ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              2
            </span>
            <span>Validation Preview</span>
          </div>
          <div className="h-px w-8 bg-slate-300" />
          <div className={`flex items-center gap-1.5 ${step === 3 ? 'text-emerald-700' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 3 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              3
            </span>
            <span>Import Complete</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* ========================================================= */}
          {/* STEP 1: TEMPLATE DOWNLOAD & FILE UPLOAD                   */}
          {/* ========================================================= */}
          {step === 1 && (
            <div className="space-y-5">
              {/* Template Banner */}
              <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-sky-900">
                    <HiOutlineInformationCircle className="text-base text-sky-600 flex-shrink-0" />
                    <span>Step 1: Download Sample Ticket CSV Template</span>
                  </div>
                  <p className="text-xs text-sky-800/80 leading-relaxed max-w-2xl">
                    Includes all required column headers and ready-to-use examples for both{' '}
                    <strong>one-way</strong> and <strong>two-way</strong> group tickets. Existing
                    Categories and Subcategories are matched automatically; new ones are created on import.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  disabled={downloadingTemplate}
                  className="cursor-pointer flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
                >
                  {downloadingTemplate ? (
                    <HiOutlineArrowPath className="animate-spin text-sm" />
                  ) : (
                    <HiOutlineArrowDownTray className="text-sm" />
                  )}
                  <span>{downloadingTemplate ? 'Generating...' : 'Download CSV Template'}</span>
                </button>
              </div>

              {/* CSV Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  isDragging
                    ? 'border-sky-500 bg-sky-50/70'
                    : selectedFile
                    ? 'border-emerald-400 bg-emerald-50/30'
                    : 'border-slate-300 hover:border-sky-400 hover:bg-slate-50/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {selectedFile ? (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                      <HiOutlineDocumentText className="text-2xl" />
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-800">
                      {selectedFile.name}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {(selectedFile.size / 1024).toFixed(2)} KB • Ready for validation
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReset();
                      }}
                      className="cursor-pointer text-xs font-bold text-rose-600 hover:underline mt-1 inline-block"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                      <HiOutlineArrowUpTray className="text-2xl" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-700">
                      Drag & drop your Ticket CSV file here, or{' '}
                      <span className="text-sky-600 underline">browse</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      Supports standard RFC-4180 .csv files up to 10MB
                    </p>
                  </div>
                )}
              </div>

              {/* Validation & Format Rules Summary */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs text-slate-600 space-y-1.5">
                <span className="font-bold text-slate-700 block">
                  Ticket CSV Rules & Duplicate Protection:
                </span>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-500">
                  <li>
                    <strong>Categories & Subcategories:</strong> Existing Categories (matched by name)
                    and Subcategories (matched by category, route name, airline, and trip type) are reused;
                    missing ones are created automatically.
                  </li>
                  <li>
                    <strong>One-Way vs Two-Way:</strong> Set <code className="bg-slate-200/70 px-1 rounded">tripType</code> to{' '}
                    <code className="bg-slate-200/70 px-1 rounded">one-way</code> or{' '}
                    <code className="bg-slate-200/70 px-1 rounded">two-way</code>. Two-way rows must include{' '}
                    <code className="bg-slate-200/70 px-1 rounded">returnFlightNumber</code>,{' '}
                    <code className="bg-slate-200/70 px-1 rounded">returnDepartureAirport</code>,{' '}
                    <code className="bg-slate-200/70 px-1 rounded">returnDestinationAirport</code>,{' '}
                    <code className="bg-slate-200/70 px-1 rounded">returnDate</code>,{' '}
                    <code className="bg-slate-200/70 px-1 rounded">returnDepartureTime</code>, and{' '}
                    <code className="bg-slate-200/70 px-1 rounded">returnArrivalTime</code>.
                  </li>
                  <li>
                    <strong>Duplicate Detection:</strong> Identical tickets (same category, subcategory,
                    airline, trip type, flight number, and departure date) are blocked against both the
                    database and earlier rows in your CSV.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 2: VALIDATION PREVIEW (VALID VS INVALID RECORDS)     */}
          {/* ========================================================= */}
          {step === 2 && previewData && (
            <div className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="text-[11px] font-semibold text-slate-500 block">Total Rows</span>
                  <span className="text-xl font-black text-slate-800">
                    {previewData.summary.totalRows}
                  </span>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <span className="text-[11px] font-semibold text-emerald-700 block">Valid Tickets</span>
                  <span className="text-xl font-black text-emerald-700">
                    {previewData.summary.validCount}
                  </span>
                </div>

                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
                  <span className="text-[11px] font-semibold text-rose-700 block">Invalid / Duplicates</span>
                  <span className="text-xl font-black text-rose-700">
                    {previewData.summary.invalidCount}
                  </span>
                </div>

                <div className="bg-sky-50 border border-sky-200 rounded-xl p-3">
                  <span className="text-[11px] font-semibold text-sky-700 block">Categories</span>
                  <span className="text-sm font-black text-sky-800 block mt-1">
                    {previewData.summary.newCategoriesCount} New / {previewData.summary.existingCategoriesCount} Existing
                  </span>
                </div>

                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                  <span className="text-[11px] font-semibold text-indigo-700 block">Subcategories</span>
                  <span className="text-sm font-black text-indigo-800 block mt-1">
                    {previewData.summary.newSubcategoriesCount} New / {previewData.summary.existingSubcategoriesCount} Existing
                  </span>
                </div>
              </div>

              {/* Filter Tabs: Valid vs Invalid */}
              <div className="flex items-center gap-2 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveTab('valid')}
                  className={`cursor-pointer px-4 py-2 text-xs font-extrabold border-b-2 transition-colors flex items-center gap-1.5 ${
                    activeTab === 'valid'
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <HiOutlineCheckCircle className="text-sm" />
                  <span>Valid Records ({previewData.validRecords.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('invalid')}
                  className={`cursor-pointer px-4 py-2 text-xs font-extrabold border-b-2 transition-colors flex items-center gap-1.5 ${
                    activeTab === 'invalid'
                      ? 'border-rose-600 text-rose-700'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <HiOutlineExclamationTriangle className="text-sm" />
                  <span>Invalid & Duplicates ({previewData.invalidRecords.length})</span>
                </button>
              </div>

              {/* Tab Content: Valid Records Table */}
              {activeTab === 'valid' && (
                <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-[340px]">
                  {previewData.validRecords.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No valid records found in this CSV. Check the "Invalid & Duplicates" tab to fix errors.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-100 text-slate-700 font-extrabold sticky top-0 z-10">
                        <tr>
                          <th className="py-2.5 px-3">Row</th>
                          <th className="py-2.5 px-3">Main Category</th>
                          <th className="py-2.5 px-3">Subcategory & Airline</th>
                          <th className="py-2.5 px-3">Trip Type</th>
                          <th className="py-2.5 px-3">Flight & Route</th>
                          <th className="py-2.5 px-3">Schedule</th>
                          <th className="py-2.5 px-3 text-right">Fare & Seats</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {previewData.validRecords.map((rec, idx) => (
                          <tr key={idx} className="hover:bg-emerald-50/30">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-500">
                              #{rec.rowNumber}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="font-bold text-slate-800 block">
                                {rec.categoryName}
                              </span>
                              <span
                                className={`inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                  rec.categoryStatus === 'existing'
                                    ? 'bg-sky-100 text-sky-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {rec.categoryStatus === 'existing' ? 'Existing Category' : 'New Category'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="font-bold text-slate-800 block">
                                {rec.subcategoryName}
                              </span>
                              <span className="text-[11px] text-slate-500 block">
                                {rec.airlineName}
                              </span>
                              <span
                                className={`inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                  rec.subcategoryStatus === 'existing'
                                    ? 'bg-sky-100 text-sky-700'
                                    : 'bg-indigo-100 text-indigo-700'
                                }`}
                              >
                                {rec.subcategoryStatus === 'existing' ? 'Existing Subcategory' : 'New Subcategory'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                  rec.tripType === 'two-way'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-sky-100 text-sky-800'
                                }`}
                              >
                                {rec.tripType}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-[11px] space-y-0.5">
                              <div className="flex items-center gap-1 font-bold text-slate-800">
                                <FaPlaneDeparture className="text-sky-600 text-[10px]" />
                                <span>
                                  {rec.flightNumber} ({rec.departureAirport} → {rec.destinationAirport})
                                </span>
                              </div>
                              {rec.tripType === 'two-way' && (
                                <div className="flex items-center gap-1 font-semibold text-amber-700">
                                  <FaPlaneArrival className="text-amber-600 text-[10px]" />
                                  <span>
                                    {rec.returnFlightNumber} ({rec.returnDepartureAirport} → {rec.returnDestinationAirport})
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-slate-600 space-y-0.5">
                              <div>
                                <span className="font-semibold text-slate-800">{rec.departureDate}</span>{' '}
                                ({rec.departureTime} - {rec.arrivalTime})
                              </div>
                              {rec.tripType === 'two-way' && (
                                <div className="text-amber-700">
                                  Ret: <span className="font-semibold">{rec.returnDate}</span>{' '}
                                  ({rec.returnDepartureTime} - {rec.returnArrivalTime})
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <span className="font-extrabold text-emerald-700 block">
                                {formatPrice(rec.price, rec.currency)}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {rec.availableSeats} seats • {rec.baggage}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* Tab Content: Invalid Records List */}
              {activeTab === 'invalid' && (
                <div className="border border-rose-200 rounded-xl overflow-y-auto max-h-[340px] divide-y divide-rose-100 bg-rose-50/20">
                  {previewData.invalidRecords.length === 0 ? (
                    <div className="p-8 text-center text-xs text-emerald-700 font-bold">
                      All rows passed validation! Zero errors or duplicates found.
                    </div>
                  ) : (
                    previewData.invalidRecords.map((rec, idx) => (
                      <div key={idx} className="p-3.5 space-y-1.5 hover:bg-rose-50/40">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono font-bold text-[11px]">
                              Row #{rec.rowNumber}
                            </span>
                            <span className="font-bold text-slate-800">
                              {rec.categoryName} / {rec.subcategoryName}
                            </span>
                            <span className="text-slate-500">
                              ({rec.airlineName} • {rec.tripType} • {rec.flightNumber} • {rec.departureDate})
                            </span>
                          </div>
                          <span className="text-[11px] font-bold text-rose-700">
                            {rec.errors.length} Error{rec.errors.length > 1 ? 's' : ''}
                          </span>
                        </div>
                        <ul className="list-disc list-inside space-y-0.5 text-xs text-rose-800 pl-1">
                          {rec.errors.map((errMsg, eIdx) => (
                            <li key={eIdx}>{errMsg}</li>
                          ))}
                        </ul>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 3: IMPORT SUMMARY & RESULTS                          */}
          {/* ========================================================= */}
          {step === 3 && importResult && (
            <div className="py-6 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <HiOutlineCheckCircle className="text-4xl" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-800">
                  Ticket CSV Import Completed!
                </h3>
                <p className="text-xs text-slate-500">
                  All valid categories, subcategories, and ticket records have been saved to the database.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <HiOutlineTicket className="text-xl text-emerald-600 mx-auto mb-1" />
                  <span className="text-2xl font-black text-emerald-700 block">
                    {importResult.createdTicketsCount}
                  </span>
                  <span className="text-xs font-bold text-emerald-800">
                    Tickets Imported
                  </span>
                </div>

                <div className="bg-sky-50 border border-sky-200 rounded-xl p-4">
                  <HiOutlineTag className="text-xl text-sky-600 mx-auto mb-1" />
                  <span className="text-lg font-black text-sky-700 block">
                    {importResult.createdCategoriesCount} New / {importResult.reusedCategoriesCount} Existing
                  </span>
                  <span className="text-xs font-bold text-sky-800">
                    Main Categories
                  </span>
                </div>

                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                  <FaPlaneDeparture className="text-xl text-indigo-600 mx-auto mb-1" />
                  <span className="text-lg font-black text-indigo-700 block">
                    {importResult.createdSubcategoriesCount} New / {importResult.reusedSubcategoriesCount} Existing
                  </span>
                  <span className="text-xs font-bold text-indigo-800">
                    Route Subcategories
                  </span>
                </div>
              </div>

              {importResult.skippedDuplicatesCount > 0 && (
                <div className="max-w-2xl mx-auto bg-amber-50 border border-amber-200 rounded-xl p-3 text-left text-xs text-amber-800">
                  <strong className="block mb-1">
                    Skipped {importResult.skippedDuplicatesCount} duplicate ticket(s) already in database:
                  </strong>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {importResult.skippedDuplicates.map((d, idx) => (
                      <li key={idx}>
                        Row #{d.rowNumber}: {d.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 flex-shrink-0">
          {step === 1 && (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/70 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedFile || loadingPreview}
                onClick={handleValidateFile}
                className="cursor-pointer inline-flex items-center gap-2 px-5 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                {loadingPreview ? (
                  <>
                    <HiOutlineArrowPath className="animate-spin text-sm" />
                    <span>Validating CSV...</span>
                  </>
                ) : (
                  <span>Validate & Preview</span>
                )}
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={handleReset}
                disabled={loadingImport}
                className="cursor-pointer px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/70 rounded-lg transition-colors disabled:opacity-50"
              >
                Upload Different File
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={loadingImport}
                  className="cursor-pointer px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/70 rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={
                    !previewData?.validRecords ||
                    previewData.validRecords.length === 0 ||
                    loadingImport
                  }
                  onClick={handleImportValidRecords}
                  className="cursor-pointer inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                >
                  {loadingImport ? (
                    <>
                      <HiOutlineArrowPath className="animate-spin text-sm" />
                      <span>Importing Tickets...</span>
                    </>
                  ) : (
                    <span>
                      Import {previewData?.validRecords?.length || 0} Valid Ticket
                      {previewData?.validRecords?.length === 1 ? '' : 's'}
                    </span>
                  )}
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="w-full flex justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer px-6 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
