"use client";

import React, { useEffect, useState } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import type { OrganiserCheckpointUpsertRequest } from "@/types/api";

const checkpointTypeLabels: Record<number, string> = {
  1: "Regular",
  2: "Finish",
  3: "Start",
  4: "No score",
};

interface CheckpointForm {
  cpid: string;
  cpCode: string;
  checkPointType: number;
  score: number;
  lat: string;
  lon: string;
}

export function ContestCheckpointsTab({ contestId }: { contestId: string }) {
  const { checkpoints, checkpointsLoading, checkpointsError, loadCheckpoints, createCheckpoint, updateCheckpoint, deleteCheckpoint } =
    useOrganiserWorkspace();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CheckpointForm>({
    cpid: "",
    cpCode: "",
    checkPointType: 1,
    score: 0,
    lat: "",
    lon: "",
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void loadCheckpoints(contestId);
  }, [contestId, loadCheckpoints]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement | HTMLSelectElement;

    const parsedValue: any = (() => {
      if (name === "checkPointType" || name === "score" || type === "number") {
        return Number(value);
      }
      // keep empty strings as empty strings for controlled inputs
      return value;
    })();

    setForm((prev) => ({
      ...prev,
      [name]: parsedValue,
    }));
    if (name === "cpCode" && validationError) setValidationError(null);
  };

  const resetForm = () => {
    setForm({
      cpid: "",
      cpCode: "",
      checkPointType: 1,
      score: 0,
      lat: "",
      lon: "",
    });
    setEditingId(null);
    setShowForm(false);
    setSubmitError(null);
    setValidationError(null);
  };

  const handleEdit = (cp: typeof checkpoints[0]) => {
    setForm({
      cpid: cp.cpid,
      cpCode: cp.cpCode,
      checkPointType: cp.checkPointType,
      score: cp.score,
      lat: cp.lat || "",
      lon: cp.lon || "",
    });
    setEditingId(cp.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    if (!form.cpCode || !form.cpCode.trim()) {
      setValidationError("Checkpoint name is required");
      setIsSubmitting(false);
      return;
    }

    setValidationError(null);
    try {
      const body: OrganiserCheckpointUpsertRequest = {
        cpid: form.cpid,
        cpCode: form.cpCode,
        checkPointType: form.checkPointType,
        score: form.score,
        lat: form.lat || null,
        lon: form.lon || null,
      };

      if (editingId) {
        await updateCheckpoint(contestId, editingId, body);
      } else {
        await createCheckpoint(contestId, body);
      }

      resetForm();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to save checkpoint");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (cpId: string) => {
    if (!window.confirm("Are you sure you want to delete this checkpoint?")) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await deleteCheckpoint(contestId, cpId);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to delete checkpoint");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checkpointsLoading && !checkpoints.length) {
    return <div className="text-center py-8 text-gray-500">Loading checkpoints...</div>;
  }

  return (
    <div className="space-y-4">
      {(checkpointsError || submitError || validationError) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {checkpointsError || submitError || validationError}
        </div>
      )}

      {showForm ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingId ? "Edit Checkpoint" : "Create New Checkpoint"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CP ID (QR code identifier) *
                </label>
                <input
                  type="text"
                  name="cpid"
                  value={form.cpid}
                  onChange={handleInputChange}
                  placeholder="e.g., CP001"
                  required
                  disabled={!!editingId}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Checkpoint Name
                </label>
                <input
                  type="text"
                  name="cpCode"
                  value={form.cpCode}
                  onChange={handleInputChange}
                  placeholder="e.g., 1"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Checkpoint type *
                </label>
                <select
                  name="checkPointType"
                  value={form.checkPointType}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {Object.entries(checkpointTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Score *
                  </label>
                  <input
                    type="number"
                    name="score"
                    value={form.score}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latitude
                </label>
                <input
                  type="text"
                  name="lat"
                  value={form.lat || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., 59.3293"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitude
                </label>
                <input
                  type="text"
                  name="lon"
                  value={form.lon || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., 18.0686"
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
                {isSubmitting ? "Saving..." : "Save Checkpoint"}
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
          + Add Checkpoint
        </button>
      )}

      <div className="space-y-2">
        {checkpoints.length > 0 ? (
          checkpoints.map((cp) => (
            <div key={cp.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-lg font-semibold text-gray-900">{cp.cpid}</h4>
                    <span className="text-sm px-2 py-1 bg-blue-100 text-blue-700 rounded">
                      {checkpointTypeLabels[cp.checkPointType] ?? `Type ${cp.checkPointType}`}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>Checkpoint name: {cp.cpCode}</div>
                    <div>Score: {cp.score}</div>
                    {cp.lat && <div>Lat: {cp.lat}</div>}
                    {cp.lon && <div>Lon: {cp.lon}</div>}
                    <div className="text-gray-500 font-mono text-xs">ID: {cp.id.slice(0, 8)}...</div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(cp)}
                    disabled={isSubmitting}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(cp.id)}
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
            No checkpoints yet. Create one to get started.
          </div>
        )}
      </div>
    </div>
  );
}
