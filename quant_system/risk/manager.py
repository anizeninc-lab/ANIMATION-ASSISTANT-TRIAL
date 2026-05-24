from typing import List, Optional
from quant_system.core.models import OrderRequest, Position
import logging

class RiskManager:
    """
    Pre-trade risk checks and circuit breakers.
    """
    def __init__(self, config: dict):
        self.max_position_size = config.get("max_position_size", 1000)
        self.max_drawdown = config.get("max_drawdown", -50000)
        self.total_pnl = 0.0
        self.is_system_active = True
        self.logger = logging.getLogger("RiskManager")

    def validate_order(self, request: OrderRequest, current_positions: List[Position]) -> bool:
        if not self.is_system_active:
            self.logger.error("Risk Check Failed: System is inactive (Circuit Breaker)")
            return False

        # 1. Check Drawdown
        if self.total_pnl < self.max_drawdown:
            self.trigger_emergency_shutdown("Max Drawdown Reached")
            return False

        # 2. Check Position Size
        for pos in current_positions:
            if pos.instrument_token == request.instrument_token:
                if abs(pos.quantity + request.quantity) > self.max_position_size:
                    self.logger.error(f"Risk Check Failed: Max position size exceeded for {request.instrument_token}")
                    return False

        return True

    def update_pnl(self, current_positions: List[Position]):
        self.total_pnl = sum(p.pnl for p in current_positions)
        if self.total_pnl < self.max_drawdown:
            self.trigger_emergency_shutdown("Max Drawdown Reached during MTM update")

    def trigger_emergency_shutdown(self, reason: str):
        self.is_system_active = False
        self.logger.critical(f"EMERGENCY SHUTDOWN TRIGGERED: {reason}")
        # Logic to cancel all open orders should be called from the engine
