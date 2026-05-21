"use client";

import React, { useEffect, useState } from "react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";
import type { OrganiserContestClassUpsertRequest } from "@/types/api";

interface ClassForm {
  name: string;
  orderNr: number;
  duration: number;
  maxDuration: number | null;
  overDurationUnit: number;
  overDurationPenalty: number;
}

export function ContestClassesTab({ contestId }: { contestId: string }) {
  const { classes, classesLoading, classesError, loadClasses, createClass, updateClass, deleteClass } = useOrganiserWorkspace();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ClassForm>({
    name: "",
    orderNr: 1,
    duration: 3600,
    maxDuration: null,
    overDurationUnit: 60,
    overDurationPenalty: 1,
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void loadClasses(contestId);
  }, [contestId, loadClasses]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      orderNr: classes.length + 1,
      duration: 3600,
      maxDuration: null,
      overDurationUnit: 60,
      overDurationPenalty: 1,
    });
    setEditingId(null);
    setShowForm(false);
    setSubmitError(null);
  };

  const handleEdit = (cls: typeof classes[0]) => {
    setForm({
      name: cls.name,
      orderNr: cls.orderNr,
      duration: cls.duration,
      maxDuration: cls.maxDuration || null,
      overDurationUnit: cls.overDurationUnit,
      overDurationPenalty: cls.overDurationPenalty,
    });
    setEditingId(cls.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const body: OrganiserContestClassUpsertRequest = {
        name: form.name,
        orderNr: form.orderNr,
        duration: form.duration,
        maxDuration: form.maxDuration,
        overDurationUnit: form.overDurationUnit,
        overDurationPenalty: form.overDurationPenalty,
      };

      if (editingId) {
        await updateClass(contestId, editingId, body);
      } else {
        await createClass(contestId, body);
      }

      resetForm();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to save class");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (classId: string) => {
    if (!window.confirm("Are you sure you want to delete this class?")) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await deleteClass(contestId, classId);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to delete class");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (classesLoading && !classes.length) {
    return <div className="text-center py-8 text-gray-500">Loading classes...</div>;
  }

  return (
    <div className="space-y-4">
      {(classesError || submitError) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {classesError || submitError}
        </div>
      )}

      {showForm ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingId ? "Edit Class" : "Create New Class"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Name *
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
                  Order Number *
                </label>
                <input
                  type="number"
                  name="orderNr"
                  value={form.orderNr}
                  onChange={handleInputChange}
                  min="1"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (seconds) *
                </label>
                <input
                  type="number"
                  name="duration"
                  value={form.duration}
                  onChange={handleInputChange}
                  min="0"
                  step="60"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Duration (seconds)
                </label>
                <input
                  type="number"
                  name="maxDuration"
                  value={form.maxDuration || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      maxDuration: e.target.value ? parseFloat(e.target.value) : null,
                    }))
                  }
                  min="0"
                  step="60"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Over duration unit (seconds) *
                </label>
                <input
                  type="number"
                  name="overDurationUnit"
                  value={form.overDurationUnit}
                  onChange={handleInputChange}
                  min="1"
                  step="1"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Over duration penalty *
                </label>
                <input
                  type="number"
                  name="overDurationPenalty"
                  value={form.overDurationPenalty}
                  onChange={handleInputChange}
                  min="0"
                  step="1"
                  required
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
                {isSubmitting ? "Saving..." : "Save Class"}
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
          + Add Class
        </button>
      )}

      <div className="space-y-2">
        {classes.length > 0 ? (
          classes
            .slice()
            .sort((a, b) => a.orderNr - b.orderNr)
            .map((cls) => (
              <div key={cls.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900">{cls.name}</h4>
                    <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-700">
                      <div>
                        <p className="text-gray-600">Order</p>
                        <p className="font-medium">{cls.orderNr}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Duration</p>
                        <p className="font-medium">{Math.round(cls.duration / 60)} min</p>
                      </div>
                      {cls.maxDuration && (
                        <div>
                          <p className="text-gray-600">Max Duration</p>
                          <p className="font-medium">{Math.round(cls.maxDuration / 60)} min</p>
                        </div>
                      )}
                        <div>
                          <p className="text-gray-600">Over unit</p>
                          <p className="font-medium">{cls.overDurationUnit} s</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Over penalty</p>
                          <p className="font-medium">{cls.overDurationPenalty}</p>
                        </div>
                      <div>
                        <p className="text-gray-600">ID</p>
                        <p className="font-mono text-xs">{cls.id.slice(0, 8)}...</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(cls)}
                      disabled={isSubmitting}
                      className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(cls.id)}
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
            No classes yet. Create one to get started.
          </div>
        )}
      </div>
    </div>
  );
}
