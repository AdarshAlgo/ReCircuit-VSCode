import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { createPickerIcon } from './mapIcons';
import { Navigation, MapPin } from 'lucide-react';

const MapClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lng, e.latlng.lat]);
    },
  });
  return null;
};

export const LocationPickerMap = ({
  coordinates = [77.2090, 28.6139], // [lon, lat] New Delhi default
  onChangeCoordinates = () => {},
}) => {
  const [position, setPosition] = useState([coordinates[1], coordinates[0]]);
  const [geoLocating, setGeoLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  useEffect(() => {
    if (coordinates && coordinates.length === 2) {
      setPosition([coordinates[1], coordinates[0]]);
    }
  }, [coordinates]);

  const handlePick = (newCoords) => {
    // newCoords is [lon, lat]
    setPosition([newCoords[1], newCoords[0]]);
    onChangeCoordinates([
      Math.round(newCoords[0] * 1000000) / 1000000,
      Math.round(newCoords[1] * 1000000) / 1000000,
    ]);
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser');
      return;
    }

    setGeoLocating(true);
    setGeoError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { longitude, latitude } = pos.coords;
        handlePick([longitude, latitude]);
        setGeoLocating(false);
      },
      (err) => {
        setGeoError(err.message || 'Unable to retrieve location');
        setGeoLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1 font-medium">
          <MapPin className="w-3.5 h-3.5 text-teal-600" /> Click on the map to place pickup pin
        </span>
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={geoLocating}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 hover:bg-teal-100 font-semibold transition-colors disabled:opacity-50"
        >
          <Navigation className={`w-3 h-3 ${geoLocating ? 'animate-spin' : ''}`} />
          {geoLocating ? 'Locating...' : 'Use My GPS Location'}
        </button>
      </div>

      {geoError && <p className="text-xs text-rose-600">{geoError}</p>}

      <div className="w-full h-[280px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 relative">
        <MapContainer
          center={position}
          zoom={14}
          scrollWheelZoom={false}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onPick={handlePick} />

          <Marker
            position={position}
            icon={createPickerIcon()}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const marker = e.target;
                const latlng = marker.getLatLng();
                handlePick([latlng.lng, latlng.lat]);
              },
            }}
          />
        </MapContainer>
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
        <span>Longitude: {coordinates[0]}</span>
        <span>Latitude: {coordinates[1]}</span>
      </div>
    </div>
  );
};
