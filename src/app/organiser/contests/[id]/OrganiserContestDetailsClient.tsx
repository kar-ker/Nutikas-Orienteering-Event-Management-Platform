"use client";

import React, { useEffect, useState } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import { colors } from "@/lib/styleConfig";
import { ContestClassesTab } from "./ContestClassesTab";
import { ContestCheckpointsTab } from "./ContestCheckpointsTab";
import { ContestTeamsTab } from "./ContestTeamsTab";
import { ContestMarkingsTab } from "./ContestMarkingsTab";
import { ContestResultsTab } from "./ContestResultsTab";
import { CheckpointsPrintView } from "./CheckpointsPrintView";

interface ContestEdits {
  name: string;
  visibleFrom: string;
  openFrom: string;
  openTo: string;
  bonusTimeStart: string | null;
  bonusTimeEnd: string | null;
  bonusPerMarking: number;
}

// Convert datetime-local input format (YYYY-MM-DDTHH:mm) to ISO string
function formatDateForAPI(dateString: string | null): string {
  if (!dateString) return "";
  // datetime-local format is YYYY-MM-DDTHH:mm, convert to ISO string
  const date = new Date(dateString);
  return date.toISOString();
}

// Convert ISO date string to datetime-local input format (YYYY-MM-DDTHH:mm)
function formatDateForInput(dateString: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toISOString().slice(0, 16);
}

type Tab = "details" | "classes" | "checkpoints" | "teams" | "markings" | "results";

