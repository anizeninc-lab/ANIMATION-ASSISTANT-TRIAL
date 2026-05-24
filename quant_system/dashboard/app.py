import streamlit as st
import redis
import json
import pandas as pd
import plotly.express as px
from datetime import datetime
import os

# Configuration
REDIS_HOST = os.environ.get("REDIS_HOST", "localhost")
REDIS_PORT = int(os.environ.get("REDIS_PORT", 6379))

st.set_page_config(page_title="Quant Trading Dashboard", layout="wide")

st.title("📈 AI Quant Trading System Monitor")

@st.cache_resource
def get_redis():
    return redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)

r = get_redis()

def get_state(key):
    val = r.get(f"live_state:{key}")
    return json.loads(val) if val else None

# Sidebar - System Status
st.sidebar.header("System Controls")
system_status = get_state("system_status")
status_str = system_status.get("status", "UNKNOWN") if system_status else "OFFLINE"
st.sidebar.metric("System State", status_str)

if st.sidebar.button("EMERGENCY SHUTDOWN", type="primary"):
    r.publish("system_commands", "SHUTDOWN")
    st.sidebar.error("Shutdown signal sent!")

# Main Layout
col1, col2, col3 = st.columns(3)

pnl_data = get_state("pnl")
total_pnl = pnl_data.get("total_pnl", 0.0) if pnl_data else 0.0
col1.metric("Total P&L", f"₹{total_pnl:,.2f}", delta=None)

# Positions Table
st.subheader("Current Positions")
pos_data = get_state("positions")
if pos_data and pos_data.get("data"):
    df_pos = pd.DataFrame(pos_data["data"])
    st.dataframe(df_pos, use_container_width=True)
else:
    st.info("No active positions.")

# Orders Table
st.subheader("Open Orders")
order_data = get_state("orders")
if order_data and order_data.get("data"):
    df_orders = pd.DataFrame(order_data["data"])
    st.dataframe(df_orders, use_container_width=True)
else:
    st.info("No open orders.")

# Feed Health
st.subheader("Data Feed Health")
feeds = r.keys("live_state:feed_status:*")
if feeds:
    feed_list = []
    for f in feeds:
        feed_list.append(json.loads(r.get(f)))
    df_feeds = pd.DataFrame(feed_list)
    st.table(df_feeds)
else:
    st.warning("No feed data detected.")

# Refresh
if st.button("Refresh"):
    st.rerun()

st.caption(f"Last updated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
