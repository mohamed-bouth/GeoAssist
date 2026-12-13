
import { useEffect, useMemo } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Circle as LeafletCircle,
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

const centerMarkerIcon = L.divIcon({
    className: "",
    html: `
        <div style="
            width: 20px;
            height: 20px;
            background: #078477;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 1px 5px #0005;
        "></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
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

function MapBoundsUpdater({ positions, circleCenter, radius }) {
    const map = useMap();

    useEffect(() => {
        if (positions.length === 0 && !circleCenter) return;

        if (positions.length === 1 && !circleCenter) {
            const { lat, lng } = positions[0];
            map.setView([lat, lng], 13);
            return;
        }

        const bounds = L.latLngBounds();
        positions.forEach(({ lat, lng }) => bounds.extend([lat, lng]));

        if (circleCenter && radius) {
            bounds.extend(
                L.latLng(circleCenter.lat, circleCenter.lng).toBounds(radius * 2)
            );
        }

        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
        }
    }, [positions, circleCenter, radius, map]);

    return null;
}

export default function MapViewer({
    locations,
    heightClass = "h-[400px]",
    radius = null,
    centerLocation = null,
    markerLabels = [],
}) {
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
    const circleCenter = useMemo(
        () => getPosition(centerLocation),
        [centerLocation]
    );
    const validRadius = Number.isFinite(radius) && radius > 0 ? radius : null;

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

                <MapBoundsUpdater
                    positions={positions}
                    circleCenter={circleCenter}
                    radius={validRadius}
                />

                {circleCenter && validRadius && <LeafletCircle
                    center={[circleCenter.lat, circleCenter.lng]}
                    radius={validRadius}
                    pathOptions={{
                        color: "blue",
                        fillColor: "blue",
                        fillOpacity: 0.15
                    }}
                />}

                {circleCenter && (
                    <Marker
                        position={[circleCenter.lat, circleCenter.lng]}
                        icon={centerMarkerIcon}
                    >
                        <Popup>Your location</Popup>
                    </Marker>
                )}

                {positions.map((position, index) => (
                    <Marker
                        key={index}
                        position={[position.lat, position.lng]}
                        icon={markerIcon}
                    >
                        {markerLabels[index] && (
                            <Popup>{markerLabels[index]}</Popup>
                        )}
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
