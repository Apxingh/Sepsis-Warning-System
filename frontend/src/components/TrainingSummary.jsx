import React, { useEffect, useState } from "react";
export default function TrainingSummary({ training }) {
  if (!training) return null;

  return (
    <div className="card p-3">
      <h5>Training Summary</h5>
      <p>Model: XGBoost</p>
      <p>Version: {training.model_version}</p>
      <p>AUROC (CV): {training.cross_validation.auroc_mean}</p>
      <p>Samples: {training.data_summary.total_samples}</p>
      <p>Features: {training.data_summary.features}</p>
    </div>
  );
}
