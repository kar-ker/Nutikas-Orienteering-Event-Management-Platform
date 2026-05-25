"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { useUserTeams } from "@/context/userTeams/UserTeamProvider";
import { useUserTeamLive } from "@/context/userTeams/UserTeamLiveProvider";
import { useContext } from "react";
import { OrganiserContext } from "@/context/organiser/OrganiserProvider";
import { LeafletMap } from "@/components/LeafletMap";
import { colors, patterns } from "@/lib/styleConfig";
import type { ContestDetails, UserTeamActivation } from "@/types/api";

type Props = {
  contest: ContestDetails;
};

type TrackPoint = {
  lat: number;
  lon: number;
  label: string;
  type: number;
};

type CheckpointData = {
  id: string;
  lat: string | null | undefined;
  lon: string | null | undefined;
  label: string;
  type: number;
  score: number;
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



export default function ContestMapClient({ contest }: Props) {
  const { session } = useAuth();
  const { teams, loadTeams } = useUserTeams();
  const { activation: liveActivation, getActivation } = useUserTeamLive();
  
  // Safely access organiser context if available
  const organiserContext = useContext(OrganiserContext);
  
  const [checkPoints, setCheckPoints] = useState<CheckpointData[]>([]);
  const [checkpointError, setCheckpointError] = useState<string | null>(null);
  const [teamActivation, setTeamActivation] = useState<UserTeamActivation | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [activeTypes, setActiveTypes] = useState<Record<number, boolean>>({ 1: true, 2: true, 3: true, 4: true });
  const [showTrack, setShowTrack] = useState(true);
  const [checkpointsLoading, setCheckpointsLoading] = useState(false);

  // Derive organizer view from organiser context availability and access
  const isOrganizerView = useMemo(() => {
    if (!organiserContext) return false;
    return organiserContext.contests && organiserContext.contests.length > 0;
  }, [organiserContext]);

  // Available teams based on user role
  const availableTeams = useMemo(
    () => (isOrganizerView && organiserContext ? organiserContext.workspace.teams : teams),
    [isOrganizerView, organiserContext, teams]
  );

  // Set default selected team when available teams change
  useEffect(() => {
    if (!selectedTeamId && availableTeams && availableTeams.length > 0) {
      setSelectedTeamId(availableTeams[0].id);
    }
  }, [availableTeams, selectedTeamId]);

  // Load teams based on user role
  useEffect(() => {
    if (!session?.token) {
      return;
    }

    if (isOrganizerView && organiserContext) {
      // Organizers need all teams for the contest
      void organiserContext.loadTeams(contest.id).catch(() => {
        setCheckpointError("Failed to load teams.");
      });
    } else {
      // Regular participants load their own teams
      void loadTeams(contest.id);
    }
  }, [contest.id, isOrganizerView, session?.token, loadTeams, organiserContext]);

  // Load checkpoints based on user role
  useEffect(() => {
    if (!session?.token || !contest.id) {
      setCheckpointError("Sign in to load checkpoint data.");
      return;
    }

    setCheckpointsLoading(true);
    setCheckpointError(null);

    if (isOrganizerView && organiserContext) {
      // Organizers: Load from organizer endpoint
      organiserContext.loadCheckpoints(contest.id)
        .then(() => {
          setCheckpointError(null);
          setCheckpointsLoading(false);
        })
        .catch((err) => {
          const errorMsg = err instanceof Error ? err.message : "Failed to load checkpoints.";
          setCheckpointError(`Organizer view: ${errorMsg}`);
          setCheckpointsLoading(false);
        });
    } else {
      // Participants: Extract checkpoints from team markings (no separate API call)
      // This avoids the 403 error from organizer endpoint
      setCheckpointError(null);
      setCheckpointsLoading(false);
    }
  }, [contest.id, isOrganizerView, session?.token, organiserContext]);

  // Extract checkpoints for display
  useEffect(() => {
    if (isOrganizerView && organiserContext?.workspace.checkpoints) {
      // Use organizer checkpoints
      const orgCheckpoints: CheckpointData[] = organiserContext.workspace.checkpoints.map(cp => ({
        id: cp.id,
        lat: cp.lat,
        lon: cp.lon,
        label: cp.cpCode || cp.cpid,
        type: cp.checkPointType,
        score: cp.score,
      }));
      setCheckPoints(orgCheckpoints);
      return;
    }
    
    if (!isOrganizerView && teamActivation?.markings) {
      // Extract unique checkpoints from team markings
      const checkpointMap = new Map<string, CheckpointData>();
      teamActivation.markings.forEach(marking => {
        const key = marking.checkPointId;
        if (!checkpointMap.has(key)) {
          checkpointMap.set(key, {
            id: marking.checkPointId,
            lat: marking.lat,
            lon: marking.lon,
            label: marking.checkPointCPCode || marking.checkPointCPID,
            type: marking.checkPointType,
            score: marking.score,
          });
        }
      });
      setCheckPoints(Array.from(checkpointMap.values()));
      return;
    }
    
    setCheckPoints([]);
  }, [isOrganizerView, organiserContext?.workspace.checkpoints, teamActivation?.markings]);

  // Load team activation when team is selected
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

  // Filter checkpoints by active types
  const visibleCheckPoints = useMemo(() => checkPoints.filter((checkPoint) => activeTypes[checkPoint.type]), [activeTypes, checkPoints]);

  // Convert track markings to track points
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

  // Create checkpoint connection points (lat/lon format for Leaflet)
  const checkpointConnectionPoints = useMemo(() => {
    if (visibleCheckPoints.length < 2) {
      return [];
    }

    // Sort checkpoints: start (3) → regular (1) → finish (2) → no score (4)
    const sortedCheckpoints = [...visibleCheckPoints].sort((a, b) => {
      const typeOrder = { 3: 0, 1: 1, 2: 2, 4: 3 };
      const orderA = typeOrder[a.type as keyof typeof typeOrder] ?? 999;
      const orderB = typeOrder[b.type as keyof typeof typeOrder] ?? 999;
      if (orderA !== orderB) return orderA - orderB;
      // Secondary sort by ID for same type
      return a.id.localeCompare(b.id);
    });

    return sortedCheckpoints
      .map(cp => {
        const parsed = parsePoint(cp.lat, cp.lon);
        return parsed ? { lat: parsed.lat, lon: parsed.lon } : null;
      })
      .filter((p): p is { lat: number; lon: number } => p !== null);
  }, [visibleCheckPoints]);

  // Create checkpoint markers for Leaflet map
  const checkpointMarkersForMap = useMemo(() => {
    return visibleCheckPoints
      .map((checkPoint) => {
        const parsed = parsePoint(checkPoint.lat, checkPoint.lon);
        if (!parsed) {
          return null;
        }

        return {
          id: checkPoint.id,
          lat: parsed.lat,
          lon: parsed.lon,
          label: checkPoint.label,
          type: checkPoint.type,
          score: checkPoint.score,
        };
      })
      .filter((marker): marker is { id: string; lat: number; lon: number; label: string; type: number; score: number } => marker !== null);
  }, [visibleCheckPoints]);

  const selectedTeamName = availableTeams?.find((team) => team.id === selectedTeamId)?.teamName ?? "No team selected";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className={`text-sm font-semibold uppercase tracking-[0.22em] ${colors.text.muted}`}>
              Map view {isOrganizerView ? "· Organizer" : "· Participant"}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{contest.name}</h1>
            <p className={`mt-2 text-sm ${colors.text.secondary}`}>
              {isOrganizerView
                ? "View all teams' tracks and checkpoint overlay."
                : "Track and checkpoint overlay for your team."}
            </p>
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
            <div>
              <label className={patterns.label}>Team</label>
              <select value={selectedTeamId} onChange={(event) => setSelectedTeamId(event.target.value)} className={patterns.input}>
                <option value="">Select team</option>
                {availableTeams?.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.teamName}
                  </option>
                ))}
              </select>
              <p className={`mt-2 text-sm ${colors.text.secondary}`}>{selectedTeamName}</p>
            </div>

            <div>
              <p className={patterns.label}>Checkpoint filters</p>
              <div className="mt-3 space-y-2">
                {[1, 2, 3, 4].map((type) => (
                  <label key={type} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={activeTypes[type]}
                      onChange={(event) => setActiveTypes((current) => ({ ...current, [type]: event.target.checked }))}
                    />
                    {typeLabels[type]}
                  </label>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
              <input type="checkbox" checked={showTrack} onChange={(event) => setShowTrack(event.target.checked)} />
              Show track
            </label>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
              <div className="font-semibold text-slate-950">Status</div>
              <div className="mt-2 space-y-1">
                <div>Checkpoints: {visibleCheckPoints.length}</div>
                <div>Track points: {teamActivation?.markings?.length ?? 0}</div>
                <div>View mode: {isOrganizerView ? "Organizer" : "Participant"}</div>
                <div>Auth: {session?.token ? "Authenticated" : "Anonymous"}</div>
                {checkpointsLoading && <div className="italic text-slate-600">Loading checkpoints...</div>}
              </div>
            </div>

            {checkpointError ? (
              <div className={`rounded-2xl border ${colors.alert.warning.border} ${colors.alert.warning.background} px-4 py-3 text-sm ${colors.alert.warning.text}`}>
                {checkpointError}
              </div>
            ) : null}
          </aside>

          <section className="space-y-4">
            <div className="overflow-hidden rounded-3xl border border-slate-200">
              <LeafletMap
                checkpoints={checkpointMarkersForMap}
                trackPoints={trackPoints}
                connectionPoints={checkpointConnectionPoints}
                showTrack={showTrack}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="text-base font-semibold text-slate-950">Checkpoints</h3>
                <div className="mt-3 space-y-2">
                  {visibleCheckPoints.length > 0 ? (
                    visibleCheckPoints.map((checkPoint) => (
                      <div key={checkPoint.id} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                        <div className="font-medium text-slate-950">
                          <span className="mr-2 text-xs text-slate-500">Checkpoint:</span>
                          {checkPoint.label}
                        </div>
                        <div>
                          {typeLabels[checkPoint.type] ?? "Unknown"} · {checkPoint.score} pts
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-slate-600">No checkpoint data loaded.</div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="text-base font-semibold text-slate-950">Track</h3>
                <div className="mt-3 space-y-2 text-sm text-slate-700">
                  {teamActivation?.markings?.length ? (
                    teamActivation.markings.map((marking) => (
                      <div key={marking.id} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                        <div className="font-medium text-slate-950">
                          <span className="mr-2 text-xs text-slate-500">Checkpoint:</span>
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