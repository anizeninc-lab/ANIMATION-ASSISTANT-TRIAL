# Automated Index Options Trading System

## Overview
This system is a modular, event-driven algorithmic trading platform designed specifically for Indian Index Options (NIFTY/BANKNIFTY).

## Core Principles
- **Backtest-to-Live Parity**: The same strategy logic runs in all environments.
- **Reliability First**: Multi-feed failover and strict risk management.
- **Separation of Concerns**: Strategy logic is decoupled from execution and broker adapters.

## Architecture
- `core/`: Unified data models using Pydantic.
- `data/`: Multi-feed handling, normalization, and replay.
- `strategy/`: Abstract base class for strategies.
- `engine/`: The event-driven runner and decision aggregation layer.
- `execution/`: Order and position management.
- `risk/`: Pre-trade checks and circuit breakers.
- `utils/`: Structured logging and Redis-based monitoring.
- `dashboard/`: Streamlit application for real-time visualization.

## Dashboard
The system includes a real-time dashboard built with Streamlit.
- **Access**: Once the docker-compose stack is up, the dashboard is available at `http://localhost:8501`.
- **Features**:
  - Live P&L tracking.
  - Position and Order book monitoring.
  - Data feed health status.
  - System-wide emergency shutdown control.

## Broker Setup
The system supports multiple brokers via an adapter pattern.
### ICICI Direct Breeze
1. Obtain `API Key` and `Secret Key` from ICICI Direct Breeze portal.
2. Generate a `Session Token` daily.
3. Update `.env.quant` with these credentials.
### Upstox
1. Register an app on the Upstox Developer portal.
2. Obtain `API Key`, `Secret Key`, and `Access Token`.
3. Update `.env.quant`.

## Safety Checklist
1. **Heartbeat Check**: Ensure at least 2/3 market data feeds are active.
2. **Circuit Breaker**: Check if the max drawdown limit is correctly set in `config.json`.
3. **Connectivity**: Verify Redis and Database connectivity before starting the engine.
4. **Order Reconciliation**: Ensure the Order Manager reconciles with the broker status on startup.
5. **Kill Switch**: Familiarize with the emergency shutdown procedure.

## AI Research Workflow
The system generates structured, JSON-formatted logs that are optimized for AI consumption. Use `research/workflow.py` to ingest these logs for automated post-trade analysis and hypothesis testing.
