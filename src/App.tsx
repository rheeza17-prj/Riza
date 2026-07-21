/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, LogEntry } from './types';
import { loadUsers, saveUsers, loadLogs, saveLogs } from './utils/mockData';
import Login from './components/Login';
import DashboardAnggota from './components/DashboardAnggota';
import DashboardAdmin from './components/DashboardAdmin';

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [appLogo, setAppLogo] = useState<string>('');

  // Load initial data
  useEffect(() => {
    const initialUsers = loadUsers();
    const initialLogs = loadLogs();
    setUsers(initialUsers);
    setLogs(initialLogs);

    // Load custom logo if exists
    const savedLogo = localStorage.getItem('kegiatan_app_logo');
    if (savedLogo) {
      setAppLogo(savedLogo);
    }

    // Auto log-in check if there's an active session saved in sessionStorage
    const savedSession = sessionStorage.getItem('kegiatan_app_session');
    if (savedSession) {
      try {
        const sessionUser = JSON.parse(savedSession);
        // Ensure user still exists
        const actualUser = initialUsers.find(u => u.id === sessionUser.id);
        if (actualUser) {
          setCurrentUser(actualUser);
        }
      } catch (e) {
        console.error('Error parsing session', e);
      }
    }
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    sessionStorage.setItem('kegiatan_app_session', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('kegiatan_app_session');
  };

  // Update user profile (Name or Jabatan changed)
  const handleUpdateProfile = (updatedUser: User) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    setCurrentUser(updatedUser);
    sessionStorage.setItem('kegiatan_app_session', JSON.stringify(updatedUser));

    // Sync changes to denormalized fields in logs
    const updatedLogs = logs.map(log => {
      if (log.userId === updatedUser.id) {
        return {
          ...log,
          userName: updatedUser.name,
          userJabatan: updatedUser.jabatan
        };
      }
      return log;
    });
    setLogs(updatedLogs);
    saveLogs(updatedLogs);
  };

  // Add Log Entry
  const handleAddLog = (newLog: LogEntry) => {
    const updatedLogs = [...logs, newLog];
    setLogs(updatedLogs);
    saveLogs(updatedLogs);
  };

  // Edit Log Entry
  const handleEditLog = (updatedLog: LogEntry) => {
    const updatedLogs = logs.map(l => l.id === updatedLog.id ? updatedLog : l);
    setLogs(updatedLogs);
    saveLogs(updatedLogs);
  };

  // Delete Log Entry
  const handleDeleteLog = (logId: string) => {
    const updatedLogs = logs.filter(l => l.id !== logId);
    setLogs(updatedLogs);
    saveLogs(updatedLogs);
  };

  // Admin User Management - Add User
  const handleAddUserByAdmin = (newUser: User) => {
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
  };

  // Admin User Management - Edit User
  const handleEditUserByAdmin = (updatedUser: User) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updatedUsers);
    saveUsers(updatedUsers);

    // Sync Name and Jabatan changes to logs
    const updatedLogs = logs.map(log => {
      if (log.userId === updatedUser.id) {
        return {
          ...log,
          userName: updatedUser.name,
          userJabatan: updatedUser.jabatan
        };
      }
      return log;
    });
    setLogs(updatedLogs);
    saveLogs(updatedLogs);
  };

  // Admin User Management - Delete User & Cascade Logs Delete
  const handleDeleteUserByAdmin = (userId: string) => {
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    saveUsers(updatedUsers);

    // Cascade delete logs belonging to deleted user
    const updatedLogs = logs.filter(l => l.userId !== userId);
    setLogs(updatedLogs);
    saveLogs(updatedLogs);
  };

  const handleUpdateLogo = (newLogo: string) => {
    setAppLogo(newLogo);
    if (newLogo) {
      localStorage.setItem('kegiatan_app_logo', newLogo);
    } else {
      localStorage.removeItem('kegiatan_app_logo');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-500/10 selection:text-emerald-700">
      {!currentUser ? (
        <Login 
          users={users} 
          onLoginSuccess={handleLoginSuccess} 
          appLogo={appLogo}
        />
      ) : currentUser.role === 'admin' ? (
        <DashboardAdmin
          currentUser={currentUser}
          users={users}
          logs={logs}
          onLogout={handleLogout}
          onAddUser={handleAddUserByAdmin}
          onEditUser={handleEditUserByAdmin}
          onDeleteUser={handleDeleteUserByAdmin}
          onDeleteLog={handleDeleteLog}
          appLogo={appLogo}
          onUpdateLogo={handleUpdateLogo}
        />
      ) : (
        <DashboardAnggota
          currentUser={currentUser}
          logs={logs}
          onLogout={handleLogout}
          onUpdateProfile={handleUpdateProfile}
          onAddLog={handleAddLog}
          onEditLog={handleEditLog}
          onDeleteLog={handleDeleteLog}
          appLogo={appLogo}
        />
      )}
    </div>
  );
}
