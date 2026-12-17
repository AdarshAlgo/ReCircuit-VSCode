import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import * as centerApi from '../../api/centerApi';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import {
  Building2,
  ShieldCheck,
  Clock,
  XCircle,
  Save,
  CheckCircle2,
  MapPin,
  Phone,
} from 'lucide-react';

const CATEGORY_LIST = [
  { id: 'laptops', label: 'Laptops & Computers' },
  { id: 'smartphones', label: 'Smartphones & Mobile Devices' },
  { id: 'batteries', label: 'Lithium & Rechargeable Batteries' },
  { id: 'screens_displays', label: 'Monitors, TVs & Displays' },
  { id: 'cables_chargers', label: 'Cables & Charging Accessories' },
  { id: 'large_appliances', label: 'Large Appliances & Servers' },
  { id: 'peripherals', label: 'Peripherals, Keyboards & Mice' },
];

export const CenterProfilePage = () => {
  const { user, updateUserProfile } = useAuth();
  const [center, setCenter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alertInfo, setAlertInfo] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [state, setState] = useState('Delhi');
  const [postalCode, setPostalCode] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(25);
  const [acceptedCategories, setAcceptedCategories] = useState(['laptops', 'smartphones']);
  const [coordinates, setCoordinates] = useState([77.2090, 28.6139]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      if (user.centerId) {
        const res = await centerApi.getCenterById(user.centerId);
        if (res.success && res.data?.center) {
          const c = res.data.center;
          setCenter(c);
          setName(c.name || '');
          setStreet(c.address?.street || '');
          setCity(c.address?.city || '');
          setState(c.address?.state || 'Delhi');
          setPostalCode(c.address?.postalCode || '');
          setContactPhone(c.contactPhone || '');
          setServiceRadiusKm(c.serviceRadiusKm || 25);
          setAcceptedCategories(c.acceptedCategories || ['laptops']);
          if (c.location?.coordinates) {
            setCoordinates(c.location.coordinates);
          }
        }
      }
    } catch (err) {
      console.warn('[CenterProfile] No existing profile found yet');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleToggleCategory = (catId) => {
    setAcceptedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !street || !city || !postalCode) {
      setAlertInfo({ type: 'error', message: 'Please fill in all mandatory address fields' });
      return;
    }
    if (acceptedCategories.length === 0) {
      setAlertInfo({ type: 'error', message: 'Select at least one accepted e-waste category' });
      return;
    }

    try {
      setSubmitting(true);
      setAlertInfo(null);

      const payload = {
        name,
        address: {
          street,
          city,
          state,
          postalCode,
          country: 'India',
          formatted: `${street}, ${city}, ${state} ${postalCode}`,
        },
        location: {
          type: 'Point',
          coordinates,
        },
        acceptedCategories,
        contactPhone,
        serviceRadiusKm: Number(serviceRadiusKm) || 25,
      };

      let res;
      if (center) {
        res = await centerApi.updateCenter(center._id, payload);
      } else {
        res = await centerApi.createCenter(payload);
      }

      if (res.success && res.data?.center) {
        setCenter(res.data.center);
        setAlertInfo({
          type: 'success',
          message: 'Collection facility profile successfully updated and saved',
        });
        if (!user.centerId) {
          updateUserProfile({ ...user, centerId: res.data.center._id, center: res.data.center });
        }
      }
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to save facility profile',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading facility profile..." />;
  }

  const status = center?.verificationStatus || 'pending';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          <Building2 className="w-6 h-6 text-teal-600" /> Facility Profile & Onboarding
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Configure your operational details, service radius, GPS depot coordinates, and accepted categories.
        </p>
      </div>

      {/* Verification Status Banner */}
      <div
        className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
          status === 'verified'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/70'
            : status === 'rejected'
            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-200 dark:border-rose-800/70'
            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800/70'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {status === 'verified' ? (
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : status === 'rejected' ? (
            <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          ) : (
            <Clock className="w-5 h-5 text-amber-600 flex-shrink-0" />
          )}
          <div>
            <span className="font-bold uppercase tracking-wider text-[11px]">
              Platform Verification: {status}
            </span>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] mt-0.5">
              {status === 'verified'
                ? 'Your facility is verified and publicly searchable on the recycling locator map.'
                : status === 'rejected'
                ? `Verification was rejected: ${center?.verificationNotes || 'Contact support'}`
                : 'Your profile has been submitted and is awaiting administrator verification approval.'}
            </p>
          </div>
        </div>
      </div>

      {alertInfo && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Facility Identity & Contact</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Facility Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Delhi GreenValley E-Waste Hub"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Contact Phone Number
              </label>
              <input
                type="tel"
                placeholder="+91 98110 00000"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Address and Location Map */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Facility Depot Location</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Street Address *
              </label>
              <input
                type="text"
                required
                placeholder="Block B, Connaught Place"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Pin Facility Depot Coordinates (Used as Route Start & Finish Point)
            </label>
            <LocationPickerMap
              coordinates={coordinates}
              onChangeCoordinates={(coords) => setCoordinates(coords)}
            />
          </div>
        </div>

        {/* Accepted Categories & Logistics */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Capabilities & Logistics</h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Accepted Electronics Categories *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {CATEGORY_LIST.map((cat) => {
                const checked = acceptedCategories.includes(cat.id);
                return (
                  <div
                    key={cat.id}
                    onClick={() => handleToggleCategory(cat.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-center justify-between ${
                      checked
                        ? 'bg-teal-50/70 dark:bg-teal-950/40 border-teal-500 text-teal-900 dark:text-teal-200 font-semibold'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="max-w-xs text-xs pt-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Service Radius (km): {serviceRadiusKm} km
            </label>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={serviceRadiusKm}
              onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 rounded-xl bg-teal-600 text-white font-bold text-xs hover:bg-teal-700 shadow-md shadow-teal-700/20 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Saving Profile...' : 'Save Facility Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};
