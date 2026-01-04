import React, { useEffect, useState } from "react";
export default function MetricsTable({ metrics }) {
  if (!metrics) return null;

  return (
    <div className="card p-3 mb-4">
      <h5>Model Performance</h5>
      <table className="table">
        <tbody>
          <tr><td>AUC</td><td>{metrics.auc}</td></tr>
          <tr><td>Accuracy</td><td>{metrics.accuracy}</td></tr>
          <tr><td>Recall</td><td>{metrics.recall}</td></tr>
          <tr><td>Precision</td><td>{metrics.precision}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
