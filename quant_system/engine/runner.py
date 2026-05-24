from typing import List, Dict
from quant_system.core.models import Tick, Bar, Signal, Order, Fill, Position
from quant_system.strategy.base import BaseStrategy, StrategyContext
from quant_system.execution.order_manager import OrderManager
from quant_system.execution.position_manager import PositionManager
from quant_system.risk.manager import RiskManager
from quant_system.engine.decision_layer import DecisionLayer
from quant_system.utils.monitor import SystemMonitor
import logging

class TradingEngine(StrategyContext):
    """
    The heart of the system. Runs the event loop.
    Reused for Backtest, Paper, and Live.
    """
    def __init__(self, strategies: List[BaseStrategy], config: Dict):
        self.strategies = strategies
        self.order_manager = OrderManager()
        self.position_manager = PositionManager()
        self.risk_manager = RiskManager(config.get("risk", {}))
        self.decision_layer = DecisionLayer(config.get("decision", {}))
        self.monitor = SystemMonitor()
        self.pending_signals: List[Signal] = []
        self.logger = logging.getLogger("TradingEngine")
        self.monitor.update_system_status("RUNNING")

    # --- StrategyContext Implementation ---
    def get_positions(self) -> List[Position]:
        return self.position_manager.get_all_positions()

    def get_open_orders(self) -> List[Order]:
        return self.order_manager.get_open_orders()

    def submit_signal(self, signal: Signal):
        self.pending_signals.append(signal)

    def log(self, message: str, level: str = "INFO", trace: dict = None):
        self.logger.log(logging.getLevelName(level), message, extra={"trace": trace})

    # --- Event Handlers ---
    def on_tick(self, tick: Tick):
        # 1. Update MTM for positions
        self.position_manager.update_mark_to_market(tick.instrument_token, tick.last_price)
        self.risk_manager.update_pnl(self.get_positions())

        # 2. Forward to strategies
        for strategy in self.strategies:
            strategy.on_tick(tick, self)

        # 3. Process signals if any
        self._process_signals()

        # 4. Update Monitor
        self.monitor.update_pnl(self.risk_manager.total_pnl)
        self.monitor.update_positions(self.get_positions())
        self.monitor.update_orders(self.get_open_orders())

    def on_fill(self, fill: Fill):
        self.position_manager.update_with_fill(fill)
        for strategy in self.strategies:
            strategy.on_fill(fill, self)

    def _process_signals(self):
        if not self.pending_signals:
            return

        # 1. Aggregate signals into order requests
        requests = self.decision_layer.aggregate_signals(self.pending_signals)
        self.pending_signals.clear()

        # 2. Validate against Risk Manager
        for req in requests:
            if self.risk_manager.validate_order(req, self.get_positions()):
                self.order_manager.place_order(req)
            else:
                self.log(f"Order rejected by risk: {req.instrument_token}", "WARNING")
