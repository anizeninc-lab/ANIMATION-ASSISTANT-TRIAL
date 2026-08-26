# Nifty 50 Index Options Day-Trading Strategy
## The Ninja GEX / Gamma Exposure A+ Setup Playbook (Indian Market Edition)

---

## Executive Summary & Core Philosophy

The primary objective of this playbook is to provide a highly selective, mathematically backed, rules-based day-trading framework for **Nifty 50 Index Options**. This strategy is adapted directly from the **Ninja GEX / Gamma Exposure A+ Setup** methodology, tailored specifically for the Indian market microstructure (NSE session: 09:15 to 15:30 IST, weekly expiry cycles, high-velocity premium swings, and SEBI-regulated leverage).

### Core Philosophy
* **Setup Selectivity**: We do not trade "ideas" or "hunches." We only trade **A+ setups** where all GEX, EMA, price action, and volume components align. If even a single criteria fails, we sit on our hands. **Skipping trades is a position.**
* **Dealer Positioning as the Edge**: Retail technical indicators lag. Our edge is **Dealer Gamma Exposure (GEX)**. Market makers (dealers) dynamic-hedge their option writing portfolios, creating systemic buying or selling pressure at specific price levels. We exploit this forced hedging activity.
* **Trend Filtering**: We never fight the dominant intraday trend. The EMA stack acts as an absolute gatekeeper for direction.
* **Execution & Structure**: Price must interact with a pre-identified major GEX level and form a clean compression or consolidation pattern. Volume expansion confirms institutional participation.
* **Risk First**: Survival is the goal. Capital preservation is achieved through structural risk limits and zero tolerance for deviation from rules.

---

## 1. Data & Tools Required

To execute this strategy, a trader must have access to specific market data and charting interfaces. Since institutional-grade, real-time dealer GEX charts are not natively built into retail Indian terminals, we must either use specialized web tools or approximate these levels ourselves.

### A. Sourcing and Approximating GEX in the Indian Market
In the Indian market, GEX can be calculated or approximated via the following methods:
1. **Specialized Platforms (Easiest)**: Platforms such as *Sensibull*, *Quantsapp*, *Concept-i*, or *NiftyTrader* provide continuous open interest (OI) analysis, multi-strike OI, and real-time intraday Option Chain changes.
2. **Mathematical GEX Approximation**:
   Dealers/Option Writers are assumed to be short the options (providing liquidity to the market).
   * **Call Options (Short Call Gamma = Negative Dealer Gamma)**: A rise in spot price increases call delta, forcing short-call holders (dealers) to *buy* Nifty futures to hedge. This amplifies upward momentum.
   * **Put Options (Short Put Gamma = Negative Dealer Gamma)**: A fall in spot price increases put delta, forcing short-put holders (dealers) to *sell* Nifty futures to hedge. This amplifies downward momentum.

   To calculate **Net Gamma Exposure ($GEX_{strike}$)** in INR:
   $$GEX_{strike} = \left[ \text{Call OI} \times \text{Call Gamma} - \text{Put OI} \times \text{Put Gamma} \right] \times \text{Lot Size} \times \text{Spot Price}$$

   *Where Nifty Lot Size = 25 (or current active contract size), and Spot Price is current index level.*

3. **Proxy GEX Mapping (Using Option Chain Metrics)**:
   If real-time Gamma values are unavailable, use the **GEX Proxy Map** constructed from Open Interest (OI) and Change in OI ($\Delta$OI):
   * **Major Positive GEX Level (Resistance / Magnet)**: Strikes with massive Call OI concentration (the "Call Walls"). These act as strong resistance under standard conditions (dealers sell to damp volatility) but become explosive break-out levels if crossed (forcing dealers to short-squeeze cover).
   * **Major Negative GEX Level (Support / Magnet)**: Strikes with massive Put OI concentration (the "Put Walls"). These act as major support walls (dealers buy to defend/stabilize) but trigger severe liquidations if broken (dealers dumping futures to hedge).
   * **Zero Gamma Level (Volatility Pivot)**: The strike where the difference between Net Call OI and Net Put OI is closest to zero (or the Strike with Max Pain). Moving below this strike shifts the market into a net negative gamma regime where intraday volatility expands.

