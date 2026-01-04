import React, { useEffect, useState } from "react";
export default function ExplainabilityTable({ drivers }) {
  return (
    <div className="card p-3">
      <h5>Explainability (Top Drivers)</h5>
      <table className="table">
        <thead>
          <tr>
            <th>Feature</th>
            <th>Impact</th>
            <th>Value</th>
            <th>Normal</th>
          </tr>
        </thead>
        <tbody>
          {drivers.map((d, i) => (
            <tr key={i}>
              <td>{d.feature}</td>
              <td>{d.impact}</td>
              <td>{d.value}</td>
              <td>{d.normal}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
