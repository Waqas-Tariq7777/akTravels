import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineXMark,
  HiOutlineArrowDownTray,
  HiOutlineArrowUpTray,
  HiOutlineDocumentText,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
  HiOutlineTag,
  HiOutlineBuildingOffice2,
  HiOutlineInformationCircle,
} from 'react-icons/hi2';
import { FaPlane, FaKaaba, FaMosque } from 'react-icons/fa6';
import { useUmrahStore } from '../../../store/useUmrahStore';

export default function UmrahCSVImportModal({ isOpen, onClose }) {
  const { downloadCsvTemplate, previewCsvImport, executeCsvImport } = useUmrahStore();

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
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  // 1. Download Template Handler
  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await downloadCsvTemplate();
    } finally {
      setDownloadingTemplate(false);
    }
  };

  // 2. File Selection & Drag/Drop
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        alert('Please select a valid .csv file.');
        return;
      }
      setSelectedFile(file);
    }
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
    if (file) {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        alert('Please drop a valid .csv file.');
        return;
      }
      setSelectedFile(file);
    }
  };

  // 3. Trigger Validation Preview
  const handleValidateFile = async () => {
    if (!selectedFile) return;
    setLoadingPreview(true);
    try {
      const data = await previewCsvImport(selectedFile);
      if (data) {
        setPreviewData(data);
        setStep(2);
        // Default to valid tab if valid records exist, otherwise invalid tab
        setActiveTab(data.validRecords?.length > 0 ? 'valid' : 'invalid');
      }
    } catch (err) {
      console.error('CSV Preview failed:', err);
    } finally {
      setLoadingPreview(false);
    }
  };

  // 4. Trigger Execution of Valid Records
  const handleImportValidRecords = async () => {
    if (!previewData?.validRecords || previewData.validRecords.length === 0) return;
    setLoadingImport(true);
    try {
      const result = await executeCsvImport(previewData.validRecords);
      if (result) {
        setImportResult(result);
        setStep(3);
      }
    } catch (err) {
      console.error('Import execution failed:', err);
    } finally {
      setLoadingImport(false);
    }
  };

  const formatPrice = (val) => {
    if (val === undefined || val === null || isNaN(val)) return 'PKR 0';
    return `PKR ${Number(val).toLocaleString('en-PK')}`;
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center text-xl shadow-2xs">
              <HiOutlineDocumentText />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Bulk CSV Import</span>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 border border-sky-200">
                  Umrah Packages
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Import Umrah Groups and Hotel Subpackages in bulk using spreadsheets.
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <HiOutlineXMark className="text-xl" />
          </button>
        </div>

        {/* Step Progress Pills */}
        <div className="px-5 py-2.5 bg-slate-100/60 border-b border-slate-200/60 flex items-center justify-between text-xs font-bold text-slate-500">
          <div className="flex items-center gap-2 sm:gap-6">
            <span className={`flex items-center gap-1.5 ${step === 1 ? 'text-sky-600 font-extrabold' : step > 1 ? 'text-emerald-600' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${step === 1 ? 'bg-sky-600 text-white' : step > 1 ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
                1
              </span>
              <span>Upload CSV</span>
            </span>

            <span className="text-slate-300 hidden sm:inline">→</span>

            <span className={`flex items-center gap-1.5 ${step === 2 ? 'text-sky-600 font-extrabold' : step > 2 ? 'text-emerald-600' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${step === 2 ? 'bg-sky-600 text-white' : step > 2 ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
                2
              </span>
              <span>Validation Preview</span>
            </span>

            <span className="text-slate-300 hidden sm:inline">→</span>

            <span className={`flex items-center gap-1.5 ${step === 3 ? 'text-emerald-600 font-extrabold' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${step === 3 ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
                3
              </span>
              <span>Import Summary</span>
            </span>
          </div>

          {step === 2 && (
            <button
              onClick={() => setStep(1)}
              className="cursor-pointer text-xs font-bold text-slate-600 hover:text-sky-600 underline"
            >
              Choose different file
            </button>
          )}
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          
          {/* ========================================================= */}
          {/* STEP 1: UPLOAD & TEMPLATE DOWNLOAD                       */}
          {/* ========================================================= */}
          {step === 1 && (
            <div className="space-y-5">
              
              {/* Template Download Card */}
              <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl mt-0.5">📥</span>
                  <div>
                    <h4 className="text-sm font-bold text-sky-950">
                      Need the standard column format?
                    </h4>
                    <p className="text-xs text-sky-800/80 mt-0.5">
                      Download the official sample CSV template with active airlines and hotels directly from your database.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  disabled={downloadingTemplate}
                  className="cursor-pointer inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs transition-colors whitespace-nowrap flex-shrink-0 disabled:opacity-50"
                >
                  <HiOutlineArrowDownTray className={`text-sm ${downloadingTemplate ? 'animate-bounce' : ''}`} />
                  <span>{downloadingTemplate ? 'Downloading...' : 'Download Sample CSV'}</span>
                </button>
              </div>

              {/* Drag and Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  isDragging
                    ? 'border-sky-500 bg-sky-50/60'
                    : selectedFile
                    ? 'border-emerald-400 bg-emerald-50/20'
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

                <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-2xl text-slate-500 mb-3">
                  {selectedFile ? '📄' : <HiOutlineArrowUpTray />}
                </div>

                {selectedFile ? (
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block mb-0.5">
                      File Ready for Validation
                    </span>
                    <h4 className="text-base font-black text-slate-800 truncate max-w-md mx-auto">
                      {selectedFile.name}
                    </h4>
                    <span className="text-xs text-slate-500 font-mono mt-1 block">
                      {(selectedFile.size / 1024).toFixed(1)} KB • CSV File
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="cursor-pointer text-xs font-bold text-rose-600 hover:underline mt-2 inline-block"
                    >
                      Remove and choose another
                    </button>
                  </div>
                ) : (
                  <div>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-800">
                      Click to upload or drag & drop your CSV file here
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Supports standard CSV formatted files containing Umrah groups and hotel package tiers.
                    </p>
                  </div>
                )}
              </div>

              {/* CSV Rules & Quick Instructions */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2">
                <h5 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <HiOutlineInformationCircle className="text-sm text-sky-600" />
                  <span>Important Formatting Guidelines:</span>
                </h5>
                <ul className="text-xs text-slate-600 space-y-1 list-disc pl-5">
                  <li>
                    <strong>Umrah Group Code:</strong> Multiple rows with the same <code className="bg-slate-200 px-1 py-0.2 rounded text-[11px] font-mono">groupCode</code> will be grouped under the same Main Package.
                  </li>
                  <li>
                    <strong>Hotels:</strong> <code className="bg-slate-200 px-1 py-0.2 rounded text-[11px] font-mono">makkahHotel</code> and <code className="bg-slate-200 px-1 py-0.2 rounded text-[11px] font-mono">madinahHotel</code> names must match existing hotels in your database.
                  </li>
                  <li>
                    <strong>Pricing:</strong> <code className="bg-slate-200 px-1 py-0.2 rounded text-[11px] font-mono">sharingPrice</code>, <code className="bg-slate-200 px-1 py-0.2 rounded text-[11px] font-mono">quadPrice</code>, <code className="bg-slate-200 px-1 py-0.2 rounded text-[11px] font-mono">triplePrice</code>, and <code className="bg-slate-200 px-1 py-0.2 rounded text-[11px] font-mono">doublePrice</code> must be numeric amounts in PKR.
                  </li>
                  <li>
                    <strong>Duplicate Protection:</strong> Package IDs already present in the database or duplicated within the file will be flagged and prevented.
                  </li>
                </ul>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 2: PREVIEW & VALIDATION RESULTS                     */}
          {/* ========================================================= */}
          {step === 2 && previewData && (
            <div className="space-y-4">
              
              {/* Summary Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Total Rows
                  </span>
                  <span className="text-xl font-black text-slate-800">
                    {previewData.summary.totalRows}
                  </span>
                </div>

                <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                    Valid Records
                  </span>
                  <span className="text-xl font-black text-emerald-700">
                    {previewData.summary.validCount}
                  </span>
                </div>

                <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-200 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
                    Invalid Records
                  </span>
                  <span className="text-xl font-black text-rose-700">
                    {previewData.summary.invalidCount}
                  </span>
                </div>

                <div className="bg-sky-50/70 p-3 rounded-xl border border-sky-200 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 block">
                    Groups Impacted
                  </span>
                  <span className="text-xl font-black text-sky-700">
                    {previewData.summary.uniqueGroupsCount}
                    <span className="text-[10px] text-sky-600 block font-normal">
                      ({previewData.summary.newGroupsCount} New, {previewData.summary.existingGroupsCount} Existing)
                    </span>
                  </span>
                </div>
              </div>

              {/* Tabs Switcher: Valid vs Invalid */}
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('valid')}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                    activeTab === 'valid'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <HiOutlineCheckCircle className="text-sm" />
                  <span>Valid Records Ready ({previewData.validRecords?.length || 0})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('invalid')}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                    activeTab === 'invalid'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <HiOutlineExclamationTriangle className="text-sm" />
                  <span>Invalid Rows ({previewData.invalidRecords?.length || 0})</span>
                </button>
              </div>

              {/* Tab 1: Valid Records Table */}
              {activeTab === 'valid' && (
                <div className="space-y-3">
                  {previewData.validRecords?.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500 text-xs">
                      No valid records found in the uploaded CSV. Please check the invalid rows tab to view and correct errors.
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 font-extrabold border-b border-slate-200">
                            <th className="py-2.5 px-3">Row</th>
                            <th className="py-2.5 px-3 min-w-[120px]">Group Code</th>
                            <th className="py-2.5 px-3 min-w-[140px]">Package ID</th>
                            <th className="py-2.5 px-3 min-w-[180px]">Hotels</th>
                            <th className="py-2.5 px-3 text-center min-w-[80px]">Nights</th>
                            <th className="py-2.5 px-3 text-right min-w-[100px]">Sharing</th>
                            <th className="py-2.5 px-3 text-right min-w-[100px]">Quad</th>
                            <th className="py-2.5 px-3 text-right min-w-[100px]">Triple</th>
                            <th className="py-2.5 px-3 text-right min-w-[100px]">Double</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {previewData.validRecords.map((r, idx) => {
                            const sub = r.subpackage;
                            return (
                              <tr key={idx} className="hover:bg-slate-50/60">
                                <td className="py-2 px-3 font-mono text-slate-400 font-bold">
                                  #{r.rowNumber}
                                </td>
                                <td className="py-2 px-3">
                                  <span className="font-extrabold text-slate-800 font-mono block">
                                    {r.groupCode}
                                  </span>
                                  <span className={`inline-block text-[9px] font-extrabold px-1.5 py-0.2 rounded mt-0.5 ${
                                    r.isNewGroup ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'
                                  }`}>
                                    {r.isNewGroup ? 'New Group' : 'Existing Group'}
                                  </span>
                                </td>
                                <td className="py-2 px-3">
                                  <span className="font-bold text-slate-900 font-mono block">
                                    {sub.packageId}
                                  </span>
                                  <span className="text-[10px] text-slate-500 truncate block">
                                    {sub.packageName}
                                  </span>
                                </td>
                                <td className="py-2 px-3">
                                  <span className="text-[11px] text-slate-700 block truncate font-medium">
                                    🕋 {sub.makkahHotelName}
                                  </span>
                                  <span className="text-[11px] text-slate-700 block truncate font-medium mt-0.5">
                                    🕌 {sub.madinahHotelName}
                                  </span>
                                </td>
                                <td className="py-2 px-3 text-center font-bold text-slate-700">
                                  {sub.totalDuration}N
                                  <span className="text-[10px] text-slate-400 block font-normal">
                                    {sub.totalMakkahNights}M + {sub.totalMadinahNights}MD
                                  </span>
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-bold text-sky-700">
                                  {formatPrice(sub.sharingPrice)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-slate-700">
                                  {formatPrice(sub.quadPrice)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-slate-700">
                                  {formatPrice(sub.triplePrice)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-slate-700">
                                  {formatPrice(sub.doublePrice)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Invalid Records Table */}
              {activeTab === 'invalid' && (
                <div className="space-y-3">
                  {previewData.invalidRecords?.length === 0 ? (
                    <div className="p-8 text-center bg-emerald-50/50 rounded-xl border border-emerald-200 text-emerald-700 text-xs font-bold">
                      🎉 Perfect! Zero errors found. All records in this file are 100% valid.
                    </div>
                  ) : (
                    <div className="border border-rose-200 rounded-xl overflow-x-auto shadow-2xs bg-rose-50/20">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-rose-100/60 text-rose-900 font-extrabold border-b border-rose-200">
                            <th className="py-2.5 px-3 min-w-[70px]">Row</th>
                            <th className="py-2.5 px-3 min-w-[120px]">Group Code</th>
                            <th className="py-2.5 px-3 min-w-[130px]">Package ID</th>
                            <th className="py-2.5 px-3">Validation Failures & Causes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-rose-100">
                          {previewData.invalidRecords.map((r, idx) => (
                            <tr key={idx} className="hover:bg-rose-50/40">
                              <td className="py-2 px-3 font-mono font-bold text-rose-700">
                                #{r.rowNumber}
                              </td>
                              <td className="py-2 px-3 font-mono font-bold text-slate-800">
                                {r.groupCode}
                              </td>
                              <td className="py-2 px-3 font-mono text-slate-700">
                                {r.packageId}
                              </td>
                              <td className="py-2 px-3">
                                <ul className="space-y-1">
                                  {r.errors.map((err, errIdx) => (
                                    <li
                                      key={errIdx}
                                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded-md mr-1.5 mb-1"
                                    >
                                      <span>•</span>
                                      <span>{err}</span>
                                    </li>
                                  ))}
                                </ul>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 3: SUCCESS & IMPORT SUMMARY                          */}
          {/* ========================================================= */}
          {step === 3 && importResult && (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto shadow-sm">
                <HiOutlineCheckCircle />
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Import Completed Successfully!
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  The database has been updated with the imported packages and recalculated pricing.
                </p>
              </div>

              {/* Stats Result Box */}
              <div className="max-w-md mx-auto grid grid-cols-2 gap-3 pt-2">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Groups Created / Updated
                  </span>
                  <span className="text-2xl font-black text-slate-800">
                    {importResult.importedGroupsCount || 0}
                  </span>
                </div>

                <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                    Subpackages Imported
                  </span>
                  <span className="text-2xl font-black text-emerald-700">
                    {importResult.importedPackagesCount || 0}
                  </span>
                </div>
              </div>

              {importResult.skippedCount > 0 && (
                <p className="text-xs text-amber-700 font-semibold bg-amber-50 p-2 rounded-lg max-w-md mx-auto border border-amber-200">
                  Notice: {importResult.skippedCount} duplicate package ID(s) were safely skipped.
                </p>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div>
            {step === 2 && previewData?.summary.invalidCount > 0 && (
              <span className="text-xs text-amber-700 font-semibold flex items-center gap-1">
                <HiOutlineExclamationTriangle className="text-sm" />
                <span>
                  {previewData.summary.invalidCount} invalid row(s) will be excluded.
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step === 1 && (
              <>
                <button
                  type="button"
                  onClick={handleClose}
                  className="cursor-pointer px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleValidateFile}
                  disabled={!selectedFile || loadingPreview}
                  className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
                >
                  {loadingPreview && <HiOutlineArrowPath className="animate-spin text-sm" />}
                  <span>{loadingPreview ? 'Validating File...' : 'Validate & Preview'}</span>
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="cursor-pointer px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleImportValidRecords}
                  disabled={!previewData?.validRecords?.length || loadingImport}
                  className="cursor-pointer inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
                >
                  {loadingImport && <HiOutlineArrowPath className="animate-spin text-sm" />}
                  <span>
                    {loadingImport
                      ? 'Importing Records...'
                      : `Import ${previewData?.validRecords?.length || 0} Valid Record(s)`}
                  </span>
                </button>
              </>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                Done & View Packages
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}

