from pathlib import Path
from backend.data_pipeline import SepsisDataPipeline
from backend.model import SepsisXGBModel
from backend.config import config

def main():
    Path(config.MODEL_DIR).mkdir(exist_ok=True)

    pipeline = SepsisDataPipeline()
    df = pipeline.load_data(config.DATA_DIR / "sepsis_data.csv")
    df = pipeline.sample_patients(df)
    df = pipeline.preprocess(df)
    df = pipeline.engineer_features(df)

    X, y = pipeline.prepare_xy(df)

    print(f"Samples: {X.shape}, Sepsis rate: {y.mean():.3f}")

    model = SepsisXGBModel()
    model.train(X, y)
    model.save(config.MODEL_PATH, pipeline.get_features())

    print("✅ Model saved:", config.MODEL_PATH)

if __name__ == "__main__":
    main()
