import { useEffect, useState } from "react";
import axios from "axios";

export default function ModelMonitoring() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/metrics")
      .then(res => setMetrics(res.data));
  }, []);

  if (!metrics) return null;

  return (
    <div className="card mt-4 p-3">
      <h5>Model Performance</h5>
      <ul>
        <li>AUC: {metrics.auc}</li>
        <li>Accuracy: {metrics.accuracy}</li>
        <li>Recall: {metrics.recall}</li>
        <li>Precision: {metrics.precision}</li>
      </ul>
    </div>
  );
}
