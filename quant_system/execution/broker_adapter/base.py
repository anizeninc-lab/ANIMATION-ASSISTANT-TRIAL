from abc import ABC, abstractmethod
from typing import List, Optional
from quant_system.core.models import OrderRequest, Order, OrderStatus, Position

class BrokerAdapter(ABC):
    """
    Abstract interface for broker connections.
    Decouples strategy/engine from specific broker APIs.
    """
    @abstractmethod
    def authenticate(self) -> bool:
        pass

    @abstractmethod
    def place_order(self, request: OrderRequest) -> str:
        """Returns broker_order_id"""
        pass

    @abstractmethod
    def cancel_order(self, broker_order_id: str) -> bool:
        pass

    @abstractmethod
    def get_order_status(self, broker_order_id: str) -> OrderStatus:
        pass

    @abstractmethod
    def get_positions(self) -> List[Position]:
        pass

    @abstractmethod
    def get_margins(self) -> dict:
        pass
