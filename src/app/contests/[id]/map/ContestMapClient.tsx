"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { useUserTeams } from "@/context/userTeams/UserTeamProvider";
import { useUserTeamLive } from "@/context/userTeams/UserTeamLiveProvider";
import { getContestCheckPoints } from "@/lib/api/checkpointsService";
import { getOrganiserTeams, getOrganiserMarkings } from "@/lib/api/organiserService";
import { colors, patterns } from "@/lib/styleConfig";
import dynamic from "next/dynamic";
const LeafletMap = dynamic(() => import("@/components/LeafletMap"), { ssr: false });
import type {
  ContestDetails,
  OrganizerCheckPointDetails,
  UserTeamActivation,
  OrganiserTeamDetails,
  OrganiserMarkingListItem,
} from "@/types/api";

type Props = {
  contest: ContestDetails;
};

type TrackPoint = {
  lat: number;
  lon: number;
  label: string;
  type: number;
};

const typeLabels: Record<number, string> = {
  1: "Regular",
  2: "Finish",
  3: "Start",
  4: "No score",
};

function parsePoint(lat?: string | null, lon?: string | null) {
  const parsedLat = Number.parseFloat(lat ?? "");
  const parsedLon = Number.parseFloat(lon ?? "");

  if (Number.isNaN(parsedLat) || Number.isNaN(parsedLon)) {
    return null;
  }

  return { lat: parsedLat, lon: parsedLon };
}

function getBounds(points: Array<{ lat: number; lon: number }>) {
  const lats = points.map((point) => point.lat);
  const lons = points.map((point) => point.lon);

  return {
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
    minLon: Math.min(...lons),
    maxLon: Math.max(...lons),
  };
}

function toSvgPoint(lat: number, lon: number, bounds: ReturnType<typeof getBounds>) {
  const width = Math.max(0.000001, bounds.maxLon - bounds.minLon);
  const height = Math.max(0.000001, bounds.maxLat - bounds.minLat);
  const x = ((lon - bounds.minLon) / width) * 1000;
  const y = 700 - ((lat - bounds.minLat) / height) * 700;
  return { x, y };
}

