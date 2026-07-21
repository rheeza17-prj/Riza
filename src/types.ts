/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'anggota' | 'admin';

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string; // Stored in plain text for this local prototype
  role: UserRole;
  jabatan: string; // E.g., "Staff Administrasi", "Teknisi", etc.
  photo?: string;   // Base64 encoded or URL for avatar/photo
  createdAt: string;
}

export interface LogEntry {
  id: string;
  userId: string;
  userName: string;
  userJabatan: string;
  date: string;         // YYYY-MM-DD
  hariTanggal: string;  // E.g., "Senin, 21 Juli 2026"
  bulan: string;        // E.g., "Juli"
  uraian: string;       // Uraian Kegiatan
  keterangan: string;   // Keterangan (e.g. "Terlaksana dengan baik")
  createdAt: string;
}
