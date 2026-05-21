"use client";

import React, { useEffect, useState } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";

export default function TeamMembersModal({
  contestId,
  teamId,
  onClose,
}: {
  contestId: string;
  teamId: string;
  onClose: () => void;
}) {
  const { teams, teamsLoading, teamsError, loadTeamMembers, addTeamMember, removeTeamMember } =
    useOrganiserWorkspace();

  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    void loadTeamMembers(contestId, teamId);
  }, [contestId, teamId, loadTeamMembers]);

  const selectedTeam = teams.find((team) => team.id === teamId) ?? null;
  const teamMembers = selectedTeam?.members ?? [];

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await addTeamMember(contestId, teamId, { email });
      setEmail("");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to add member");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveMember = async (userTeamId: string) => {
    if (!window.confirm("Remove this member from the team?")) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await removeTeamMember(contestId, teamId, userTeamId);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to remove member");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-4 space-y-4">
          {submitError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {submitError}
            </div>
          )}

          <form onSubmit={handleAddMember} className="space-y-3 border-b border-gray-200 pb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Add Member by Email
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </form>

          <div className="space-y-2">
            {teamsLoading && !teamMembers.length ? (
              <div className="text-center py-4 text-gray-500 text-sm">Loading members...</div>
            ) : teamMembers.length > 0 ? (
              teamMembers.map((member) => (
                <div key={member.userTeamId} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{member.email}</p>
                    <p className="text-xs text-gray-500 font-mono">{member.userTeamId.slice(0, 8)}...</p>
                  </div>
                  <button
                    onClick={() => handleRemoveMember(member.userTeamId)}
                    disabled={isSubmitting}
                    className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))
            ) : teamsError ? (
              <div className="text-center py-4 text-red-600 text-sm">{teamsError}</div>
            ) : (
              <div className="text-center py-4 text-gray-500 text-sm">
                No members added yet
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
