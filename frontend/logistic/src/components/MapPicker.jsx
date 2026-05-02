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

// Helper component to auto-locate and center the map on mount
const AutoLocate = ({ setLocation, setAddress, setPosition }) => {
  const map = useMap();

  useEffect(() => {
    map.locate({ setView: true, maxZoom: 15 });

    map.on("locationfound", async (e) => {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      
      if (setLocation) {
        setLocation({
          type: "Point",
          coordinates: [lng, lat],
        });
      }

      if (setAddress) {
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
          setAddress(addressParts.join(", "));
        } catch (err) {
          console.error("Auto-locate geocode failed:", err);
        }
      }
    });

    map.on("locationerror", (e) => {
      console.warn("Location access denied or unavailable:", e.message);
    });
  }, [map, setLocation, setAddress, setPosition]);

  return null;
};

const LocationMarker = ({ setLocation, setAddress, position, setPosition }) => {
  useMapEvents({
    async click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      setPosition([lat, lng]);

      if (setLocation) {
        setLocation({
          type: "Point",
          coordinates: [lng, lat], 
        });
      }

      if (setAddress) {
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
          setAddress(addressParts.join(", "));
        } catch (err) {
          console.error("Map reverse geocode failed:", err);
        }
      }
    },
  });

  return position ? <Marker position={position} /> : null;
};

const MapPicker = ({ setLocation, setAddress, height = "300px", initialPosition = [28.6139, 77.2090] }) => {
  const [position, setPosition] = useState(null);

  return (
    <div className="rounded-xl overflow-hidden shadow-inner border border-gray-200">
      <MapContainer
        center={initialPosition}
        zoom={13}
        style={{ height, width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <AutoLocate setLocation={setLocation} setAddress={setAddress} setPosition={setPosition} />
        <LocationMarker setLocation={setLocation} setAddress={setAddress} position={position} setPosition={setPosition} />
      </MapContainer>
    </div>
  );
};

export default MapPicker;