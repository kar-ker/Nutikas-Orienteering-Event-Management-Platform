"use client";

import React, { useEffect, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useOrganiserWorkspace } from "@/context/organiser/OrganiserProvider";

const checkpointTypeLabels: Record<number, string> = {
  1: "Regular",
  2: "Finish",
  3: "Start",
  4: "No score",
};

export function CheckpointsPrintView({ contestId }: { contestId: string }) {
  const { checkpoints, checkpointsLoading, checkpointsError, loadCheckpoints } = useOrganiserWorkspace();
  const printableAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void loadCheckpoints(contestId);
  }, [contestId, loadCheckpoints]);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow && printableAreaRef.current) {
      const printContent = printableAreaRef.current.innerHTML;
      printWindow.document.write(`
        <html>
          <head>
            <title>Checkpoint QR Codes - ${contestId}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                background: white;
              }
              .page {
                page-break-after: always;
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 20px;
                margin-bottom: 20px;
              }
              .qr-item {
                border: 2px solid #333;
                padding: 15px;
                text-align: center;
                page-break-inside: avoid;
              }
              .qr-item h3 {
                margin: 0 0 10px 0;
                font-size: 18px;
              }
              .qr-item p {
                margin: 5px 0;
                font-size: 12px;
              }
              .qr-code {
                margin: 10px 0;
              }
              @media print {
                body { margin: 0; padding: 0; }
                .page { margin-bottom: 0; }
              }
            </style>
          </head>
          <body>${printContent}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (checkpointsLoading && !checkpoints.length) {
    return <div className="text-center py-8 text-gray-500">Loading checkpoints...</div>;
  }

  if (checkpointsError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {checkpointsError}
      </div>
    );
  }

  if (!checkpoints || checkpoints.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
        No checkpoints to print
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-center">
        <button
          onClick={handlePrint}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Print QR Codes
        </button>
        <p className="text-sm text-gray-600">
          {checkpoints.length} checkpoint{checkpoints.length === 1 ? "" : "s"} ready to print
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Print Preview</h3>
        <div ref={printableAreaRef} className="grid grid-cols-2 gap-4 md:gap-6">
          {checkpoints.map((checkpoint) => (
            <div
              key={checkpoint.id}
              className="border-2 border-gray-300 rounded-lg p-4 text-center bg-white"
            >
              <div className="mb-3">
                <h4 className="text-lg font-bold text-gray-900">{checkpoint.cpid}</h4>
                <p className="text-sm text-gray-600 mt-1">Checkpoint name: {checkpoint.cpCode}</p>
              </div>

              <div className="flex justify-center my-4">
                <QRCodeSVG
                  value={checkpoint.cpid}
                  size={150}
                  level="H"
                  includeMargin={true}
                  className="border border-gray-300"
                />
              </div>

              <div className="text-xs text-gray-500 space-y-1 pt-3 border-t border-gray-200">
                <p>
                  <span className="font-medium">Type:</span> {checkpointTypeLabels[checkpoint.checkPointType] ?? `Type ${checkpoint.checkPointType}`}
                </p>
                <p>
                  <span className="font-medium">Score:</span> {checkpoint.score}
                </p>
                {checkpoint.lat && <p>Lat: {checkpoint.lat}</p>}
                {checkpoint.lon && <p>Lon: {checkpoint.lon}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-900">
        <p className="font-medium mb-2">Printing Tips:</p>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>Print in color for best QR code scanning</li>
          <li>Use the print preview to ensure proper layout</li>
          <li>Cut out each checkpoint along the borders</li>
          <li>Laminate for weather resistance if outdoors</li>
        </ul>
      </div>
    </div>
  );
}
