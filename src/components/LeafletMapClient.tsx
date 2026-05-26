'use client';

import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';

type CheckpointMarker = {
  id: string;
  lat: number;
  lon: number;
  label: string;
  type: number;
  score: number;
};

type TrackPoint = {
  lat: number;
  lon: number;
  label: string;
  type: number;
};

type LeafletMapClientProps = {
  checkpoints: CheckpointMarker[];
  trackPoints: TrackPoint[];
  connectionPoints: Array<{ lat: number; lon: number }>;
  showTrack: boolean;
};

// Custom marker icons based on checkpoint type
const createMarkerIcon = (type: number) => {
  const colors: Record<number, string> = {
    3: '#22c55e', // Start - green
    2: '#f97316', // Finish - orange
    1: '#38bdf8', // Regular - blue
    4: '#64748b', // No score - gray
  };

  const color = colors[type] || '#64748b';

  return L.divIcon({
    html: `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        background-color: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        font-weight: bold;
        font-size: 14px;
        color: white;
      ">
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

// Fit bounds to markers when they load
function FitBoundsComponent({ positions }: { positions: Array<[number, number]> }) {
  const map = useMap();

  React.useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, positions]);

  return null;
}

export function LeafletMapClient({
  checkpoints,
  trackPoints,
  connectionPoints,
  showTrack,
}: LeafletMapClientProps) {
  const startCheckpointPosition = useMemo<[number, number] | null>(() => {
    const startCheckpoint = checkpoints.find((checkpoint) => checkpoint.type === 3);

    if (!startCheckpoint) {
      return null;
    }

    if (!Number.isFinite(startCheckpoint.lat) || !Number.isFinite(startCheckpoint.lon)) {
      return null;
    }

    return [startCheckpoint.lat, startCheckpoint.lon];
  }, [checkpoints]);

  // Collect all positions for bounds
  const allPositions = useMemo(() => {
    const positions: Array<[number, number]> = [];

    checkpoints.forEach(cp => {
      positions.push([cp.lat, cp.lon]);
    });

    trackPoints.forEach(tp => {
      positions.push([tp.lat, tp.lon]);
    });

    return positions;
  }, [checkpoints, trackPoints]);

  // Default center if no positions
  const defaultCenter: [number, number] = startCheckpointPosition ?? (allPositions.length > 0
    ? [allPositions[0][0], allPositions[0][1]]
    : [59.437, 24.753]); // Tallinn, Estonia

  // Connection line coordinates
  const connectionLinePositions: Array<[number, number]> = connectionPoints.map(p => [p.lat, p.lon]);

  // Track line coordinates
  const trackLinePositions: Array<[number, number]> = trackPoints.map(p => [p.lat, p.lon]);

  const typeLabels: Record<number, string> = {
    1: 'Regular',
    2: 'Finish',
    3: 'Start',
    4: 'No score',
  };

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      scrollWheelZoom={true}
      style={{ height: '520px', width: '100%' }}
      className="rounded-3xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Checkpoint connection lines */}
      {connectionLinePositions.length > 1 && (
        <Polyline
          positions={connectionLinePositions}
          color="#8b5cf6"
          weight={3}
          opacity={0.6}
          dashArray="8,4"
        />
      )}

      {/* Track polyline */}
      {showTrack && trackLinePositions.length > 1 && (
        <Polyline
          positions={trackLinePositions}
          color="#f97316"
          weight={6}
          opacity={0.8}
        />
      )}

      {/* Checkpoint markers */}
      {checkpoints.map(checkpoint => (
        <Marker
          key={checkpoint.id}
          position={[checkpoint.lat, checkpoint.lon]}
          icon={createMarkerIcon(checkpoint.type)}
        >
          <Tooltip
            direction="top"
            offset={[0, -14]}
            permanent
            opacity={1}
            className="checkpoint-label-tooltip border-0 bg-transparent text-xs font-semibold text-slate-900 shadow-none"
          >
            {checkpoint.label}
          </Tooltip>
          <Popup>
            <div className="text-sm">
              <strong>{checkpoint.label}</strong>
              <br />
              {typeLabels[checkpoint.type]} · {checkpoint.score} pts
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Track point markers (GPS dots) */}
      {showTrack && trackPoints.map((point, idx) => (
        <Marker
          key={`track-${idx}`}
          position={[point.lat, point.lon]}
          icon={L.icon({
            iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI4IiBjeT0iOCIgcj0iNiIgZmlsbD0iI2Y4ZmFmYyIgc3Ryb2tlPSIjMGYxNzJhIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4=',
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })}
        >
          <Popup>
            <div className="text-sm">
              <strong>{point.label}</strong>
              <br />
              GPS Track: {point.lat.toFixed(4)}, {point.lon.toFixed(4)}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Prefer the start checkpoint for initial focus when it exists */}
      <FitBoundsComponent positions={startCheckpointPosition ? [startCheckpointPosition] : allPositions} />
    </MapContainer>
  );
}
