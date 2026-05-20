"use client";

import React, { useEffect, useState } from "react";
import CheckpointScanner from "@/app/contests/[id]/teams/[teamId]/live/CheckpointScanner";

export default function ActivateEventClient() {
  const [options, setOptions] = useState<any>(null);

  useEffect(() => {
    // window.options is injected by the server page script
    // Wait a tick to allow the script to run.
    setOptions((window as any).options ?? null);
  }, []);

  if (!options) {
    return <div>Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-4">
        <h1 className="text-2xl font-semibold">{options.eventName ?? ""}</h1>
      </div>

      <CheckpointScanner userTeamId={options.userTeamId} />
    </div>
  );
}
