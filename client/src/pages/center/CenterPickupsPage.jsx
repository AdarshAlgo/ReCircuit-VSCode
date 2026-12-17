import React, { useState, useEffect } from 'react';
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
  Check,
  X,
  Scale,
  RotateCcw,
  User,
  Phone,
  FileText,
  Clock,
} from 'lucide-react';

export const CenterPickupsPage = () => {
  const [pickups, setPickups] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alertInfo, setAlertInfo] = useState(null);

  // Modals
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [weightModalOpen, setWeightModalOpen] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);

  const fetchPickups = async (page = 1) => {
    try {
      setLoading(true);
      const res = await pickupApi.getCenterPickups({
        status: statusFilter || undefined,
        unassignedOnly,
        page,
        limit: 15,
      });
      if (res.success && res.data) {
        setPickups(res.data.pickups || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      console.error('[CenterPickupsPage] Fetch error:', err);
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load requests for your facility',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups(1);
  }, [statusFilter, unassignedOnly]);

  const handleUpdateStatus = async (pickupId, newStatus, actualWeight = null, note = '') => {
    try {
      setActionSubmitting(true);
      const res = await pickupApi.updatePickupStatus(pickupId, {
        status: newStatus,
        actualWeightKg: actualWeight !== null ? parseFloat(actualWeight) : undefined,
        note,
      });

      if (res.success) {
        setAlertInfo({
          type: 'success',
          message: `Request status transitioned to '${newStatus}' successfully`,
        });
        setWeightModalOpen(false);
        setSelectedPickup(null);
        fetchPickups(pagination.page);
      }
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Status transition failed',
      });
    } finally {
      setActionSubmitting(false);
    }
  };

  const openCollectedModal = (pickup) => {
    setSelectedPickup(pickup);
    const est = pickup.items?.reduce((a, b) => a + b.estimatedWeightKg, 0) || 5.0;
    setWeightInput(est.toString());
    setActionNote('Collected by facility driver');
    setWeightModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          <Package className="w-6 h-6 text-teal-600" /> Incoming Pickup Requests
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review citizen electronics requests, validate categories, update statuses, and record physical weights.
        </p>
      </div>

      {alertInfo && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {['', 'pending', 'accepted', 'scheduled', 'collected', 'processed', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setUnassignedOnly(false);
              }}
              className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors capitalize ${
                statusFilter === st && !unassignedOnly
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {st || 'All Pickups'}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={unassignedOnly}
            onChange={(e) => {
              setUnassignedOnly(e.target.checked);
              if (e.target.checked) setStatusFilter('');
            }}
            className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
          />
          <span>Unassigned for Batching Only</span>
        </label>
      </div>

      {/* Pickups Table / Cards */}
      {loading ? (
        <LoadingSpinner message="Fetching dispatches..." />
      ) : pickups.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No requests match criteria"
          description="There are currently no pickup requests in this status category."
        />
      ) : (
        <div className="space-y-3">
          {pickups.map((pickup) => (
            <div
              key={pickup._id}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 hover:border-slate-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                    #{pickup._id.slice(-6).toUpperCase()}
                  </span>
                  <StatusBadge status={pickup.status} />
                  {pickup.batchId && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-mono text-[11px] border border-indigo-200 dark:border-indigo-800/70">
                      Batch: {pickup.batchId.name || 'Assigned'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Preferred: {new Date(pickup.preferredDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                {/* Citizen Details */}
                <div>
                  <span className="text-slate-400 block font-medium mb-1">Resident Contact</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    {pickup.citizenId?.name || 'Resident'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {pickup.citizenId?.phone || pickup.citizenId?.email || 'N/A'}
                  </p>
                </div>

                {/* Items */}
                <div>
                  <span className="text-slate-400 block font-medium mb-1">Item Categories</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {pickup.items?.map((i) => `${i.quantity}x ${i.category.replace('_', ' ')}`).join(', ')}
                  </p>
                  <p className="text-slate-400 font-mono text-[11px] mt-0.5">
                    Est: ~{pickup.items?.reduce((a, b) => a + b.estimatedWeightKg, 0).toFixed(1)} kg
                  </p>
                </div>

                {/* Pickup Location */}
                <div>
                  <span className="text-slate-400 block font-medium mb-1">Location Coordinates</span>
                  <p className="text-slate-700 dark:text-slate-300 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span>{pickup.pickupLocation?.address?.formatted || pickup.pickupLocation?.address?.street}</span>
                  </p>
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPickup(pickup)}
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> View Full Request Detail
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Pending state actions: Accept or Reject */}
                  {pickup.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={actionSubmitting}
                        onClick={() =>
                          handleUpdateStatus(pickup._id, 'accepted', null, 'Request approved by facility operator')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 transition-colors shadow-2xs"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept Request
                      </button>
                      <button
                        type="button"
                        disabled={actionSubmitting}
                        onClick={() =>
                          handleUpdateStatus(pickup._id, 'rejected', null, 'Rejected by center operator')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-rose-600 font-semibold text-xs hover:bg-rose-50 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}

                  {/* Scheduled state actions: Mark as Collected */}
                  {pickup.status === 'scheduled' && (
                    <button
                      type="button"
                      disabled={actionSubmitting}
                      onClick={() => openCollectedModal(pickup)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 transition-colors shadow-2xs"
                    >
                      <Scale className="w-3.5 h-3.5" /> Record Weight & Collected
                    </button>
                  )}

                  {/* Collected state actions: Mark as Processed/Recycled */}
                  {pickup.status === 'collected' && (
                    <button
                      type="button"
                      disabled={actionSubmitting}
                      onClick={() =>
                        handleUpdateStatus(
                          pickup._id,
                          'processed',
                          null,
                          'Material sorted, depolluted and recycled under facility standard protocols'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 text-white font-semibold text-xs hover:bg-purple-700 transition-colors shadow-2xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Mark Processed / Recycled
                    </button>
                  )}
                </div>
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

      {/* Record Weight & Collected Modal */}
      {weightModalOpen && selectedPickup && (
        <Modal
          isOpen={weightModalOpen}
          onClose={() => setWeightModalOpen(false)}
          title="Record Physical Weight & Mark Collected"
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-300">
              Enter the verified scale weight recorded upon collection for request{' '}
              <strong className="text-slate-900 dark:text-slate-100">#{selectedPickup._id.slice(-6).toUpperCase()}</strong>.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Actual Measured Weight (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Operator Collection Note
              </label>
              <input
                type="text"
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                disabled={actionSubmitting}
                onClick={() => setWeightModalOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionSubmitting || !weightInput}
                onClick={() =>
                  handleUpdateStatus(selectedPickup._id, 'collected', weightInput, actionNote)
                }
                className="px-5 py-2 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-50"
              >
                {actionSubmitting ? 'Recording...' : 'Confirm Collected'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Detail Modal */}
      {selectedPickup && !weightModalOpen && (
        <Modal
          isOpen={!!selectedPickup}
          onClose={() => setSelectedPickup(null)}
          title={`Request #${selectedPickup._id.slice(-6).toUpperCase()} Details`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <StatusBadge status={selectedPickup.status} />
              <span className="text-slate-400 font-mono text-[11px]">
                Created: {new Date(selectedPickup.createdAt).toLocaleString()}
              </span>
            </div>

            <div>
              <h5 className="font-bold text-slate-800 dark:text-slate-200 mb-1">Resident Details</h5>
              <p className="text-slate-700 dark:text-slate-300">{selectedPickup.citizenId?.name} ({selectedPickup.citizenId?.email})</p>
              <p className="text-slate-500 dark:text-slate-400 font-mono">{selectedPickup.citizenId?.phone || 'No phone'}</p>
            </div>

            <div>
              <h5 className="font-bold text-slate-800 dark:text-slate-200 mb-1">Pickup Address & GPS</h5>
              <p className="text-slate-700 dark:text-slate-300">{selectedPickup.pickupLocation?.address?.formatted || selectedPickup.pickupLocation?.address?.street}</p>
              <p className="text-slate-400 font-mono text-[11px] mt-0.5">
                Coords: [{selectedPickup.pickupLocation?.location?.coordinates?.[0]}, {selectedPickup.pickupLocation?.location?.coordinates?.[1]}]
              </p>
            </div>

            <div>
              <h5 className="font-bold text-slate-800 dark:text-slate-200 mb-1">Requested Items</h5>
              <div className="bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl space-y-1">
                {selectedPickup.items?.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{it.quantity}x {it.category.replace('_', ' ')}</span>
                    <span className="font-mono text-slate-400">~{it.estimatedWeightKg} kg</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPickup(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
