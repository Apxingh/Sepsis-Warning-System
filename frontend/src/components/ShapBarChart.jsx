import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function ShapBarChart({ shapValues }) {
  if (!shapValues || shapValues.length === 0) {
    return <div className="card p-3">No SHAP data available</div>;
  }

  const data = {
    labels: shapValues.map((x) => x.feature),
    datasets: [
      {
        label: "SHAP Contribution",
        data: shapValues.map((x) => x.shap),
        backgroundColor: shapValues.map((x) =>
          x.shap >= 0 ? "#dc3545" : "#198754"
        ),
      },
    ],
  };

  const options = {
    indexAxis: "y",
    responsive: true,
    plugins: { legend: { display: false } },
  };

  return (
    <div className="card p-3">
      <h5>🧠 SHAP – Feature Contribution</h5>
      <Bar data={data} options={options} />
      <small className="text-muted">
        Red increases sepsis risk, Green reduces risk
      </small>
    </div>
  );
}
