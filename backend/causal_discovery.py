import numpy as np
import pandas as pd
import networkx as nx
import torch
import torch.nn as nn
from typing import Dict, List, Tuple
from scipy.stats import f

# ==========================================
# CAUSAL DISCOVERY MODULE
# Algorithm: 
# 1. Granger Causality (Temporal dependency check)
# 2. Neural Additive Model (Edge Weight Learning)
# ==========================================

class CausalDiscovery:
    def __init__(self, significance_level=0.05, max_lag=3):
        self.significance_level = significance_level
        self.max_lag = max_lag
        self.graph = nx.DiGraph()

    def discover(self, patient_data: pd.DataFrame, variables: List[str]) -> nx.DiGraph:
        """
        Learn a patient-specific causal graph.
        Returns a NetworkX DiGraph where edges imply causal influence.
        """
        data = patient_data[variables].values
        n_vars = len(variables)
        self.graph.clear()
        self.graph.add_nodes_from(variables)
        
        # 1. Granger Causality Test (Vector Autoregression stub)
        # For each pair (X, Y), does past(X) predict Y better than past(Y) alone?
        
        for i, target in enumerate(variables):
            for j, source in enumerate(variables):
                if i == j: continue
                
                # Simplified Granger test logic for prototype
                # (Real implementation uses statsmodels.tsa.stattools.grangercausalitytests)
                is_causal = self._check_granger_proxy(data[:, j], data[:, i])
                
                if is_causal:
                    weight = self._learn_edge_weight(data[:, j], data[:, i])
                    if weight > 0.1: # Threshold for weak links
                        self.graph.add_edge(source, target, weight=weight)
        
        return self.graph

    def _check_granger_proxy(self, x: np.ndarray, y: np.ndarray) -> bool:
        """
        Proxy for Granger Causality using correlation of lagged series.
        Faster for real-time demo than full VAR stats.
        """
        max_corr = 0
        for lag in range(1, self.max_lag + 1):
            if len(x) <= lag: break
            # Shift x forward by lag
            x_lag = x[:-lag]
            y_trim = y[lag:]
            
            if len(x_lag) < 10: continue # Not enough data
            
            # Check correlation
            corr = np.corrcoef(x_lag, y_trim)[0, 1]
            if abs(corr) > max_corr:
                max_corr = abs(corr)
                
        return max_corr > 0.3 # Threshold for "significant" correlation

    def _learn_edge_weight(self, source: np.ndarray, target: np.ndarray) -> float:
        """
        Learn the strength of the causal link using a mini Neural Additive Model.
        Non-linear dependency estimation.
        """
        # Convert to torch
        src_t = torch.FloatTensor(source).unsqueeze(1)
        tgt_t = torch.FloatTensor(target).unsqueeze(1)
        
        # Train small MLP to predict target from source
        model = nn.Sequential(
            nn.Linear(1, 16),
            nn.ReLU(),
            nn.Linear(16, 1)
        )
        optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
        criterion = nn.MSELoss()
        
        # Quick training loop (5 epochs)
        if len(src_t) < 5: return 0.0
        
        for _ in range(5):
            pred = model(src_t)
            loss = criterion(pred, tgt_t)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            
        # Weight is roughly proportional to variance explained (R2 proxy)
        with torch.no_grad():
            pred = model(src_t)
            var_error = torch.var(tgt_t - pred)
            var_total = torch.var(tgt_t) + 1e-6
            r2 = 1 - (var_error / var_total)
            
        return max(0.0, float(r2))

def get_temporal_mask(graph: nx.DiGraph, nodes: List[str], window_size: int) -> torch.Tensor:
    """
    Generate a causal attention mask for the LSTM.
    mask[i, j] = 1 if node_j causes node_i, else 0.
    """
    n = len(nodes)
    mask = torch.eye(n) # Self-attention always allowed
    
    for i, target in enumerate(nodes):
        for j, source in enumerate(nodes):
            if graph.has_edge(source, target):
                mask[i, j] = 1.0
                
    return mask
