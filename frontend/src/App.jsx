import React, { useEffect, useState } from "react";
import {
  getPatients,
  getPrediction,
  getTimeline,
  getMetrics,
  getTraining
} from "./api";

import Header from "./components/Header";
import PatientSelector from "./components/PatientSelector";
import RiskCard from "./components/RiskCard";
import RiskChart from "./components/RiskChart";
import VitalsChart from "./components/VitalsChart";
import ExplainabilityTable from "./components/ExplainabilityTable";
import MetricsCard from "./components/MetricsCard";
import TrainingSummary from "./components/TrainingSummary";
import ShapBarChart from "./components/ShapBarChart";
import LimeExplanationTable from "./components/LimeExplanationTable";

export default function App() {
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [training, setTraining] = useState(null);
  const [shapValues, setShapValues] = useState([]);
  const [limeExplanation, setLimeExplanation] = useState([]);

  useEffect(() => {
    getPatients().then(res => setPatients(res.data));
    getMetrics().then(res => setMetrics(res.data));
    getTraining().then(res => setTraining(res.data));
  }, []);

  const onSelectPatient = async (id) => {
    setSelected(id);
    
    // 🔥 STEP 2: DEBUG + SHAP/LIME EXTRACTION
    const predRes = await getPrediction(id);
    console.log("🔥 FULL PREDICTION DATA:", predRes.data);
    setPrediction(predRes.data);
    
    // 🔥 NEW: Extract explainability data
    if (predRes.data?.shap_values) {
      setShapValues(predRes.data.shap_values);
    }
    if (predRes.data?.lime_explanation) {
      setLimeExplanation(predRes.data.lime_explanation);
    }
    
    const timeRes = await getTimeline(id);
    setTimeline(timeRes.data);
  };

  return (
    <div className="container p-3">
      <Header />

      <PatientSelector
        patients={patients}
        onSelect={onSelectPatient}
      />

      {prediction && (
        <>
          <div className="row">
            <div className="col-md-6">
              <RiskCard data={prediction} />
            </div>
            <div className="col-md-6">
              <MetricsCard metrics={metrics} />
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-md-6">
              <RiskChart 
                timeline={prediction.timeline}
                shapValues={shapValues}
                limeExplanation={limeExplanation}
              />
            </div>
            <div className="col-md-6">
              {timeline && timeline.vitals_timeline && (
                <VitalsChart vitals={timeline.vitals_timeline} />
              )}
            </div>
          </div>

          {/* 🔥 STEP 3: NEW EXPLAINABILITY PANELS */}
          <div className="row mt-4 g-4">
            <div className="col-md-6">
              <ShapBarChart shapValues={shapValues} />
            </div>
            <div className="col-md-6">
              <LimeExplanationTable explanations={limeExplanation} />
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-md-6">
              <ExplainabilityTable drivers={prediction.top_drivers} />
            </div>
            <div className="col-md-6">
              <TrainingSummary training={training} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
