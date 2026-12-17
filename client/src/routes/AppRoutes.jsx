import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';

// Public Pages
import { HomePage } from '../pages/public/HomePage';
import { CentersPage } from '../pages/public/CentersPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { NotFoundPage } from '../pages/NotFoundPage';

// Citizen Pages
import { CitizenDashboard } from '../pages/citizen/CitizenDashboard';
import { NewPickupPage } from '../pages/citizen/NewPickupPage';
import { MyPickupsPage } from '../pages/citizen/MyPickupsPage';

// Center Pages
import { CenterDashboard } from '../pages/center/CenterDashboard';
import { CenterPickupsPage } from '../pages/center/CenterPickupsPage';
import { BatchesPage } from '../pages/center/BatchesPage';
import { BatchDetailPage } from '../pages/center/BatchDetailPage';
import { CenterProfilePage } from '../pages/center/CenterProfilePage';

// Admin Pages
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { AdminCentersPage } from '../pages/admin/AdminCentersPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AdminPickupsPage } from '../pages/admin/AdminPickupsPage';
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage';
import { AdminDatabasePage } from '../pages/admin/AdminDatabasePage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/centers" element={<CentersPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/404" element={<NotFoundPage />} />
      </Route>

      {/* Citizen Protected Routes */}
      <Route
        path="/citizen"
        element={
          <ProtectedRoute allowedRoles={['citizen', 'admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CitizenDashboard />} />
        <Route path="new-pickup" element={<NewPickupPage />} />
        <Route path="pickups" element={<MyPickupsPage />} />
      </Route>

      {/* Collection Center Protected Routes */}
      <Route
        path="/center"
        element={
          <ProtectedRoute allowedRoles={['center', 'admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CenterDashboard />} />
        <Route path="pickups" element={<CenterPickupsPage />} />
        <Route path="batches" element={<BatchesPage />} />
        <Route path="batches/:id" element={<BatchDetailPage />} />
        <Route path="profile" element={<CenterProfilePage />} />
      </Route>

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="centers" element={<AdminCentersPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="pickups" element={<AdminPickupsPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        <Route path="database" element={<AdminDatabasePage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};
