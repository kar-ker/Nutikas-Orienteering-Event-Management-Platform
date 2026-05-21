"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Html5Qrcode } from "html5-qrcode";
import { useUserTeamLive } from "@/context/userTeams/UserTeamLiveProvider";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors, patterns } from "@/lib/styleConfig";

type Html5QrcodeCameraDevice = {
  id: string;
  label: string;
};

type ScanMessage = {
  text: string | null;
  tone: "info" | "error";
};

export default function CheckpointScanner({
  userTeamId,
  onSubmitted,
}: {
  userTeamId: string;
  onSubmitted?: () => Promise<void>;
}) {
  const { submitMarking, submittingMarking } = useUserTeamLive();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const messageTimerRef = useRef<number | null>(null);
  const lastSubmittedCodeRef = useRef<string | null>(null);
  const submitLockRef = useRef(false);
  const processingRef = useRef(false);
  const consumedCodesRef = useRef<Set<string>>(new Set());
  const consumedTimersRef = useRef<Map<string, number>>(new Map());

  function addConsumed(code: string, ttl = 30_000) {
    consumedCodesRef.current.add(code);
    // clear existing timer if present
    const existing = consumedTimersRef.current.get(code);
    if (existing) {
      window.clearTimeout(existing);
    }
    const id = window.setTimeout(() => {
      consumedCodesRef.current.delete(code);
      consumedTimersRef.current.delete(code);
    }, ttl);
    consumedTimersRef.current.set(code, id);
  }

  function removeConsumed(code: string) {
    consumedCodesRef.current.delete(code);
    const existing = consumedTimersRef.current.get(code);
    if (existing) {
      window.clearTimeout(existing);
      consumedTimersRef.current.delete(code);
    }
  }
  const [code, setCode] = useState("");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [devices, setDevices] = useState<Html5QrcodeCameraDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraRunning, setCameraRunning] = useState(false);
  const [cameraPanelVisible, setCameraPanelVisible] = useState(false);
  const [cameraOptionsVisible, setCameraOptionsVisible] = useState(false);
  const [qrBoxSize, setQrBoxSize] = useState(220);
  const [message, setMessage] = useState<ScanMessage>({ text: null, tone: "info" });

  const clearMessageTimer = useCallback(() => {
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
      messageTimerRef.current = null;
    }
  }, []);

  const flashMessage = useCallback(
    (text: string | null, tone: ScanMessage["tone"] = "info", ttl = 8000) => {
      clearMessageTimer();
      setMessage({ text, tone });

      if (text !== null) {
        messageTimerRef.current = window.setTimeout(() => {
          setMessage({ text: null, tone: "info" });
        }, ttl);
      }
    },
    [clearMessageTimer],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadCameras() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setCameraReady(false);
          flashMessage("Your browser does not support camera access. Use manual entry instead.", "error", 10000);
        }
        return;
      }

      try {
        const cameraDevices = await Html5Qrcode.getCameras();

        if (cancelled) {
          return;
        }

        setDevices(cameraDevices);

        if (cameraDevices.length === 0) {
          setCameraReady(false);
          flashMessage("No camera was found on this device. Use manual entry instead.", "error", 10000);
          return;
        }

        setCameraReady(true);
        setSelectedDeviceId((currentValue) => {
          if (currentValue && cameraDevices.some((device) => device.id === currentValue)) {
            return currentValue;
          }

          return choosePreferredDevice(cameraDevices)?.id ?? cameraDevices[0].id;
        });
      } catch (err) {
        if (!cancelled) {
          setCameraReady(false);
          flashMessage((err as Error).message ?? "Failed to inspect available cameras.", "error", 10000);
        }
      }
    }

    void loadCameras();

    return () => {
      cancelled = true;

      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current);
      }

      const scanner = scannerRef.current;

      if (scanner !== null) {
        void (async () => {
          try {
            await scanner.stop();
          } catch {
            // Ignore stop errors while the scanner is already closing.
          }

          try {
            await scanner.clear();
          } catch {
            // Ignore clear errors during cleanup.
          }
        })();
      }
    };
  }, [flashMessage]);

  function choosePreferredDevice(cameraDevices: Html5QrcodeCameraDevice[]) {
    return cameraDevices.find((device) => /back|rear|environment/i.test(device.label)) ?? cameraDevices[0];
  }

  function ensureScanner() {
    if (scannerRef.current === null) {
      scannerRef.current = new Html5Qrcode("checkpoint-scanner-preview");
    }

    return scannerRef.current;
  }

  async function stopCamera() {
    try {
      console.debug("stopCamera(): start");
    } catch {}
    const scanner = scannerRef.current;

    if (scanner !== null) {
      try {
        if (cameraRunning) {
          await scanner.stop();
        }
      } catch {
        // Ignore stop errors while the scanner is already closing.
      }

      try {
        await scanner.clear();
      } catch {
        // Ignore clear errors during cleanup.
      }
    }

    setCameraRunning(false);
    setCameraPanelVisible(false);
    lastSubmittedCodeRef.current = null;
    // Clear any lingering scanned code when camera stops so user can scan a new one.
    setCode("");
    // Reset the scanner instance so a fresh Html5Qrcode binds to the newly mounted preview element.
    scannerRef.current = null;
    try {
      console.debug("stopCamera(): finished");
    } catch {}
  }

  async function startCamera(deviceId?: string) {
    clearMessageTimer();
    flushSync(() => {
      setCameraPanelVisible(true);
    });

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      flashMessage("Your browser does not support camera access. Use manual entry instead.", "error", 10000);
      return;
    }

    const cameraDevices = devices.length > 0 ? devices : await Html5Qrcode.getCameras();
    if (cameraDevices.length === 0) {
      setDevices([]);
      setCameraReady(false);
      flashMessage("No camera was found on this device. Use manual entry instead.", "error", 10000);
      return;
    }

    try {
      if (cameraRunning) {
        await stopCamera();
      }

      setDevices(cameraDevices);

      const nextDeviceId = deviceId ?? selectedDeviceId ?? choosePreferredDevice(cameraDevices)?.id ?? cameraDevices[0].id;
      setSelectedDeviceId(nextDeviceId);

      const scanner = ensureScanner();
      await scanner.start(
        nextDeviceId,
        {
          fps: 10,
          // Use the whole camera frame for scanning so the preview appears full-size
          qrbox: undefined,
          aspectRatio: 1,
        },
        async (qrCodeMessage: string) => {
          const trimmed = qrCodeMessage.trim();

          try {
            console.debug("scanner callback", { trimmed });
          } catch {}

          // If we're already processing a scan, ignore new detections.
          if (processingRef.current) {
            try {
              console.debug("scanner skip: processing", { trimmed });
            } catch {}
            return;
          }

          // Ignore codes we've already blocked in this session.
          if (consumedCodesRef.current.has(trimmed)) {
            try {
              console.debug("scanner skip: consumed", { trimmed });
            } catch {}
            return;
          }

          // Begin processing this detection.
          processingRef.current = true;

          submitLockRef.current = true;
          setCode(trimmed);
          flashMessage(`QR decoded: ${trimmed}`, "info", 5000);

          try {
            await submitCheckpoint(trimmed, true);
          } finally {
            submitLockRef.current = false;
            processingRef.current = false;
          }
        },
        () => {
          // Ignore transient frame errors while scanning.
        },
      );

      setCameraRunning(true);
      setCameraOptionsVisible(true);
    } catch (err) {
      await stopCamera();
      setCameraPanelVisible(false);
      flashMessage((err as Error).message ?? "Failed to open camera.", "error", 10000);
    }
  }

  async function captureLocation() {
    if (!navigator.geolocation) {
      return null;
    }

    return new Promise<{ lat: string; lon: string } | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latValue = position.coords.latitude.toFixed(6);
          const lonValue = position.coords.longitude.toFixed(6);
          setLat(latValue);
          setLon(lonValue);
          resolve({ lat: latValue, lon: lonValue });
        },
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 5000 },
      );
    });
  }

  async function submitCheckpoint(checkPointId: string, fromScanner = false) {
    const trimmedCode = checkPointId.trim();

    if (!trimmedCode) {
      // If no code, ensure we don't keep it marked as consumed.
      removeConsumed(trimmedCode);
      flashMessage("Enter or scan a checkpoint code first.", "error", 8000);
      return;
    }

    if (lastSubmittedCodeRef.current === trimmedCode) {
      // Allow rescanning after informing the user.
      removeConsumed(trimmedCode);
      flashMessage("This checkpoint was already submitted. Scan or enter a different code.", "error", 8000);
      return;
    }

    const manualLat = lat.trim();
    const manualLon = lon.trim();
    const capturedLocation = await captureLocation();
    const resolvedLat = capturedLocation?.lat ?? (manualLat.length > 0 ? manualLat : null);
    const resolvedLon = capturedLocation?.lon ?? (manualLon.length > 0 ? manualLon : null);

    try {
      try {
        console.debug("submitCheckpoint: sending", { checkPointId: trimmedCode, userTeamId, fromScanner });
      } catch {}

      const response = await submitMarking({
        checkPointId: trimmedCode,
        userTeamId,
        lat: resolvedLat,
        lon: resolvedLon,
        dt: new Date().toISOString(),
      });

      try {
        console.debug("submitCheckpoint: response", response);
      } catch {}

      // Only treat a code as "already submitted" after the server accepts it.
      if (response.statusOk) {
        lastSubmittedCodeRef.current = trimmedCode;
        // Mark as consumed only after server accepted the submission.
        addConsumed(trimmedCode);
      } else {
        // Keep rejected codes blocked briefly so the same QR does not loop the scanner.
        addConsumed(trimmedCode, 5_000);
      }

      // Clear the input code when submission originated from the scanner.
      if (fromScanner && response.statusOk) {
        setCode("");
      }

      flashMessage(response.message ?? "Checkpoint submitted.", response.statusOk ? "info" : "error", response.statusOk ? 5000 : 10000);

      if (response.statusOk && onSubmitted) {
        await onSubmitted();
      }

      if (fromScanner && response.statusOk) {
        await stopCamera();
      }
    } catch (err) {
      // On error, block the code briefly so the camera does not loop on the same frame.
      addConsumed(trimmedCode, 5_000);
      flashMessage((err as Error).message ?? "Failed to submit checkpoint.", "error", 10000);
      if (fromScanner) {
        setCode("");
      }
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitCheckpoint(code, false);
  }

  async function restartCamera(deviceId?: string) {
    await stopCamera();
    await startCamera(deviceId ?? selectedDeviceId);
  }

  async function handleDeviceChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextDeviceId = event.target.value;
    setSelectedDeviceId(nextDeviceId);

    if (cameraRunning) {
      await restartCamera(nextDeviceId);
    }
  }

  async function handleQrBoxChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextValue = Number(event.target.value);
    setQrBoxSize(nextValue);

    if (cameraRunning) {
      flashMessage("Scan box size updated. Restart the camera to apply the new size.", "info", 4000);
    }
  }

  return (
    <div className={`mt-6 rounded-3xl border ${colors.card.border} ${colors.card.background} p-5`}>
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className={`text-lg font-semibold ${colors.text.primary}`}>Scan checkpoint</h3>
          <p className={`mt-1 text-sm ${colors.text.secondary}`}>Use the camera or enter the QR payload manually. GPS is captured at submit time when available.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={cameraRunning ? stopCamera : () => startCamera()} className={patterns.buttonSecondary}>
            {cameraRunning ? "Stop camera" : "Start camera"}
          </button>
          <button type="button" onClick={() => setCameraOptionsVisible((currentValue) => !currentValue)} className={patterns.buttonSecondary}>
            {cameraOptionsVisible ? "Hide settings" : "Camera settings"}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
        <div className="space-y-3">
          {cameraPanelVisible ? (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
              <div id="checkpoint-scanner-preview" className="w-full h-[60vh] md:h-[72vh]" />
            </div>
          ) : (
            <p className={`rounded-2xl border border-dashed ${colors.border.primary} bg-white px-4 py-3 text-sm ${colors.text.secondary}`}>
              Camera is off. Use the camera button to open the scanner.
            </p>
          )}

          <StatusBanner message={message.text} tone={message.tone} />

          {!cameraReady ? (
            <div className={`rounded-2xl border ${colors.alert.error.border} ${colors.alert.error.background} p-4 ${colors.alert.error.text}`}>
              Camera scanning is unavailable on this device. Use manual entry below.
            </div>
          ) : null}
        </div>

        <form className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4" onSubmit={handleSubmit}>
          <div>
            <label className={patterns.label}>QR payload</label>
            <input value={code} onChange={(event) => setCode(event.target.value)} className={patterns.input} placeholder="Checkpoint code" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={patterns.label}>Latitude</label>
              <input value={lat} onChange={(event) => setLat(event.target.value)} className={patterns.input} placeholder="59.4370" />
            </div>
            <div>
              <label className={patterns.label}>Longitude</label>
              <input value={lon} onChange={(event) => setLon(event.target.value)} className={patterns.input} placeholder="24.7536" />
            </div>
          </div>
          <button type="submit" disabled={submittingMarking || !code.trim()} className={`w-full rounded-2xl ${colors.button.primary.background} px-4 py-3 text-sm font-semibold ${colors.button.primary.text} transition ${colors.button.primary.hover} disabled:cursor-not-allowed disabled:opacity-60`}>
            {submittingMarking ? "Submitting..." : "Submit checkpoint"}
          </button>

          {cameraOptionsVisible ? (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <div>
                <label className={patterns.label}>Camera</label>
                <select value={selectedDeviceId} onChange={handleDeviceChange} className={patterns.input} disabled={devices.length === 0}>
                  {devices.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.label || device.id}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label className={patterns.label}>Scan box size</label>
                  <span className={`text-sm ${colors.text.secondary}`}>{qrBoxSize}px</span>
                </div>
                <input
                  type="range"
                  min={160}
                  max={320}
                  step={10}
                  value={qrBoxSize}
                  onChange={handleQrBoxChange}
                  className="mt-2 w-full accent-slate-950"
                />
              </div>

              <div className={`rounded-2xl border ${colors.border.primary} bg-white p-3 text-sm ${colors.text.secondary}`}>
                When the QR scanner finds a code, it submits automatically. Successful scans stop the camera; rejected scans keep it open so you can try another code.
              </div>

              <div className={`rounded-2xl border ${colors.border.primary} bg-white p-3 text-sm ${colors.text.secondary}`}>
                Changing the scan box size does not restart the camera. Stop and start the camera again to apply the new size.
              </div>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}