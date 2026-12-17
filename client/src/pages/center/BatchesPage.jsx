import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as batchApi from '../../api/batchApi';
import * as pickupApi from '../../api/pickupApi';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import {
  Route,
  PlusCircle,
  Calendar,
  MapPin,
  ArrowRight,
  TrendingDown,
  Clock,
  Layers,
  CheckCircle2,
} from 'lucide-react';

export const BatchesPage = () => {
  const navigate = useNavigate();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertInfo, setAlertInfo] = useState(null);

  // New Batch Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [eligibleRequests, setEligibleRequests] = useState([]);
  const [loadingEligible, setLoadingEligible] = useState(false);
  const [selectedReqIds, setSelectedReqIds] = useState([]);
  const [batchName, setBatchName] = useState('');
  const [batchDate, setBatchDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await batchApi.getBatches({ limit: 30 });
      if (res.success && res.data) {
        setBatches(res.data.batches || []);
      }
    } catch (err) {
      console.error('[BatchesPage] Error:', err);
      setAlertInfo({ type: 'error', message: 'Failed to load batches' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const openCreateBatchModal = async () => {
    try {
      setCreateModalOpen(true);
      setLoadingEligible(true);
      setSelectedReqIds([]);
      setBatchName(`Circuit-${new Date().toISOString().slice(5, 10)}-${Math.floor(100 + Math.random() * 900)}`);

      // Fetch unassigned accepted requests
      const res = await pickupApi.getCenterPickups({
        unassignedOnly: true,
        limit: 50,
      });

      if (res.success && res.data?.pickups) {
        setEligibleRequests(res.data.pickups);
        // Pre-select all eligible requests up to 8
        const initialSelect = res.data.pickups.slice(0, 8).map((p) => p._id);
        setSelectedReqIds(initialSelect);
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to fetch unassigned pickup requests' });
    } finally {
      setLoadingEligible(false);
    }
  };

  const handleToggleRequest = (id) => {
    setSelectedReqIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    if (selectedReqIds.length === 0) {
      alert('Please select at least one pickup location to build a batch');
      return;
    }

    try {
      setSubmitting(true);
      const res = await batchApi.createBatch({
        name: batchName,
        requestIds: selectedReqIds,
        scheduledAt: batchDate,
      });

      if (res.success && res.data?.batch) {
        setCreateModalOpen(false);
        navigate(`/center/batches/${res.data.batch._id}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to create batch');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Route className="w-6 h-6 text-teal-600" /> Collection Batches & Route Optimization
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Group accepted requests into daily collection circuits and calculate road-optimized tours.
          </p>
        </div>

        <button
          onClick={openCreateBatchModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 shadow-sm transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> Create New Batch
        </button>
      </div>

      {alertInfo && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}

      {loading ? (
        <LoadingSpinner message="Loading collection circuits..." />
      ) : batches.length === 0 ? (
        <EmptyState
          icon={Route}
          title="No pickup batches created yet"
          description="Group your accepted dispatches into a batch to plan road-routing and turn-by-turn stop sequences."
          action={
            <button
              onClick={openCreateBatchModal}
              className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-semibold hover:bg-teal-700"
            >
              Create First Batch
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((batch) => {
            const hasRoute = batch.routeDistanceMeters > 0;
            const distKm = Math.round((batch.routeDistanceMeters / 1000) * 10) / 10;
            const durationMins = Math.round(batch.routeDurationSeconds / 60);

            return (
              <div
                key={batch._id}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-teal-400 hover:shadow-xs transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug">
                      {batch.name}
                    </h3>
                    <StatusBadge status={batch.status} />
                  </div>

                  <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      <span>{batch.requestIds?.length || 0} Pickup Stops Assigned</span>
                    </p>
                    {batch.scheduledAt && (
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Scheduled: {new Date(batch.scheduledAt).toLocaleDateString()}</span>
                      </p>
                    )}
                  </div>

                  {/* Route metrics badge if planned */}
                  {hasRoute ? (
                    <div className="p-3 bg-teal-50/60 dark:bg-teal-950/40 rounded-xl border border-teal-100 dark:border-teal-900/60 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-teal-900 dark:text-teal-200">
                        <span>Road Distance:</span>
                        <span>{distKm} km (~{durationMins} mins)</span>
                      </div>
                      {batch.reductionPercent !== 0 && (
                        <div className="flex items-center justify-between text-[11px] text-teal-700 dark:text-teal-400 font-medium">
                          <span className="flex items-center gap-1">
                            <TrendingDown className="w-3 h-3" /> Heuristic Efficiency:
                          </span>
                          <span>
                            {batch.reductionPercent > 0 ? `-${batch.reductionPercent}% distance` : `${batch.reductionPercent}%`}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Route not yet calculated
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400">
                    ID: #{batch._id.slice(-6).toUpperCase()}
                  </span>
                  <Link
                    to={`/center/batches/${batch._id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 hover:text-teal-700"
                  >
                    Open Circuit & Route <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Batch Modal */}
      {createModalOpen && (
        <Modal
          isOpen={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          title="Create New Collection Circuit Batch"
          maxWidth="max-w-2xl"
        >
          <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Batch / Circuit Name *
                </label>
                <input
                  type="text"
                  required
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Scheduled Circuit Date
                </label>
                <input
                  type="date"
                  value={batchDate}
                  onChange={(e) => setBatchDate(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-semibold text-slate-800 dark:text-slate-200">
                  Select Unassigned Pickup Stops ({selectedReqIds.length} selected):
                </label>
                {eligibleRequests.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedReqIds(
                        selectedReqIds.length === eligibleRequests.length
                          ? []
                          : eligibleRequests.map((r) => r._id)
                      )
                    }
                    className="text-teal-600 font-semibold hover:underline"
                  >
                    {selectedReqIds.length === eligibleRequests.length ? 'Deselect All' : 'Select All'}
                  </button>
                )}
              </div>

              {loadingEligible ? (
                <LoadingSpinner size="sm" message="Loading eligible requests..." />
              ) : eligibleRequests.length === 0 ? (
                <div className="p-6 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-xl text-center text-slate-500 dark:text-slate-400">
                  No unassigned requests available. First accept pending requests in the "Incoming Requests" tab.
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 border border-slate-200 dark:border-slate-800 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-800/40">
                  {eligibleRequests.map((req) => {
                    const isChecked = selectedReqIds.includes(req._id);
                    return (
                      <div
                        key={req._id}
                        onClick={() => handleToggleRequest(req._id)}
                        className={`p-3 rounded-lg border text-left cursor-pointer transition-colors flex items-center justify-between ${
                          isChecked
                            ? 'bg-teal-50/70 dark:bg-teal-950/40 border-teal-400 text-teal-900 dark:text-teal-200'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <p className="font-bold flex items-center gap-1.5">
                            <span className="font-mono text-[11px]">#{req._id.slice(-6).toUpperCase()}</span>
                            <span>&bull; {req.citizenId?.name || 'Resident'}</span>
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {req.pickupLocation?.address?.formatted || req.pickupLocation?.address?.street}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            Items: {req.items?.map((i) => `${i.quantity}x ${i.category}`).join(', ')}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || selectedReqIds.length === 0}
                className="px-6 py-2 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Creating Batch...' : 'Create Batch & Plan Route'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
