import React from "react";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

// ✅ REGISTER CHART.JS COMPONENTS
ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend
);

export default function VitalsChart({ vitals }) {
  // Safety check
  if (!vitals || vitals.length === 0) {
    return (
      <div className="card shadow-sm p-4 border-warning">
        <div className="text-center text-muted py-4">
          <div className="spinner-border spinner-border-sm mb-3 mx-auto" role="status"></div>
          <h5 className="mb-1">Vital Signs Trend</h5>
          <p className="mb-0">No vitals data available</p>
        </div>
      </div>
    );
  }

  const labels = vitals.map((v) => `H${v.hour}`);

  const data = {
    labels,
    datasets: [
      {
        label: "Heart Rate (bpm)",
        data: vitals.map((v) => v.HR || 0),
        borderColor: "#dc3545",
        backgroundColor: "rgba(220, 53, 69, 0.1)",
        tension: 0.3,
        yAxisID: "y",
      },
      {
        label: "Systolic BP (mmHg)",
        data: vitals.map((v) => v.SBP || 0),
        borderColor: "#0d6efd",
        backgroundColor: "rgba(13, 110, 253, 0.1)",
        tension: 0.3,
        yAxisID: "y",
      },
      {
        label: "Temperature (°C)",
        data: vitals.map((v) => v.Temp || 37),
        borderColor: "#ffc107",
        backgroundColor: "rgba(255, 193, 7, 0.1)",
        tension: 0.3,
        yAxisID: "y1",
      },
      {
        label: "Resp Rate (/min)",
        data: vitals.map((v) => v.Resp || 0),
        borderColor: "#198754",
        backgroundColor: "rgba(25, 135, 84, 0.1)",
        tension: 0.3,
        yAxisID: "y",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" },
      title: {
        display: true,
        text: "Vital Signs Over Time",
        font: { size: 16, weight: "bold" },
      },
    },
    scales: {
      x: {
        title: { display: true, text: "ICU Hour" },
        grid: { display: false },
      },
      y: {
        type: "linear",
        display: true,
        position: "left",
        title: { display: true, text: "HR/BP/Resp" },
        min: 0,
        max: 200,
      },
      y1: {
        type: "linear",
        display: true,
        position: "right",
        title: { display: true, text: "Temp (°C)" },
        min: 35,
        max: 42,
        grid: { drawOnChartArea: false },
      },
    },
  };

  return (
    <div className="card shadow-lg mb-4">
      <div className="card-header bg-primary text-white">
        <h5 className="card-title mb-0 fw-bold">💓 Vital Signs Trend</h5>
      </div>
      <div className="card-body p-0">
        <div style={{ height: "400px", padding: "20px" }}>
          <Line data={data} options={options} />
        </div>
      </div>
    </div>
  );
}
