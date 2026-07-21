/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, LogEntry } from '../types';
import { 
  FileSpreadsheet, Plus, Edit2, Trash2, LogOut, Search, Filter, 
  Users, UserPlus, FileText, CheckCircle2, TrendingUp, Download, Info, ClipboardList,
  Settings, Upload, Camera
} from 'lucide-react';
import { INDONESIAN_MONTHS } from '../utils/dateHelper';
import { exportAllUsersToExcel, exportCombinedLogsToExcel, exportSingleUserToExcel } from '../utils/excelExport';

interface DashboardAdminProps {
  currentUser: User;
  users: User[];
  logs: LogEntry[];
  onLogout: () => void;
  onAddUser: (newUser: User) => void;
  onEditUser: (updatedUser: User) => void;
  onDeleteUser: (userId: string) => void;
  onDeleteLog: (logId: string) => void;
  appLogo?: string;
  onUpdateLogo?: (newLogo: string) => void;
}

export default function DashboardAdmin({
  currentUser,
  users,
  logs,
  onLogout,
  onAddUser,
  onEditUser,
  onDeleteUser,
  onDeleteLog,
  appLogo,
  onUpdateLogo
}: DashboardAdminProps) {

  // Tabs: 'logs' or 'users' or 'settings'
  const [activeTab, setActiveTab] = useState<'logs' | 'users' | 'settings'>('logs');

  // Logs Filtering States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('Semua');
  const [selectedUserFilter, setSelectedUserFilter] = useState('Semua');

  // User Filtering State
  const [userSearchTerm, setUserSearchTerm] = useState('');

  // Modal states
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // User Form States
  const [formName, setFormName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formJabatan, setFormJabatan] = useState('');
  const [formPhoto, setFormPhoto] = useState('');
  const [userError, setUserError] = useState('');

  // Extract all Anggota (members)
  const anggotaUsers = users.filter(u => u.role === 'anggota');

  // Filter members based on search (Cari Anggota per Nama)
  const filteredAnggotaUsers = anggotaUsers.filter(u => 
    u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    u.jabatan.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  // Filter logs based on selection
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.uraian.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (log.keterangan && log.keterangan.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesMonth = selectedMonth === 'Semua' || log.bulan === selectedMonth;
    const matchesUser = selectedUserFilter === 'Semua' || log.userId === selectedUserFilter;
    return matchesSearch && matchesMonth && matchesUser;
  });

  // Open Add User Modal
  const openAddUserModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormUsername('');
    setFormPassword('password'); // Default password
    setFormJabatan('');
    setFormPhoto('');
    setUserError('');
    setIsUserModalOpen(true);
  };

  // Open Edit User Modal
  const openEditUserModal = (user: User) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormUsername(user.username);
    setFormPassword(user.password || 'password');
    setFormJabatan(user.jabatan);
    setFormPhoto(user.photo || '');
    setUserError('');
    setIsUserModalOpen(true);
  };

  // Save / Submit User Form
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setUserError('');

    if (!formName.trim() || !formUsername.trim() || !formJabatan.trim()) {
      setUserError('Semua kolom wajib diisi.');
      return;
    }

    // Check username duplicates (exclude current editing user)
    const duplicate = users.some(u => 
      u.username.toLowerCase() === formUsername.trim().toLowerCase() && 
      (!editingUser || u.id !== editingUser.id)
    );

    if (duplicate) {
      setUserError('Username sudah digunakan oleh akun lain.');
      return;
    }

    if (editingUser) {
      // Edit User
      onEditUser({
        ...editingUser,
        name: formName.trim(),
        username: formUsername.trim().toLowerCase(),
        password: formPassword,
        jabatan: formJabatan.trim(),
        photo: formPhoto
      });
    } else {
      // Create User
      onAddUser({
        id: `usr-${Date.now()}`,
        name: formName.trim(),
        username: formUsername.trim().toLowerCase(),
        password: formPassword,
        role: 'anggota',
        jabatan: formJabatan.trim(),
        photo: formPhoto,
        createdAt: new Date().toISOString()
      });
    }

    setIsUserModalOpen(false);
  };

  // Excel Downloads
  const handleDownloadAllMultiSheet = () => {
    exportAllUsersToExcel(users, logs);
  };

  const handleDownloadCombinedSheet = () => {
    exportCombinedLogsToExcel(logs);
  };

  const handleDownloadSpecificUser = (userId: string) => {
    const userObj = users.find(u => u.id === userId);
    if (!userObj) return;
    const userLogs = logs.filter(l => l.userId === userId);
    exportSingleUserToExcel(userObj.name, userObj.jabatan, userLogs);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpdateLogo) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMemberPhotoUpload = (userId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const targetUser = users.find(u => u.id === userId);
        if (targetUser) {
          onEditUser({
            ...targetUser,
            photo: base64
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Statistics calculations
  const totalEntries = logs.length;
  const totalAnggotaCount = anggotaUsers.length;
  const logsThisMonth = logs.filter(l => l.bulan === INDONESIAN_MONTHS[new Date().getMonth()]).length;

  // Entries per member to show in statistics card
  const memberStats = anggotaUsers.map(user => {
    const count = logs.filter(l => l.userId === user.id).length;
    return {
      user,
      count
    };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="dashboard-admin">
      
      {/* Top Header Navigation */}
      <nav className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-40" id="nav-admin">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              {appLogo ? (
                <div className="relative h-10 w-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 shadow-md overflow-hidden animate-fade-in">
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
                <span className="text-[9px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-full font-semibold border border-blue-200">
                  Role: Admin Utama
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium border border-slate-200 hidden sm:inline">
                Halo, {currentUser.name}
              </span>
              <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block"></div>
              <button
                onClick={onLogout}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 text-sm font-semibold"
                id="admin-logout-btn"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Statistics Dashboard Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="admin-stats-grid">
          
          {/* Card 1: Total Anggota */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 relative overflow-hidden flex items-center gap-4">
            <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 shrink-0">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Anggota</span>
              <span className="text-2xl font-black text-slate-800">{totalAnggotaCount} Orang</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Aktif mencatat kegiatan harian</span>
            </div>
            <div className="absolute right-0 bottom-0 h-16 w-16 bg-blue-500/5 rounded-full blur-xl"></div>
          </div>

          {/* Card 2: Total Seluruh Laporan */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 relative overflow-hidden flex items-center gap-4">
            <div className="h-12 w-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100 shrink-0">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Catatan Kegiatan</span>
              <span className="text-2xl font-black text-slate-800">{totalEntries} Entri</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Kumulatif seluruh divisi anggota</span>
            </div>
            <div className="absolute right-0 bottom-0 h-16 w-16 bg-emerald-500/5 rounded-full blur-xl"></div>
          </div>

          {/* Card 3: Ekspor Laporan Excel */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 relative overflow-hidden flex items-center gap-4">
            <div className="h-12 w-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center border border-amber-100 shrink-0">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Format Excel Output</span>
              <span className="text-sm font-bold text-slate-800 block">Sesuai Lembar Contoh</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Desain header Nama & Jabatan presisi</span>
            </div>
            <div className="absolute right-0 bottom-0 h-16 w-16 bg-amber-500/5 rounded-full blur-xl"></div>
          </div>

        </div>

        {/* Tab Selection Header */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 border-b border-slate-200 pb-1" id="tab-controls">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('logs')}
              className={`py-2 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'logs'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Semua Catatan Kegiatan ({totalEntries})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-2 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'users'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="h-4 w-4" />
              Kelola Anggota ({totalAnggotaCount})
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-2 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'settings'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
              id="admin-settings-tab"
            >
              <Settings className="h-4 w-4" />
              Pengaturan
            </button>
          </div>

          {/* Export Action Buttons (Only visible when activeTab is logs) */}
          {activeTab === 'logs' && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleDownloadAllMultiSheet}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all border border-emerald-500 shadow-sm"
                title="Ekspor satu sheet terpisah untuk setiap anggota"
              >
                <Download className="h-3.5 w-3.5" />
                Ekspor Excel (Multi-Sheet per Anggota)
              </button>

              <button
                onClick={handleDownloadCombinedSheet}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all border border-blue-500 shadow-sm"
                title="Ekspor semua log gabungan dalam satu lembar tabel"
              >
                <Download className="h-3.5 w-3.5" />
                Ekspor Log Gabungan (Satu Sheet)
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Tab Body rendering */}
        <AnimatePresence mode="wait">
          {activeTab === 'logs' ? (
            <motion.div
              key="logs-tab"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
              id="admin-logs-section"
            >
              {/* Logs Search and Filter Controls */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  
                  {/* User Filter Dropdown */}
                  <div className="relative shrink-0">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Users className="h-4 w-4" />
                    </span>
                    <select
                      value={selectedUserFilter}
                      onChange={(e) => setSelectedUserFilter(e.target.value)}
                      className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                    >
                      <option value="Semua">Semua Anggota</option>
                      {anggotaUsers.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.jabatan})</option>
                      ))}
                    </select>
                  </div>

                  {/* Month Filter Dropdown */}
                  <div className="relative shrink-0">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Filter className="h-4 w-4" />
                    </span>
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                    >
                      <option value="Semua">Semua Bulan</option>
                      {INDONESIAN_MONTHS.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  {/* Search Query Field */}
                  <div className="relative flex-1 md:max-w-xs">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Search className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Cari nama, kegiatan, keterangan..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 pr-3 py-2 w-full bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                </div>

                <div className="text-xs text-slate-500 font-semibold md:shrink-0 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  Menampilkan <span className="text-blue-700 font-bold">{filteredLogs.length}</span> dari {totalEntries} kegiatan
                </div>
              </div>

              {/* Logs Spreadsheet Table Container */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-sm" id="admin-all-logs-table">
                    <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th scope="col" className="px-6 py-3.5 w-16 text-center border-r border-slate-100">No</th>
                        <th scope="col" className="px-6 py-3.5 w-44 border-r border-slate-100">Nama Anggota</th>
                        <th scope="col" className="px-6 py-3.5 w-44 border-r border-slate-100">Hari/Tanggal</th>
                        <th scope="col" className="px-6 py-3.5 w-28 border-r border-slate-100">Bulan</th>
                        <th scope="col" className="px-6 py-3.5 border-r border-slate-100">Uraian Kegiatan</th>
                        <th scope="col" className="px-6 py-3.5 w-52 border-r border-slate-100">Keterangan</th>
                        <th scope="col" className="px-6 py-3.5 w-20 text-center">Hapus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredLogs.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <Info className="h-8 w-8 text-slate-300" />
                              <p className="text-sm font-semibold text-slate-500">Tidak ada data kegiatan ditemukan</p>
                              <p className="text-xs text-slate-400">Sesuaikan saringan filter atau cari dengan kata kunci lain.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredLogs.map((log, index) => (
                          <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 text-center font-semibold text-slate-400 border-r border-slate-100">{index + 1}</td>
                            <td className="px-6 py-4 border-r border-slate-100">
                              <div className="font-bold text-slate-800">{log.userName}</div>
                              <div className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 inline-block mt-1 font-medium">{log.userJabatan}</div>
                            </td>
                            <td className="px-6 py-4 font-semibold text-slate-700 border-r border-slate-100">{log.hariTanggal}</td>
                            <td className="px-6 py-4 text-slate-600 border-r border-slate-100">{log.bulan}</td>
                            <td className="px-6 py-4 text-slate-700 border-r border-slate-100 whitespace-pre-wrap leading-relaxed">{log.uraian}</td>
                            <td className="px-6 py-4 border-r border-slate-100">
                              {log.keterangan ? (
                                <span className="text-slate-600 bg-slate-100 px-2.5 py-1 rounded text-xs border border-slate-200 inline-block font-medium">
                                  {log.keterangan}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic text-xs">Ex : Terlaksana dengan baik</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              <button
                                onClick={() => {
                                  if (confirm(`Apakah Anda yakin ingin menghapus catatan kegiatan milik ${log.userName}?`)) {
                                    onDeleteLog(log.id);
                                  }
                                }}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer inline-block"
                                title="Hapus Log"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="users-tab"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              id="admin-users-section"
            >
              
              {/* Left 2 Columns: Anggota List */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">
                      Anggota Terdaftar di Sistem
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Cari anggota berdasarkan nama untuk mengelola atau menghapus data.</p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                        <Search className="h-3.5 w-3.5" />
                      </span>
                      <input
                        type="text"
                        placeholder="Cari nama anggota..."
                        value={userSearchTerm}
                        onChange={(e) => setUserSearchTerm(e.target.value)}
                        className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <button
                      onClick={openAddUserModal}
                      className="inline-flex items-center gap-1 py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors whitespace-nowrap"
                      id="add-new-anggota-btn"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Tambah Anggota
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-sm" id="admin-users-table">
                    <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th scope="col" className="px-6 py-3">Nama</th>
                        <th scope="col" className="px-6 py-3">Jabatan</th>
                        <th scope="col" className="px-6 py-3">Username</th>
                        <th scope="col" className="px-6 py-3">Password</th>
                        <th scope="col" className="px-6 py-3 text-center">Jumlah Log</th>
                        <th scope="col" className="px-6 py-3 text-center">Unduh</th>
                        <th scope="col" className="px-6 py-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {anggotaUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                            Belum ada anggota terdaftar. Silakan tambah anggota baru.
                          </td>
                        </tr>
                      ) : filteredAnggotaUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                            Tidak ada anggota yang cocok dengan pencarian "{userSearchTerm}".
                          </td>
                        </tr>
                      ) : (
                        filteredAnggotaUsers.map((user) => {
                          const logCount = logs.filter(l => l.userId === user.id).length;
                          return (
                            <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-4 font-bold text-slate-800">
                                <div className="flex items-center gap-3">
                                  {user.photo ? (
                                    <img src={user.photo} alt={user.name} className="h-8 w-8 rounded-full object-cover border border-slate-200 shrink-0" referrerPolicy="no-referrer" />
                                  ) : (
                                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 text-xs font-black text-slate-500 shrink-0">
                                      {user.name.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <span>{user.name}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs border border-slate-200">
                                  {user.jabatan}
                                </span>
                              </td>
                              <td className="px-6 py-4 font-mono text-xs text-slate-500">{user.username}</td>
                              <td className="px-6 py-4">
                                <code className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-mono text-xs font-semibold border border-blue-100">
                                  {user.password || 'password'}
                                </code>
                              </td>
                              <td className="px-6 py-4 text-center font-semibold text-slate-700">
                                {logCount} Entri
                              </td>
                              <td className="px-6 py-4 text-center">
                                <button
                                  onClick={() => handleDownloadSpecificUser(user.id)}
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors inline-flex items-center gap-1 text-[11px] font-bold border border-emerald-200 bg-emerald-50/30 px-2 py-0.5"
                                  title="Download excel log untuk anggota ini"
                                >
                                  <FileSpreadsheet className="h-3.5 w-3.5" />
                                  Excel
                                </button>
                              </td>
                              <td className="px-6 py-4 text-center whitespace-nowrap">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => openEditUserModal(user)}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                                    title="Edit Anggota"
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`Apakah Anda yakin ingin menghapus anggota "${user.name}"? Semua data logs terkait juga akan dihapus permanen.`)) {
                                        onDeleteUser(user.id);
                                      }
                                    }}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                    title="Hapus Anggota"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Column: Mini Stats Summary & Leaderboard */}
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-1.5">
                    <TrendingUp className="h-4.5 w-4.5 text-blue-600 shrink-0" />
                    Keaktifan Entri Anggota
                  </h3>

                  <div className="space-y-4" id="member-active-stats">
                    {memberStats.map(({ user, count }) => {
                      const percentage = totalEntries > 0 ? Math.round((count / totalEntries) * 100) : 0;
                      return (
                        <div key={user.id} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-700">{user.name}</span>
                            <span className="font-semibold text-slate-500">{count} entri ({percentage}%)</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div 
                              className="h-full bg-blue-600 rounded-full" 
                              style={{ width: `${Math.max(percentage, 2)}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-amber-50/50 rounded-2xl border border-amber-100 p-5 space-y-2.5">
                  <h4 className="font-bold text-amber-800 text-sm flex items-center gap-1.5">
                    <Info className="h-4 w-4" />
                    Informasi Ekspor Excel
                  </h4>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Setiap sheet yang dihasilkan oleh tombol ekspor di atas mengacu penuh pada format template asli.
                    <strong> Multi-Sheet ekspor</strong> akan menghasilkan satu file excel gabungan dengan tab-sheet berbeda berdasarkan nama anggota masing-masing secara otomatis.
                  </p>
                </div>
              </div>

            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              id="settings-panel"
            >
              {/* Left Column: Ganti Logo */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Logo Sistem Laporan</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Sesuaikan logo utama yang tampil pada halaman login dan dashboard.</p>
                </div>

                <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-2xl border border-slate-200/50">
                  {appLogo ? (
                    <div className="relative h-28 w-28 bg-white rounded-2xl flex items-center justify-center border border-slate-200 overflow-hidden shadow-md">
                      <img src={appLogo} alt="Logo" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  ) : (
                    <div className="relative h-28 w-28 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center text-white border border-emerald-400/40 shadow-md">
                      <FileSpreadsheet className="h-16 w-16" />
                      <div className="absolute -bottom-1.5 -right-1.5 bg-blue-600 text-[10px] font-black px-2.5 py-1 rounded-md border border-white shadow-sm">
                        MRD
                      </div>
                    </div>
                  )}
                  <div className="mt-4 text-center">
                    <span className="text-xs font-bold text-slate-700 block">
                      {appLogo ? 'Logo Kustom Aktif' : 'Logo Default Sistem (MRD)'}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Format kotak rasio 1:1 direkomendasikan</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-2">
                  <label className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors shadow-sm">
                    <Upload className="h-4 w-4" />
                    Unggah Logo Baru
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>

                  {appLogo && onUpdateLogo && (
                    <button
                      onClick={() => onUpdateLogo('')}
                      className="inline-flex items-center justify-center gap-2 w-full py-2 px-4 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs cursor-pointer transition-colors border border-slate-200"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-slate-400" />
                      Kembalikan ke Default
                    </button>
                  )}
                </div>
              </div>

              {/* Middle & Right Column: Tambahkan Foto Anggota / Kelola Foto Anggota */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">Kelola Foto Anggota</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Unggah, ubah, atau hapus foto profil masing-masing anggota terdaftar.</p>
                  </div>
                  <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-full font-bold border border-slate-200">
                    {totalAnggotaCount} Anggota
                  </span>
                </div>

                {anggotaUsers.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-sm border border-dashed border-slate-100 rounded-2xl">
                    Belum ada anggota terdaftar. Silakan tambah anggota baru terlebih dahulu pada tab "Kelola Anggota".
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {anggotaUsers.map((user) => (
                      <div key={user.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-200/80 transition-all">
                        <div className="relative h-16 w-16 rounded-full border border-slate-200 overflow-hidden shrink-0 bg-white shadow-xs group">
                          {user.photo ? (
                            <>
                              <img src={user.photo} alt={user.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                              <button
                                onClick={() => {
                                  onEditUser({
                                    ...user,
                                    photo: ''
                                  });
                                }}
                                className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                title="Hapus foto"
                              >
                                Hapus
                              </button>
                            </>
                          ) : (
                            <div className="h-full w-full bg-slate-200 flex items-center justify-center text-slate-400 font-bold text-lg">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 space-y-1.5 min-w-0">
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm truncate">{user.name}</h4>
                            <p className="text-[11px] text-slate-400 font-semibold truncate">{user.jabatan}</p>
                          </div>
                          
                          <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-50 hover:text-blue-600 transition-all shadow-xs">
                            <Upload className="h-3 w-3 text-slate-500" />
                            {user.photo ? 'Ganti Foto' : 'Tambah Foto'}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleMemberPhotoUpload(user.id, e)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Credit Footer */}
      <footer className="text-center py-6 border-t border-slate-100 text-xs font-semibold text-slate-400 bg-white mt-auto" id="admin-footer-credit">
        Sistem Laporan Kegiatan • Dikembangkan oleh <span className="text-slate-600 font-bold hover:text-slate-800 transition-colors">Muhammad Riza Dalimunthe</span>
      </footer>

      {/* USER MANAGEMENTS MODAL (Add / Edit User) */}
      <AnimatePresence>
        {isUserModalOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-100 overflow-hidden"
              id="user-modal"
            >
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-lg">
                  {editingUser ? 'Ubah Data Anggota' : 'Tambah Anggota Baru'}
                </h3>
                <button
                  onClick={() => setIsUserModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSaveUser} className="p-5 space-y-4">
                
                {userError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs leading-relaxed flex items-center gap-1.5">
                    <Info className="h-4 w-4 text-red-600" />
                    <span>{userError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Nama Lengkap Anggota
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Heri Darmawan"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Jabatan / Posisi
                  </label>
                  <select
                    required
                    value={formJabatan}
                    onChange={(e) => setFormJabatan(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm"
                  >
                    <option value="" disabled>Pilih Jabatan / Posisi</option>
                    <option value="Ketua">Ketua</option>
                    <option value="Sekretaris">Sekretaris</option>
                    <option value="Anggota">Anggota</option>
                    {formJabatan && !['Ketua', 'Sekretaris', 'Anggota'].includes(formJabatan) && (
                      <option value={formJabatan}>{formJabatan}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Username Login
                  </label>
                  <input
                    type="text"
                    required
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    placeholder="Contoh: heri123"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Password Akun
                  </label>
                  <input
                    type="text"
                    required
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    placeholder="Masukkan password akun"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Foto Anggota
                  </label>
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                    {formPhoto ? (
                      <div className="relative h-14 w-14 rounded-full border border-slate-200 overflow-hidden shrink-0 bg-white shadow-sm group">
                        <img src={formPhoto} alt="Foto Anggota" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                        <button
                          type="button"
                          onClick={() => setFormPhoto('')}
                          className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Hapus
                        </button>
                      </div>
                    ) : (
                      <div className="h-14 w-14 rounded-full bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                        <Camera className="h-5 w-5" />
                      </div>
                    )}
                    <div className="flex-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors shadow-xs">
                        <Upload className="h-3 w-3 text-slate-500" />
                        Pilih Foto Anggota...
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setFormPhoto(reader.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                      <span className="block text-[10px] text-slate-400 mt-1">Format gambar JPG, PNG, atau WEBP.</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsUserModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    {editingUser ? 'Simpan Perubahan' : 'Tambah Anggota'}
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