### B. Charting Setup
* **Main Instrument**: Nifty 50 Index (Spot) or Nifty Active Futures (Continuous or Current Month Contract) on a charting platform (e.g., TradingView or broker charts).
* **Indicators**:
  1. **9 EMA (Exponential Moving Average)** (Style: Green line) — Intraday momentum filter.
  2. **21 EMA** (Style: Blue line) — Intraday trend filter.
  3. **50 EMA** (Style: Red line) — Major execution bias filter.
* **Timeframes**:
  * **Daily Chart**: Checked pre-market to establish the macro bias.
  * **15-Minute Chart**: Checked intraday to establish the higher-timeframe direction.
  * **5-Minute Chart**: The primary **execution** and pattern confirmation timeframe.
  * **1-Minute Chart**: Used strictly for precise entry timing (spotting structural flags and volume spikes).

---

## 2. Pre-Market Preparation (Every Trading Day)

Between **08:45 AM and 09:10 AM IST**, the trader must construct their GEX Map and Daily Bias Sheet. Do not skip this step.

```
+---------------------------------------------------------------------------------+
|                       DAILY PRE-MARKET BIAS SHEET                               |
|  Date: ______________  Nifty Spot Close: ______________                         |
+---------------------------------------------------------------------------------+
|  [ ] Major Call Wall (Top Pos GEX): ________  [ ] Major Put Wall (Top Neg GEX): |
|  [ ] Pivot Strike (Zero Gamma / Max Pain): ____________                         |
|  [ ] Regime Type: [ ] Net Positive (Stabilizing)  |  [ ] Net Negative (Trending) |
|  [ ] Clean Air Zone 1: ________ to ________  Zone 2: ________ to ________       |
|  [ ] PDH: _________  PDL: _________  PDC: _________  SGX/Gift Nifty Bias: ____  |
+---------------------------------------------------------------------------------+
```

### Step-by-Step Pre-Market Checklist:
1. **Identify the Major GEX Strikes**:
   * Locate the top 3 strikes with the largest **Call OI** (these represent the upside GEX ceilings / dealer resistance).
   * Locate the top 3 strikes with the largest **Put OI** (these represent the downside GEX floors / dealer support).
2. **Determine Overall Gamma Regime**:
   * **Net Positive GEX Regime**: Nifty is trading above the Zero Gamma Level (Max Pain). Dealer hedging will suppress volatility. The market is prone to mean-reversion, buy-the-dip behavior, and tight trading ranges. Targets should be conservative.
   * **Net Negative GEX Regime**: Nifty is trading below the Zero Gamma Level. Dealer hedging will amplify volatility. Spikes are aggressive, breakdowns are violent, and trends are highly persistent. Targets can be stretched; stops must be wider but position size must be reduced.
3. **Map the "Clean Air" Zones**:
   * Look for price gaps of 100–150 points between the high-OI GEX strikes where option writing is sparse (low GEX).
   * These are "clean air" zones where price, once it breaks past a boundary strike, will travel rapidly to the next major GEX strike due to lack of dealer hedging drag.
4. **Mark Key Price Boundaries**:
   * Mark Previous Day High (PDH), Previous Day Low (PDL), and Previous Day Close (PDC).
   * Mark major psychological round numbers (e.g., 22000, 22500, 23000).

---

## 3. Direction Filter (The EMA Stack Gatekeeper)

We do not anticipate trend reversals. We trade in alignment with institutional momentum. The direction of the EMAs on the 5-minute and 15-minute charts determines the trading bias.

### A. The Bullish Sequence (Only Call Options / Bullish Structures)
* **Rule**: The EMAs must be stacked in the sequence: **9 EMA > 21 EMA > 50 EMA**.
* **Spacing**: The EMAs should have clear, visible spacing (not tangled or intersecting).
* **Slope**: All three EMAs must be sloping upwards.
* **Action**: Only search for Long Calls or Bullish Spreads. Buying Puts is strictly prohibited.

