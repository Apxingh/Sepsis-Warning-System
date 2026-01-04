import xgboost as xgb
import shap
import joblib
import numpy as np
from backend.config import config




# =========================
# XGBOOST MODEL
# =========================
class SepsisXGBModel:

    def __init__(self):
        self.model = xgb.XGBClassifier(**config.XGB_PARAMS)
        self.explainer = None

    def train(self, X, y):
        print("▶ Training XGBoost...")
        self.model.fit(X, y)
        self.explainer = shap.TreeExplainer(self.model)

    def predict(self, X):
        probs = self.model.predict_proba(X)[:, 1]
        shap_vals = self.explainer.shap_values(X)
        return probs, shap_vals

    def save(self, path, feature_names):
        joblib.dump(
            {
                "model": self.model,
                "explainer": self.explainer,
                "features": feature_names
            },
            path
        )
