from typing import Iterable, Callable
from quant_system.core.models import Tick, Bar
import time

class ReplayEngine:
    """
    Replay framework for historical market data.
    """
    def __init__(self, data_stream: Iterable[Tick], speed: float = 1.0):
        self.data_stream = data_stream
        self.speed = speed
        self.is_running = False

    def start(self, callback: Callable[[Tick], None]):
        self.is_running = True
        last_timestamp = None

        for tick in self.data_stream:
            if not self.is_running:
                break

            if last_timestamp and self.speed > 0:
                # Calculate sleep time based on real-time gap and speed
                gap = (tick.timestamp - last_timestamp).total_seconds()
                if gap > 0:
                    time.sleep(gap / self.speed)

            callback(tick)
            last_timestamp = tick.timestamp

    def stop(self):
        self.is_running = False
