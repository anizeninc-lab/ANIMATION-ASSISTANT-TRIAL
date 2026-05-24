import pytest
from datetime import datetime
from quant_system.core.models import Tick, OrderSide, Signal
from quant_system.strategy.base import BaseStrategy, StrategyContext
from quant_system.engine.runner import TradingEngine

class MockStrategy(BaseStrategy):
    def on_tick(self, tick: Tick, context: StrategyContext):
        if tick.last_price > 100:
            context.submit_signal(Signal(
                strategy_id=self.strategy_id,
                instrument_token=tick.instrument_token,
                side=OrderSide.BUY,
                weight=1.0,
                signal_type="BULLISH",
                timestamp=datetime.now()
            ))
    def on_bar(self, bar, context): pass
    def on_order_update(self, order, context): pass
    def on_fill(self, fill, context): pass

def test_system_flow():
    config = {
        "risk": {"max_position_size": 100, "max_drawdown": -1000},
        "decision": {"strategy_weights": {"test_strat": 1.0}}
    }

    strat = MockStrategy(strategy_id="test_strat", config={})
    engine = TradingEngine(strategies=[strat], config=config)

    # Simulate a tick that triggers a signal
    tick = Tick(
        instrument_token="NIFTY24OCT25000CE",
        timestamp=datetime.now(),
        last_price=150.0,
        volume=1000
    )

    engine.on_tick(tick)

    # Verify signal was processed and order placed in order manager
    assert len(engine.order_manager.orders) == 1
    order = list(engine.order_manager.orders.values())[0]
    assert order.instrument_token == "NIFTY24OCT25000CE"
    assert order.side == OrderSide.BUY

if __name__ == "__main__":
    test_system_flow()
    print("Integration test passed!")
