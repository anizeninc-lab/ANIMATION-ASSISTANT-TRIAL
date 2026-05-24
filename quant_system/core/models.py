from enum import Enum
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class InstrumentType(str, Enum):
    INDEX = "INDEX"
    OPT = "OPT"
    FUT = "FUT"

class OptionType(str, Enum):
    CE = "CE"
    PE = "PE"

class OrderSide(str, Enum):
    BUY = "BUY"
    SELL = "SELL"

class OrderStatus(str, Enum):
    PENDING = "PENDING"
    OPEN = "OPEN"
    FILLED = "FILLED"
    CANCELLED = "CANCELLED"
    REJECTED = "REJECTED"

class Tick(BaseModel):
    instrument_token: str
    timestamp: datetime
    last_price: float
    volume: int
    buy_quantity: Optional[int] = 0
    sell_quantity: Optional[int] = 0
    ohlc: Optional[Dict[str, float]] = None

class Bar(BaseModel):
    instrument_token: str
    timestamp: datetime
    open: float
    high: float
    low: float
    close: float
    volume: int

class Signal(BaseModel):
    strategy_id: str
    instrument_token: str
    side: OrderSide
    weight: float = 1.0
    signal_type: str  # e.g., "bullish", "long_vol"
    timestamp: datetime
    metadata: Dict[str, Any] = {}

class OrderRequest(BaseModel):
    instrument_token: str
    side: OrderSide
    quantity: int
    price: Optional[float] = None
    order_type: str = "LIMIT"  # LIMIT, MARKET, SL-L, SL-M
    product: str = "MIS"      # MIS, NRML, CNC
    tag: str = "default"

class Order(BaseModel):
    order_id: str
    instrument_token: str
    side: OrderSide
    quantity: int
    filled_quantity: int = 0
    remaining_quantity: int
    price: float
    status: OrderStatus
    timestamp: datetime
    broker_order_id: Optional[str] = None

class Fill(BaseModel):
    fill_id: str
    order_id: str
    instrument_token: str
    side: OrderSide
    quantity: int
    price: float
    timestamp: datetime
    transaction_cost: float = 0.0

class Position(BaseModel):
    instrument_token: str
    quantity: int
    average_price: float
    last_price: float = 0.0
    pnl: float = 0.0
    realized_pnl: float = 0.0
    unrealized_pnl: float = 0.0

class LogEntry(BaseModel):
    timestamp: datetime
    level: str
    module: str
    message: str
    trace: Optional[Dict[str, Any]] = None  # AI-readable trace data
