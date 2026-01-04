import React from "react";
import { Line } from "react-chartjs-2";

export default function TrainingChart({ training }) {
  // ✅ Strong guards (this fixes the crash)
  if (!training || !training.loss || !training.val_loss) {
    return (
      <div className="card p-3 mb-4">
        <h5>Training Loss Curve</h5>
        <p className="text-muted">Training data not available</p>
      </div>
    );
  }

  return (
    <div className="card p-3 mb-4">
      <h5>Training Loss Curve</h5>
      <Line
        data={{
          labels: training.loss.map((_, i) => `Epoch ${i + 1}`),
          datasets: [
            {
              label: "Training Loss",
              data: training.loss,
              borderColor: "blue",
            },
            {
              label: "Validation Loss",
              data: training.val_loss,
              borderColor: "green",
            },
          ],
        }}
      />
    </div>
  );
}
