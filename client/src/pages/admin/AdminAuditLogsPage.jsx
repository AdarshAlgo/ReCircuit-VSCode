import React, { useState, useEffect } from 'react';
import * as adminApi from '../../api/adminApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { FileText, ShieldAlert, User, Clock } from 'lucide-react';

export const AdminAuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async (page = 1) => {
    try {
      setLoading(true);
      const res = await adminApi.getAuditLogs({
        action: actionFilter || undefined,
        page,
        limit: 20,
      });
      if (res.success && res.data) {
        setLogs(res.data.logs || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      console.error('[AdminAuditLogsPage] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, [actionFilter]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          <FileText className="w-6 h-6 text-teal-600" /> System Audit Records
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Immutable server-side audit logs recording authentication, center verifications, status transitions, and route calculations.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {['', 'AUTH_REGISTER', 'AUTH_LOGIN', 'PICKUP_REQUEST_CREATED', 'PICKUP_STATUS_UPDATED', 'BATCH_ROUTE_OPTIMIZED', 'CENTER_VERIFIED'].map(
          (act) => (
            <button
              key={act}
              onClick={() => setActionFilter(act)}
              className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors ${
                actionFilter === act
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              {act || 'All Actions'}
            </button>
          )
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading audit ledger..." />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No audit records found"
          description="There are currently no recorded audit events matching this filter."
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Changes / Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-sans whitespace-nowrap">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{log.actorUserId?.name || 'System'}</p>
                      <p className="text-[10px] text-slate-400">{log.actorUserId?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="text-teal-700 dark:text-teal-400 font-semibold">{log.entityType}</span>
                      <span className="text-slate-400 text-[10px] block">#{log.entityId?.slice(-6)}</span>
                    </td>
                    <td className="px-5 py-3.5 font-sans text-xs max-w-xs truncate text-slate-600 dark:text-slate-300">
                      {log.newValue ? JSON.stringify(log.newValue) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-sans">
              <span>Page {pagination.page} of {pagination.pages} ({pagination.total} audit records)</span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => fetchLogs(pagination.page - 1)}
                  className="px-3 py-1 border rounded-lg bg-white dark:bg-slate-900 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => fetchLogs(pagination.page + 1)}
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