export function OrganiserContestDetailsClient({ contestId }: { contestId: string }) {
  const {
    contestDetails,
    contestDetailsLoading,
    contestDetailsError,
    loadContestDetails,
    updateContest,
    loadClasses,
    loadCheckpoints,
  } = useOrganiserWorkspace();

  const [activeTab, setActiveTab] = useState<Tab>("details");
  const [isEditMode, setIsEditMode] = useState(false);
  const [edits, setEdits] = useState<ContestEdits>({
    name: "",
    visibleFrom: "",
    openFrom: "",
    openTo: "",
    bonusTimeStart: null,
    bonusTimeEnd: null,
    bonusPerMarking: 0,
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void loadContestDetails(contestId);
  }, [contestId, loadContestDetails]);

  useEffect(() => {
    if (contestDetails) {
      setEdits({
        name: contestDetails.name || "",
        visibleFrom: formatDateForInput(contestDetails.visibleFrom),
        openFrom: formatDateForInput(contestDetails.openFrom),
        openTo: formatDateForInput(contestDetails.openTo),
        bonusTimeStart: contestDetails.bonusTimeStart ? formatDateForInput(contestDetails.bonusTimeStart) : null,
        bonusTimeEnd: contestDetails.bonusTimeEnd ? formatDateForInput(contestDetails.bonusTimeEnd) : null,
        bonusPerMarking: contestDetails.bonusPerMarking,
      });
      // Load classes and checkpoints when contest details are loaded
      void loadClasses(contestId);
      void loadCheckpoints(contestId);
    }
  }, [contestDetails, contestId, loadClasses, loadCheckpoints]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const parsedValue = type === "number" ? parseFloat(value) : value;

    setEdits((prev) => ({
      ...prev,
      [name]: parsedValue,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await updateContest(contestId, {
        name: edits.name,
        visibleFrom: formatDateForAPI(edits.visibleFrom),
        openFrom: formatDateForAPI(edits.openFrom),
        openTo: formatDateForAPI(edits.openTo),
        bonusTimeStart: edits.bonusTimeStart ? formatDateForAPI(edits.bonusTimeStart) : null,
        bonusTimeEnd: edits.bonusTimeEnd ? formatDateForAPI(edits.bonusTimeEnd) : null,
        bonusPerMarking: edits.bonusPerMarking,
        organisationId: contestDetails?.organisationId || "",
      });
      setIsEditMode(false);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to update contest");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (contestDetails) {
      setEdits({
        name: contestDetails.name || "",
        visibleFrom: formatDateForInput(contestDetails.visibleFrom),
        openFrom: formatDateForInput(contestDetails.openFrom),
        openTo: formatDateForInput(contestDetails.openTo),
        bonusTimeStart: contestDetails.bonusTimeStart ? formatDateForInput(contestDetails.bonusTimeStart) : null,
        bonusTimeEnd: contestDetails.bonusTimeEnd ? formatDateForInput(contestDetails.bonusTimeEnd) : null,
        bonusPerMarking: contestDetails.bonusPerMarking,
      });
    }
    setIsEditMode(false);
    setSubmitError(null);
  };

  if (contestDetailsLoading && !contestDetails) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Loading contest details...</div>
      </div>
    );
  }

  if (contestDetailsError && !contestDetails) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {contestDetailsError}
      </div>
    );
  }

  if (!contestDetails) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700">
        Contest not found
      </div>
    );
  }

  const tabsList: { id: Tab; label: string }[] = [
    { id: "details", label: "Details" },
    { id: "classes", label: "Classes" },
    { id: "checkpoints", label: "Checkpoints" },
    { id: "teams", label: "Teams" },
    { id: "markings", label: "Markings" },
    { id: "results", label: "Results" },
  ];

  const getTabButtonClass = (tabId: Tab) =>
    "px-4 py-3 font-medium whitespace-nowrap transition-colors " +
    (activeTab === tabId
      ? "border-b-2 border-blue-600 text-blue-600"
      : "border-b-2 border-transparent text-gray-600 hover:text-gray-900");

  return (
    <div className="p-6">
      <div className="rounded-xl border border-slate-300 bg-white p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{contestDetails.name}</h1>
            <p className="text-gray-600 mt-1">{contestDetails.organisationName}</p>
          </div>
          {!isEditMode && (
            <button
              onClick={() => setIsEditMode(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Edit Contest
            </button>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-gray-200 gap-2 overflow-x-auto">
        {tabsList.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={getTabButtonClass(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === "details" && (
          <div className="space-y-6">
            {submitError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                {submitError}
              </div>
            )}

            {isEditMode ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contest Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={edits.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bonus Per Marking *
                    </label>
                    <input
                      type="number"
                      name="bonusPerMarking"
                      value={edits.bonusPerMarking}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Visible From *
                    </label>
                    <input
                      type="datetime-local"
                      name="visibleFrom"
                      value={edits.visibleFrom}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Open From *
                    </label>
                    <input
                      type="datetime-local"
                      name="openFrom"
                      value={edits.openFrom}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Open To *
                    </label>
                    <input
                      type="datetime-local"
                      name="openTo"
                      value={edits.openTo}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bonus Time Start
                    </label>
                    <input
                      type="datetime-local"
                      name="bonusTimeStart"
                      value={edits.bonusTimeStart || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bonus Time End
                    </label>
                    <input
                      type="datetime-local"
                      name="bonusTimeEnd"
                      value={edits.bonusTimeEnd || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                  >
                    {isSubmitting ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                <div>
                  <p className="text-sm text-gray-600">Contest Name</p>
                  <p className="text-lg font-semibold text-gray-900">{contestDetails.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Bonus Per Marking</p>
                  <p className="text-lg font-semibold text-gray-900">{contestDetails.bonusPerMarking}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Visible From</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {new Date(contestDetails.visibleFrom).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Open From</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {new Date(contestDetails.openFrom).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Open To</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {new Date(contestDetails.openTo).toLocaleString()}
                  </p>
                </div>
                {contestDetails.bonusTimeStart && (
                  <div>
                    <p className="text-sm text-gray-600">Bonus Time Start</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {new Date(contestDetails.bonusTimeStart).toLocaleString()}
                    </p>
                  </div>
                )}
                {contestDetails.bonusTimeEnd && (
                  <div>
                    <p className="text-sm text-gray-600">Bonus Time End</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {new Date(contestDetails.bonusTimeEnd).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "classes" && (
          <ContestClassesTab contestId={contestId} />
        )}

        {activeTab === "checkpoints" && (
          <div className="space-y-4">
            <ContestCheckpointsTab contestId={contestId} />
            <div className="pt-4">
              <CheckpointsPrintView contestId={contestId} />
            </div>
          </div>
        )}

        {activeTab === "teams" && (
          <ContestTeamsTab contestId={contestId} />
        )}

        {activeTab === "markings" && (
          <ContestMarkingsTab contestId={contestId} />
        )}

        {activeTab === "results" && (
          <ContestResultsTab contestId={contestId} />
        )}

      </div>
    </div>
  </div>
  );
}
