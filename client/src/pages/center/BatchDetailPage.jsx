import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as batchApi from '../../api/batchApi';
import { RouteMap } from '../../components/maps/RouteMap';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import {
  Route,
  Zap,
  Play,
  CheckCircle2,
  MapPin,
  Clock,
  TrendingDown,
  Building2,
  Calendar,
  Layers,
  ArrowLeft,
  AlertTriangle,
  RotateCw,
} from 'lucide-react';

export const BatchDetailPage = () => {
  const { id } = useParams();
  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [alertInfo, setAlertInfo] = useState(null);

  const fetchBatch = async () => {
    try {
      setLoading(true);
      const res = await batchApi.getBatchById(id);
      if (res.success && res.data?.batch) {
        setBatch(res.data.batch);
      }
    } catch (err) {
      console.error('[BatchDetailPage] Error:', err);
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load batch circuit details',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatch();
  }, [id]);

  const handleOptimizeRoute = async () => {
    try {
      setOptimizing(true);
      setAlertInfo(null);
      const res = await batchApi.optimizeBatchRoute(id);
      if (res.success && res.data?.batch) {
        setBatch(res.data.batch);
        setAlertInfo({
          type: 'success',
          message: `Road route successfully optimized! Distance: ${(res.data.routeDistanceMeters / 1000).toFixed(2)} km (${res.data.reductionPercent}% efficiency gain)`,
        });
      }
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Route optimization failed',
      });
    } finally {
      setOptimizing(false);
    }
  };

  const handleStartBatch = async () => {
    try {
      setUpdatingStatus(true);
      const res = await batchApi.startBatch(id);
      if (res.success && res.data?.batch) {
        setBatch(res.data.batch);
        setAlertInfo({ type: 'success', message: 'Batch marked as in progress' });
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.response?.data?.message || 'Failed to start batch' });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCompleteBatch = async () => {
    try {
      setUpdatingStatus(true);
      const res = await batchApi.completeBatch(id);
      if (res.success && res.data?.batch) {
        setBatch(res.data.batch);
        setAlertInfo({ type: 'success', message: 'Batch marked as completed' });
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.response?.data?.message || 'Failed to complete batch' });
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading batch circuit..." />;
  }

  if (!batch) {
    return (
      <div className="text-center py-12 space-y-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Batch Not Found</h2>
        <Link to="/center/batches" className="text-xs text-teal-600 font-semibold hover:underline">
          &larr; Back to Batches
        </Link>
      </div>
    );
  }

  // Display ordered stops if optimized, otherwise raw requestIds
  const displayStops =
    batch.orderedRequestIds && batch.orderedRequestIds.length > 0
      ? batch.orderedRequestIds
      : batch.requestIds || [];

  const origDistKm = batch.originalDistanceMeters ? (batch.originalDistanceMeters / 1000).toFixed(2) : '0';
  const optDistKm = batch.routeDistanceMeters ? (batch.routeDistanceMeters / 1000).toFixed(2) : '0';
  const origMins = Math.round((batch.originalDurationSeconds || 0) / 60);
  const optMins = Math.round((batch.routeDurationSeconds || 0) / 60);
  const hasRoute = batch.routeDistanceMeters > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to="/center/batches"
              className="text-xs text-slate-400 hover:text-slate-700 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Batches
            </Link>
            <span className="text-slate-300">&bull;</span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">#{batch._id.slice(-6).toUpperCase()}</span>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{batch.name}</h1>
            <StatusBadge status={batch.status} />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Optimize Route Button */}
          {batch.status !== 'completed' && batch.status !== 'cancelled' && (
            <button
              type="button"
              disabled={optimizing}
              onClick={handleOptimizeRoute}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 shadow-md shadow-teal-700/20 transition-all disabled:opacity-50"
            >
              <Zap className={`w-3.5 h-3.5 ${optimizing ? 'animate-spin' : ''}`} />
              {optimizing ? 'Calculating OSRM Road Route...' : hasRoute ? 'Recalculate Route' : 'Optimize Route (OSRM)'}
            </button>
          )}

          {/* Start Batch */}
          {['draft', 'planned'].includes(batch.status) && (
            <button
              type="button"
              disabled={updatingStatus}
              onClick={handleStartBatch}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 shadow-sm transition-all disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" /> Start Circuit
            </button>
          )}

          {/* Complete Batch */}
          {batch.status === 'in_progress' && (
            <button
              type="button"
              disabled={updatingStatus}
              onClick={handleCompleteBatch}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 shadow-sm transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark Circuit Completed
            </button>
          )}
        </div>
      </div>

      {alertInfo && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}

      {/* Main Grid: Interactive Map (7 Cols) + Route Intelligence & Stops (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Route Map */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Route className="w-4 h-4 text-teal-600" /> Circuit Visualizer (OpenStreetMap & Road Polyline)
            </h3>
            <span className="text-[11px] text-slate-400">
              Starts & ends at depot
            </span>
          </div>

          <div className="h-[520px] w-full">
            <RouteMap
              depotCenter={batch.centerId}
              stops={displayStops}
              routeGeometry={batch.routeGeometry}
            />
          </div>
        </div>

        {/* Route Intelligence Panel & Stop Sequencing */}
        <div className="lg:col-span-5 space-y-5">
          {/* Performance Comparison Widget */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
                Routing Intelligence & Metrics
              </h3>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {batch.routeProvider || 'osrm'}
              </span>
            </div>

            {hasRoute ? (
              <div className="space-y-4 text-xs">
                {/* Distance & Time Comparison Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Original Sequence</span>
                    <p className="text-base font-extrabold text-slate-800 dark:text-slate-200">{origDistKm} km</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">~{origMins} mins travel</p>
                  </div>

                  <div className="p-3 bg-teal-50 dark:bg-teal-950/50 rounded-2xl border border-teal-100 dark:border-teal-900/60 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-teal-700 dark:text-teal-400">Optimized Road Tour</span>
                    <p className="text-base font-extrabold text-teal-900 dark:text-teal-200">{optDistKm} km</p>
                    <p className="text-[11px] text-teal-700 dark:text-teal-400 font-medium">~{optMins} mins travel</p>
                  </div>
                </div>

                {/* Efficiency calculation banner */}
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-between text-emerald-900 dark:text-emerald-200 font-semibold">
                  <span className="flex items-center gap-1.5 text-xs">
                    <TrendingDown className="w-4 h-4 text-emerald-600" /> Road Distance Reduction:
                  </span>
                  <span className="font-bold text-sm">
                    {batch.reductionPercent > 0 ? `-${batch.reductionPercent}%` : `${batch.reductionPercent}%`}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 space-y-0.5 pt-1">
                  <p>
                    Computed using nearest-neighbor road network graph starting from depot and returning after final pickup.
                  </p>
                  {batch.routeGeneratedAt && (
                    <p className="font-mono">
                      Generated: {new Date(batch.routeGeneratedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-500 dark:text-slate-400 text-xs space-y-2">
                <Clock className="w-8 h-8 text-slate-300 mx-auto" />
                <p>Route geometry and mileage have not been calculated yet.</p>
                <p className="text-[11px] text-slate-400">
                  Click "Optimize Route (OSRM)" to run distance-matrix optimization.
                </p>
              </div>
            )}
          </div>

          {/* Ordered Stops List */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
                Visit Sequence ({displayStops.length} Stops)
              </h3>
              <span className="text-[11px] text-teal-700 dark:text-teal-400 font-medium">
                {batch.orderedRequestIds?.length > 0 ? 'Optimized Order' : 'Initial Order'}
              </span>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1 text-xs">
              {/* Depot Origin */}
              <div className="p-2.5 rounded-xl bg-teal-50/50 dark:bg-teal-950/30 border border-teal-200/60 flex items-center gap-2 text-teal-900 dark:text-teal-200 font-semibold">
                <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-400 flex-shrink-0" />
                <div className="truncate">
                  <span>Depot: {batch.centerId?.name || 'Recycling Center'}</span>
                  <span className="block text-[10px] text-teal-700 dark:text-teal-400/80 font-normal">Start collection circuit</span>
                </div>
              </div>

              {/* Intermediate Stops */}
              {displayStops.map((stop, idx) => (
                <div
                  key={stop._id || idx}
                  className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      Stop #{idx + 1} &bull; {stop.citizenId?.name || 'Resident'}
                    </span>
                    <StatusBadge status={stop.status} />
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1">
                    <MapPin className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span>{stop.pickupLocation?.address?.formatted || stop.pickupLocation?.address?.street}</span>
                  </p>

                  <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>
                      {stop.items?.map((it) => `${it.quantity}x ${it.category}`).join(', ')}
                    </span>
                    <span>~{stop.items?.reduce((a, b) => a + b.estimatedWeightKg, 0).toFixed(1)} kg</span>
                  </div>
                </div>
              ))}

              {/* Depot Return */}
              <div className="p-2.5 rounded-xl bg-teal-50/50 dark:bg-teal-950/30 border border-teal-200/60 flex items-center gap-2 text-teal-900 dark:text-teal-200 font-semibold">
                <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-400 flex-shrink-0" />
                <div className="truncate">
                  <span>Return to Depot: {batch.centerId?.name || 'Recycling Center'}</span>
                  <span className="block text-[10px] text-teal-700 dark:text-teal-400/80 font-normal">Unload e-waste for processing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
