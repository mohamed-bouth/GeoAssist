
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";

const markerIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: #103744;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 1px 5px #0005;
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

// Convert GeoJSON Point to Leaflet position
function getPosition(location) {
  if (
    location?.type !== "Point" ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2
  ) {
    return null;
  }

  const [lng, lat] = location.coordinates;

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  return { lat, lng };
}

// Update map center when position changes
function MapCenterUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], 13);
    }
  }, [map]);

  return null;
}

function LocationSelector({ onSelect }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng;

      onSelect({
        type: "Point",
        coordinates: [lng, lat],
      });
    },
  });

  return null;
}

export default function MapPicker({
  initialLocation,
  onLocationChange,
}) {
  const [position, setPosition] = useState(() =>
    getPosition(initialLocation)
  );

  // Sync when initialLocation changes
  useEffect(() => {
    setPosition(getPosition(initialLocation));
  }, [initialLocation]);

  function handleLocationSelect(geoJSON) {
    setPosition(getPosition(geoJSON));
    onLocationChange?.(geoJSON);
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-gray-200">
      <MapContainer
        center={[34, -4]}
        zoom={6}
        scrollWheelZoom={true}
        className="h-[400px] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapCenterUpdater position={position} />

        <LocationSelector onSelect={handleLocationSelect} />

        {position && (
          <Marker
            position={[position.lat, position.lng]}
            icon={markerIcon}
          />
        )}
      </MapContainer>
    </div>
  );
}
