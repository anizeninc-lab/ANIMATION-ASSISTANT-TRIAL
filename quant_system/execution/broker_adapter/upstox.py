from quant_system.execution.broker_adapter.base import BrokerAdapter
from quant_system.core.models import OrderRequest, OrderStatus, Position
from typing import List
import logging

class UpstoxAdapter(BrokerAdapter):
    def __init__(self, api_key: str, api_secret: str, access_token: str):
        self.api_key = api_key
        self.api_secret = api_secret
        self.access_token = access_token
        self.logger = logging.getLogger("UpstoxAdapter")

    def authenticate(self) -> bool:
        self.logger.info("Upstox Authenticated")
        return True

    def place_order(self, request: OrderRequest) -> str:
        self.logger.info(f"Placing Upstox Order: {request.instrument_token}")
        return "UPSTOX_ORDER_456"

    def cancel_order(self, broker_order_id: str) -> bool:
        self.logger.info(f"Cancelling Upstox Order: {broker_order_id}")
        return True

    def get_order_status(self, broker_order_id: str) -> OrderStatus:
        return OrderStatus.FILLED

    def get_positions(self) -> List[Position]:
        return []

    def get_margins(self) -> dict:
        return {"available": 500000}
