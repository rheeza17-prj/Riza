/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { LogEntry, User } from '../types';

/**
 * Exports a single user's activity logs into Excel format matching the template
 */
export function exportSingleUserToExcel(name: string, jabatan: string, logs: LogEntry[]) {
  // Create AOA (Array of Arrays)
  const rows: any[][] = [
    ['Nama', `: ${name}`],
    ['Jabatan', `: ${jabatan}`],
    [], // Spacer row
    ['No', 'Hari/Tanggal', 'Bulan', 'Uraian Kegiatan', 'Keterangan']
  ];

  // Sort logs by date ascending
  const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));

  if (sortedLogs.length === 0) {
    // If empty, add a placeholder row with the example remark from the template
    rows.push([
      1,
      '',
      '',
      '',
      'Ex : Terlaksana dengan baik'
    ]);
  } else {
    sortedLogs.forEach((log, index) => {
      rows.push([
        index + 1,
        log.hariTanggal,
        log.bulan,
        log.uraian,
        log.keterangan || 'Terlaksana dengan baik'
      ]);
    });
  }

  // Create sheet
  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Set column widths
  ws['!cols'] = [
    { wch: 6 },   // No
    { wch: 25 },  // Hari/Tanggal
    { wch: 15 },  // Bulan
    { wch: 50 },  // Uraian Kegiatan
    { wch: 35 }   // Keterangan
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan Kegiatan');

  const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  XLSX.writeFile(wb, `Laporan_Kegiatan_${safeName}.xlsx`);
}

/**
 * Exports multiple users' logs into a single workbook, with each user having their own sheet
 */
export function exportAllUsersToExcel(users: User[], logs: LogEntry[]) {
  const wb = XLSX.utils.book_new();

  // Filter out admins, export only 'anggota'
  const anggotaUsers = users.filter(u => u.role === 'anggota');

  if (anggotaUsers.length === 0) {
    // Fallback: empty workbook with dummy sheet
    const ws = XLSX.utils.aoa_to_sheet([['Tidak ada data anggota']]);
    XLSX.utils.book_append_sheet(wb, ws, 'Kosong');
  } else {
    anggotaUsers.forEach(user => {
      const userLogs = logs.filter(log => log.userId === user.id);
      const sortedLogs = [...userLogs].sort((a, b) => a.date.localeCompare(b.date));

      const rows: any[][] = [
        ['Nama', `: ${user.name}`],
        ['Jabatan', `: ${user.jabatan}`],
        [], // Spacer row
        ['No', 'Hari/Tanggal', 'Bulan', 'Uraian Kegiatan', 'Keterangan']
      ];

      if (sortedLogs.length === 0) {
        rows.push([1, '', '', '', 'Ex : Terlaksana dengan baik']);
      } else {
        sortedLogs.forEach((log, index) => {
          rows.push([
            index + 1,
            log.hariTanggal,
            log.bulan,
            log.uraian,
            log.keterangan || 'Terlaksana dengan baik'
          ]);
        });
      }

      const ws = XLSX.utils.aoa_to_sheet(rows);
      ws['!cols'] = [
        { wch: 6 },   // No
        { wch: 25 },  // Hari/Tanggal
        { wch: 15 },  // Bulan
        { wch: 50 },  // Uraian Kegiatan
        { wch: 35 }   // Keterangan
      ];

      // Sheet name limit is 31 characters in Excel
      const sheetName = user.name.slice(0, 30);
      XLSX.utils.book_append_sheet(wb, ws, sheetName || `Anggota_${user.id.slice(0, 4)}`);
    });
  }

  XLSX.writeFile(wb, `Laporan_Kegiatan_Semua_Anggota.xlsx`);
}

/**
 * Exports a combined log sheet with Name and Jabatan as columns (useful for combined reporting)
 */
export function exportCombinedLogsToExcel(logs: LogEntry[]) {
  const rows: any[][] = [
    ['Laporan Kegiatan Gabungan Semua Anggota'],
    [`Tanggal Unduh: ${new Date().toLocaleDateString('id-ID')}`],
    [], // Spacer row
    ['No', 'Nama Anggota', 'Jabatan', 'Hari/Tanggal', 'Bulan', 'Uraian Kegiatan', 'Keterangan']
  ];

  const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));

  sortedLogs.forEach((log, index) => {
    rows.push([
      index + 1,
      log.userName,
      log.userJabatan,
      log.hariTanggal,
      log.bulan,
      log.uraian,
      log.keterangan || 'Terlaksana dengan baik'
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 6 },   // No
    { wch: 20 },  // Nama Anggota
    { wch: 20 },  // Jabatan
    { wch: 25 },  // Hari/Tanggal
    { wch: 15 },  // Bulan
    { wch: 50 },  // Uraian Kegiatan
    { wch: 35 }   // Keterangan
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Gabungan');
  XLSX.writeFile(wb, `Laporan_Kegiatan_Gabungan.xlsx`);
}
