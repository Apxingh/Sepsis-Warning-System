import { Line } from "react-chartjs-2";
import React, { useEffect, useState } from "react";
import usePredictions from "../hooks/usePredictions";

export default function Charts({ patientId }) {
  const data = usePredictions(patientId);
  if (!data) return null;

  return (
    <div className="card mt-4 p-3">
      <h5>Sepsis Risk Trend</h5>
      <Line
        data={{
          labels: data.timeline.map((_, i) => `T${i}`),
          datasets: [
            {
              label: "Risk Score",
              data: data.timeline,
              borderColor: "red"
            }
          ]
        }}
      />
    </div>
  );
}