### B. The Bearish Sequence (Only Put Options / Bearish Structures)
* **Rule**: The EMAs must be stacked in the sequence: **50 EMA > 21 EMA > 9 EMA**.
* **Spacing**: Clear spacing, demonstrating clean downside acceleration.
* **Slope**: All three EMAs must be sloping downwards.
* **Action**: Only search for Long Puts or Bearish Spreads. Buying Calls is strictly prohibited.

### C. Clustered or Mixed EMAs (No Trade / Sit on Hands)
* **Rule**: If the EMAs are intertwined, crossing repeatedly, flat, or stacked incoherently (e.g., 9 > 50 > 21), **no setup exists**.
* **Context**: This indicates range-bound, choppy distribution where option premiums decay rapidly due to theta.
* **Action**: Sit out and wait for a clear trend breakout.

### D. Timeframe Alignment Guardrail
To prevent trading minor intraday noise against the major trend:
* **Requirement**: The 15-minute EMA stack trend **must match** the 5-minute execution stack. If the 15-minute stack is bullish, but the 5-minute chart has dipped below the 50 EMA into a short-term bearish stack, we do not take short trades. We wait for the 5-minute chart to reclaim alignment with the 15-minute bullish structure.

---

## 4. Entry Rules (The A+ Setup Criteria Only)

We only enter when there is an intersection of **Value (GEX Level)**, **Direction (EMA Stack)**, **Structure (Price Compression)**, and **Confirmation (Volume)**.

### A. The Four Pillars of the A+ Entry
```
                       +-----------------------------+
                       |      THE A+ SETUP PILLARS   |
                       +-----------------------------+
                       |  1. Price at/near GEX Level |
                       |  2. EMA Stack Alignment     |
                       |  3. Clean Price Compression |
                       |  4. Volume Confirmation     |
                       +-----------------------------+
```

1. **Price Location**:
   * The price must be actively testing or pulling back to a major GEX level (e.g., within $\pm 15$ index points of the strike).
2. **Structure (Price Action Pattern)**:
   * **The Break-and-Retest**: Price breaks above a major Positive GEX strike (Call Wall), then pulls back to test it from above, holding the level and forming a small green candle on the 5-minute chart.
   * **The Consolidation Flag**: Price approaches a GEX level and consolidates in a tight range (flag/pennant) for at least 3–5 candles (15–25 minutes), coiling up.
3. **Volume Confirmation**:
   * The breakout candle (or the candle initiating the move away from the GEX retest) must print a **volume bar that is at least 1.5x to 2x the 10-period simple moving average of volume** on the 5-minute chart. High volume indicates retail option sellers are scrambling and institutions are committing capital.
4. **High-Liquidity Time Window**:
   * Preferred entry windows: **09:30 to 11:30 IST** (morning momentum) and **13:45 to 15:00 IST** (afternoon European crossover and expiry adjustment volume).
   * **The Lunch Void (11:30 to 13:45 IST)**: Generally avoid entries during this period. Spreads widen, volume drops, and theta decay is maximum.

### B. Nifty Option Contract Selection Rules
* **Contract Expiry**: Use the **Current Week's Expiry** if the trade occurs on Friday, Monday, or Tuesday. Use the **Next Week's Expiry** if executing on Wednesday or Thursday (Expiry Day) to avoid explosive Gamma/Theta decay unless targeting a high-probability, short-duration scalp.
* **Strike Moneyness**:
  * Select contracts that are either **At-The-Money (ATM)** or **1 Strike In-The-Money (ITM)** (e.g., if Nifty spot is at 22,110, buy the 22,100 Call or 22,150 Put).
  * **No deep Out-Of-The-Money (OTM) options**. Deep OTMs have poor delta, low liquidity, and wide spreads, rendering GEX hedging advantages useless.
* **Slippage Control**: Ensure the option contract is highly liquid with a tight bid-ask spread (ideally < 0.25-0.50 paise). Use **Limit Orders** for entry; never use market orders on Nifty options due to potential execution slippage.

---

## 5. Trade Management & Execution Protocols

Once the entry trigger is tripped, execution moves immediately into risk mitigation and mathematical exit profiling.

