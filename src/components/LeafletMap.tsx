"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type LeafletMapProps = {
  checkpoints?: Array<{ lat: number; lon: number; label?: string }>;
  trackPoints?: Array<{ lat: number; lon: number }>;
};

function FitBounds({ points }: { points: Array<[number, number]> }) {
  const map = useMap();
  useEffect(() => {
    if (!map || !points || points.length === 0) return;
    try {
      map.fitBounds(points as any, { padding: [40, 40] });
    } catch (e) {
      // ignore
    }
  }, [map, points]);
  return null;
}

// Fix default icon paths for Leaflet when using bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

export default function LeafletMap({ checkpoints = [], trackPoints = [] }: LeafletMapProps) {
  const markers = useMemo(() => checkpoints.map((c) => [c.lat, c.lon] as [number, number]), [checkpoints]);
  const track = useMemo(() => trackPoints.map((p) => [p.lat, p.lon] as [number, number]), [trackPoints]);
  const center: [number, number] = markers.length > 0 ? markers[0] : track.length > 0 ? track[0] : [0, 0];

  return (
    <div className="h-[520px] w-full">
      <MapContainer center={center} zoom={13} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {markers.map((pos, idx) => (
          <Marker key={`m-${idx}`} position={pos} />
        ))}

        {track.length > 0 && <Polyline positions={track} pathOptions={{ color: "#f97316", weight: 5 }} />}

        <FitBounds points={[...markers, ...track]} />
      </MapContainer>
    </div>
  );
}
