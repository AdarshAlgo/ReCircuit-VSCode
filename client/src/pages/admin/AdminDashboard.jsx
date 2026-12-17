import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as analyticsApi from '../../api/analyticsApi';
import { StatusDistributionBarChart, CategoryPieChart } from '../../components/charts/AnalyticsCharts';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  ShieldCheck,
  Building2,
  Users,
  Package,
  Route,
  Scale,
  Clock,
  ArrowRight,
  FileText,
} from 'lucide-react';

export const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await analyticsApi.getAdminAnalytics();
        if (res.success && res.data) {
          setAnalytics(res.data);
        }
      } catch (err) {
        console.error('[AdminDashboard] Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading platform administration analytics..." />;
  }

  const summary = analytics?.summary || {
    totalUsers: 0,
    totalCenters: 0,
    verifiedCenters: 0,
    pendingCenters: 0,
    totalPickups: 0,
    totalBatches: 0,
    totalWeightKg: 0,
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-semibold tracking-wider uppercase text-teal-400">
            Platform Admin Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            ReCircuit Administration Portal
          </h1>
          <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
            Monitor platform health, verify collection facility credentials, audit sensitive system operations,
            and inspect nationwide recovery volume.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/centers"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-500 transition-colors shadow-sm"
          >
            <ShieldCheck className="w-4 h-4" /> Review Facility Approvals
          </Link>
          <Link
            to="/admin/audit-logs"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/10 transition-colors"
          >
            <FileText className="w-4 h-4" /> Audit Records
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Users className="w-4 h-4 text-blue-500" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.totalUsers}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Registered Users</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Building2 className="w-4 h-4 text-emerald-600" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.verifiedCenters}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Verified Facilities</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Clock className="w-4 h-4 text-amber-500" />
          <p className="text-2xl font-black text-amber-600">{summary.pendingCenters}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pending Approvals</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Package className="w-4 h-4 text-purple-500" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.totalPickups}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Dispatches</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Route className="w-4 h-4 text-indigo-500" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.totalBatches}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Optimized Batches</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Scale className="w-4 h-4 text-teal-600" />
          <p className="text-2xl font-black text-teal-700 dark:text-teal-400">{summary.totalWeightKg} <span className="text-xs">kg</span></p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Recorded Recovery</p>
        </div>
      </div>

      {/* Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Dispatches By Workflow State</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Real-time status breakdown across all platform requests</p>
          </div>
          <StatusDistributionBarChart statusBreakdown={analytics?.requestsByStatus || {}} />
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">E-Waste Categories Distribution</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Overall product share across all resident dispatches</p>
          </div>
          <CategoryPieChart data={analytics?.categories || []} />
        </div>
      </div>
    </div>
  );
};
