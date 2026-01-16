import torch
import numpy as np
import copy
from typing import Dict, List, Any
from backend.models.lstm_causal import CausalLSTM

# ==========================================
# COUNTERFACTUAL INTERVENTION ENGINE
# ==========================================

class CounterfactualEngine:
    def __init__(self, model: CausalLSTM, feature_names: List[str]):
        self.model = model
        self.feature_names = feature_names
        self.feature_map = {name: i for i, name in enumerate(feature_names)}
        
    def simulate_intervention(self, 
                              current_sequence: np.ndarray, 
                              intervention: Dict[str, float]) -> Dict[str, Any]:
        """
        Simulate the effect of changing a feature variable on the Sepsis Risk.
        
        current_sequence: (seq_len, num_features) - The patient's recent history
        intervention: {'Lactate': -1.0, 'MAP': +10} - Changes to apply (delta)
        """
        # Create counterfactual sequence (clone)
        cf_sequence = copy.deepcopy(current_sequence)
        
        # Apply intervention to the LAST time step (simplest causal assumption)
        # In a full causal model, we would propagate this change back in time or forward
        # based on the causal graph, but for now we modify the current state.
        
        seq_len = cf_sequence.shape[0]
        
        applied_changes = []
        
        for feature, delta in intervention.items():
            if feature in self.feature_map:
                idx = self.feature_map[feature]
                # Apply delta to the last time step
                original_value = cf_sequence[-1, idx]
                new_value = original_value + delta
                cf_sequence[-1, idx] = new_value
                
                applied_changes.append({
                    "feature": feature,
                    "original": float(original_value),
                    "new": float(new_value),
                    "delta": delta
                })
                
        # Tensorize
        with torch.no_grad():
            x_real = torch.FloatTensor(current_sequence).unsqueeze(0) # (1, seq, feat)
            x_cf = torch.FloatTensor(cf_sequence).unsqueeze(0)
            
            # Predict
            prob_real, _ = self.model(x_real)
            prob_cf, _ = self.model(x_cf)
            
            prob_real = prob_real.item()
            prob_cf = prob_cf.item()
            
        risk_reduction = prob_real - prob_cf
        
        return {
            "original_risk": prob_real,
            "counterfactual_risk": prob_cf,
            "risk_reduction_absolute": risk_reduction,
            "risk_reduction_percent": (risk_reduction / prob_real * 100) if prob_real > 0 else 0,
            "intervention_details": applied_changes
        }

    def recommend_interventions(self, current_sequence: np.ndarray) -> List[Dict[str, Any]]:
        """
        Automatically scan possible interventions and rank them by efficacy.
        """
        options = [
            {"variable": "MAP", "delta": 10, "name": "Increase MAP (Vasopressors)"},
            {"variable": "Lactate", "delta": -0.5, "name": "Reduce Lactate (Fluids/Antibio)"},
            {"variable": "O2Sat", "delta": 5, "name": "Increase O2 Saturation (Oxygen)"}
        ]
        
        recommendations = []
        
        for opt in options:
            intervention = {opt["variable"]: opt["delta"]}
            result = self.simulate_intervention(current_sequence, intervention)
            
            if result["risk_reduction_absolute"] > 0.01: # Threshold
                recommendations.append({
                    "action": opt["name"],
                    "impact": f"Reduces risk by {result['risk_reduction_percent']:.1f}%",
                    "new_risk": result["counterfactual_risk"]
                })
                
        # Sort by impact
        recommendations.sort(key=lambda x: x["new_risk"])
        
        return recommendations