### A. Stop-Loss (SL) Placement
The stop-loss must be calculated based on **structural invalidation**, never on an arbitrary financial value, though it must respect our strict account equity risk rules.
* **Long Call Trades**: Place the stop-loss 5–10 Nifty index points below the **swing low of the consolidation flag** or below the **50 EMA** on the 5-minute chart (whichever is closer).
* **Long Put Trades**: Place the stop-loss 5–10 Nifty index points above the **swing high of the consolidation flag** or above the **50 EMA** on the 5-minute chart (whichever is closer).
* **Option Premium Stop**: Map the index SL to the corresponding premium price. If the index crosses the invalidation level, exit the option contract immediately.

### B. Targets and Scale-Out Strategy
* **Target 1**: The very next major GEX strike level (typically 50 to 100 points away).
* **Execution**: Upon price reaching Target 1, **automatically close 50% of the position** and move the stop-loss of the remaining 50% to **Breakeven (entry price)**.
* **Target 2**: The subsequent GEX level or the high/low of the previous day (PDH/PDL). Close the remainder of the trade here.

### C. The Risk-to-Reward Ratio (R:R) Gatekeeper
* **Minimum Required R:R is 1:2**.
* **Calculation**:
  $$\text{Distance to Target 1 (GEX Strike)} \ge 2 \times \text{Distance to Structural Stop-Loss}$$
  *If Nifty Spot is at 22,130, the nearest major GEX resistance is at 22,200 (70 points upside potential). If our structural stop-loss requires placing the SL at 22,100 (30 points risk), the R:R is $70/30 = 2.33$ (Approved).*
  *If the structural stop is at 22,090 (40 points risk), the R:R is $70/40 = 1.75$ (REJECTED. Skip the trade).*

### D. Regime Adjustments
The behavior of dealer hedging shifts based on Net GEX, requiring us to adapt our targets and trade parameters:

| Metric / Parameter | Net Positive Gamma Regime (Stable) | Net Negative Gamma Regime (Trending) |
| :--- | :--- | :--- |
| **Market Characteristics** | Range-bound, mean-reverting, low volatility. | Violent trends, high volatility, fast-moving gaps. |
| **Target Parameters** | Tight targets (exit 70-80% at Target 1), quick profits. | Wide targets (trail remainder for large trend runs). |
| **Stop-Loss Margins** | Tight structural stops. | Wider structural stops to allow for volatility spikes. |
| **Position Sizing** | Normal/Full size (as defined by risk rules). | Reduced size (e.g., 50% of standard size) to offset volatility. |

### E. Time Stop (The Theta Guardrail)
* **Rule**: If the trade is entered and Nifty fails to move away from the entry GEX strike within **6 candles (30 minutes)** on the 5-minute chart, exit the position immediately at the market price.
* **Rationale**: Lack of immediate momentum means dealers are not forced to hedge, and option buyers are actively losing value to theta (time decay).
* **End-of-Session Cutoff**: Exit all intraday positions by **15:00 IST**. Do not carry option buy positions overnight. Overnight gap risk in Nifty is highly destructive to option premiums.

---

## 6. Risk Management & Trader Psychology Rules

No trading strategy is profitable without absolute risk constraints.

1. **Trade Frequency Limits**: Maximum of **2 trades per day**. If both are winners, stop. If both are losers, stop. If one is a winner and one a loser, stop. **Overtrading is the leading cause of retail failure.**
2. **Hard Daily Loss Limit**:
   * **3% of account equity**. If the account equity drops by 3% in a single day, the trading terminal must be locked. No exceptions.
3. **No Averaging Down**: Adding to a losing option buy position is a crime. If the trade is invalid, exit.
4. **No "Hope" Adjustments**: Never move a stop-loss further away once the trade is live.
5. **No Revenge Trading**: After a loss, step away from the desk for at least 30 minutes.

---

## 7. The Ninja GEX A+ Checklist & Decision Tree

Every potential trade must be graded against the following checklist. All criteria must be green.

