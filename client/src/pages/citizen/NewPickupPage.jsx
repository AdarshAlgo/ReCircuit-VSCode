import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import * as centerApi from '../../api/centerApi';
import * as pickupApi from '../../api/pickupApi';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import {
  CalendarPlus,
  Plus,
  Trash2,
  Building2,
  Calendar,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Package,
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  { id: 'laptops', label: 'Laptops & Computers', avgWeight: 2.5 },
  { id: 'smartphones', label: 'Smartphones & Tablets', avgWeight: 0.3 },
  { id: 'batteries', label: 'Batteries (Li-ion/Lead)', avgWeight: 0.8 },
  { id: 'screens_displays', label: 'Monitors & Displays', avgWeight: 6.0 },
  { id: 'cables_chargers', label: 'Cables & Power Adaptors', avgWeight: 0.5 },
  { id: 'large_appliances', label: 'Large Appliances', avgWeight: 18.0 },
  { id: 'peripherals', label: 'Keyboards, Mice & Accessories', avgWeight: 1.0 },
];

export const NewPickupPage = () => {
  const routerLocation = useLocation();
  const navigate = useNavigate();

  const [centers, setCenters] = useState([]);
  const [loadingCenters, setLoadingCenters] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successResult, setSuccessResult] = useState(null);
  const [reviewMode, setReviewMode] = useState(false);

  // Form State
  const [centerId, setCenterId] = useState(routerLocation.state?.preselectedCenterId || '');
  const [items, setItems] = useState([
    { category: 'laptops', quantity: 1, estimatedWeightKg: 2.5 },
  ]);
  const [address, setAddress] = useState({
    street: '',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110001',
  });
  const [coordinates, setCoordinates] = useState([77.2090, 28.6139]); // [lon, lat] New Delhi
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        setLoadingCenters(true);
        const res = await centerApi.getVerifiedCenters({ limit: 50 });
        if (res.success && res.data?.centers) {
          setCenters(res.data.centers);
          if (!centerId && res.data.centers.length > 0) {
            setCenterId(res.data.centers[0]._id);
          }
        }
      } catch (err) {
        setErrorMsg('Failed to load available collection centers');
      } finally {
        setLoadingCenters(false);
      }
    };

    fetchCenters();
  }, []);

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      { category: 'smartphones', quantity: 1, estimatedWeightKg: 0.5 },
    ]);
  };

  const handleRemoveItem = (index) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const updated = { ...item, [field]: value };
        if (field === 'category') {
          const match = CATEGORY_OPTIONS.find((c) => c.id === value);
          if (match) updated.estimatedWeightKg = match.avgWeight * (updated.quantity || 1);
        }
        if (field === 'quantity') {
          const match = CATEGORY_OPTIONS.find((c) => c.id === updated.category);
          if (match) updated.estimatedWeightKg = Math.round(match.avgWeight * Number(value) * 10) / 10;
        }
        return updated;
      })
    );
  };

  const validateForm = () => {
    if (!centerId) return 'Please choose an authorized collection center';
    if (!address.street.trim()) return 'Please enter a street address';
    if (!address.city.trim()) return 'Please enter a city';
    if (!address.postalCode.trim()) return 'Please enter a postal code';
    if (items.length === 0) return 'At least one e-waste item is required';
    for (const item of items) {
      if (!item.quantity || item.quantity < 1) return 'Quantities must be at least 1';
      if (!item.estimatedWeightKg || item.estimatedWeightKg <= 0) return 'Estimated weight must be greater than 0';
    }
    if (!preferredDate) return 'Please select a preferred pickup date';
    return null;
  };

  const handleProceedToReview = (e) => {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      setErrorMsg(error);
      return;
    }
    setErrorMsg('');
    setReviewMode(true);
  };

  const handleSubmitFinal = async () => {
    try {
      setSubmitting(true);
      setErrorMsg('');

      const payload = {
        centerId,
        items,
        pickupLocation: {
          address,
          location: {
            type: 'Point',
            coordinates,
          },
        },
        preferredDate,
        notes,
      };

      const res = await pickupApi.createPickup(payload);
      if (res.success && res.data?.pickup) {
        setSuccessResult(res.data.pickup);
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || err.message || 'Failed to submit pickup request'
      );
      setReviewMode(false);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCenterObj = centers.find((c) => c._id === centerId);
  const totalEstimatedWeight = items.reduce((acc, curr) => acc + (Number(curr.estimatedWeightKg) || 0), 0);
  const totalQuantity = items.reduce((acc, curr) => acc + (Number(curr.quantity) || 0), 0);

  if (loadingCenters) {
    return <LoadingSpinner message="Loading collection facilities..." />;
  }

  // Success Confirmation Screen
  if (successResult) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="w-16 h-16 rounded-3xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Pickup Request Submitted!</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Reference ID: <span className="font-mono font-bold text-slate-800 dark:text-slate-200">#{successResult._id}</span>
          </p>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/70 rounded-2xl text-xs text-slate-600 dark:text-slate-300 text-left space-y-2 border border-slate-100 dark:border-slate-800">
          <p className="flex justify-between">
            <span className="text-slate-400">Assigned Facility:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedCenterObj?.name || 'Recycling Center'}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-slate-400">Preferred Date:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {new Date(successResult.preferredDate).toLocaleDateString()}
            </span>
          </p>
          <p className="flex justify-between">
            <span className="text-slate-400">Total Items:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{totalQuantity} devices (~{Math.round(totalEstimatedWeight * 10) / 10} kg)</span>
          </p>
          <p className="flex justify-between">
            <span className="text-slate-400">Status:</span>
            <span className="font-semibold text-amber-600">Pending Center Review</span>
          </p>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          The collection center will review your electronics and assign this request into a fuel-optimized pickup route.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/citizen/pickups"
            className="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 transition-colors"
          >
            Track in My Pickups
          </Link>
          <button
            onClick={() => {
              setSuccessResult(null);
              setReviewMode(false);
            }}
            className="px-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            Schedule Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          <CalendarPlus className="w-6 h-6 text-teal-600" /> Schedule Doorstep E-Waste Pickup
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Specify your electronics categories, choose a facility, and pinpoint your collection location.
        </p>
      </div>

      {errorMsg && <Alert type="error" message={errorMsg} onClose={() => setErrorMsg('')} />}

      {!reviewMode ? (
        <form onSubmit={handleProceedToReview} className="space-y-6">
          {/* Section 1: Choose Center */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-teal-600" /> 1. Select Collection Facility
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Authorized Center Depot *
              </label>
              <select
                value={centerId}
                onChange={(e) => setCenterId(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              >
                {centers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} — {c.address?.street}, {c.address?.city}
                  </option>
                ))}
              </select>
              {selectedCenterObj && (
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Operating service radius: ~{selectedCenterObj.serviceRadiusKm || 25} km &bull; Phone:{' '}
                  {selectedCenterObj.contactPhone || 'N/A'}
                </p>
              )}
            </div>
          </div>

          {/* Section 2: Items to Collect */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Package className="w-4 h-4 text-teal-600" /> 2. Items For Collection
              </h3>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 hover:bg-teal-100 font-semibold text-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another Item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Device Category
                    </label>
                    <select
                      value={item.category}
                      onChange={(e) => handleItemChange(index, 'category', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value, 10) || 1)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Est. Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={item.estimatedWeightKg}
                      onChange={(e) =>
                        handleItemChange(index, 'estimatedWeightKg', parseFloat(e.target.value) || 0.1)
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
              <span>Total Estimated Units: {totalQuantity}</span>
              <span>Total Estimated Weight: ~{Math.round(totalEstimatedWeight * 10) / 10} kg</span>
            </div>
          </div>

          {/* Section 3: Address & Geospatial Coordinates */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600" /> 3. Pickup Location & Map Pin
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 24 Lodhi Road, Jor Bagh"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Interactive Location Picker Map */}
            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Verify Pickup GPS Coordinates on Map
              </label>
              <LocationPickerMap
                coordinates={coordinates}
                onChangeCoordinates={(coords) => setCoordinates(coords)}
              />
            </div>
          </div>

          {/* Section 4: Preferred Date & Notes */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600" /> 4. Scheduling & Instructions
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Preferred Pickup Date *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Access Notes / Instructions (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Buzz code #1234, left in front porch"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-8 py-3 rounded-xl bg-teal-600 text-white font-bold text-xs hover:bg-teal-700 shadow-md shadow-teal-700/20 transition-all flex items-center gap-2"
            >
              Review Request Details <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      ) : (
        /* Review Mode Before Submission */
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Review & Confirm Your Pickup</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Please verify your information before submitting to the collection facility.
            </p>
          </div>

          <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div className="pt-3 flex justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Selected Center:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{selectedCenterObj?.name}</span>
            </div>

            <div className="pt-3 flex justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Pickup Address:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100 text-right">
                {address.street}, {address.city}, {address.state} {address.postalCode}
              </span>
            </div>

            <div className="pt-3 flex justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-medium">GPS Coordinates:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">[{coordinates[0]}, {coordinates[1]}]</span>
            </div>

            <div className="pt-3 flex justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Preferred Date:</span>
              <span className="font-bold text-teal-700 dark:text-teal-400">{new Date(preferredDate).toLocaleDateString()}</span>
            </div>

            <div className="pt-3">
              <span className="text-slate-500 dark:text-slate-400 font-medium block mb-2">Items to Collect ({totalQuantity} items):</span>
              <div className="bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl space-y-1.5">
                {items.map((i, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{i.quantity}x {i.category.replace('_', ' ')}</span>
                    <span className="font-mono text-slate-400">~{i.estimatedWeightKg} kg</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold text-slate-900 dark:text-slate-100">
                  <span>Total Estimated Weight</span>
                  <span>~{Math.round(totalEstimatedWeight * 10) / 10} kg</span>
                </div>
              </div>
            </div>

            {notes && (
              <div className="pt-3 flex justify-between">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Notes:</span>
                <span className="text-slate-700 dark:text-slate-300 max-w-xs text-right">{notes}</span>
              </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setReviewMode(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Edit
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitFinal}
              className="px-8 py-3 rounded-xl bg-teal-600 text-white font-bold text-xs hover:bg-teal-700 shadow-md shadow-teal-700/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? 'Submitting Request...' : 'Confirm & Dispatch Request'}
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
