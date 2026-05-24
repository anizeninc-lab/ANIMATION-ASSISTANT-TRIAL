from typing import List, Dict
from quant_system.core.models import Signal, OrderRequest, OrderSide

class DecisionLayer:
    """
    Combines multiple signals into a weighted ranking system.
    Filters based on market regime.
    """
    def __init__(self, config: Dict):
        self.strategy_weights = config.get("strategy_weights", {})
        self.regime = "NEUTRAL"  # BULLISH, BEARISH, NEUTRAL, VOLATILE

    def set_market_regime(self, regime: str):
        self.regime = regime

    def aggregate_signals(self, signals: List[Signal]) -> List[OrderRequest]:
        if not signals:
            return []

        # Group signals by instrument
        grouped: Dict[str, float] = {}
        for sig in signals:
            weight = self.strategy_weights.get(sig.strategy_id, 1.0)
            score = sig.weight * weight * (1 if sig.side == OrderSide.BUY else -1)
            grouped[sig.instrument_token] = grouped.get(sig.instrument_token, 0.0) + score

        requests = []
        for token, score in grouped.items():
            # Regime filtering
            if self.regime == "BULLISH" and score < 0:
                continue # Skip shorts in hard bullish regime (example rule)

            if abs(score) > 0.5: # Threshold for execution
                requests.append(OrderRequest(
                    instrument_token=token,
                    side=OrderSide.BUY if score > 0 else OrderSide.SELL,
                    quantity=self.calculate_quantity(token, score),
                    order_type="MARKET"
                ))

        return requests

    def calculate_quantity(self, token: str, score: float) -> int:
        # Basic logic: base_qty * score
        base_qty = 50 # NIFTY lot size example
        return int(base_qty * abs(score))