### A. The Setup Checklist
* **[ ] Prep Done**: Pre-market GEX map is drawn and key strikes are marked.
* **[ ] Regime Classified**: Current GEX regime is identified (Positive or Negative).
* **[ ] 15-Min Trend Alignment**: The 15-minute EMA stack is clean and pointing in the direction of the trade (Long Calls = 9 > 21 > 50; Long Puts = 50 > 21 > 9).
* **[ ] 5-Min Trend Alignment**: The 5-minute EMA stack matches the 15-minute stack.
* **[ ] Location**: Price is actively testing, consolidates at, or has just broken out of a key GEX level.
* **[ ] Structure**: A clear 5-minute flag, consolidation box, or clean retest is visible.
* **[ ] Volume**: The breakout/trigger candle shows volume $> 1.5\text{x}$ the 10-period volume SMA.
* **[ ] Risk-to-Reward**: Distance to the next GEX strike (Target 1) is at least $2\text{x}$ the structural stop-loss distance.
* **[ ] Time**: The time is between 09:30–11:30 or 13:45–15:00 IST (not in the lunch lull).
* **[ ] Contract Selection**: ATM or 1-strike ITM current/next week highly liquid contract.

### B. The Decision Tree
```
                  [Is a Setup Forming on Nifty?]
                                 |
                     +-----------+-----------+
                     |                       |
                  [ YES ]                  [ NO ] ---> [ SKIP TRADE / DO NOTHING ]
                     |
         [Are all 10 Checklist Items Green?]
                     |
         +-----------+-----------+
         |                       |
      [ YES ]                  [ NO ] ---> [ SKIP TRADE / DO NOTHING ]
         |
  [Calculate Position Size]
         |
  [Place Limit Entry Order]
         |
  [Set Stop-Loss & Targets]
```

* **RULE: All Green = Take Trade. Any Red = Skip Trade.**

---

## 8. Example Trade Scenarios

### Scenario A: Bullish Trade in a Net Positive Gamma Regime (Mean Reverting / Strong Support)
* **Date**: Monday, Nifty Weekly Expiry is 3 days away.
* **Pre-Market Prep**:
  * Nifty Spot Close: 22,120.
  * Major Call Wall (Top Pos GEX): 22,200.
  * Major Put Wall (Top Neg GEX): 22,000.
  * Pivot Strike: 22,100.
  * Regime: Net Positive (Nifty is above 22,100 Pivot, dealer actions are stabilizing).
* **Intraday Action**:
  * At 09:45 IST, Nifty drifts down to test the 22,100 Pivot/Put Wall.
  * On the 15-minute chart, the trend remains bullish (9 EMA > 21 EMA > 50 EMA, sloping up).
  * On the 5-minute chart, Nifty begins to stabilize around 22,100, forming a tight rectangular consolidation (30 points wide, 22,100 to 22,130) over 6 candles.
  * The EMAs on the 5-minute chart start to fan out into a bullish sequence (9 > 21 > 50).
  * At 10:20 IST, Nifty breaks out above 22,130 with a strong green candle, closing at 22,138.
  * **Volume Confirmation**: The breakout candle's volume is $1.8\text{x}$ the 10-period SMA.
* **Setup Evaluation**:
  * Target 1: Next major GEX strike at 22,200 (62 points away from entry).
  * Structural Stop-Loss: Below the consolidation box low at 22,095 (43 points risk from entry).
  * R:R Check: $62 / 43 = 1.44$.
  * *Wait! The R:R is less than 1:2. What does the ruleset say?*
  * **DECISION**: **SKIP TRADE**. The GEX resistance at 22,200 is too close relative to our risk.
* **Subsequent Action**:
  * Price continues up, hits 22,200, and stalls. By skipping, the trader avoided buying a premium that would decay in the 22,200 resistance zone. This illustrates how the checklist filters out sub-optimal setups!

### Scenario B: Bearish Trade in a Net Negative Gamma Regime (High Volatility Trend)
* **Date**: Thursday (Expiry Day).
* **Pre-Market Prep**:
  * Nifty Spot Close: 21,950.
  * Major Call Wall: 22,100.
  * Major Put Wall (Top Neg GEX): 21,900.
  * Pivot Strike: 22,000.
  * Regime: Net Negative (Nifty trading below 22,000 Pivot, dealer hedging will amplify downward moves).
