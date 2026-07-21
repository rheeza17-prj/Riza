/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, UserRole } from '../types';
import { Lock, User as UserIcon, Users, FileSpreadsheet, AlertCircle, Sparkles, LogIn } from 'lucide-react';

interface LoginProps {
  users: User[];
  onLoginSuccess: (user: User) => void;
  appLogo?: string;
}

export default function Login({ users, onLoginSuccess, appLogo }: LoginProps) {
  const [role, setRole] = useState<UserRole>('anggota');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Nama / Username dan Password wajib diisi.');
      return;
    }

    // Special validation rule: admin must be Riza and password 051779
    if (role === 'admin') {
      const isRiza = username.trim().toLowerCase() === 'riza';
      const isCorrectPassword = password === '051779';
      if (!isRiza || !isCorrectPassword) {
        setError('Username atau Password admin salah.');
        return;
      }
    }

    // Search user by username or name (case insensitive) and role
    const foundUser = users.find(
      u =>
        (u.username.toLowerCase() === username.trim().toLowerCase() ||
         u.name.toLowerCase() === username.trim().toLowerCase()) &&
        u.role === role
    );

    if (!foundUser) {
      setError(`Pengguna dengan nama/username tersebut tidak ditemukan sebagai ${role === 'admin' ? 'Admin' : 'Anggota'}.`);
      return;
    }

    if (foundUser.password !== password) {
      setError('Password yang Anda masukkan salah.');
      return;
    }

    onLoginSuccess(foundUser);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans" id="login-container">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sm:mx-auto sm:w-full sm:max-w-md"
        id="login-header-wrapper"
      >
        <div className="flex justify-center" id="logo-icon-container">
          {appLogo ? (
            <div className="relative h-16 w-16 bg-white rounded-2xl flex items-center justify-center shadow-lg overflow-hidden border border-slate-100">
              <img src={appLogo} alt="Logo" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            </div>
          ) : (
            <div className="relative h-16 w-16 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg text-white border border-emerald-400/40">
              <FileSpreadsheet className="h-10 w-10" />
              <div className="absolute -bottom-1 -right-1 bg-blue-600 text-[9px] font-black tracking-wider px-1.5 py-0.5 rounded-md border border-white shadow-sm uppercase">
                MRD
              </div>
            </div>
          )}
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-slate-800">
          Sistem Laporan Kegiatan
        </h2>
        <p className="mt-2 text-center text-sm text-slate-500">
          Format Ekspor Excel Sesuai Template Standar
        </p>
      </motion.div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md" id="login-card-container">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-slate-100 sm:px-10">
          
          <form className="space-y-6" onSubmit={handleLogin} id="login-form">
            {/* Role Selector Segmented Control */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Hak Akses / Role
              </label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRole('anggota')}
                  className={`py-2 px-3 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-1.5 ${
                    role === 'anggota'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50/50'
                  }`}
                  id="role-anggota-btn"
                >
                  <Users className="h-4 w-4" />
                  Anggota
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`py-2 px-3 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-1.5 ${
                    role === 'admin'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50/50'
                  }`}
                  id="role-admin-btn"
                >
                  <UserIcon className="h-4 w-4" />
                  Admin
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm flex items-start gap-2"
                id="login-error-msg"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* Username Input */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700">
                Nama / Username
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan nama atau username"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white text-sm"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white text-sm"
                />
              </div>
            </div>

            {/* Login Button */}
            <div>
              <button
                type="submit"
                className={`w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white transition-all cursor-pointer ${
                  role === 'admin' 
                    ? 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500/20' 
                    : 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500/20'
                }`}
                id="submit-login-btn"
              >
                <LogIn className="h-4 w-4" />
                Masuk Sebagai {role === 'admin' ? 'Admin' : 'Anggota'}
              </button>
            </div>
          </form>

          {/* Spacer */}
          <div className="mt-6" />

        </div>
      </div>
      
      {/* Credit Footer */}
      <div className="text-center mt-8 pb-4 text-xs font-semibold text-slate-400" id="login-footer-credit">
        Aplikasi Laporan Kegiatan • Dikembangkan oleh <span className="text-slate-600 font-bold hover:text-slate-800 transition-colors">Muhammad Riza Dalimunthe</span>
      </div>
    </div>
  );
}
