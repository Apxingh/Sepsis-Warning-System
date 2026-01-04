import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function RiskChart({ timeline, shapValues, limeExplanation }) {
  // Loading/empty state
  if (!timeline || timeline.length === 0) {
    return (
      <div className="card shadow-sm p-4 mb-4 border-warning">
        <div className="text-center text-muted py-4">
          <div className="spinner-border spinner-border-sm mb-3 mx-auto" role="status"></div>
          <h5 className="mb-1">Sepsis Risk Trend</h5>
          <p className="mb-0">No time-series data available</p>
        </div>
      </div>
    );
  }

  // Chart data
  const labels = timeline.map((p) => `H${p.hour}`);
  const dataPoints = timeline.map((p) => p.risk * 100); // Convert to %

  const chartData = {
    labels,
    datasets: [
      {
        label: "Sepsis Risk (%)",
        data: dataPoints,
        borderColor: "#dc3545",
        backgroundColor: "rgba(220, 53, 69, 0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#dc3545",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Sepsis Risk Over Time",
        font: { size: 16, weight: "bold" },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
          },
        },
      },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: {
          callback: function (value) {
            return value + "%";
          },
        },
        title: {
          display: true,
          text: "Risk Probability",
        },
        grid: {
          color: "rgba(0,0,0,0.05)",
        },
      },
      x: {
        title: {
          display: true,
          text: "ICU Hours",
        },
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="card shadow-lg mb-4">
      <div className="card-header bg-danger text-white">
        <h5 className="card-title mb-0 fw-bold">
          📈 Sepsis Risk Trend Over Time
        </h5>
      </div>
      <div className="card-body p-0">
        <div style={{ height: "400px" }}>
          <Line data={chartData} options={options} />
        </div>
      </div>

      {/* Explainability Section */}
      {shapValues || limeExplanation ? (
        <div className="card-footer bg-light">
          <div className="row g-3">
            {shapValues && shapValues.length > 0 && (
              <div className="col-md-6">
                <h6 className="fw-bold text-danger mb-2">🔍 Top SHAP Drivers</h6>
                <div className="list-group list-group-flush">
                  {shapValues.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="list-group-item px-0 border-0 py-1">
                      <div className="d-flex justify-content-between">
                        <span className="small">{item.feature}</span>
                        <span className={`badge bg-${item.shap > 0 ? 'danger' : 'success'} fs-6`}>
                          {item.shap > 0 ? '+' : ''}{Math.abs(item.shap).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {limeExplanation && limeExplanation.length > 0 && (
              <div className="col-md-6">
                <h6 className="fw-bold text-primary mb-2">⚖️ LIME Rules</h6>
                <div className="list-group list-group-flush">
                  {limeExplanation.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="list-group-item px-0 border-0 py-1">
                      <div className="d-flex justify-content-between">
                        <span className="small text-truncate" style={{ maxWidth: "70%" }}>
                          {item.rule}
                        </span>
                        <span className="badge bg-info fs-6">{item.weight.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card-footer text-muted text-center py-3">
          Model explanations loading...
        </div>
      )}
    </div>
  );
}
