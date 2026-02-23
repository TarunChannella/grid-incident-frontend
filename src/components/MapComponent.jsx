import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapComponent = ({ incidents }) => {
    const [position, setPosition] = useState([15.9129, 79.7400]);

    const getMarkerColor = (severity) => {
        switch (severity) {
            case 'Critical': return '#FF6B6B'; // Primary Red
            case 'High': return '#FFD93D'; // Accent Yellow
            case 'Medium': return '#4ECDC4'; // Secondary Turquoise
            case 'Low': return '#10B981'; // Green
            default: return '#4ECDC4';
        }
    };

    return (
        <MapContainer center={position} zoom={7} style={{ height: '100%', width: '100%', background: '#F7FFF7' }}>
            {/* Light 'Positron' Tiles for clean colorful look */}
            <TileLayer
                attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            {incidents && incidents.map((incident) => (
                <Marker key={incident._id || incident.incidentId} position={[incident.location.lat, incident.location.lng]}>
                    <Popup className="custom-popup">
                        <div className="p-1 font-sans">
                            <h3 className="font-bold text-sm text-gray-800">{incident.incidentType}</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getMarkerColor(incident.severity) }}></span>
                                <span className="text-xs font-bold text-gray-600">{incident.severity}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">{incident.region}</p>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
};

export default MapComponent;
