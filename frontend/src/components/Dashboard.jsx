import React, { useEffect, useState } from "react";
import PatientDetail from "./PatientDetail";
import ModelMonitoring from "./ModelMonitoring";
import Charts from "./Charts";

export default function Dashboard() {
  const [patientId, setPatientId] = useState(1);

  return (
    <div className="container mt-4">
      <h2>🩺 Sepsis Monitoring Dashboard</h2>

      <select
        className="form-select w-25"
        onChange={e => setPatientId(e.target.value)}
      >
        <option value="1">Patient A</option>
        <option value="2">Patient B</option>
      </select>

      <PatientDetail patientId={patientId} />
      <Charts patientId={patientId} />
      <ModelMonitoring />
    </div>
  );
}
