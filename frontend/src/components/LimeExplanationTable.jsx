import React from "react";

export default function LimeExplanationTable({ explanations }) {
  if (!explanations || explanations.length === 0) {
    return <div className="card p-3">No LIME explanation available</div>;
  }

  return (
    <div className="card p-3">
      <h5>📋 LIME – Rule-based Explanation</h5>
      <table className="table table-sm">
        <thead>
          <tr>
            <th>Clinical Rule</th>
            <th>Impact</th>
          </tr>
        </thead>
        <tbody>
          {explanations.map((row, i) => (
            <tr key={i}>
              <td>{row.rule}</td>
              <td>{row.weight.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
