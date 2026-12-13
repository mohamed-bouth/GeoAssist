
import { useEffect, useMemo } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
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

function getPosition(location) {
    if (
        location?.type !== "Point" ||
        !Array.isArray(location.coordinates) ||
        location.coordinates.length !== 2
    ) {
        return null;
    }

    const [lng, lat] = location.coordinates;

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 || lat > 90 ||
        lng < -180 || lng > 180
    ) {
        return null;
    }

    return { lat, lng };
}

function MapBoundsUpdater({ positions }) {
    const map = useMap();

    useEffect(() => {
        if (positions.length === 0) return;

        if (positions.length === 1) {
            const { lat, lng } = positions[0];
            map.setView([lat, lng], 13);
            return;
        }

        const bounds = L.latLngBounds(
            positions.map(({ lat, lng }) => [lat, lng])
        );

        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
    }, [positions, map]);

    return null;
}

export default function MapViewer({ locations, heightClass = "h-[400px]" }) {
    const positions = useMemo(() => {
        const locationList = Array.isArray(locations)
            ? locations
            : locations
                ? [locations]
                : [];

        return locationList
            .map(getPosition)
            .filter(Boolean);
    }, [locations]);

    return (
        <div className="w-full overflow-hidden rounded-xl border border-gray-200">
            <MapContainer
                center={[34, -4]}
                zoom={6}
                scrollWheelZoom={true}
                className={`${heightClass} w-full`}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapBoundsUpdater positions={positions} />

                {positions.map((position, index) => (
                    <Marker
                        key={index}
                        position={[position.lat, position.lng]}
                        icon={markerIcon}
                    />
                ))}
            </MapContainer>
        </div>
    );
}
