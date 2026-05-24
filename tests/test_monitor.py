import unittest
from unittest.mock import MagicMock, patch
import json
from quant_system.utils.monitor import SystemMonitor
from quant_system.core.models import Position, Order, OrderSide, OrderStatus
from datetime import datetime

class TestMonitor(unittest.TestCase):
    @patch('redis.Redis')
    def test_publish_metrics(self, mock_redis):
        # Setup mock redis
        instance = mock_redis.return_value
        monitor = SystemMonitor()

        # Test updating P&L
        monitor.update_pnl(100.50)
        instance.publish.assert_called()
        instance.set.assert_called()

        # Verify the published data structure
        call_args = instance.set.call_args[0]
        self.assertEqual(call_args[0], "live_state:pnl")
        data = json.loads(call_args[1])
        self.assertEqual(data['total_pnl'], 100.50)

    @patch('redis.Redis')
    def test_update_positions(self, mock_redis):
        instance = mock_redis.return_value
        monitor = SystemMonitor()

        pos = Position(instrument_token="TEST", quantity=10, average_price=100.0)
        monitor.update_positions([pos])

        call_args = instance.set.call_args[0]
        self.assertEqual(call_args[0], "live_state:positions")
        data = json.loads(call_args[1])
        self.assertEqual(len(data['data']), 1)
        self.assertEqual(data['data'][0]['instrument_token'], "TEST")

if __name__ == "__main__":
    unittest.main()
