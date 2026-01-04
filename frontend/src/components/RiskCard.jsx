import React from "react";

export default function RiskCard({ data, className = "" }) {
  // Handle null/undefined data
  if (!data || data.risk_score == null) {
    return (
      <div className={`card p-4 border-warning ${className}`}>
        <div className="text-center text-muted">
          <div className="spinner-border spinner-border-sm mb-2" role="status"></div>
          <p>Loading risk assessment...</p>
        </div>
      </div>
    );
  }

  // Risk level styling
  const getRiskLevel = (risk) => {
    if (risk >= 0.7) return { level: "High", color: "danger", bg: "bg-danger text-white" };
    if (risk >= 0.4) return { level: "Medium", color: "warning", bg: "bg-warning text-dark" };
    return { level: "Low", color: "success", bg: "bg-success text-white" };
  };

  const riskLevel = getRiskLevel(data.risk_score);
  const riskPercent = (data.risk_score * 100).toFixed(1);

  return (
    <div className={`card shadow-lg border-0 h-100 ${riskLevel.bg} ${className}`}>
      <div className="card-body d-flex flex-column p-4">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-start mb-3">
          <h5 className="card-title mb-0 fw-bold text-white">
            Current Sepsis Risk
          </h5>
          <span className={`badge fs-6 px-3 py-2 fw-semibold ${riskLevel.color}`}>
            {riskLevel.level}
          </span>
        </div>

        {/* Risk Score */}
        <div className="text-center my-3 flex-grow-1">
          <div className="display-3 fw-bold mb-1">{riskPercent}%</div>
          <div className="h6 opacity-90 mb-0">Risk Probability</div>
        </div>

        {/* Details */}
        <div className="row g-2 text-start small text-white-50">
          <div className="col-6">
            <strong>Confidence:</strong> {(data.confidence * 100 || 90).toFixed(0)}%
          </div>
          <div className="col-6">
            <strong>Model:</strong> XGBoost v2.1
          </div>
          <div className="col-12">
            <strong>Action:</strong> {data.recommended_action || "Monitor"}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3">
          <div className="progress" style={{ height: "8px" }}>
            <div
              className={`progress-bar ${riskLevel.color}`}
              role="progressbar"
              style={{ width: `${riskPercent}%` }}
              aria-valuenow={riskPercent}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
