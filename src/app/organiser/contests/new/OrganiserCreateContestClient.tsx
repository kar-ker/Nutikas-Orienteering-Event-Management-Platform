"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import { useAuth } from "@/components/auth/AuthProvider";

interface CreateContestForm {
  organisationId: string;
  name: string;
  visibleFrom: string;
  openFrom: string;
  openTo: string;
  bonusTimeStart: string | null;
  bonusTimeEnd: string | null;
  bonusPerMarking: number;
}

export function OrganiserCreateContestClient() {
  const router = useRouter();
  const { status } = useAuth();
  const { organisations, createContest, contestDetailsError } = useOrganiserWorkspace();

  const [form, setForm] = useState<CreateContestForm>({
    organisationId: organisations[0]?.id || "",
    name: "",
    visibleFrom: new Date().toISOString().slice(0, 16),
    openFrom: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    openTo: new Date(Date.now() + 172800000).toISOString().slice(0, 16),
    bonusTimeStart: null,
    bonusTimeEnd: null,
    bonusPerMarking: 0,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (status !== "authenticated") {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700">
        Please log in to create a contest
      </div>
    );
  }

  if (organisations.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700">
        You don't have access to any organisations. Please contact an administrator.
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const parsedValue = type === "number" ? parseFloat(value) : value;

    setForm((prev) => ({
      ...prev,
      [name]: parsedValue,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await createContest({
        name: form.name,
        visibleFrom: form.visibleFrom,
        openFrom: form.openFrom,
        openTo: form.openTo,
        bonusTimeStart: form.bonusTimeStart,
        bonusTimeEnd: form.bonusTimeEnd,
        bonusPerMarking: form.bonusPerMarking,
        organisationId: form.organisationId,
      });

      // Redirect to organiser home on success
      router.push("/organiser");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to create contest");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-bold text-gray-900">Create New Contest</h1>
        <p className="text-gray-600 mt-1">Set up a new event and configure the initial parameters</p>
      </div>

      {(submitError || contestDetailsError) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {submitError || contestDetailsError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg border border-gray-200 p-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Organisation *
          </label>
          <select
            name="organisationId"
            value={form.organisationId}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select an organisation</option>
            {organisations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.organisationName || "Unnamed Organisation"}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contest Name *
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleInputChange}
              placeholder="e.g., Spring Adventure Race 2026"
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
              value={form.bonusPerMarking}
              onChange={handleInputChange}
              min="0"
              step="0.1"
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
              value={form.visibleFrom}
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
              value={form.openFrom}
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
              value={form.openTo}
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
              value={form.bonusTimeStart || ""}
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
              value={form.bonusTimeEnd || ""}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium"
          >
            {isSubmitting ? "Creating..." : "Create Contest"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
