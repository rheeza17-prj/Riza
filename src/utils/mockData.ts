/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, LogEntry } from '../types';
import { formatIndonesianDate, getIndonesianMonth } from './dateHelper';

export const DEFAULT_USERS: User[] = [
  {
    id: 'usr-admin',
    name: 'Riza',
    username: 'riza',
    password: '051779',
    role: 'admin',
    jabatan: 'Administrator Sistem',
    createdAt: '2026-07-01T08:00:00Z'
  },
  {
    id: 'usr-budi',
    name: 'Budi Santoso',
    username: 'budi',
    password: 'password',
    role: 'anggota',
    jabatan: 'Staff Operasional',
    createdAt: '2026-07-01T09:00:00Z'
  },
  {
    id: 'usr-siti',
    name: 'Siti Rahma',
    username: 'siti',
    password: 'password',
    role: 'anggota',
    jabatan: 'Staff Administrasi',
    createdAt: '2026-07-01T09:30:00Z'
  }
];

export const DEFAULT_LOGS: LogEntry[] = [
  {
    id: 'log-1',
    userId: 'usr-budi',
    userName: 'Budi Santoso',
    userJabatan: 'Staff Operasional',
    date: '2026-07-20',
    hariTanggal: formatIndonesianDate('2026-07-20'),
    bulan: getIndonesianMonth('2026-07-20'),
    uraian: 'Melakukan monitoring server berkala dan memeriksa kestabilan koneksi internet kantor.',
    keterangan: 'Terlaksana dengan baik dan lancar',
    createdAt: '2026-07-20T10:00:00Z'
  },
  {
    id: 'log-2',
    userId: 'usr-budi',
    userName: 'Budi Santoso',
    userJabatan: 'Staff Operasional',
    date: '2026-07-21',
    hariTanggal: formatIndonesianDate('2026-07-21'),
    bulan: getIndonesianMonth('2026-07-21'),
    uraian: 'Pemeliharaan pendingin ruangan (AC) di ruang server bersama teknisi eksternal.',
    keterangan: 'Selesai, AC berfungsi normal kembali',
    createdAt: '2026-07-21T03:00:00Z'
  },
  {
    id: 'log-3',
    userId: 'usr-siti',
    userName: 'Siti Rahma',
    userJabatan: 'Staff Administrasi',
    date: '2026-07-20',
    hariTanggal: formatIndonesianDate('2026-07-20'),
    bulan: getIndonesianMonth('2026-07-20'),
    uraian: 'Mengarsipkan berkas pertanggungjawaban keuangan kegiatan bulan Juni 2026.',
    keterangan: 'Selesai diarsipkan ke dalam lemari B2',
    createdAt: '2026-07-20T11:00:00Z'
  },
  {
    id: 'log-4',
    userId: 'usr-siti',
    userName: 'Siti Rahma',
    userJabatan: 'Staff Administrasi',
    date: '2026-07-21',
    hariTanggal: formatIndonesianDate('2026-07-21'),
    bulan: getIndonesianMonth('2026-07-21'),
    uraian: 'Menyiapkan konsumsi dan berkas rapat koordinasi bulanan staf divisi administrasi.',
    keterangan: 'Semua dokumen telah digandakan dan siap digunakan',
    createdAt: '2026-07-21T04:15:00Z'
  }
];

const LOCAL_USERS_KEY = 'kegiatan_app_users';
const LOCAL_LOGS_KEY = 'kegiatan_app_logs';

export function loadUsers(): User[] {
  const saved = localStorage.getItem(LOCAL_USERS_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as User[];
      
      // Strict rule enforcement: ensure any admin in storage is Riza with password 051779
      let altered = false;
      const updated = parsed.map(user => {
        if (user.role === 'admin' && (user.name !== 'Riza' || user.username !== 'riza' || user.password !== '051779')) {
          altered = true;
          return {
            ...user,
            name: 'Riza',
            username: 'riza',
            password: '051779',
            jabatan: 'Administrator Sistem'
          };
        }
        return user;
      });

      if (altered) {
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(updated));
      }
      return updated;
    } catch (e) {
      console.error('Error parsing saved users, resetting', e);
    }
  }
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(DEFAULT_USERS));
  return DEFAULT_USERS;
}

export function saveUsers(users: User[]) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

export function loadLogs(): LogEntry[] {
  const saved = localStorage.getItem(LOCAL_LOGS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Error parsing saved logs, resetting', e);
    }
  }
  localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(DEFAULT_LOGS));
  return DEFAULT_LOGS;
}

export function saveLogs(logs: LogEntry[]) {
  localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(logs));
}
