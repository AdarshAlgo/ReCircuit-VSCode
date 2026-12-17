import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { createCenterIcon } from './mapIcons';
import { MapPin, Phone, CheckCircle, Navigation } from 'lucide-react';

const RecenterMap = ({ centerCoords, zoom = 12 }) => {
  const map = useMap();
  useEffect(() => {
    if (centerCoords && centerCoords[0] && centerCoords[1]) {
      map.setView(centerCoords, zoom);
    }
  }, [centerCoords, zoom, map]);
  return null;
};

export const CenterMap = ({
  centers = [],
  selectedCenter = null,
  onSelectCenter = () => {},
  userLocation = null,
  defaultCenter = [28.6139, 77.2090], // New Delhi fallback
  zoom = 12,
}) => {
  // Determine map center
  let activeCenterCoords = defaultCenter;
  if (selectedCenter && selectedCenter.location && selectedCenter.location.coordinates) {
    activeCenterCoords = [selectedCenter.location.coordinates[1], selectedCenter.location.coordinates[0]];
  } else if (userLocation) {
    activeCenterCoords = [userLocation.latitude, userLocation.longitude];
  } else if (centers.length > 0 && centers[0].location?.coordinates) {
    activeCenterCoords = [centers[0].location.coordinates[1], centers[0].location.coordinates[0]];
  }

  return (
    <div className="w-full h-full min-h-[420px] rounded-2xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 relative">
      <MapContainer
        center={activeCenterCoords}
        zoom={zoom}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <RecenterMap centerCoords={activeCenterCoords} zoom={zoom} />

        {/* User Location Marker */}
        {userLocation && (
          <Marker
            position={[userLocation.latitude, userLocation.longitude]}
            icon={createCenterIcon(false)}
          >
            <Popup>
              <div className="p-1 font-sans text-xs">
                <span className="font-semibold text-blue-600 flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" /> Your Current Location
                </span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Center Markers */}
        {centers.map((center) => {
          const isSelected = selectedCenter && selectedCenter._id === center._id;
          const coords = [center.location.coordinates[1], center.location.coordinates[0]];

          return (
            <Marker
              key={center._id}
              position={coords}
              icon={createCenterIcon(isSelected)}
              eventHandlers={{
                click: () => onSelectCenter(center),
              }}
            >
              <Popup>
                <div className="p-1 font-sans max-w-xs">
                  <div className="flex items-center gap-1 text-emerald-700 text-xs font-semibold mb-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Verified Center
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{center.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                    <MapPin className="w-3 h-3 flex-shrink-0 mt-0.5 text-slate-400" />
                    {center.address?.formatted || `${center.address?.street}, ${center.address?.city}`}
                  </p>
                  {center.contactPhone && (
                    <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" /> {center.contactPhone}
                    </p>
                  )}
                  {center.distanceKm !== undefined && (
                    <p className="text-xs font-medium text-teal-700 mt-1">
                      Distance: ~{center.distanceKm} km
                    </p>
                  )}
                  <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-1">
                    {center.acceptedCategories?.slice(0, 3).map((cat) => (
                      <span
                        key={cat}
                        className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px]"
                      >
                        {cat.replace('_', ' ')}
                      </span>
                    ))}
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
