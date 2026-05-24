from abc import ABC, abstractmethod
from typing import List, Optional
from quant_system.core.models import Tick, Bar, Signal, Order, Fill, Position

class StrategyContext(ABC):
    """
    Abstract interface for strategy interactions with the system.
    This interface is the same for Backtest and Live.
    """
    @abstractmethod
    def get_positions(self) -> List[Position]:
        pass

    @abstractmethod
    def get_open_orders(self) -> List[Order]:
        pass

    @abstractmethod
    def submit_signal(self, signal: Signal):
        pass

    @abstractmethod
    def log(self, message: str, level: str = "INFO", trace: Optional[dict] = None):
        pass

class BaseStrategy(ABC):
    def __init__(self, strategy_id: str, config: dict):
        self.strategy_id = strategy_id
        self.config = config

    @abstractmethod
    def on_tick(self, tick: Tick, context: StrategyContext):
        """Called for every new tick."""
        pass

    @abstractmethod
    def on_bar(self, bar: Bar, context: StrategyContext):
        """Called for every new candle/bar."""
        pass

    @abstractmethod
    def on_order_update(self, order: Order, context: StrategyContext):
        """Called when an order status changes."""
        pass

    @abstractmethod
    def on_fill(self, fill: Fill, context: StrategyContext):
        """Called when a trade is executed."""
        pass
