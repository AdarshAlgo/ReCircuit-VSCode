import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as analyticsApi from '../../api/analyticsApi';
import {
  StatusDistributionBarChart,
  MonthlyTrendAreaChart,
} from '../../components/charts/AnalyticsCharts';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  Building2,
  Clock,
  CheckCircle2,
  Route,
  Scale,
  CalendarCheck,
  AlertCircle,
  ArrowRight,
  PackageCheck,
  ShieldCheck,
} from 'lucide-react';

export const CenterDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await analyticsApi.getCenterAnalytics();
        if (res.success && res.data) {
          setAnalytics(res.data);
        }
      } catch (err) {
        console.error('[CenterDashboard] Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Aggregating center logistics..." />;
  }

  const summary = analytics?.summary || {
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedPickups: 0,
    totalRecordedWeightKg: 0,
    totalBatches: 0,
    completedBatches: 0,
  };

  const isVerified = user?.center?.verificationStatus === 'verified';

  return (
    <div className="space-y-8">
      {/* Verification Alert Banner if unverified */}
      {!isVerified && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex items-start gap-3 text-amber-800 dark:text-amber-300 text-xs">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-amber-900 dark:text-amber-200">
              Facility Verification Status: {user?.center?.verificationStatus || 'Pending'}
            </h4>
            <p className="leading-relaxed">
              Your facility profile is currently undergoing administrative verification. During this stage, your
              center will not appear on the public map locator until an administrator approves your license.
            </p>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-forest-950 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-teal-300">
              Collection Center Portal
            </span>
            {isVerified && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-teal-50 dark:bg-teal-950/500/20 text-teal-300 px-2 py-0.5 rounded-full border border-teal-500/30">
                <ShieldCheck className="w-3 h-3" /> Verified Center
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {user?.center?.name || 'Recycling Center Operations'}
          </h1>
          <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
            Manage incoming resident dispatches, organize pickup batches, and optimize collection routes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/center/pickups"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-500 transition-colors shadow-sm"
          >
            Review Pickups <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/center/batches"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/10 transition-colors"
          >
            <Route className="w-3.5 h-3.5 text-teal-300" /> Plan Routes
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Clock className="w-4 h-4 text-amber-500" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.pendingRequests}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pending Review</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <CalendarCheck className="w-4 h-4 text-blue-500" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.scheduledPickups}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Scheduled Staging</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <PackageCheck className="w-4 h-4 text-purple-500" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.completedPickups}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Completed Pickups</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Scale className="w-4 h-4 text-teal-600" />
          <p className="text-2xl font-black text-teal-700 dark:text-teal-400">{summary.totalRecordedWeightKg}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Weight (kg)</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <Route className="w-4 h-4 text-indigo-500" />
          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.totalBatches}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pickup Batches</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400">{summary.completedBatches}</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Completed Circuits</p>
        </div>
      </div>

      {/* Analytics Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Status Distribution */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Dispatches By Workflow State</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Status breakdown across all assigned pickups</p>
          </div>
          <StatusDistributionBarChart statusBreakdown={analytics?.statusBreakdown || {}} />
        </div>

        {/* Monthly Collection Trends */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Monthly Collection Volume</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Recorded request counts and physical weight trends</p>
          </div>
          <MonthlyTrendAreaChart trends={analytics?.monthlyTrends || []} />
        </div>
      </div>
    </div>
  );
};
