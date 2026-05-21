"use client";

import React, { useEffect, useState } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import type { OrganiserMarkingUpdateRequest, OrganiserMarkingCreateRequest } from "@/types/api";

export function ContestMarkingsTab({ contestId }: { contestId: string }) {
  const {
    markings,
    markingsLoading,
    markingsError,
    markingsPage,
    markingsTotalPages,
    teams,
    checkpoints,
    loadMarkings,
    createMarking,
    updateMarking,
    deleteMarking,
    loadTeams,
  } = useOrganiserWorkspace();

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<OrganiserMarkingUpdateRequest | null>(null);

  useEffect(() => {
    void loadTeams(contestId);
    void loadMarkings(contestId, selectedTeamId || undefined, currentPage);
  }, [contestId, selectedTeamId, currentPage, loadMarkings, loadTeams]);

  const handleDelete = async (markingId: string) => {
    if (!window.confirm("Delete this marking?")) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await deleteMarking(contestId, markingId);
      await loadMarkings(contestId, selectedTeamId || undefined, currentPage);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to delete marking");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = () => {
    if (!editForm || !editingId) return;

    setSubmitError(null);
    setIsSubmitting(true);

    updateMarking(contestId, editingId, editForm)
      .then(async () => {
        setEditingId(null);
        setEditForm(null);
        await loadMarkings(contestId, selectedTeamId || undefined, currentPage);
      })
      .catch((error: unknown) => {
        setSubmitError(error instanceof Error ? error.message : "Failed to update marking");
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleCreateMarking = async (_teamId: string, checkpointId: string) => {
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const body: OrganiserMarkingCreateRequest = {
        checkPointId: checkpointId,
        dt: new Date().toISOString(),
      };

      await createMarking(contestId, body);
      await loadMarkings(contestId, selectedTeamId || undefined, currentPage);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to create marking");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Team</label>
        <select
          value={selectedTeamId || ""}
          onChange={(e) => {
            setSelectedTeamId(e.target.value || null);
            setCurrentPage(1);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All Teams</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>

      {/* Error Messages */}
      {(markingsError || submitError) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {markingsError || submitError}
        </div>
      )}

      {/* Edit Form */}
      {editingId && editForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Edit Marking</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Score</label>
              <input
                type="number"
                value={editForm.score}
                onChange={(e) => setEditForm({ ...editForm, score: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Marking Type</label>
              <input
                type="number"
                value={editForm.markingType}
                onChange={(e) => setEditForm({ ...editForm, markingType: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleEdit}
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => {
                setEditingId(null);
                setEditForm(null);
              }}
              className="px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Markings List */}
      <div className="space-y-2">
        {markingsLoading && !markings.length ? (
          <div className="text-center py-8 text-gray-500">Loading markings...</div>
        ) : markings.length > 0 ? (
          markings.map((marking) => (
            <div key={marking.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-lg font-semibold text-gray-900">
                      <span className="text-xs text-gray-500 mr-2">Checkpoint name:</span>
                      {marking.checkPointCPCode}
                    </h4>
                    <span className="text-sm px-2 py-1 bg-blue-100 text-blue-700 rounded">
                      ID: {marking.checkPointCPID}
                    </span>
                    <span className="text-sm px-2 py-1 bg-green-100 text-green-700 rounded">
                      Score: {marking.score}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600">Team</p>
                      <p className="font-medium">{marking.teamName}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Time</p>
                      <p className="font-medium">{new Date(marking.dt).toLocaleTimeString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Type</p>
                      <p className="font-medium">{marking.markingType}</p>
                    </div>
                    {marking.lat && (
                      <div>
                        <p className="text-gray-600">Lat</p>
                        <p className="font-mono text-xs">{marking.lat}</p>
                      </div>
                    )}
                    {marking.lon && (
                      <div>
                        <p className="text-gray-600">Lon</p>
                        <p className="font-mono text-xs">{marking.lon}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => {
                      setEditingId(marking.id);
                      setEditForm({
                        dt: marking.dt,
                        score: marking.score,
                        markingType: marking.markingType,
                        checkPointId: marking.checkPointId,
                        userTeamId: marking.userTeamId,
                      });
                    }}
                    disabled={isSubmitting}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(marking.id)}
                    disabled={isSubmitting}
                    className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
            No markings yet
          </div>
        )}
      </div>

      {/* Pagination */}
      {markingsTotalPages > 1 && (
        <div className="flex gap-2 justify-center items-center py-4">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 bg-gray-300 text-gray-900 rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-700">
            Page {currentPage} of {markingsTotalPages}
          </span>
          <button
            onClick={() => handlePageChange(Math.min(markingsTotalPages, currentPage + 1))}
            disabled={currentPage === markingsTotalPages}
            className="px-3 py-2 bg-gray-300 text-gray-900 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
