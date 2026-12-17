import React, { useState, useEffect } from 'react';
import * as adminApi from '../../api/adminApi';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Package, MapPin, Calendar, Scale } from 'lucide-react';

export const AdminPickupsPage = () => {
  const [pickups, setPickups] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPickups = async (page = 1) => {
    try {
      setLoading(true);
      const res = await adminApi.getAllPickups({
        status: statusFilter || undefined,
        page,
        limit: 15,
      });
      if (res.success && res.data) {
        setPickups(res.data.pickups || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      console.error('[AdminPickupsPage] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups(1);
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          <Package className="w-6 h-6 text-teal-600" /> Platform-Wide Pickup Requests
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Complete transparent overview of all resident electronics dispatches and facility collection cycles across India.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {['', 'pending', 'accepted', 'scheduled', 'collected', 'processed', 'cancelled', 'rejected'].map(
          (st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors capitalize ${
                statusFilter === st
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              {st ? st.replace('_', ' ') : 'All Dispatches'}
            </button>
          )
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="Fetching dispatches..." />
      ) : pickups.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No dispatches found"
          description="No pickup requests match the current status filter."
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Ref ID</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Resident</th>
                  <th className="px-5 py-3.5">Assigned Facility</th>
                  <th className="px-5 py-3.5">Items</th>
                  <th className="px-5 py-3.5">Actual Weight</th>
                  <th className="px-5 py-3.5">Preferred Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pickups.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                      #{p._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{p.citizenId?.name || 'Resident'}</p>
                      <p className="text-[11px] text-slate-400">{p.citizenId?.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{p.centerId?.name || 'Center'}</p>
                      <p className="text-[11px] text-slate-400">{p.centerId?.address?.city}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {p.items?.map((i) => `${i.quantity}x ${i.category}`).join(', ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono">
                      {p.actualWeightKg !== null && p.actualWeightKg !== undefined ? (
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">{p.actualWeightKg} kg</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {new Date(p.preferredDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
              <span>Showing page {pagination.page} of {pagination.pages}</span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => fetchPickups(pagination.page - 1)}
                  className="px-3 py-1 border rounded-lg bg-white dark:bg-slate-900 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => fetchPickups(pagination.page + 1)}
                  className="px-3 py-1 border rounded-lg bg-white dark:bg-slate-900 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
