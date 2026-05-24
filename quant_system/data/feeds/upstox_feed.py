from typing import Callable, List
import logging
from quant_system.core.models import Tick
from datetime import datetime

class UpstoxFeed:
    """
    Upstox API Websocket Feed implementation.
    """
    def __init__(self, api_key: str, access_token: str):
        self.api_key = api_key
        self.access_token = access_token
        self.callbacks: List[Callable[[Tick], None]] = []
        self.logger = logging.getLogger("UpstoxFeed")

    def connect(self):
        self.logger.info("Connecting to Upstox Websocket...")

    def register_callback(self, callback: Callable[[Tick], None]):
        self.callbacks.append(callback)

    def _on_message(self, message: bytes):
        # Decode and normalize Upstox tick
        pass

    def subscribe(self, tokens: List[str]):
        self.logger.info(f"Subscribing to Upstox tokens: {tokens}")
