from dataclasses import dataclass, field
from pathlib import Path
from typing import List

BASE_DIR = Path(__file__).resolve().parents[1]

@dataclass
class Config:
    # Paths
    
    DATA_DIR: Path = BASE_DIR / "data" / "physionet"
    MODEL_DIR: Path = BASE_DIR / "backend" / "models"
    MODEL_PATH: Path = MODEL_DIR / "sepsis_model.joblib"

    # Training
    RANDOM_SEED: int = 42
    N_PATIENTS_TRAIN: int = 3000
    WINDOW_SIZES: List[int] = field(default_factory=lambda: [6])

    # XGBoost
    XGB_PARAMS: dict = field(default_factory=lambda: {
        "n_estimators": 300,
        "max_depth": 6,
        "learning_rate": 0.05,
        "subsample": 0.8,
        "colsample_bytree": 0.8,
        "eval_metric": "auc",
        "tree_method": "hist"
    })

    # BiGRU
    SEQ_LEN: int = 12
    BATCH_SIZE: int = 64
    EPOCHS: int = 10
    LR: float = 1e-3

config = Config()
