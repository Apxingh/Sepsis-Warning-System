import pandas as pd
import numpy as np
from typing import Tuple
from backend.config import config

class SepsisDataPipeline:

    def __init__(self):
        self.vitals = ['HR', 'O2Sat', 'Temp', 'SBP', 'MAP', 'Resp']
        self.labs = ['Lactate', 'WBC', 'BUN', 'Creatinine', 'Glucose']


    def load_data(self, path):
        df = pd.read_csv(path)
        df['Patient_ID'] = df['Patient_ID'].astype(str)
        df['ICULOS'] = df['ICULOS'].fillna(0).astype(int)
        return df

    def sample_patients(self, df):
        np.random.seed(config.RANDOM_SEED)
        patients = df['Patient_ID'].unique()
        chosen = np.random.choice(
            patients,
            size=min(config.N_PATIENTS_TRAIN, len(patients)),
            replace=False
        )
        return df[df['Patient_ID'].isin(chosen)]

    def preprocess(self, df):
        df = df.copy()
        df['Patient_ID'] = df['Patient_ID'].astype(str)
        df['ICULOS'] = df['ICULOS'].fillna(0).astype(int)

        df = df.sort_values(['Patient_ID', 'ICULOS'])

        for col in self.vitals + self.labs:
            if col in df.columns:
                df[col] = df.groupby('Patient_ID')[col].ffill(limit=2)

        return df

    def engineer_features(self, df):
        out = df.copy()

        for col in self.vitals + self.labs:
            rolled = df.groupby('Patient_ID')[col].rolling(6, min_periods=1)
            out[f'{col}_mean_6h'] = rolled.mean().reset_index(0, drop=True)
            out[f'{col}_std_6h'] = rolled.std().fillna(0).reset_index(0, drop=True)
            out[f'{col}_missing_6h'] = 1 - rolled.count().reset_index(0, drop=True) / 6

        out['shock_index'] = out['HR'] / out['SBP'].replace(0, np.nan)
        out['icu_time'] = out['ICULOS']

        return out.fillna(0)


    def get_features(self):
        features = []
        for col in self.vitals + self.labs:
            features += [
            col,
            f'{col}_mean_6h',
            f'{col}_std_6h',
            f'{col}_missing_6h'
        ]
        features += ['shock_index', 'icu_time']
        return features


    def prepare_xy(self, df) -> Tuple[np.ndarray, np.ndarray]:
        X = df[self.get_features()].values
        y = df['SepsisLabel'].values
        return X, y
