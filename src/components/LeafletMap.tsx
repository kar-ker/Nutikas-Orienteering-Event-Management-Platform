'use client';

import dynamic from 'next/dynamic';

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

type LeafletMapProps = {
  checkpoints: CheckpointMarker[];
  trackPoints: TrackPoint[];
  connectionPoints: Array<{ lat: number; lon: number }>;
  showTrack: boolean;
};

// Dynamic import of the actual map component (client-only)
const LeafletMapClient = dynamic(
  () => import('./LeafletMapClient').then(mod => ({ default: mod.LeafletMapClient })),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] w-full bg-gray-100 rounded-3xl flex items-center justify-center">
        <span className="text-gray-600">Loading map...</span>
      </div>
    ),
  }
);

export function LeafletMap(props: LeafletMapProps) {
  return <LeafletMapClient {...props} />;
}
