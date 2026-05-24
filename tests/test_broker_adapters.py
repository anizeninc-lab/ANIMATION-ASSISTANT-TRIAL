import unittest
from unittest.mock import MagicMock
from quant_system.execution.broker_adapter.breeze import BreezeAdapter
from quant_system.execution.broker_adapter.upstox import UpstoxAdapter
from quant_system.core.models import OrderRequest, OrderSide

class TestBrokerAdapters(unittest.TestCase):
    def test_breeze_adapter_place_order(self):
        adapter = BreezeAdapter("key", "secret", "token")
        request = OrderRequest(
            instrument_token="123",
            side=OrderSide.BUY,
            quantity=50,
            price=100.0
        )
        order_id = adapter.place_order(request)
        self.assertEqual(order_id, "BREEZE_ORDER_123")

    def test_upstox_adapter_place_order(self):
        adapter = UpstoxAdapter("key", "secret", "token")
        request = OrderRequest(
            instrument_token="456",
            side=OrderSide.SELL,
            quantity=25
        )
        order_id = adapter.place_order(request)
        self.assertEqual(order_id, "UPSTOX_ORDER_456")

if __name__ == "__main__":
    unittest.main()
