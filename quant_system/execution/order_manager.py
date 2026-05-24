from typing import Dict, List, Optional
from quant_system.core.models import Order, OrderRequest, OrderStatus, Fill
from datetime import datetime
import uuid

class OrderManager:
    """
    Handles order lifecycle: place, modify, cancel, reprice, and reconcile.
    """
    def __init__(self, broker_adapter=None):
        self.orders: Dict[str, Order] = {}
        self.broker = broker_adapter

    def place_order(self, request: OrderRequest) -> str:
        order_id = str(uuid.uuid4())
        order = Order(
            order_id=order_id,
            instrument_token=request.instrument_token,
            side=request.side,
            quantity=request.quantity,
            remaining_quantity=request.quantity,
            price=request.price or 0.0,
            status=OrderStatus.PENDING,
            timestamp=datetime.now()
        )
        self.orders[order_id] = order

        if self.broker:
            broker_id = self.broker.place_order(request)
            order.broker_order_id = broker_id
            order.status = OrderStatus.OPEN

        return order_id

    def cancel_order(self, order_id: str):
        if order_id in self.orders:
            order = self.orders[order_id]
            if order.status in [OrderStatus.OPEN, OrderStatus.PENDING]:
                if self.broker:
                    self.broker.cancel_order(order.broker_order_id)
                order.status = OrderStatus.CANCELLED

    def on_broker_update(self, broker_order_id: str, status: OrderStatus, filled_qty: int):
        # Reconcile broker status with internal state
        for order in self.orders.values():
            if order.broker_order_id == broker_order_id:
                order.status = status
                order.filled_quantity = filled_qty
                order.remaining_quantity = order.quantity - filled_qty
                break

    def get_open_orders(self) -> List[Order]:
        return [o for o in self.orders.values() if o.status in [OrderStatus.OPEN, OrderStatus.PENDING]]
