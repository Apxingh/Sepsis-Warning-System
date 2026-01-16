
import os
import numpy as np
import pandas as pd
from pathlib import Path

# Config
DATA_DIR = Path("data/physionet")
DATA_DIR.mkdir(parents=True, exist_ok=True)

IDS = [
    '042045', '089122', '112398', '998120', '334511',
    '778210', '442109', '102934', '556102', '210993'
]

# PhysioNet Columns
COLUMNS = [
    "HR", "O2Sat", "Temp", "SBP", "MAP", "DBP", "Resp", "EtCO2", "BaseExcess", "HCO3", "FiO2", "pH", "PaCO2", "SaO2", "AST", "BUN", "Alkalinephos", "Calcium", "Chloride", "Creatinine", "Bilirubin_direct", "Glucose", "Lactate", "Magnesium", "Phosphate", "Potassium", "Bilirubin_total", "TroponinI", "Hct", "Hgb", "PTT", "Wbc", "Fibrinogen", "Platelets", "Age", "Gender", "Unit1", "Unit2", "HospAdmTime", "ICULOS", "SepsisLabel"
]

def generate_patient(pid):
    length = np.random.randint(24, 60) # 24 to 60 hours
    
    # Base Vital Signs (Randomized per patient to give them 'character')
    base_hr = np.random.normal(80, 15)
    base_map = np.random.normal(80, 10)
    base_temp = np.random.normal(37, 0.5)
    
    data = []
    
    # Simulate time series
    for t in range(length):
        row = {}
        # Vitals with some noise and trend
        row['HR'] = base_hr + np.sin(t/10)*5 + np.random.normal(0, 2)
        row['MAP'] = base_map + np.cos(t/8)*5 + np.random.normal(0, 2)
        row['Temp'] = base_temp + np.random.normal(0, 0.1)
        row['O2Sat'] = np.clip(np.random.normal(98, 1), 90, 100)
        row['Resp'] = np.random.normal(18, 2)
        row['SBP'] = row['MAP'] + 20
        row['DBP'] = row['MAP'] - 20
        
        # Labs (sparse)
        row['Wbc'] = np.random.normal(10, 2) if t % 4 == 0 else np.nan
        row['Lactate'] = np.random.normal(2, 1) if t % 6 == 0 else np.nan
        row['Creatinine'] = np.random.normal(1, 0.2) if t % 12 == 0 else np.nan
        
        # Others
        for col in COLUMNS:
            if col not in row:
                row[col] = np.nan
                
        # Metadata
        row['ICULOS'] = t + 1
        row['Age'] = np.random.randint(40, 90)
        row['Gender'] = np.random.randint(0, 2)
        row['SepsisLabel'] = 0 # Dummy label
        
        data.append(row)
        
    df = pd.DataFrame(data, columns=COLUMNS)
    
    # Save as PSV
    file_path = DATA_DIR / f"{pid}.psv"
    df.to_csv(file_path, sep='|', index=False)
    print(f"Generated {file_path}")

if __name__ == "__main__":
    print(f"Generating data in {DATA_DIR}...")
    for pid in IDS:
        generate_patient(pid)
    print("Done!")
