import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Removed ChangeView component to fix compatibility issues

const Map = ({ 
  latitude, 
  longitude, 
  locationName, 
  attractions = [], 
  height = '400px',
  zoom = 10 
}) => {
  // Validate coordinates
  if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
    return (
      <div className="w-full rounded-lg overflow-hidden shadow-md border bg-gray-100 flex items-center justify-center" style={{ height }}>
        <div className="text-center text-gray-500">
          <MapPin className="h-8 w-8 mx-auto mb-2" />
          <p>Map location not available</p>
        </div>
      </div>
    );
  }

  const position = [latitude, longitude];

  // Create custom icon for attractions
  const attractionIcon = new L.Icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  return (
    <div className="w-full rounded-lg overflow-hidden shadow-md border" style={{ height }}>
      <MapContainer
        center={position}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Main location marker */}
        <Marker position={position} icon={attractionIcon}>
          <Popup>
            <div className="text-center">
              <h3 className="font-bold text-lg text-gray-900">{locationName}</h3>
              <p className="text-gray-600">Main destination</p>
            </div>
          </Popup>
        </Marker>

        {/* Attraction markers */}
        {attractions.map((attraction, index) => (
          <Marker 
            key={index} 
            position={[attraction.lat, attraction.lng]} 
            icon={attractionIcon}
          >
            <Popup>
              <div className="text-center">
                <h4 className="font-semibold text-gray-900">{attraction.name}</h4>
                {attraction.description && (
                  <p className="text-sm text-gray-600 mt-1">{attraction.description}</p>
                )}
                {attraction.type && (
                  <span className="inline-block bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full mt-2">
                    {attraction.type}
                  </span>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default Map;
