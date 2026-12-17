import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as pickupApi from '../../api/pickupApi';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import {
  Package,
  Calendar,
  MapPin,
  Clock,
  Ban,
  CheckCircle,
  PlusCircle,
  FileText,
  ChevronRight,
} from 'lucide-react';

export const MyPickupsPage = () => {
  const [pickups, setPickups] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [alertInfo, setAlertInfo] = useState(null);

  const fetchPickups = async (page = 1) => {
    try {
      setLoading(true);
      const res = await pickupApi.getMyPickups({
        status: statusFilter || undefined,
        page,
        limit: 10,
      });
      if (res.success && res.data) {
        setPickups(res.data.pickups || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      console.error('[MyPickupsPage] Fetch error:', err);
      setAlertInfo({ type: 'error', message: 'Failed to load pickup requests' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups(1);
  }, [statusFilter]);

  const handleOpenCancel = (pickup) => {
    setSelectedPickup(pickup);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedPickup) return;
    try {
      setCancelling(true);
      const res = await pickupApi.cancelPickup(selectedPickup._id, cancelReason || 'Cancelled by resident');
      if (res.success) {
        setAlertInfo({ type: 'success', message: 'Pickup request cancelled successfully' });
        setCancelModalOpen(false);
        setSelectedPickup(null);
        fetchPickups(pagination.page);
      }
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to cancel pickup',
      });
    } finally {
      setCancelling(false);
    }
  };

  const isCancellable = (status) => ['pending', 'accepted', 'scheduled'].includes(status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Package className="w-6 h-6 text-teal-600" /> My Pickup Requests
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track status progression, view scheduled route details, or manage your dispatches.
          </p>
        </div>

        <Link
          to="/citizen/new-pickup"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 shadow-sm transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> New Pickup Request
        </Link>
      </div>

      {alertInfo && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {['', 'pending', 'accepted', 'scheduled', 'collected', 'processed', 'cancelled'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors capitalize ${
              statusFilter === st
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            {st ? st.replace('_', ' ') : 'All Requests'}
          </button>
        ))}
      </div>

      {/* Main Pickups List */}
      {loading ? (
        <LoadingSpinner message="Loading your dispatches..." />
      ) : pickups.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No requests found"
          description={
            statusFilter
              ? `You have no pickup requests currently in '${statusFilter}' status.`
              : 'You have not submitted any electronics pickup requests yet.'
          }
          action={
            <Link
              to="/citizen/new-pickup"
              className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-semibold hover:bg-teal-700"
            >
              Schedule A Pickup
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {pickups.map((pickup) => (
            <div
              key={pickup._id}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-slate-300 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                    #{pickup._id.slice(-6).toUpperCase()}
                  </span>
                  <StatusBadge status={pickup.status} />
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Preferred: {new Date(pickup.preferredDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium mb-1">Target Facility</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{pickup.centerId?.name || 'Recycling Depot'}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{pickup.centerId?.address?.street}, {pickup.centerId?.address?.city}</p>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium mb-1">Items To Collect</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {pickup.items?.map((i) => `${i.quantity}x ${i.category.replace('_', ' ')}`).join(', ')}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 font-mono">
                    Est. Weight: ~{pickup.items?.reduce((a, b) => a + b.estimatedWeightKg, 0).toFixed(1)} kg
                  </p>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium mb-1">Pickup Address</span>
                  <p className="text-slate-700 dark:text-slate-300 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span>{pickup.pickupLocation?.address?.formatted || pickup.pickupLocation?.address?.street}</span>
                  </p>
                </div>
              </div>

              {pickup.actualWeightKg !== null && pickup.actualWeightKg !== undefined && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 text-xs flex items-center justify-between">
                  <span className="font-medium">Recorded Verified Collected Weight:</span>
                  <span className="font-mono font-bold text-sm">{pickup.actualWeightKg} kg</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedPickup(pickup)}
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> View Status Timeline & Details
                </button>

                {isCancellable(pickup.status) && (
                  <button
                    type="button"
                    onClick={() => handleOpenCancel(pickup)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchPickups(pagination.page - 1)}
                className="px-3 py-1 text-xs border rounded-lg bg-white dark:bg-slate-900 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400 py-1">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchPickups(pagination.page + 1)}
                className="px-3 py-1 text-xs border rounded-lg bg-white dark:bg-slate-900 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Request Details & Timeline Modal */}
      {selectedPickup && !cancelModalOpen && (
        <Modal
          isOpen={!!selectedPickup}
          onClose={() => setSelectedPickup(null)}
          title={`Pickup Request #${selectedPickup._id.slice(-6).toUpperCase()}`}
        >
          <div className="space-y-6 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block font-medium">Current Status</span>
                <div className="mt-1">
                  <StatusBadge status={selectedPickup.status} />
                </div>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block font-medium">Submitted On</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {new Date(selectedPickup.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Status Progression Timeline */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-3 text-xs uppercase tracking-wider">
                Status History Timeline
              </h4>
              <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {selectedPickup.statusHistory?.map((hist, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-teal-600 ring-4 ring-white" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-slate-100 capitalize">{hist.status}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(hist.changedAt).toLocaleString()}
                        </span>
                      </div>
                      {hist.note && <p className="text-slate-600 dark:text-slate-300 mt-0.5">{hist.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Items details */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-2">Registered Items</h4>
              <div className="bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                {selectedPickup.items?.map((item, idx) => (
                  <div key={idx} className="py-1.5 flex justify-between text-slate-700 dark:text-slate-300">
                    <span className="font-medium">{item.quantity}x {item.category.replace('_', ' ')}</span>
                    <span className="font-mono text-slate-400">~{item.estimatedWeightKg} kg</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedPickup.notes && (
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Access Notes</h4>
                <p className="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl">{selectedPickup.notes}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedPickup(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelModalOpen && selectedPickup && (
        <Modal
          isOpen={cancelModalOpen}
          onClose={() => setCancelModalOpen(false)}
          title="Cancel Pickup Request"
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-300">
              Are you sure you want to cancel pickup request{' '}
              <strong className="text-slate-900 dark:text-slate-100">#{selectedPickup._id.slice(-6).toUpperCase()}</strong>?
              This action cannot be undone.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Reason for cancellation (optional):
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Disposed elsewhere, rescheduled plans..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium"
              >
                Keep Request
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-5 py-2 bg-rose-600 text-white rounded-xl font-semibold hover:bg-rose-700 disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
