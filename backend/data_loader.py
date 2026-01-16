import pandas as pd
import numpy as np
import os
from typing import List, Dict, Tuple
import glob

# ==========================================
# PHYSIONET CHALLENGE 2019 SCHEMA
# ==========================================
# 40 Variables:
# Vitals: HR, O2Sat, Temp, SBP, MAP, DBP, Resp, EtCO2
# Labs: BaseExcess, HCO3, FiO2, pH, PaCO2, SaO2, AST, BUN, Alkalinephos, Calcium, Chloride, Creatinine, Bilirubin_direct, Glucose, Lactate, Magnesium, Phosphate, Potassium, Bilirubin_total, TroponinI, Hct, Hgb, PTT, Wbc, Fibrinogen, Platelets
# Demographics: Age, Gender, Unit1, Unit2, HospAdmTime, ICULOS
# Label: SepsisLabel

class PhysioNetDataLoader:
    def __init__(self, data_dir: str):
        self.data_dir = data_dir
        self.columns = [
            'HR', 'O2Sat', 'Temp', 'SBP', 'MAP', 'DBP', 'Resp', 'EtCO2',
            'BaseExcess', 'HCO3', 'FiO2', 'pH', 'PaCO2', 'SaO2', 'AST', 'BUN',
            'Alkalinephos', 'Calcium', 'Chloride', 'Creatinine', 'Bilirubin_direct',
            'Glucose', 'Lactate', 'Magnesium', 'Phosphate', 'Potassium',
            'Bilirubin_total', 'TroponinI', 'Hct', 'Hgb', 'PTT', 'Wbc',
            'Fibrinogen', 'Platelets', 'Age', 'Gender', 'Unit1', 'Unit2',
            'HospAdmTime', 'ICULOS', 'SepsisLabel'
        ]
        
    def load_patient_data(self, patient_id: str) -> pd.DataFrame:
        """
        Load a single patient's data from a PSV/CSV file.
        Adjusts extension handling based on typical PhysioNet formatting.
        """
        # Try finding the file
        file_path = os.path.join(self.data_dir, f"{patient_id}.psv")
        if not os.path.exists(file_path):
             file_path = os.path.join(self.data_dir, f"{patient_id}.csv")
             
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Data for patient {patient_id} not found in {self.data_dir}")
            
        # PhysioNet data is often pipe-separated
        try:
            df = pd.read_csv(file_path, sep='|')
        except:
            df = pd.read_csv(file_path, sep=',')
            
        return df

    def get_all_patient_ids(self) -> List[str]:
        """Get list of all patient IDs in the directory."""
        files = glob.glob(os.path.join(self.data_dir, "*.psv"))
        files += glob.glob(os.path.join(self.data_dir, "*.csv"))
        return [os.path.basename(f).split('.')[0] for f in files]
        
    def preprocess_patient(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Standard preprocessing for Sepsis prediction:
        1. Forward fill vitals (clinical validity).
        2. Fill remaining NaNs with 0 or population norms (simplified to 0 here).
        3. Add 'shock_index' (HR / SBP).
        """
        # Forward fill (carry forward last known vital)
        df = df.ffill().fillna(0)
        
        # Feature Engineering
        # Avoid division by zero
        sbp_safe = df['SBP'].replace(0, 100) 
        df['shock_index'] = df['HR'] / sbp_safe
        
        return df

    def prepare_tensor_sequences(self, df: pd.DataFrame, window_size: int = 24) -> Tuple[np.ndarray, np.ndarray]:
        """
        Convert patient DataFrame into sliding window sequences for LSTM.
        X shape: (num_windows, window_size, num_features)
        y shape: (num_windows,)
        """
        features = [c for c in self.columns if c not in ['SepsisLabel', 'Unit1', 'Unit2', 'HospAdmTime']] + ['shock_index']
        X_seq, y_seq = [], []
        
        data = df[features].values
        labels = df['SepsisLabel'].values
        
        if len(df) < window_size:
            # Pad if sequence is too short
            padding = np.zeros((window_size - len(df), len(features)))
            data = np.vstack([padding, data])
            labels = np.pad(labels, (window_size - len(df), 0), 'constant')
            
        for i in range(len(df) - window_size + 1):
            window = data[i : i + window_size]
            label = labels[i + window_size - 1] # Predict sepsis at the END of the window
            X_seq.append(window)
            y_seq.append(label)
            
        return np.array(X_seq), np.array(y_seq)
