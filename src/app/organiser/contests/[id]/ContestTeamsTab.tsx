"use client";

import React, { useEffect, useState } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import type { OrganiserTeamUpsertRequest } from "@/types/api";
import TeamMembersModal from "./TeamMembersModal";

interface TeamForm {
  name: string;
  memberNames: string;
  contestClassId: string;
  score: number;
  bonus: number;
  penalty: number;
  finalScore: number;
}

export function ContestTeamsTab({ contestId }: { contestId: string }) {
  const { teams, teamsLoading, teamsError, classes, loadTeams, createTeam, updateTeam, deleteTeam } =
    useOrganiserWorkspace();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [form, setForm] = useState<TeamForm>({
    name: "",
    memberNames: "",
    contestClassId: classes[0]?.id || "",
    score: 0,
    bonus: 0,
    penalty: 0,
    finalScore: 0,
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void loadTeams(contestId);
  }, [contestId, loadTeams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const parsedValue = type === "number" ? parseFloat(value) || 0 : value;

    setForm((prev) => ({
      ...prev,
      [name]: parsedValue,
    }));
  };

  const resetForm = () => {
    setForm({
      name: "",
      memberNames: "",
      contestClassId: classes[0]?.id || "",
      score: 0,
      bonus: 0,
      penalty: 0,
      finalScore: 0,
    });
    setEditingId(null);
    setShowForm(false);
    setSubmitError(null);
  };

  const handleEdit = (team: (typeof teams)[0]) => {
    setForm({
      name: team.name || "",
      memberNames: team.memberNames || "",
      contestClassId: team.contestClassId,
      score: team.score,
      bonus: team.bonus,
      penalty: team.penalty,
      finalScore: team.finalScore,
    });
    setEditingId(team.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const body: OrganiserTeamUpsertRequest = {
        name: form.name,
        memberNames: form.memberNames,
        contestClassId: form.contestClassId,
        score: form.score,
        bonus: form.bonus,
        penalty: form.penalty,
        finalScore: form.finalScore,
      };

      if (editingId) {
        await updateTeam(contestId, editingId, body);
      } else {
        await createTeam(contestId, body);
      }

      resetForm();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to save team");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (teamId: string) => {
    if (!window.confirm("Are you sure you want to delete this team?")) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await deleteTeam(contestId, teamId);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to delete team");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (teamsLoading && !teams.length) {
    return <div className="text-center py-8 text-gray-500">Loading teams...</div>;
  }

  return (
    <div className="space-y-4">
      {(teamsError || submitError) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {teamsError || submitError}
        </div>
      )}

      {showForm ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingId ? "Edit Team" : "Create New Team"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Team Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class *
                </label>
                <select
                  name="contestClassId"
                  value={form.contestClassId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a class</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Member Names *
                </label>
                <input
                  type="text"
                  name="memberNames"
                  value={form.memberNames}
                  onChange={handleInputChange}
                  placeholder="e.g., Alice; Bob; Charlie"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Score
                </label>
                <input
                  type="number"
                  name="score"
                  value={form.score}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bonus
                </label>
                <input
                  type="number"
                  name="bonus"
                  value={form.bonus}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Penalty
                </label>
                <input
                  type="number"
                  name="penalty"
                  value={form.penalty}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Final Score
                </label>
                <input
                  type="number"
                  name="finalScore"
                  value={form.finalScore}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-gray-200">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                {isSubmitting ? "Saving..." : "Save Team"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          + Add Team
        </button>
      )}

      <div className="space-y-2">
        {teams.length > 0 ? (
          teams.map((team) => (
            <div key={team.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900">{team.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{team.contestClassName}</p>
                  {team.memberNames && (
                    <p className="text-sm text-gray-700 mt-2">
                      <span className="font-medium">Members:</span> {team.memberNames}
                    </p>
                  )}
                  <div className="mt-3 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600">Score</p>
                      <p className="font-medium">{team.score}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Bonus</p>
                      <p className="font-medium">{team.bonus}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Penalty</p>
                      <p className="font-medium">{team.penalty}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Final</p>
                      <p className="font-medium">{team.finalScore}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">ID</p>
                      <p className="font-mono text-xs">{team.id.slice(0, 8)}...</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => {
                      setSelectedTeamId(team.id);
                      setShowMembersModal(true);
                    }}
                    className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                  >
                    Members
                  </button>
                  <button
                    onClick={() => handleEdit(team)}
                    disabled={isSubmitting}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(team.id)}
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
            No teams yet. Create one to get started.
          </div>
        )}
      </div>

      {showMembersModal && selectedTeamId && (
        <TeamMembersModal
          contestId={contestId}
          teamId={selectedTeamId}
          onClose={() => {
            setShowMembersModal(false);
            setSelectedTeamId(null);
          }}
        />
      )}
    </div>
  );
}
