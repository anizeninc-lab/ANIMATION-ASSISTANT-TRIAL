from typing import List
import pandas as pd

class AIResearchWorkflow:
    """
    Research workflow requirements:
    - Explore hypothesis
    - Generate EDA ideas
    - Validate with charts
    - Write a backtest
    """
    def __init__(self, data_path: str):
        self.data_path = data_path

    def load_data(self) -> pd.DataFrame:
        return pd.read_csv(self.data_path)

    def generate_eda_report(self, df: pd.DataFrame):
        # AI-readable statistics summary
        return df.describe().to_json()

    def run_regime_analysis(self, df: pd.DataFrame):
        # Compare results across different market regimes
        pass
