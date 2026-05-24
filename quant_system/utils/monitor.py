import redis
import json
import os
from datetime import datetime
from typing import Dict, Any, List
from quant_system.core.models import Position, Order

class SystemMonitor:
    """
    Publishes real-time metrics to Redis for dashboard consumption.
    """
    def __init__(self):
        host = os.environ.get("REDIS_HOST", "localhost")
        port = int(os.environ.get("REDIS_PORT", 6379))
        try:
            self.redis = redis.Redis(host=host, port=port, decode_responses=True)
        except:
            self.redis = None

    def publish_metrics(self, category: str, data: Dict[str, Any]):
        if self.redis:
            try:
                # Use a custom encoder or convert to dict that is JSON serializable
                json_data = json.dumps(data, default=str)
                self.redis.publish(f"trading_metrics:{category}", json_data)
                self.redis.set(f"live_state:{category}", json_data)
            except Exception as e:
                print(f"Failed to publish metrics to Redis: {e}")

    def update_pnl(self, total_pnl: float):
        self.publish_metrics("pnl", {"total_pnl": total_pnl, "timestamp": datetime.now().isoformat()})

    def update_positions(self, positions: List[Position]):
        data = [p.model_dump(mode='json') for p in positions]
        self.publish_metrics("positions", {"data": data, "timestamp": datetime.now().isoformat()})

    def update_orders(self, orders: List[Order]):
        data = [o.model_dump(mode='json') for o in orders]
        self.publish_metrics("orders", {"data": data, "timestamp": datetime.now().isoformat()})

    def update_feed_status(self, feed_name: str, is_healthy: bool):
        self.publish_metrics(f"feed_status:{feed_name}", {
            "feed_name": feed_name,
            "is_healthy": is_healthy,
            "timestamp": str(datetime.now())
        })

    def update_system_status(self, status: str):
        self.publish_metrics("system_status", {"status": status, "timestamp": str(datetime.now())})