* **Intraday Action**:
  * At 09:15 IST, Nifty gaps down to 21,880, breaking below the 21,900 Put Wall.
  * At 09:45 IST, Nifty pulls back to 21,905, testing the broken Put Wall (21,900) from below.
  * On both 15-minute and 5-minute charts, EMAs are in a clean bearish stack: 50 EMA > 21 EMA > 9 EMA, sloping sharply downwards.
  * On the 5-minute chart, Nifty prints a bearish continuation flag: 4 tight candles resting right at 21,900.
  * At 10:10 IST, Nifty breaks down out of the flag, closing at 21,885.
  * **Volume Confirmation**: The breakdown candle prints volume at $2.2\text{x}$ the SMA.
* **Setup Evaluation**:
  * Entry Level: 21,885.
  * Option Contract: Next Week's 21,900 Put (to avoid Thursday's extreme intraday theta decay, preserving delta). Premium: ₹110.
  * Target 1: Next major downside GEX strike at 21,800 (85 points away).
  * Structural Stop-Loss: Placed above the flag swing high at 21,915 (30 points risk).
  * R:R Check: $85 / 30 = 2.83$ ($> 1:2$ requirement).
  * **DECISION**: **TAKE TRADE (ALL GREEN)**.
* **Execution & Management**:
  * Buy 21,900 Put at ₹110. Option Stop-Loss is mapped to index 21,915, resulting in an option stop at ₹90.
  * At 10:35 IST, Nifty accelerates downwards due to dealer hedging liquidations, reaching 21,800.
  * **Target 1 Reached**: Close 50% of the position at ₹165 (Option premium appreciated due to high delta and expansion of volatility in negative gamma).
  * Move the stop-loss of the remaining 50% to **Breakeven (₹110)**.
  * Trail the remainder. At 11:15 IST, Nifty bounces from 21,790, triggering the breakeven stop on the remaining half.
  * **Net Trade Outcome**: Highly profitable trade with managed risk and zero panic.

---

## 9. Position Sizing Formula and Portfolio Scenarios

Position sizing is the mechanism that ensures no single trade, or string of losses, can damage the account. We use a **Risk-on-Equity** sizing model based on the option contract premium stop.

### The Math:
1. **Total Account Equity ($AE$)**: Your total trading capital in INR.
2. **Trade Risk Percentage ($TR\%$)**: Maximum capital risk per trade (1% to 2% max).
3. **INR Risk Amount ($R$)**:
   $$R = AE \times TR\%$$
4. **Option Premium Stop-Loss ($OP_{SL}$)**: The difference between your option entry premium and option stop premium in INR.
5. **Number of Lots to Buy ($N$)**:
   $$N = \frac{R}{OP_{SL} \times \text{Lot Size}}$$
   *(Round down to the nearest whole lot. Nifty Lot Size = 25).*

---

### Scenario A: ₹5 Lakh (₹5,00,000) Account
A retail account focused on disciplined compounding.
* **Account Equity ($AE$)**: ₹5,00,000
* **Risk per Trade ($TR\%$)**: 1.5% (Conservative)
* **INR Risk Amount ($R$)**: $₹5,00,000 \times 0.015 = ₹7,500$
* **Option Entry Premium**: ₹120 (ATM Put)
* **Option Stop-Loss Premium**: ₹100 (20 points premium risk)
* **Lot Size**: 25
* **Calculation**:
  $$N = \frac{7500}{20 \times 25} = \frac{7500}{500} = 15 \text{ Lots}$$
* **Execution Size**: Buy **15 Lots** (375 quantities) of Nifty Options.
* **Total Premium Outlay**: $15 \times 25 \times 120 = ₹45,000$ (9% of total account capital utilized; rest remains in cash/liquid funds for margin protection).

---

### Scenario B: ₹20 Lakh (₹20,00,000) Account
A professional-grade retail account.
* **Account Equity ($AE$)**: ₹20,00,000
* **Risk per Trade ($TR\%$)**: 1% (Ultra-safe)
* **INR Risk Amount ($R$)**: $₹20,00,000 \times 0.01 = ₹20,000$
* **Option Entry Premium**: ₹150 (ATM Call)
* **Option Stop-Loss Premium**: ₹115 (35 points premium risk due to wider structural stop in negative gamma regime)
* **Lot Size**: 25
* **Calculation**:
  $$N = \frac{20000}{35 \times 25} = \frac{20000}{875} = 22.85 \xrightarrow{\text{Round Down}} 22 \text{ Lots}$$
