import React, { useEffect, useState } from "react";
function PatientDetail({ riskScores }) {
  const latestRisk = riskScores[riskScores.length - 1];

  return (
    <div>
      <h3>Patient Status</h3>
      <p>
        Current Sepsis Risk:{" "}
        <strong>{(latestRisk * 100).toFixed(2)}%</strong>
      </p>
    </div>
  );
}

export default PatientDetail;
