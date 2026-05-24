from typing import Dict, Any
from quant_system.core.models import Tick, Bar
from datetime import datetime

class Normalizer:
    """
    Normalizes all incoming broker-specific data into the internal schema.
    """
    @staticmethod
    def normalize_kite_tick(raw: Dict[str, Any]) -> Tick:
        # Example mapping for Zerodha Kite
        return Tick(
            instrument_token=str(raw.get("instrument_token")),
            timestamp=raw.get("last_trade_time") or datetime.now(),
            last_price=raw.get("last_price", 0.0),
            volume=raw.get("volume", 0),
            buy_quantity=raw.get("buy_quantity"),
            sell_quantity=raw.get("sell_quantity"),
            ohlc=raw.get("ohlc")
        )

    @staticmethod
    def normalize_angel_tick(raw: Dict[str, Any]) -> Tick:
        # Example mapping for AngelOne
        return Tick(
            instrument_token=raw.get("token"),
            timestamp=datetime.fromtimestamp(int(raw.get("exchange_timestamp", 0))/1000),
            last_price=float(raw.get("last_traded_price", 0.0)),
            volume=int(raw.get("v", 0)),
            ohlc={"open": raw.get("o"), "high": raw.get("h"), "low": raw.get("l"), "close": raw.get("c")}
        )

    @staticmethod
    def normalize_bar(raw: Dict[str, Any]) -> Bar:
        return Bar(**raw)
