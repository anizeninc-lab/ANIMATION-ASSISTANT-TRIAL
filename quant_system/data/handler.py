import time
import logging
from typing import List, Callable, Dict
from datetime import datetime, timedelta
from quant_system.utils.monitor import SystemMonitor

class FeedSource:
    def __init__(self, name: str):
        self.name = name
        self.last_heartbeat = None
        self.is_connected = False

    def check_health(self) -> bool:
        if not self.last_heartbeat:
            return False
        return datetime.now() - self.last_heartbeat < timedelta(seconds=5)

class DataHandler:
    """
    Manages 3 independent market data feeds with heartbeat checks and failover.
    """
    def __init__(self, feed_configs: List[Dict]):
        self.feeds = {cfg['name']: FeedSource(cfg['name']) for cfg in feed_configs}
        self.primary_feed = feed_configs[0]['name']
        self.callbacks: List[Callable] = []
        self.logger = logging.getLogger("DataHandler")
        self.monitor = SystemMonitor()

    def register_callback(self, callback: Callable):
        self.callbacks.append(callback)

    def on_raw_data(self, feed_name: str, raw_data: dict):
        # Update heartbeat
        self.feeds[feed_name].last_heartbeat = datetime.now()
        self.feeds[feed_name].is_connected = True

        # Failover logic: only process data from the healthiest primary feed
        if self.should_process(feed_name):
            for cb in self.callbacks:
                cb(raw_data)

    def should_process(self, feed_name: str) -> bool:
        # If primary is healthy, only accept primary
        if self.feeds[self.primary_feed].check_health():
            return feed_name == self.primary_feed

        # If primary is down, pick the next healthy feed
        for name, feed in self.feeds.items():
            if feed.check_health():
                if feed_name == name:
                    self.logger.warning(f"Primary feed {self.primary_feed} down. Using {name}")
                    return True
                return False

        return False

    def monitor_feeds(self):
        """Background loop to monitor feed health."""
        for name, feed in self.feeds.items():
            is_healthy = feed.check_health()
            if not is_healthy:
                self.logger.error(f"Feed {name} heartbeat lost!")
            self.monitor.update_feed_status(name, is_healthy)
