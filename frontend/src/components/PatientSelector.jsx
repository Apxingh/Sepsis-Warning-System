import React, { useEffect, useState } from "react";
import { getPatients } from "../api";

export default function PatientSelector({ onSelect }) {
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    getPatients().then(res => setPatients(res.data));
  }, []);

  return (
    <select
      className="form-select mb-3"
      onChange={e => onSelect(e.target.value)}
    >
      <option value="">Select Patient</option>
      {patients.map(p => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}
