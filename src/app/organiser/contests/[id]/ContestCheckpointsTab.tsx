"use client";

import React, { useEffect, useState, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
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

  const [selected, setSelected] = useState<typeof checkpoints[0] | null>(null);
  const [showModal, setShowModal] = useState(false);
  const modalQrRef = useRef<SVGElement | null>(null);
  const [showQrView, setShowQrView] = useState(true);
  const [printSize, setPrintSize] = useState<'small' | 'large'>('small');

  const sorted = [...checkpoints].sort((a, b) => {
    const typePriority = (t: number) => {
      if (t === 3) return 0; // Start
      if (t === 2) return 1; // Finish
      if (t === 1) return 2; // Regular
      return 3;
    };

    const pa = typePriority(a.checkPointType);
    const pb = typePriority(b.checkPointType);

    if (pa !== pb) return pa - pb;

    return (a.cpid || "").toString().localeCompare((b.cpid || "").toString());
  });

  const handleOpen = (cp: typeof checkpoints[0]) => {
    setSelected(cp);
    setShowModal(true);
  };

  const printSingle = (cp: typeof checkpoints[0], size = 300) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const svgHtml = modalQrRef.current ? modalQrRef.current.outerHTML : null;
    const qrHtml = svgHtml
      ? svgHtml.replace(/width="\d+"/g, `width="${size}"`).replace(/height="\d+"/g, `height="${size}"`)
      : `<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"${size}\" height=\"${size}\"></svg>`;

    const html = `
      <html>
        <head>
          <title>Print checkpoint ${cp.cpid}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 40px; display:flex; align-items:center; justify-content:center; }
            .box { text-align:center; }
            .code { margin-top: 20px; font-size: 28px; font-weight:600; }
          </style>
        </head>
        <body>
          <div class="box">
            <div class="name" style="font-size:32px;font-weight:600;margin-bottom:20px">${cp.cpCode || cp.cpid}</div>
            ${qrHtml}
            <div class="code">Code: ${cp.cpid}</div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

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

  const getCheckpointCounts = () => {
    const counts = {
      start: 0,
      finish: 0,
      regular: 0,
      noScore: 0,
    };

    checkpoints.forEach((cp) => {
      if (cp.checkPointType === 3) counts.start++;
      else if (cp.checkPointType === 2) counts.finish++;
      else if (cp.checkPointType === 1) counts.regular++;
      else if (cp.checkPointType === 4) counts.noScore++;
    });

    return counts;
  };

  const counts = getCheckpointCounts();

  if (checkpointsLoading && !checkpoints.length) {
    return <div className="text-center py-8 text-gray-500">Loading checkpoints...</div>;
  }

  return (
    <div className="px-6 py-4 space-y-4">
      {(checkpointsError || submitError || validationError) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {checkpointsError || submitError || validationError}
        </div>
      )}

      {checkpoints.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-700">{counts.start}</div>
            <div className="text-sm text-blue-600">Start</div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-700">{counts.finish}</div>
            <div className="text-sm text-green-600">Finish</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="text-2xl font-bold text-purple-700">{counts.regular}</div>
            <div className="text-sm text-purple-600">Regular</div>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-700">{counts.noScore}</div>
            <div className="text-sm text-gray-600">No Score</div>
          </div>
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

      <div className="flex items-center gap-3">
        <div className="text-sm text-gray-700 font-medium">View:</div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowQrView(true)}
            className={`px-3 py-1 rounded ${showQrView ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
          >
            QR view
          </button>
          <button
            type="button"
            onClick={() => setShowQrView(false)}
            className={`px-3 py-1 rounded ${!showQrView ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
          >
            Text list
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {sorted.length > 0 ? (
          showQrView ? (
            sorted.map((cp) => (
              <div
                key={cp.id}
                className="bg-white rounded-lg border border-gray-200 p-4 text-center cursor-pointer hover:shadow-md"
                onClick={() => handleOpen(cp)}
              >
                <div className="mb-2 text-sm text-gray-700 font-medium">{cp.cpCode}</div>
                <div className="flex justify-center">
                  <QRCodeSVG value={cp.cpid} size={120} level="H" includeMargin={false} className="inline-block" />
                </div>
                <div className="mt-3 text-xs text-gray-600">Code: {cp.cpid}</div>
              </div>
            ))
          ) : (
            <div className="col-span-full space-y-3">
              {sorted.map((cp) => (
                <div key={cp.id} className="w-full bg-white rounded-lg border border-gray-200 p-4 hover:shadow-sm">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-4">
                      <div className="text-lg font-semibold text-gray-900">{cp.cpCode || cp.cpid}</div>
                      <div className="text-xs text-gray-600 mt-1">Code: {cp.cpid}</div>
                    </div>

                    <div className="md:col-span-2 text-sm text-gray-700">
                      <span className="font-medium">Type:</span> {checkpointTypeLabels[cp.checkPointType] ?? `Type ${cp.checkPointType}`}
                    </div>

                    <div className="md:col-span-2 text-sm text-gray-700">
                      <span className="font-medium">Score:</span> {cp.score}
                    </div>

                    <div className="md:col-span-2 text-sm text-gray-700">
                      {cp.lat && cp.lon ? (
                        <>
                          <span className="font-medium">Lat:</span> {cp.lat} <span className="font-medium">Lon:</span> {cp.lon}
                        </>
                      ) : cp.lat ? (
                        <>
                          <span className="font-medium">Lat:</span> {cp.lat}
                        </>
                      ) : cp.lon ? (
                        <>
                          <span className="font-medium">Lon:</span> {cp.lon}
                        </>
                      ) : null}
                    </div>

                    <div className="md:col-span-1 flex items-center justify-end gap-2">
                      <button onClick={() => handleEdit(cp)} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Edit</button>
                      <button onClick={() => handleDelete(cp.id)} className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200 col-span-full">
            No checkpoints yet. Create one to get started.
          </div>
        )}
      </div>

      {showModal && selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">{selected.cpCode || selected.cpid}</h3>
              <button onClick={() => setShowModal(false)} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">
                Close
              </button>
            </div>

            <div className="flex justify-center my-6">
              <div className="modal-qrcode" ref={(el) => { if (el) modalQrRef.current = el.querySelector('svg'); }}>
                <QRCodeSVG value={selected.cpid} size={300} level="H" includeMargin={false} />
              </div>
            </div>

            <div className="text-center text-sm text-gray-600 mb-6">Code: {selected.cpid}</div>

            <div className="space-y-3 border-t border-gray-200 pt-4">
              <div className="text-sm text-gray-700 font-medium">Print Size:</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPrintSize('small')}
                  className={`px-3 py-1 rounded flex-1 ${printSize === 'small' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  Small (300px)
                </button>
                <button
                  type="button"
                  onClick={() => setPrintSize('large')}
                  className={`px-3 py-1 rounded flex-1 ${printSize === 'large' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  Large (500px)
                </button>
              </div>
              <button
                onClick={() => printSingle(selected, printSize === 'large' ? 500 : 300)}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
              >
                Print
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