export default function ContestMapClient({ contest }: Props) {
  const { session } = useAuth();
  const { teams, loadTeams } = useUserTeams();
  const { activation: liveActivation, getActivation } = useUserTeamLive();
  const [checkPoints, setCheckPoints] = useState<OrganizerCheckPointDetails[]>([]);
  const [organiserTeams, setOrganiserTeams] = useState<OrganiserTeamDetails[] | null>(null);
  const [organizerSelectedTeamId, setOrganizerSelectedTeamId] = useState("");
  const [organizerTeamMarkings, setOrganizerTeamMarkings] = useState<OrganiserMarkingListItem[]>([]);
  const [checkpointError, setCheckpointError] = useState<string | null>(null);
  const [teamActivation, setTeamActivation] = useState<UserTeamActivation | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [activeTypes, setActiveTypes] = useState<Record<number, boolean>>({ 1: true, 2: true, 3: true, 4: true });
  const [showTrack, setShowTrack] = useState(true);
  const [useTileMap, setUseTileMap] = useState(false);

  useEffect(() => {
    if (session?.token) {
      void loadTeams(contest.id);
    }
  }, [contest.id, loadTeams, session?.token]);

  useEffect(() => {
    if (!session?.token) {
      setOrganiserTeams(null);
      return;
    }

    void getOrganiserTeams(contest.id)
      .then((data) => setOrganiserTeams(data))
      .catch(() => setOrganiserTeams(null));
  }, [contest.id, session?.token]);

  useEffect(() => {
    if (!selectedTeamId && teams && teams.length > 0) {
      setSelectedTeamId(teams[0].id);
    }
  }, [selectedTeamId, teams]);

  useEffect(() => {
    if (!session?.token) {
      setCheckpointError("Sign in to load checkpoint data.");
      return;
    }

    void getContestCheckPoints(contest.id, session.token)
      .then((data) => {
        setCheckPoints(data);
        setCheckpointError(null);
      })
      .catch((err) => {
        setCheckpointError((err as Error).message ?? "Failed to load checkpoints.");
      });
  }, [contest.id, session?.token]);

  useEffect(() => {
    if (!selectedTeamId) {
      setTeamActivation(null);
      return;
    }

    if (liveActivation?.userTeamId === selectedTeamId) {
      setTeamActivation(liveActivation);
      return;
    }

    void getActivation(selectedTeamId)
      .then((activation) => setTeamActivation(activation))
      .catch(() => setTeamActivation(null));
  }, [getActivation, liveActivation, selectedTeamId]);

  useEffect(() => {
    if (!organizerSelectedTeamId) {
      setOrganizerTeamMarkings([]);
      return;
    }

    void getOrganiserMarkings(contest.id, organizerSelectedTeamId, 1, 1000)
      .then((res) => setOrganizerTeamMarkings(res.items ?? []))
      .catch(() => setOrganizerTeamMarkings([]));
  }, [contest.id, organizerSelectedTeamId]);

  const visibleCheckPoints = useMemo(() => checkPoints.filter((checkPoint) => activeTypes[checkPoint.checkPointType]), [activeTypes, checkPoints]);

  const trackPoints = useMemo(() => {
    const markings = [...(teamActivation?.markings ?? [])].reverse();
    return markings
      .map((marking) => {
        const parsed = parsePoint(marking.lat, marking.lon);
        if (!parsed) {
          return null;
        }

        return {
          lat: parsed.lat,
          lon: parsed.lon,
          label: marking.checkPointCPCode || marking.checkPointCPID || marking.checkPointId,
          type: marking.checkPointType,
        };
      })
      .filter((point): point is TrackPoint => point !== null);
  }, [teamActivation?.markings]);

  const geoPoints = useMemo(() => {
    const points = [
      ...visibleCheckPoints
        .map((checkPoint) => parsePoint(checkPoint.lat, checkPoint.lon))
        .filter((point): point is { lat: number; lon: number } => point !== null),
      ...trackPoints.map((point) => ({ lat: point.lat, lon: point.lon })),
      ...organizerTeamMarkings
        .map((m) => parsePoint(m.lat, m.lon))
        .filter((p): p is { lat: number; lon: number } => p !== null),
    ];

    return points;
  }, [trackPoints, visibleCheckPoints, organizerTeamMarkings]);

  const bounds = useMemo(() => {
    if (geoPoints.length === 0) {
      return null;
    }

    return getBounds(geoPoints);
  }, [geoPoints]);

  const trackSvgPoints = useMemo(() => {
    if (!bounds) {
      return [];
    }

    return trackPoints.map((point) => toSvgPoint(point.lat, point.lon, bounds));
  }, [bounds, trackPoints]);

  const pathPoints = useMemo(() => {
    if (!bounds) {
      return [];
    }

    return trackPoints.map((point) => {
      const projected = toSvgPoint(point.lat, point.lon, bounds);
      return `${projected.x},${projected.y}`;
    });
  }, [bounds, trackPoints]);

  const checkpointMarkers = useMemo(() => {
    if (!bounds) {
      return [];
    }

    return visibleCheckPoints
      .map((checkPoint) => {
        const parsed = parsePoint(checkPoint.lat, checkPoint.lon);
        if (!parsed) {
          return null;
        }

        const projected = toSvgPoint(parsed.lat, parsed.lon, bounds);

        return {
          ...projected,
          id: checkPoint.id,
          label: checkPoint.cpCode || checkPoint.cpid,
          type: checkPoint.checkPointType,
          score: checkPoint.score,
        };
      })
      .filter((marker): marker is { x: number; y: number; id: string; label: string; type: number; score: number } => marker !== null);
  }, [bounds, visibleCheckPoints]);

  const checkpointConnectionPoints = useMemo(() => {
    if (!bounds) return [];
    return visibleCheckPoints
      .map((cp) => parsePoint(cp.lat, cp.lon))
      .filter((p): p is { lat: number; lon: number } => p !== null)
      .map((p) => {
        const proj = toSvgPoint(p.lat, p.lon, bounds);
        return `${proj.x},${proj.y}`;
      });
  }, [bounds, visibleCheckPoints]);

  const organizerTrackPoints = useMemo(() => {
    const markings = [...organizerTeamMarkings].reverse();
    return markings
      .map((marking) => {
        const parsed = parsePoint(marking.lat, marking.lon);
        if (!parsed) return null;
        return { lat: parsed.lat, lon: parsed.lon, label: marking.checkPointCPCode || marking.checkPointCPID || marking.checkPointId, type: marking.checkPointType };
      })
      .filter((p): p is TrackPoint => p !== null);
  }, [organizerTeamMarkings]);

  const organizerTrackSvgPoints = useMemo(() => {
    if (!bounds) return [];
    return organizerTrackPoints.map((p) => toSvgPoint(p.lat, p.lon, bounds));
  }, [bounds, organizerTrackPoints]);

  const organizerPathPoints = useMemo(() => {
    if (!bounds) return [];
    return organizerTrackPoints.map((point) => {
      const projected = toSvgPoint(point.lat, point.lon, bounds);
      return `${projected.x},${projected.y}`;
    });
  }, [bounds, organizerTrackPoints]);

  const selectedTeamName = teams?.find((team) => team.id === selectedTeamId)?.teamName ?? "No team selected";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className={`text-sm font-semibold uppercase tracking-[0.22em] ${colors.text.muted}`}>Map view</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{contest.name}</h1>
            <p className={`mt-2 text-sm ${colors.text.secondary}`}>Track and checkpoint overlay for the selected team.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`/contests/${contest.id}/results`} className={patterns.buttonSecondary}>
              Results
            </Link>
            <Link href={`/contests/${contest.id}`} className={patterns.buttonSecondary}>
              Back to event
            </Link>
          </div>
        </div>

        <div className="grid gap-6 px-6 py-6 lg:grid-cols-[minmax(280px,340px)_minmax(0,1fr)] lg:px-8">
          <aside className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            {!organiserTeams ? (
              <div>
                <label className={patterns.label}>Team</label>
                <select value={selectedTeamId} onChange={(event) => setSelectedTeamId(event.target.value)} className={patterns.input}>
                  <option value="">Select team</option>
                  {teams?.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.teamName}
                    </option>
                  ))}
                </select>
                <p className={`mt-2 text-sm ${colors.text.secondary}`}>{selectedTeamName}</p>
              </div>
            ) : null}

            {organiserTeams ? (
              <>
                <div>
                  <label className={patterns.label}>Team (Organizer view)</label>
                  <select
                    value={organizerSelectedTeamId}
                    onChange={(e) => setOrganizerSelectedTeamId(e.target.value)}
                    className={patterns.input}
                    disabled={!organiserTeams || organiserTeams.length === 0}
                  >
                    <option value="">Select team to track</option>
                    {organiserTeams?.map((team) => (
                      <option key={team.id} value={team.id}>{team.name ?? team.memberNames ?? team.id}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className={patterns.label}>Checkpoint filters</p>
                  <div className="mt-3 space-y-2">
                    {[1, 2, 3, 4].map((type) => (
                      <label key={type} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                        <input type="checkbox" checked={activeTypes[type]} onChange={(event) => setActiveTypes((current) => ({ ...current, [type]: event.target.checked }))} />
                        {typeLabels[type]}
                      </label>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                  <input type="checkbox" checked={showTrack} onChange={(event) => setShowTrack(event.target.checked)} />
                  Show track
                </label>
              </>
            ) : (
              <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                <input type="checkbox" checked={showTrack} onChange={(event) => setShowTrack(event.target.checked)} />
                Show track
              </label>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
              <div className="font-semibold text-slate-950">Status</div>
              <div className="mt-2 space-y-1">
                <div>Checkpoints: {visibleCheckPoints.length}</div>
                <div>Track points: {organizerSelectedTeamId ? organizerTeamMarkings.length : teamActivation?.markings?.length ?? 0}</div>
                <div>Route source: {session?.token ? "Authenticated" : "Anonymous"}</div>
              </div>
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
              <input type="checkbox" checked={useTileMap} onChange={(e) => setUseTileMap(e.target.checked)} />
              Use tile map (Leaflet)
            </label>

            {checkpointError ? <div className={`rounded-2xl border ${colors.alert.warning.border} ${colors.alert.warning.background} px-4 py-3 text-sm ${colors.alert.warning.text}`}>{checkpointError}</div> : null}
          </aside>

          <section className="space-y-4">
            {useTileMap ? (
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950">
                <LeafletMap
                  checkpoints={visibleCheckPoints
                    .map((cp) => parsePoint(cp.lat, cp.lon))
                    .filter((p): p is { lat: number; lon: number } => p !== null)
                    .map((p) => ({ lat: p.lat, lon: p.lon, label: undefined }))}
                  trackPoints={trackPoints.map((p) => ({ lat: p.lat, lon: p.lon }))}
                />
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950">
                <svg viewBox="0 0 1000 700" className="h-[520px] w-full bg-gradient-to-br from-slate-900 via-slate-950 to-slate-800">
                  <defs>
                    <linearGradient id="trackGradient" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#fb7185" />
                    </linearGradient>
                  </defs>

                  {organiserTeams && bounds && checkpointConnectionPoints.length > 1 ? (
                    <polyline
                      points={checkpointConnectionPoints.join(" ")}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="5,5"
                    />
                  ) : null}

                  {bounds && showTrack && pathPoints.length > 1 ? (
                    <polyline points={pathPoints.join(" ")} fill="none" stroke="url(#trackGradient)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                  ) : null}

                  {organiserTeams && bounds && checkpointMarkers.map((marker) => (
                    <g key={marker.id} transform={`translate(${marker.x} ${marker.y})`}>
                      <circle r="12" fill={marker.type === 3 ? "#22c55e" : marker.type === 2 ? "#f97316" : marker.type === 4 ? "#64748b" : "#38bdf8"} opacity="0.95" />
                      <circle r="22" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                      <text y="-18" textAnchor="middle" fill="white" fontSize="18" fontWeight="700">{marker.label}</text>
                    </g>
                  ))}

                  {bounds && showTrack ? (
                    trackSvgPoints.map((point, index) => (
                      <circle key={`${point.x}-${point.y}-${index}`} cx={point.x} cy={point.y} r="8" fill="#f8fafc" stroke="#0f172a" strokeWidth="3" />
                    ))
                  ) : null}

                  {organizerSelectedTeamId && bounds && organizerPathPoints.length > 1 ? (
                    <polyline points={organizerPathPoints.join(" ")} fill="none" stroke="#10b981" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3,3" />
                  ) : null}

                  {organizerSelectedTeamId && bounds ? (
                    organizerTrackSvgPoints.map((point, index) => (
                      <circle key={`org-${point.x}-${point.y}-${index}`} cx={point.x} cy={point.y} r="6" fill="#dcfce7" stroke="#166534" strokeWidth="2" />
                    ))
                  ) : null}
                </svg>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                {organiserTeams ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="text-base font-semibold text-slate-950">Checkpoints</h3>
                    <div className="mt-3 space-y-2">
                      {visibleCheckPoints.length > 0 ? visibleCheckPoints.map((checkPoint) => (
                        <div key={checkPoint.id} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                          <div className="font-medium text-slate-950">
                            <span className="text-xs text-slate-500 mr-2">Checkpoint name:</span>
                            {checkPoint.cpCode || checkPoint.cpid}
                          </div>
                          <div>{typeLabels[checkPoint.checkPointType] ?? "Unknown"} · {checkPoint.score} pts</div>
                        </div>
                      )) : (
                        <div className="text-sm text-slate-600">No checkpoint data loaded.</div>
                      )}
                    </div>
                  </div>
                ) : null}

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="text-base font-semibold text-slate-950">Track</h3>
                <div className="mt-3 space-y-2 text-sm text-slate-700">
                  {organizerSelectedTeamId ? (
                    organizerTeamMarkings.length ? (
                      organizerTeamMarkings.map((marking) => (
                        <div key={marking.id} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                          <div className="font-medium text-slate-950">
                            <span className="text-xs text-slate-500 mr-2">Checkpoint name:</span>
                            {marking.checkPointCPCode || marking.checkPointCPID}
                          </div>
                          <div>{new Date(marking.dt).toLocaleString()}</div>
                          <div>{marking.lat && marking.lon ? `${marking.lat}, ${marking.lon}` : "No GPS captured"}</div>
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-slate-600">No track data for this team.</div>
                    )
                  ) : teamActivation?.markings?.length ? (
                    teamActivation.markings.map((marking) => (
                      <div key={marking.id} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                        <div className="font-medium text-slate-950">
                          <span className="text-xs text-slate-500 mr-2">Checkpoint name:</span>
                          {marking.checkPointCPCode || marking.checkPointCPID}
                        </div>
                        <div>{new Date(marking.dt).toLocaleString()}</div>
                        <div>{marking.lat && marking.lon ? `${marking.lat}, ${marking.lon}` : "No GPS captured"}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-slate-600">Select a team to see the track.</div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}