* **Execution Size**: Buy **22 Lots** (550 quantities) of Nifty Options.
* **Total Premium Outlay**: $22 \times 25 \times 150 = ₹82,500$ (4.1% of capital utilized).

---

## 10. Common Failure Modes & How the Checklist Filters Them

| Failure Mode | Psychological Trigger | Mechanics of Failure | How the Checklist Prevents It |
| :--- | :--- | :--- | :--- |
| **Buying the Tops/Bottoms of Ranges** | FOMO (Fear of Missing Out) | Price shoots up, trader buys calls right at a major Positive GEX strike (Call Wall) thinking it will fly, only for dealers to suppress volatility and reverse the price. | **Checklist Rule "Location & Structure"**: Demands either a consolidation *before* the GEX strike, or a *successful retest* of the broken strike. You cannot buy into the wall without a structure. |
| **Intraday Chop Death (Theta Bleed)** | Overtrading | Flat, overlapping EMAs indicating a range-bound market. The trader takes repeated long/short trades, bleeding capital to option premium decay. | **Checklist Rule "EMA Stack Alignment"**: Prohibits any execution when EMAs are tangled, flat, or mismatched across timeframes. |
| **Over-leveraging on Expiry Day** | Greed / "Hero-to-Zero" mindset | Trader buys cheap deep OTM options on Thursday afternoon hoping for a massive spike, losing 100% of the premium. | **Checklist Rule "Contract Selection"**: Forces ATM/1-strike ITM contracts, and directs the trader to next-week contracts on Wednesday/Thursday, filtering out zero-value lottery ticket trades. |
| **Catching a Falling Knife** | "Value" Bias | Index is crashing; trader tries to buy Calls at a Put Wall because it "must bounce." Put Wall breaks, dealers liquidate futures to hedge, and price collapses further. | **Checklist Rule "Trend Alignment"**: Forces the trade direction to align with the EMA stack. If the EMAs are stacked bearishly, you are strictly prohibited from buying Calls, regardless of how strong a support looks. |

---

## 11. Historical Backtesting Guidelines

To validate and fine-tune this strategy on historical Nifty 50 data, the backtesting engine must incorporate both price-action data and option-chain analytics.

### Required Data Fields for Backtesting:
1. **Nifty 50 Spot 1-Minute and 5-Minute OHLCV**: Necessary to construct the 9, 21, and 50 EMAs, detect breakout structures, and measure intraday volume.
2. **Historical Option Chain (EOD or Intraday snapshots at 15-minute intervals)**:
   * **Strike Price**: Coverage from $\pm 500$ points of spot.
   * **Open Interest (OI) & Change in OI ($\Delta$OI)** for both Calls and Puts.
   * **Implied Volatility (IV)**: Needed to calculate correct theoretical Gamma values.
3. **Calculated GEX Field**: A custom column computed at each interval representing net gamma per strike to locate the GEX walls and Zero Gamma pivots historically.

### Backtesting Protocol Steps:
1. **Regime Tagging**: At 09:30 IST of every historical day, tag the day as **Net Positive** or **Net Negative** based on whether the opening spot price is above or below the strike with the highest net GEX / Max Pain.
2. **Filter Application**: Write an algorithm to identify periods where 5-min and 15-min EMAs are aligned. Reject all bars where they are crossed.
3. **GEX Strike Proximity Trigger**: Flag timestamps where the spot price is within 0.1% of a major GEX strike.
4. **Volume Filter**: Code a condition that requires the volume of the breakout bar to be at least $1.5\text{x}$ the rolling 10-period volume SMA.
5. **Execution Simulation**: Model premium performance using ATM/1-strike ITM option contracts, accounting for historical bid-ask spreads (slippage simulation) of at least 0.50 points per contract.
6. **Risk Rule Simulation**: Implement a hard stop-loss based on the corresponding index swing low and a time stop of 30 minutes.

---
*End of Playbook.*
*Remember: The market does not care about your opinion. It only cares about dealer inventory and liquidity.*
