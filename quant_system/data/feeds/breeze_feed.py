from typing import Callable, List
import logging
from quant_system.core.models import Tick
from datetime import datetime

class BreezeFeed:
    """
    ICICI Direct Breeze API Webhook/Websocket Feed implementation.
    """
    def __init__(self, api_key: str, secret_key: str, session_token: str):
        self.api_key = api_key
        self.secret_key = secret_key
        self.session_token = session_token
        self.callbacks: List[Callable[[Tick], None]] = []
        self.logger = logging.getLogger("BreezeFeed")

    def connect(self):
        self.logger.info("Connecting to Breeze Websocket...")
        # self.ws = BreezeConnect(...)
        # self.ws.on_ticks = self._on_ticks

    def register_callback(self, callback: Callable[[Tick], None]):
        self.callbacks.append(callback)

    def _on_ticks(self, raw_tick: dict):
        # Normalize Breeze tick to internal Tick model
        tick = Tick(
            instrument_token=str(raw_tick.get('instrument_token')),
            timestamp=datetime.now(),
            last_price=float(raw_tick.get('last', 0)),
            volume=int(raw_tick.get('v', 0))
        )
        for cb in self.callbacks:
            cb(tick)

    def subscribe(self, tokens: List[str]):
        self.logger.info(f"Subscribing to Breeze tokens: {tokens}")
