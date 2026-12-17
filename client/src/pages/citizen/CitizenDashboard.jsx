import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as analyticsApi from '../../api/analyticsApi';
import * as pickupApi from '../../api/pickupApi';
import { StatusBadge } from '../../components/common/StatusBadge';
import { CategoryPieChart } from '../../components/charts/AnalyticsCharts';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import {
  Package,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  PlusCircle,
  ArrowRight,
  MapPin,
} from 'lucide-react';

export const CitizenDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [recentPickups, setRecentPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [analyticsRes, pickupsRes] = await Promise.all([
          analyticsApi.getCitizenAnalytics(),
          pickupApi.getMyPickups({ limit: 5 }),
        ]);

        if (analyticsRes.success) setAnalytics(analyticsRes.data);
        if (pickupsRes.success) setRecentPickups(pickupsRes.data.pickups || []);
      } catch (err) {
        console.error('[CitizenDashboard] Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading your environmental impact..." />;
  }

  const summary = analytics?.summary || {
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedPickups: 0,
    totalRecordedWeightKg: 0,
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-700 to-forest-800 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-semibold tracking-wider uppercase text-teal-200">
            Resident Pickup Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-teal-100 max-w-xl leading-relaxed">
            Track your electronics collection requests and verified environmental contributions.
          </p>
        </div>

        <Link
          to="/citizen/new-pickup"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-slate-900 text-teal-900 dark:text-teal-200 font-bold text-xs hover:bg-teal-50 shadow-md transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-teal-600" />
          Schedule A Pickup
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary.totalRequests}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Pickups</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-amber-600">{summary.pendingRequests}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Review</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-blue-600">{summary.scheduledPickups}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Scheduled / Routes</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-emerald-600">{summary.completedPickups}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed Pickups</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2 col-span-2 sm:col-span-1">
          <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-teal-700 dark:text-teal-400">{summary.totalRecordedWeightKg} <span className="text-sm font-semibold">kg</span></p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Verified Collected</p>
          </div>
        </div>
      </div>

      {/* Analytics & Recent Requests Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Pickups (7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Recent Pickup Requests</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Your latest electronics collection dispatches</p>
            </div>
            <Link
              to="/citizen/pickups"
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentPickups.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No pickup requests yet"
              description="Schedule your first electronics pickup to have old computers, phones, or batteries responsibly collected."
              action={
                <Link
                  to="/citizen/new-pickup"
                  className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-semibold hover:bg-teal-700"
                >
                  Create Request
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentPickups.map((req) => (
                <div key={req._id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                        #{req._id.slice(-6).toUpperCase()}
                      </span>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {req.centerId?.name || 'Recycling Center'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {req.items?.map((i) => `${i.quantity}x ${i.category.replace('_', ' ')}`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {new Date(req.preferredDate).toLocaleDateString()}
                    </p>
                    <Link
                      to="/citizen/pickups"
                      className="text-[11px] text-teal-600 font-medium hover:underline"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Categories Distribution Chart (5 Cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">E-Waste Categories</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Distribution of recycled items by category</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-[10px] font-bold uppercase tracking-wider border border-teal-100 dark:border-teal-900/60">
              Breakdown
            </span>
          </div>

          <CategoryPieChart data={analytics?.categories || []} />
        </div>
      </div>
    </div>
  );
};
