import redis
import json
from datetime import datetime
from typing import Dict, Any

class SystemMonitor:
    """
    Publishes real-time metrics to Redis for dashboard consumption.
    """
    def __init__(self, host='localhost', port=6379):
        try:
            self.redis = redis.Redis(host=host, port=port, decode_responses=True)
        except:
            self.redis = None

    def publish_metrics(self, category: str, data: Dict[str, Any]):
        if self.redis:
            self.redis.publish(f"trading_metrics:{category}", json.dumps(data))
            self.redis.set(f"live_state:{category}", json.dumps(data))

    def update_pnl(self, total_pnl: float):
        self.publish_metrics("pnl", {"total_pnl": total_pnl, "timestamp": str(datetime.now())})
