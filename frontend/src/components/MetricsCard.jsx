import React from "react";

export default function MetricsCard({ metrics }) {
  // Loading state
  if (!metrics) {
    return (
      <div className="card p-4 border-warning">
        <div className="text-center text-muted">
          <div className="spinner-border spinner-border-sm mb-2" role="status"></div>
          <p>Loading model metrics...</p>
        </div>
      </div>
    );
  }

  // Format numbers nicely
  const formatMetric = (value) => {
    if (value == null) return "N/A";
    return typeof value === 'number' ? value.toFixed(3) : value;
  };

  // Risk level colors
  const getMetricColor = (value) => {
    if (value >= 0.8) return "text-success fw-bold";
    if (value >= 0.7) return "text-warning fw-bold";
    return "text-muted";
  };

  return (
    <div className="card shadow-sm h-100">
      <div className="card-header bg-primary text-white">
        <h5 className="card-title mb-0 fw-semibold">
          🤖 Model Performance Metrics
        </h5>
      </div>
      <div className="card-body p-4">
        <div className="row g-3">
          {/* AUROC */}
          <div className="col-md-6">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-semibold">AUROC</span>
              <span className={`h6 mb-0 ${getMetricColor(metrics.auroc)}`}>
                {formatMetric(metrics.auroc)}
              </span>
            </div>
            <div className="progress" style={{ height: "6px" }}>
              <div 
                className="progress-bar bg-primary" 
                style={{ width: `${Math.min((metrics.auroc || 0) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* AUPRC */}
          <div className="col-md-6">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-semibold">AUPRC</span>
              <span className={`h6 mb-0 ${getMetricColor(metrics.auprc)}`}>
                {formatMetric(metrics.auprc)}
              </span>
            </div>
            <div className="progress" style={{ height: "6px" }}>
              <div 
                className="progress-bar bg-success" 
                style={{ width: `${Math.min((metrics.auprc || 0) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* Precision */}
          <div className="col-md-4">
            <div className="d-flex justify-content-between">
              <span>Precision @0.5</span>
              <span className={getMetricColor(metrics.precision_at_0_5)}>
                {formatMetric(metrics.precision_at_0_5)}
              </span>
            </div>
          </div>

          {/* Recall */}
          <div className="col-md-4">
            <div className="d-flex justify-content-between">
              <span>Recall @0.5</span>
              <span className={getMetricColor(metrics.recall_at_0_5)}>
                {formatMetric(metrics.recall_at_0_5)}
              </span>
            </div>
          </div>

          {/* F1 Score */}
          <div className="col-md-4">
            <div className="d-flex justify-content-between">
              <span>F1 Score @0.5</span>
              <span className={getMetricColor(metrics.f1_at_0_5)}>
                {formatMetric(metrics.f1_at_0_5)}
              </span>
            </div>
          </div>
        </div>

        {/* Additional metrics */}
        <hr className="my-4" />
        <div className="row g-2 text-muted small">
          <div className="col-6">
            <strong>Utility Score:</strong> {formatMetric(metrics.utility_score)}
          </div>
          <div className="col-6">
            <strong>Threshold:</strong> {formatMetric(metrics.threshold || 0.3)}
          </div>
          <div className="col-6">
            <strong>Features:</strong> {metrics.features_used || 38}
          </div>
          <div className="col-6">
            <strong>Patients:</strong> {metrics.patients_trained?.toLocaleString() || "15K"}
          </div>
        </div>
      </div>
    </div>
  );
}
