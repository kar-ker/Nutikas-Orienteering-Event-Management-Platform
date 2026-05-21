import React from "react";
import ActivateEventClient from "./ActivateEventClient";

type Props = { params: Promise<{ id: string }> };

export default async function ActivateEventPage({ params }: Props) {
  const { id } = await params;
  const userTeamId = id;

  const options = {
    baseURL: "",
    userTeamId,
    eventName: "",
    translations: {
      checkPointId: "Checkpoint code",
      checkPointIdPlaceholder: "Enter checkpoint code",
      checkPointNotEntered: "Enter or scan a checkpoint code first.",
      checkPointEnteredTwice: "This checkpoint was already submitted.",
      mark: "Mark",
      scan: "Scan",
      stop: "Stop",
      settings: "Settings",
      qrBoxSize: "QR box size",
      noCameraFound: "No camera found",
      resultTeamName: "Team",
      resultStart: "Start",
      resultScore: "Score",
      resultBonus: "Bonus",
      resultPenalty: "Penalty",
      resultFinalScore: "Final score",
      resultCheckpoints: "Checkpoints",
      gpsWaiting: "Waiting for GPS...",
      gpsLocationReceived: "GPS location received",
      gpsLocationNotReceived: "GPS location not received",
    },
    result: null,
  };

  const optionsScript = `window.options = ${JSON.stringify(options)};`;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: optionsScript }} />
      <script dangerouslySetInnerHTML={{ __html: "window.__FROM_ACTIVATE_EVENT=1;" }} />
      {/* Mount client component which will read window.options */}
      <div id="activate-event-root">
        <React.Suspense fallback={<div>Loading scanner...</div>}>
          <ActivateEventClient />
        </React.Suspense>
      </div>
    </>
  );
}
