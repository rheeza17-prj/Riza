/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, LogEntry } from '../types';
import { 
  FileSpreadsheet, Plus, Edit2, Trash2, LogOut, Search, Filter, 
  Settings, UserCheck, Calendar, BookOpen, AlertCircle, FileText, CheckCircle
} from 'lucide-react';
import { formatIndonesianDate, getIndonesianMonth, INDONESIAN_MONTHS, getLocalDateString } from '../utils/dateHelper';
import { exportSingleUserToExcel } from '../utils/excelExport';

interface DashboardAnggotaProps {
  currentUser: User;
  logs: LogEntry[];
  onLogout: () => void;
  onUpdateProfile: (updatedUser: User) => void;
  onAddLog: (newLog: LogEntry) => void;
  onEditLog: (updatedLog: LogEntry) => void;
  onDeleteLog: (logId: string) => void;
  appLogo?: string;
}

export default function DashboardAnggota({
  currentUser,
  logs,
  onLogout,
  onUpdateProfile,
  onAddLog,
  onEditLog,
  onDeleteLog,
  appLogo
}: DashboardAnggotaProps) {
  
  // Filter and Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('Semua');

  // Modal States
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<LogEntry | null>(null);

  // Form States for Log Add/Edit
  const [formDate, setFormDate] = useState(getLocalDateString());
  const [formHariTanggal, setFormHariTanggal] = useState(formatIndonesianDate(getLocalDateString()));
  const [formBulan, setFormBulan] = useState(getIndonesianMonth(getLocalDateString()));
  const [formUraian, setFormUraian] = useState('');
  const [formKeterangan, setFormKeterangan] = useState('Terlaksana dengan baik');
  const [isCustomDateFields, setIsCustomDateFields] = useState(false);

  // Profile Form States
  const [profileName, setProfileName] = useState(currentUser.name);
  const [profileJabatan, setProfileJabatan] = useState(currentUser.jabatan);

  // Filter logs belonging to current user
  const userLogs = logs.filter(log => log.userId === currentUser.id);

  // Apply search & month filters
  const filteredLogs = userLogs.filter(log => {
    const matchesSearch = log.uraian.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (log.keterangan && log.keterangan.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesMonth = selectedMonth === 'Semua' || log.bulan === selectedMonth;
    return matchesSearch && matchesMonth;
  });

  // Automatically update suggested Hari/Tanggal and Bulan when formDate changes
  const handleDateChange = (dateVal: string) => {
    setFormDate(dateVal);
    if (!isCustomDateFields) {
      setFormHariTanggal(formatIndonesianDate(dateVal));
      setFormBulan(getIndonesianMonth(dateVal));
    }
  };

  // Open Add Modal
  const openAddModal = () => {
    setEditingLog(null);
    const today = getLocalDateString();
    setFormDate(today);
    setFormHariTanggal(formatIndonesianDate(today));
    setFormBulan(getIndonesianMonth(today));
    setFormUraian('');
    setFormKeterangan('Terlaksana dengan baik');
    setIsCustomDateFields(false);
    setIsLogModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (log: LogEntry) => {
    setEditingLog(log);
    setFormDate(log.date);
    setFormHariTanggal(log.hariTanggal);
    setFormBulan(log.bulan);
    setFormUraian(log.uraian);
    setFormKeterangan(log.keterangan);
    setIsCustomDateFields(true); // default to custom so it retains exactly what was saved
    setIsLogModalOpen(true);
  };

  // Save Log Entry
  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUraian.trim()) return;

    if (editingLog) {
      // Edit
      const updatedLog: LogEntry = {
        ...editingLog,
        date: formDate,
        hariTanggal: formHariTanggal.trim(),
        bulan: formBulan.trim(),
        uraian: formUraian.trim(),
        keterangan: formKeterangan.trim(),
        userName: currentUser.name, // ensure latest names are used
        userJabatan: currentUser.jabatan
      };
      onEditLog(updatedLog);
    } else {
      // Create new
      const newLog: LogEntry = {
        id: `log-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        userJabatan: currentUser.jabatan,
        date: formDate,
        hariTanggal: formHariTanggal.trim(),
        bulan: formBulan.trim(),
        uraian: formUraian.trim(),
        keterangan: formKeterangan.trim(),
        createdAt: new Date().toISOString()
      };
      onAddLog(newLog);
    }

    setIsLogModalOpen(false);
  };

  // Save Profile Changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileJabatan.trim()) return;

    onUpdateProfile({
      ...currentUser,
      name: profileName.trim(),
      jabatan: profileJabatan.trim()
    });
    setIsProfileModalOpen(false);
  };

  // Trigger Excel download
  const handleDownloadExcel = () => {
    exportSingleUserToExcel(currentUser.name, currentUser.jabatan, userLogs);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="dashboard-anggota">
      {/* Upper Navigation Bar */}
      <nav className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-40" id="nav-anggota">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              {appLogo ? (
                <div className="relative h-10 w-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 shadow-md overflow-hidden">
                  <img src={appLogo} alt="Logo" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                </div>
              ) : (
                <div className="relative h-10 w-10 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center text-white border border-emerald-400/40 shadow-md">
                  <FileSpreadsheet className="h-6 w-6" />
                  <div className="absolute -bottom-1 -right-1 bg-blue-600 text-[6px] font-black px-1 py-0.5 rounded border border-white shadow-xs">
                    MRD
                  </div>
                </div>
              )}
              <div>
                <span className="font-bold text-base text-slate-800 tracking-tight block leading-tight">Laporan Kegiatan</span>
                <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full font-semibold border border-emerald-200">
                  Role: Anggota
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setProfileName(currentUser.name);
                  setProfileJabatan(currentUser.jabatan);
                  setIsProfileModalOpen(true);
                }}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors flex items-center gap-2 text-sm font-medium"
                title="Edit Profil & Jabatan"
                id="edit-profile-btn"
              >
                <Settings className="h-4 w-4 text-slate-400" />
                <span className="hidden sm:inline">Pengaturan Profil</span>
              </button>

              <div className="h-4 w-px bg-slate-200 mx-1"></div>

              <button
                onClick={onLogout}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 text-sm font-semibold"
                id="logout-btn"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* User Card / Template Preview Header */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative overflow-hidden" id="anggota-profile-header">
          {/* Decorative green accents */}
          <div className="absolute right-0 top-0 h-24 w-24 bg-emerald-500/5 rounded-full blur-2xl"></div>
          <div className="absolute left-1/3 bottom-0 h-16 w-16 bg-blue-500/5 rounded-full blur-xl"></div>

          <div className="sm:flex justify-between items-start gap-4">
            <div className="flex items-start gap-4">
              {currentUser.photo ? (
                <div className="h-14 w-14 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-white shadow-xs">
                  <img src={currentUser.photo} alt={currentUser.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                </div>
              ) : (
                <div className="h-14 w-14 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center shrink-0">
                  <UserCheck className="h-8 w-8 text-emerald-600" />
                </div>
              )}
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Identitas Laporan</div>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{currentUser.name}</h1>
                <p className="text-sm text-slate-500 flex items-center gap-1.5">
                  <span className="font-semibold text-slate-700">Jabatan:</span>
                  <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md text-xs font-medium border border-slate-200">{currentUser.jabatan}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 sm:mt-0 flex flex-wrap gap-2.5">
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-sm font-semibold cursor-pointer shadow-sm transition-all"
                id="add-log-btn"
              >
                <Plus className="h-4 w-4" />
                Tambah Kegiatan
              </button>

              <button
                onClick={handleDownloadExcel}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold cursor-pointer shadow-sm transition-all border border-emerald-500"
                id="export-excel-btn"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Unduh Excel (.xlsx)
              </button>
            </div>
          </div>
        </div>

        {/* Stats Dashboard Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="anggota-stats-row">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
            <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center shrink-0 border border-emerald-100">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Total Kegiatan</span>
              <span className="text-xl font-bold text-slate-800">{userLogs.length} Entri</span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center shrink-0 border border-blue-100">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Bulan Terkini</span>
              <span className="text-xl font-bold text-slate-800">
                {userLogs.length > 0 ? userLogs[userLogs.length - 1].bulan : '-'}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
            <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center shrink-0 border border-amber-100">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Template Output</span>
              <span className="text-sm font-semibold text-slate-700 block">Sesuai PDF Terlampir</span>
            </div>
          </div>
        </div>

        {/* Table Filter and Search Header */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="anggota-logs-card">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
              Daftar Uraian Kegiatan Anda
            </h3>

            <div className="flex flex-wrap items-center gap-3">
              {/* Filter Bulan */}
              <div className="relative shrink-0">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Filter className="h-4 w-4" />
                </span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                >
                  <option value="Semua">Semua Bulan</option>
                  {INDONESIAN_MONTHS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Search Field */}
              <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Cari uraian..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-2 w-full bg-white border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          {/* Activity Log Spreadsheet Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm" id="anggota-logs-table">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-3.5 w-16 text-center border-r border-slate-100">No</th>
                  <th scope="col" className="px-6 py-3.5 w-48 border-r border-slate-100">Hari/Tanggal</th>
                  <th scope="col" className="px-6 py-3.5 w-32 border-r border-slate-100">Bulan</th>
                  <th scope="col" className="px-6 py-3.5 border-r border-slate-100">Uraian Kegiatan</th>
                  <th scope="col" className="px-6 py-3.5 w-64 border-r border-slate-100">Keterangan</th>
                  <th scope="col" className="px-6 py-3.5 w-24 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <AlertCircle className="h-8 w-8 text-slate-300" />
                        <p className="text-sm font-medium text-slate-500">Tidak ada data kegiatan ditemukan</p>
                        <p className="text-xs text-slate-400">Klik &quot;Tambah Kegiatan&quot; di atas untuk mencatat entri pertama Anda.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log, index) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-center font-semibold text-slate-500 border-r border-slate-100">{index + 1}</td>
                      <td className="px-6 py-4 font-semibold text-slate-700 border-r border-slate-100">{log.hariTanggal}</td>
                      <td className="px-6 py-4 text-slate-600 border-r border-slate-100">{log.bulan}</td>
                      <td className="px-6 py-4 text-slate-700 border-r border-slate-100 whitespace-pre-wrap leading-relaxed">{log.uraian}</td>
                      <td className="px-6 py-4 border-r border-slate-100">
                        {log.keterangan ? (
                          <span className="text-slate-600 bg-slate-100 px-2 py-1 rounded text-xs inline-block border border-slate-200">
                            {log.keterangan}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic text-xs">Ex : Terlaksana dengan baik</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(log)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                            title="Ubah Uraian"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin menghapus catatan kegiatan ini?')) {
                                onDeleteLog(log.id);
                              }
                            }}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            title="Hapus Catatan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Credit Footer */}
      <footer className="text-center py-6 border-t border-slate-100 text-xs font-semibold text-slate-400 bg-white mt-auto" id="anggota-footer-credit">
        Sistem Laporan Kegiatan • Dikembangkan oleh <span className="text-slate-600 font-bold hover:text-slate-800 transition-colors">Muhammad Riza Dalimunthe</span>
      </footer>

      {/* LOG MODAL (Add / Edit) */}
      <AnimatePresence>
        {isLogModalOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-lg w-full border border-slate-100 overflow-hidden"
              id="log-modal"
            >
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-lg">
                  {editingLog ? 'Ubah Catatan Kegiatan' : 'Tambah Catatan Kegiatan Baru'}
                </h3>
                <button
                  onClick={() => setIsLogModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSaveLog} className="p-5 space-y-4">
                {/* Date Select */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Tanggal Kegiatan
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white text-sm"
                  />
                </div>

                {/* Optional Custom Fields */}
                <div className="border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-600">Sesuaikan Format Tanggal & Bulan</span>
                    <button
                      type="button"
                      onClick={() => setIsCustomDateFields(!isCustomDateFields)}
                      className="text-[10px] text-emerald-600 hover:underline font-bold"
                    >
                      {isCustomDateFields ? 'Gunakan Otomatis' : 'Sesuaikan Manual'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Hari/Tanggal</label>
                      <input
                        type="text"
                        required
                        disabled={!isCustomDateFields}
                        value={formHariTanggal}
                        onChange={(e) => setFormHariTanggal(e.target.value)}
                        placeholder="Contoh: Senin, 20 Juli 2026"
                        className="w-full px-3 py-1.5 bg-white disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 focus:outline-none text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Bulan</label>
                      <input
                        type="text"
                        required
                        disabled={!isCustomDateFields}
                        value={formBulan}
                        onChange={(e) => setFormBulan(e.target.value)}
                        placeholder="Contoh: Juli"
                        className="w-full px-3 py-1.5 bg-white disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 focus:outline-none text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Uraian Kegiatan */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Uraian Kegiatan
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formUraian}
                    onChange={(e) => setFormUraian(e.target.value)}
                    placeholder="Contoh: Memperbaiki jaringan Wi-Fi lantai 2 dan mengecek server backup bulanan..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white text-sm placeholder-slate-400"
                  />
                </div>

                {/* Keterangan */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Keterangan
                  </label>
                  <input
                    type="text"
                    required
                    value={formKeterangan}
                    onChange={(e) => setFormKeterangan(e.target.value)}
                    placeholder="Contoh: Terlaksana dengan baik / Tertunda sparepart"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white text-sm"
                  />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsLogModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    {editingLog ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PROFILE SETTINGS MODAL */}
      <AnimatePresence>
        {isProfileModalOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-100 overflow-hidden"
              id="profile-modal"
            >
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-lg">
                  Pengaturan Profil & Jabatan
                </h3>
                <button
                  onClick={() => setIsProfileModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-lg text-xs leading-relaxed">
                  Perubahan nama dan jabatan akan otomatis memperbaharui judul header (kiri-atas) pada lembar keluaran Excel Anda.
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Nama Lengkap Anda
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Jabatan / Posisi
                  </label>
                  <input
                    type="text"
                    required
                    value={profileJabatan}
                    onChange={(e) => setProfileJabatan(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white text-sm"
                  />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsProfileModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Perbarui Profil
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
