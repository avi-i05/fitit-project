import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import { useState, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon issue in Leaflet with React/Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const LocationPicker = ({ onLocationSelect, onClose, height = "300px", initialPosition = [28.6139, 77.2090] }) => {
    const [position, setPosition] = useState(initialPosition);
    const [isMapReady, setIsMapReady] = useState(false);

    return (
        <div className="rounded-xl overflow-hidden shadow-inner border border-gray-200">
            <MapContainer
                center={position}
                zoom={13}
                style={{ height, width: "100%" }}
                whenReady={() => setIsMapReady(true)}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                
                {/* Only show marker when map is ready and position is set */}
                {isMapReady && position && (
                    <LocationMarker setPosition={setPosition} onLocationSelect={onLocationSelect} />
                )}
            </MapContainer>
        </div>
    );
};

// Helper component to handle location selection
const LocationMarker = ({ setPosition, onLocationSelect }) => {
    const [markerPosition, setMarkerPosition] = useState(null);
    
    const handleMapClick = async (e) => {
        try {
            // Validate the event object
            if (!e || !e.latlng) {
                console.error('Invalid click event:', e);
                return;
            }

            console.log('Map clicked:', e.latlng);
            const lat = e.latlng.lat;
            const lng = e.latlng.lng;
            
            // Validate coordinates
            if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
                console.error('Invalid coordinates:', { lat, lng });
                return;
            }
            
            console.log('Setting position:', [lat, lng]);
            setPosition([lat, lng]);
            setMarkerPosition([lat, lng]);
            
            // Get address from coordinates
            let address = "";
            try {
                const res = await fetch(
                    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
                );
                const data = await res.json();
                const addressParts = [
                    data.locality,
                    data.city || data.principalSubdivision,
                    data.principalSubdivision,
                    data.countryName,
                ].filter(Boolean);
                
                console.log('Address response:', data);
                address = addressParts.join(", ");
            } catch (err) {
                console.error("Map reverse geocode failed:", err);
            }
            
            // Call the onLocationSelect callback with location and address
            if (onLocationSelect) {
                console.log('Calling onLocationSelect with:', {
                    location: {
                        type: "Point",
                        coordinates: [lng, lat],
                    },
                    address
                });
                onLocationSelect({
                    type: "Point",
                    coordinates: [lng, lat],
                }, address);
            }
        } catch (error) {
            console.error('Error handling map click:', error);
        }
    };

    useMapEvents({
        click: handleMapClick,
    });

    return markerPosition ? <Marker position={markerPosition} /> : null;
};

export default LocationPicker;
