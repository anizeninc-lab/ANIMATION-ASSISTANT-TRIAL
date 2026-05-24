from typing import Dict, List
from quant_system.core.models import Position, Fill, OrderSide

class PositionManager:
    """
    Real-time position and P&L tracking.
    """
    def __init__(self):
        self.positions: Dict[str, Position] = {}

    def update_with_fill(self, fill: Fill):
        token = fill.instrument_token
        if token not in self.positions:
            self.positions[token] = Position(
                instrument_token=token,
                quantity=0,
                average_price=0.0
            )

        pos = self.positions[token]
        side_mult = 1 if fill.side == OrderSide.BUY else -1

        new_quantity = pos.quantity + (fill.quantity * side_mult)

        if pos.quantity == 0:
            pos.average_price = fill.price
        elif (pos.quantity > 0 and fill.side == OrderSide.BUY) or \
             (pos.quantity < 0 and fill.side == OrderSide.SELL):
            # Adding to position: update average price
            total_cost = (abs(pos.quantity) * pos.average_price) + (fill.quantity * fill.price)
            pos.average_price = total_cost / abs(new_quantity)
        else:
            # Reducing or reversing position
            # Realized P&L calculation
            reduced_qty = min(abs(pos.quantity), fill.quantity)
            pnl = (fill.price - pos.average_price) * reduced_qty * (1 if pos.quantity > 0 else -1)
            pos.realized_pnl += pnl

            if abs(new_quantity) > 0 and ( (pos.quantity > 0 and new_quantity < 0) or (pos.quantity < 0 and new_quantity > 0) ):
                # Position reversed
                pos.average_price = fill.price

        pos.quantity = new_quantity

    def update_mark_to_market(self, instrument_token: str, last_price: float):
        if instrument_token in self.positions:
            pos = self.positions[instrument_token]
            pos.last_price = last_price
            pos.unrealized_pnl = (last_price - pos.average_price) * pos.quantity
            pos.pnl = pos.realized_pnl + pos.unrealized_pnl

    def get_all_positions(self) -> List[Position]:
        return list(self.positions.values())
