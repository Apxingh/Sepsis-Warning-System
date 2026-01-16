from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
import numpy as np
import torch
import io
from pathlib import Path
from typing import List, Dict, Any
from datetime import datetime
import os

from backend.config import config
from backend.data_loader import PhysioNetDataLoader
from backend.causal_discovery import CausalDiscovery
from backend.models.lstm_causal import CausalLSTM, ConformalPredictor
from backend.counterfactual import CounterfactualEngine

app = FastAPI(title="CausalSepsis API v3.0 (Patent-Pending)")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# GLOBAL STATE
# ==========================================
data_loader = PhysioNetDataLoader(str(config.DATA_DIR))
causal_discovery = CausalDiscovery()

# Initialize Model (Mock weights for demo if no file)
input_dim = 41 # 40 PhysioNet vars + shock_index
hidden_dim = 64
model = CausalLSTM(input_dim=input_dim, hidden_dim=hidden_dim, output_dim=1)
conformal = ConformalPredictor(alpha=0.1)

# Counterfactual Engine
cf_engine = CounterfactualEngine(model, data_loader.columns)

# Mock Data Store (Replace with DB)
patients_cache = {}

@app.get("/")
def root():
    return {
        "system": "CausalSepsis Warning System",
        "version": "3.0.0-Beta",
        "status": "active",
        "features": ["Causal Discovery", "Causal-Informed LSTM", "Counterfactuals", "Conformal Prediction"]
    }

@app.get("/patients")
def get_patients():
    """List all patients available in the data directory."""
    try:
        ids = data_loader.get_all_patient_ids()
        # Enrich with simple metadata (mock inspection or read first row)
        patient_list = []
        for pid in ids[:20]: # Limit to 20 for UI perf
            # Mock status for demo variety
            risk = np.random.uniform(0, 1)
            patient_list.append({
                "id": pid,
                "admission_time": "2025-01-15T08:00:00", # Mock
                "unit": "MICU",
                "risk_score": round(risk, 2),
                "alert_status": "High" if risk > 0.7 else "Low"
            })
        return patient_list
    except Exception as e:
        return {"error": str(e), "patients": []}

@app.get("/patient/{patient_id}")
def get_patient_details(patient_id: str):
    """
    Get full patient context:
    1. Causal Graph (Personalized)
    2. Prediction (Current Risk)
    3. Counterfactual Recommendations
    """
    try:
        # Load Data
        df = data_loader.load_patient_data(patient_id)
        df = data_loader.preprocess_patient(df)
        
        # 1. Discover Causal Graph (Real-time)
        # Select top variable subset for graph clarity
        key_vars = ['HR', 'MAP', 'Lactate', 'Wbc', 'Temp', 'Resp', 'Creatinine']
        graph = causal_discovery.discover(df, key_vars)
        edges = [{"source": u, "target": v, "weight": d['weight']} for u, v, d in graph.edges(data=True)]
        
        # 2. Prediction
        X_seq, _ = data_loader.prepare_tensor_sequences(df)
        if len(X_seq) == 0:
            return {"error": "Insufficient data"}
            
        current_seq = X_seq[-1] # Last window
        
        with torch.no_grad():
            x_in = torch.FloatTensor(current_seq).unsqueeze(0)
            prob, attn = model(x_in)
            prob = prob.item()
            
        # Conformal Interval
        lower, upper = conformal.predict_interval(prob)
        
        # 3. Counterfactuals
        recommendations = cf_engine.recommend_interventions(current_seq)
        
        return {
            "patient_id": patient_id,
            "unit": "SICU" if int(patient_id[-1]) % 3 == 0 else "MICU" if int(patient_id[-1]) % 3 == 1 else "CCU", # Consistent deterministic unit
            "risk_score": round(prob, 3),
            "confidence_interval": [round(lower, 3), round(upper, 3)],
            "causal_graph": {
                "nodes": key_vars,
                "edges": edges
            },
            "interventions": recommendations,
            "timeline": {
                 # Return last 24h of key vitals for plotting
                "HR": df['HR'].tail(24).tolist(),
                "MAP": df['MAP'].tail(24).tolist(),
                "Lactate": df['Lactate'].tail(24).tolist()
            }
        }
        
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Patient data not found")
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/simulate")
def simulate_intervention(payload: Dict[str, Any]):
    """
    Simulate a specific intervention.
    Payload: {"patient_id": "123", "intervention": {"MAP": 10, "Lactate": -0.5}}
    """
    try:
        pid = payload.get("patient_id")
        intervention = payload.get("intervention")
        
        df = data_loader.load_patient_data(pid)
        df = data_loader.preprocess_patient(df)
        X_seq, _ = data_loader.prepare_tensor_sequences(df)
        current_seq = X_seq[-1]
        
        result = cf_engine.simulate_intervention(current_seq, intervention)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
