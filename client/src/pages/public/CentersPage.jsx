import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as centerApi from '../../api/centerApi';
import { CenterMap } from '../../components/maps/CenterMap';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import {
  Search,
  MapPin,
  Phone,
  CheckCircle,
  Filter,
  Navigation,
  ArrowRight,
  ShieldCheck,
  Building2,
} from 'lucide-react';

const CATEGORIES = [
  { id: '', label: 'All Categories' },
  { id: 'laptops', label: 'Laptops & Computers' },
  { id: 'smartphones', label: 'Smartphones & Tablets' },
  { id: 'batteries', label: 'Batteries' },
  { id: 'screens_displays', label: 'Screens & Displays' },
  { id: 'cables_chargers', label: 'Cables & Chargers' },
  { id: 'large_appliances', label: 'Appliances' },
];

export const CentersPage = () => {
  const navigate = useNavigate();
  const [centers, setCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [modalCenter, setModalCenter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadCenters = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      if (userLocation) {
        // Use geospatial nearby query
        const res = await centerApi.getNearbyCenters({
          longitude: userLocation.longitude,
          latitude: userLocation.latitude,
          category: category || undefined,
          maxDistanceKm: 60,
        });
        if (res.success && res.data?.centers) {
          setCenters(res.data.centers);
          if (res.data.centers.length > 0) {
            setSelectedCenter(res.data.centers[0]);
          }
        }
      } else {
        const res = await centerApi.getVerifiedCenters({
          search: search || undefined,
          category: category || undefined,
          limit: 30,
        });
        if (res.success && res.data?.centers) {
          setCenters(res.data.centers);
          if (res.data.centers.length > 0) {
            setSelectedCenter(res.data.centers[0]);
          }
        }
      }
    } catch (err) {
      console.error('[CentersPage] Error fetching centers:', err);
      setErrorMsg('Failed to load centers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCenters();
  }, [category, userLocation]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setUserLocation(null);
    loadCenters();
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setLocating(false);
      },
      (err) => {
        alert(`Location permission denied or unavailable: ${err.message}`);
        setLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleScheduleAtCenter = (center) => {
    navigate('/citizen/new-pickup', { state: { preselectedCenterId: center._id } });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-teal-600" /> Authorized Collection Centers
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse verified e-waste disposal centers on the map and schedule your collection request.
          </p>
        </div>

        <button
          onClick={handleGetLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/80 font-semibold text-xs hover:bg-teal-100 transition-colors shadow-2xs disabled:opacity-50"
        >
          <Navigation className={`w-4 h-4 text-teal-600 ${locating ? 'animate-spin' : ''}`} />
          {locating ? 'Acquiring GPS...' : userLocation ? 'GPS Filter Active' : 'Find Centers Near Me'}
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by center name, locality, city, or PIN code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            Search
          </button>
        </form>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mr-1" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors font-medium ${
                category === cat.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Layout: List + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Centers List View (5 Cols on Desktop) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
            <span>
              {centers.length} {centers.length === 1 ? 'Center' : 'Centers'} Found
            </span>
            {userLocation && (
              <span className="text-teal-700 dark:text-teal-400 font-medium">Sorted by distance</span>
            )}
          </div>

          {loading ? (
            <LoadingSpinner message="Searching centers..." />
          ) : centers.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No centers found"
              description="No verified recycling facilities matched your search criteria or radius."
              action={
                <button
                  onClick={() => {
                    setSearch('');
                    setCategory('');
                    setUserLocation(null);
                    loadCenters();
                  }}
                  className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-semibold hover:bg-teal-700"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {centers.map((center) => {
                const isSelected = selectedCenter && selectedCenter._id === center._id;
                return (
                  <div
                    key={center._id}
                    onClick={() => setSelectedCenter(center)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/30 dark:bg-teal-950/30 shadow-sm ring-1 ring-teal-500/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 hover:shadow-2xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        {center.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/70 flex-shrink-0">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                      <span>{center.address?.formatted || `${center.address?.street}, ${center.address?.city}`}</span>
                    </p>

                    {center.contactPhone && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{center.contactPhone}</span>
                      </p>
                    )}

                    {center.distanceKm !== undefined && (
                      <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 mt-2">
                        Distance: ~{center.distanceKm} km away
                      </p>
                    )}

                    {/* Category tags */}
                    <div className="mt-3 flex flex-wrap gap-1">
                      {center.acceptedCategories?.slice(0, 3).map((cat) => (
                        <span
                          key={cat}
                          className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-[10px] font-medium"
                        >
                          {cat.replace('_', ' ')}
                        </span>
                      ))}
                      {center.acceptedCategories?.length > 3 && (
                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded text-[10px]">
                          +{center.acceptedCategories.length - 3} more
                        </span>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalCenter(center);
                        }}
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 font-medium"
                      >
                        View Facility Details
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleScheduleAtCenter(center);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition-colors"
                      >
                        Schedule Pickup <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Map View (7 Cols on Desktop) */}
        <div className="lg:col-span-7 sticky top-24">
          <div className="h-[600px] w-full">
            <CenterMap
              centers={centers}
              selectedCenter={selectedCenter}
              onSelectCenter={(center) => setSelectedCenter(center)}
              userLocation={userLocation}
            />
          </div>
        </div>
      </div>

      {/* Facility Details Modal */}
      {modalCenter && (
        <Modal
          isOpen={!!modalCenter}
          onClose={() => setModalCenter(null)}
          title={modalCenter.name}
        >
          <div className="space-y-4 text-xs">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-full font-semibold border border-emerald-200 dark:border-emerald-800/70">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Platform Verified E-Waste Facility
            </div>

            <div>
              <h5 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Physical Address</h5>
              <p className="text-slate-600 dark:text-slate-300">
                {modalCenter.address?.street}, {modalCenter.address?.city}, {modalCenter.address?.state}{' '}
                {modalCenter.address?.postalCode}
              </p>
              <p className="text-slate-400 text-[11px] font-mono mt-1">
                Coordinates: [{modalCenter.location?.coordinates?.[0]}, {modalCenter.location?.coordinates?.[1]}]
              </p>
            </div>

            {modalCenter.contactPhone && (
              <div>
                <h5 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Contact Telephone</h5>
                <p className="text-slate-600 dark:text-slate-300">{modalCenter.contactPhone}</p>
              </div>
            )}

            <div>
              <h5 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Accepted Electronics Categories</h5>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {modalCenter.acceptedCategories?.map((cat) => (
                  <span
                    key={cat}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md font-medium capitalize"
                  >
                    {cat.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h5 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Operational Logistics</h5>
              <p className="text-slate-600 dark:text-slate-300">
                Operating service radius: ~{modalCenter.serviceRadiusKm || 25} km
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalCenter(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const center = modalCenter;
                  setModalCenter(null);
                  handleScheduleAtCenter(center);
                }}
                className="px-4 py-2 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700"
              >
                Schedule Doorstep Pickup Here
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
