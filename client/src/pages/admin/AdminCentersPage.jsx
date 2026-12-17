import React, { useState, useEffect } from 'react';
import * as adminApi from '../../api/adminApi';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import {
  ShieldCheck,
  Check,
  X,
  Building2,
  MapPin,
  Phone,
  User,
  Clock,
} from 'lucide-react';

export const AdminCentersPage = () => {
  const [centers, setCenters] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [alertInfo, setAlertInfo] = useState(null);

  // Reject modal
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCenters = async (page = 1) => {
    try {
      setLoading(true);
      const res = await adminApi.getAdminCenters({
        status: statusFilter || undefined,
        page,
        limit: 15,
      });
      if (res.success && res.data) {
        setCenters(res.data.centers || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      console.error('[AdminCentersPage] Error:', err);
      setAlertInfo({ type: 'error', message: 'Failed to load collection centers' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters(1);
  }, [statusFilter]);

  const handleVerify = async (centerId) => {
    try {
      setSubmitting(true);
      const res = await adminApi.verifyCenter(centerId, {
        status: 'verified',
        notes: 'Administrative license verification approved.',
      });
      if (res.success) {
        setAlertInfo({ type: 'success', message: 'Facility verified and approved successfully!' });
        fetchCenters(pagination.page);
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.response?.data?.message || 'Verification failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenReject = (center) => {
    setSelectedCenter(center);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedCenter) return;
    try {
      setSubmitting(true);
      const res = await adminApi.verifyCenter(selectedCenter._id, {
        status: 'rejected',
        notes: rejectReason || 'Incomplete environmental documentation',
      });
      if (res.success) {
        setAlertInfo({ type: 'success', message: 'Facility application marked as rejected' });
        setRejectModalOpen(false);
        setSelectedCenter(null);
        fetchCenters(pagination.page);
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.response?.data?.message || 'Failed to reject center' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-teal-600" /> Facility Verification & Approvals
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review onboarding applications, verify recycling operational credentials, and manage public listing status.
        </p>
      </div>

      {alertInfo && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {['', 'pending', 'verified', 'rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors capitalize ${
              statusFilter === st
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            {st ? `${st} Facilities` : 'All Facilities'}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading facilities list..." />
      ) : centers.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No centers found"
          description="There are currently no facility applications matching this filter."
        />
      ) : (
        <div className="space-y-3">
          {centers.map((center) => (
            <div
              key={center._id}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 hover:border-slate-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{center.name}</h3>
                  <StatusBadge status={center.verificationStatus} />
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Registered: {new Date(center.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium mb-1">Operator Profile</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    {center.ownerUserId?.name || 'Operator'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{center.ownerUserId?.email}</p>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium mb-1">Facility Address</span>
                  <p className="text-slate-700 dark:text-slate-300 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span>{center.address?.formatted || `${center.address?.street}, ${center.address?.city}`}</span>
                  </p>
                  <p className="text-slate-400 font-mono text-[10px] mt-0.5">
                    Coords: [{center.location?.coordinates?.[0]}, {center.location?.coordinates?.[1]}]
                  </p>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium mb-1">Capabilities</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {center.acceptedCategories?.slice(0, 3).map((cat) => (
                      <span key={cat} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-[10px]">
                        {cat.replace('_', ' ')}
                      </span>
                    ))}
                    {center.acceptedCategories?.length > 3 && (
                      <span className="text-[10px] text-slate-400">+{center.acceptedCategories.length - 3}</span>
                    )}
                  </div>
                </div>
              </div>

              {center.verificationNotes && (
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-[11px] text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Verification Audit Note:</span>{' '}
                  {center.verificationNotes}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 text-[11px]">
                  Service radius: ~{center.serviceRadiusKm || 25} km
                </span>

                <div className="flex items-center gap-2">
                  {center.verificationStatus !== 'verified' && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleVerify(center._id)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 shadow-2xs transition-colors disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve Facility
                    </button>
                  )}

                  {center.verificationStatus !== 'rejected' && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleOpenReject(center)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-rose-600 font-semibold text-xs hover:bg-rose-50 transition-colors disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" /> Reject Application
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchCenters(pagination.page - 1)}
                className="px-3 py-1 text-xs border rounded-lg bg-white dark:bg-slate-900 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400 py-1">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchCenters(pagination.page + 1)}
                className="px-3 py-1 text-xs border rounded-lg bg-white dark:bg-slate-900 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && selectedCenter && (
        <Modal
          isOpen={rejectModalOpen}
          onClose={() => setRejectModalOpen(false)}
          title={`Reject Application: ${selectedCenter.name}`}
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-300">
              Provide a clear reason for rejecting this facility. The center operator will be notified.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Rejection Note / Grounds *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Invalid commercial license, location outside serviceable zone..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting || !rejectReason.trim()}
                onClick={handleConfirmReject}
                className="px-5 py-2 bg-rose-600 text-white rounded-xl font-semibold hover:bg-rose-700 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
