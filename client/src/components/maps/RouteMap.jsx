import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { createDepotIcon, createStopIcon } from './mapIcons';
import { MapPin, Package, Home } from 'lucide-react';

const AutoFitBounds = ({ points = [] }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [points, map]);
  return null;
};

export const RouteMap = ({ depotCenter, stops = [], routeGeometry = null }) => {
  const depotCoords = depotCenter?.location?.coordinates
    ? [depotCenter.location.coordinates[1], depotCenter.location.coordinates[0]]
    : [28.6139, 77.2090]; // New Delhi fallback

  // All points for bounds fitting
  const allPoints = [depotCoords];

  // Parse polyline coordinates from routeGeometry
  // OSRM GeoJSON format: coordinates is [[lon, lat], [lon, lat], ...]
  let polylineCoords = [];
  if (routeGeometry && routeGeometry.coordinates) {
    polylineCoords = routeGeometry.coordinates.map((c) => [c[1], c[0]]);
  } else if (stops.length > 0) {
    // Fallback: connect depot -> stop1 -> stop2 -> depot
    polylineCoords = [
      depotCoords,
      ...stops.map((s) => [s.pickupLocation.location.coordinates[1], s.pickupLocation.location.coordinates[0]]),
      depotCoords,
    ];
  }

  // Add stop points to bounds
  stops.forEach((s) => {
    if (s.pickupLocation?.location?.coordinates) {
      allPoints.push([s.pickupLocation.location.coordinates[1], s.pickupLocation.location.coordinates[0]]);
    }
  });

  return (
    <div className="w-full h-full min-h-[460px] rounded-2xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 relative">
      <MapContainer
        center={depotCoords}
        zoom={13}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <AutoFitBounds points={allPoints} />

        {/* Road Route Polyline */}
        {polylineCoords.length > 1 && (
          <Polyline
            positions={polylineCoords}
            pathOptions={{
              color: '#0d9488', // teal-600
              weight: 5,
              opacity: 0.85,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
        )}

        {/* Collection Center Depot Marker */}
        <Marker position={depotCoords} icon={createDepotIcon()}>
          <Popup>
            <div className="p-1 font-sans text-xs">
              <span className="font-bold text-teal-800 flex items-center gap-1">
                <Home className="w-3.5 h-3.5" /> Start & Return Facility Depot
              </span>
              <p className="font-semibold text-slate-900 mt-1">{depotCenter?.name || 'Recycling Center'}</p>
              <p className="text-slate-500 mt-0.5">{depotCenter?.address?.formatted || depotCenter?.address?.street}</p>
            </div>
          </Popup>
        </Marker>

        {/* Ordered Pickup Stops */}
        {stops.map((stop, index) => {
          const coords = [
            stop.pickupLocation.location.coordinates[1],
            stop.pickupLocation.location.coordinates[0],
          ];
          const stopNumber = index + 1;

          return (
            <Marker key={stop._id || index} position={coords} icon={createStopIcon(stopNumber)}>
              <Popup>
                <div className="p-1 font-sans text-xs max-w-xs">
                  <div className="font-bold text-blue-700 mb-1 flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                      {stopNumber}
                    </span>
                    Stop #{stopNumber}
                  </div>
                  <p className="font-semibold text-slate-800 flex items-start gap-1">
                    <MapPin className="w-3 h-3 text-slate-400 mt-0.5" />
                    {stop.pickupLocation?.address?.formatted || stop.pickupLocation?.address?.street}
                  </p>
                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <p className="text-slate-500 font-medium flex items-center gap-1 mb-1">
                      <Package className="w-3 h-3" /> Items to collect:
                    </p>
                    <ul className="space-y-0.5 text-slate-700">
                      {stop.items?.map((item, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>{item.quantity}x {item.category.replace('_', ' ')}</span>
                          <span className="text-slate-400 font-mono">~{item.estimatedWeightKg} kg</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
