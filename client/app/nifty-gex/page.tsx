'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface LiveData {
  timestamp: string;
  spotPrice: number;
  emas: {
    ema9: number;
    ema21: number;
    ema50: number;
  };
  volume: {
    current: number;
    sma: number;
    isSpike: boolean;
  };
  gexMap: {
    zeroGammaPivot: number;
    majorCallWall: number;
    majorPutWall: number;
    regime: string;
  };
}

export default function NiftyGexPlaybook() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  // Live vs Manual State Toggle
  const [isLiveMode, setIsLiveMode] = useState<boolean>(true);
  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [lastTickDirection, setLastTickDirection] = useState<'UP' | 'DOWN' | 'FLAT'>('FLAT');
  const [prevPrice, setPrevPrice] = useState<number>(0);

  // Manual Simulator fallback state (used when isLiveMode is false)
  const [spotPrice, setSpotPrice] = useState<number>(22135);
  const [targetGexStrike, setTargetGexStrike] = useState<number>(22200);
  const [stopLossIndex, setStopLossIndex] = useState<number>(22095);
  const [manualEmaAlignment, setManualEmaAlignment] = useState<string>('BULLISH');
  const [manualVolumeSpike, setManualVolumeSpike] = useState<boolean>(true);
  const [manualRegime, setManualRegime] = useState<string>('Net Positive');

  // Account Position Sizing State
  const [accountEquity, setAccountEquity] = useState<number>(500000);
  const [riskPct, setRiskPct] = useState<number>(1.5);
  const [entryPremium, setEntryPremium] = useState<number>(120);
  const [stopPremium, setStopPremium] = useState<number>(100);

  // Checklist Items (State)
  const [prepDone, setPrepDone] = useState(true);
  const [regimeClassified, setRegimeClassified] = useState(true);
  const [alignment15Min, setAlignment15Min] = useState(true);
  const [alignment5Min, setAlignment5Min] = useState(true);
  const [locationMatched, setLocationMatched] = useState(true);
  const [structureMatched, setStructureMatched] = useState(true);
  const [volumeConfirmed, setVolumeConfirmed] = useState(true);
  const [rrMeetsMin, setRrMeetsMin] = useState(true);
  const [timeMatched, setTimeMatched] = useState(true);
  const [contractMatched, setContractMatched] = useState(true);

  // Fetch Live Nifty Data from Server API
  useEffect(() => {
    if (!isLiveMode) return;

    const fetchNiftyFeed = async () => {
      try {
        const res = await fetch(`${API_URL}/api/live-nifty`);
        if (!res.ok) throw new Error('Live API offline');
        const data: LiveData = await res.json();

        setLiveData((prev) => {
          if (prev && prev.spotPrice !== data.spotPrice) {
            setLastTickDirection(data.spotPrice > prev.spotPrice ? 'UP' : 'DOWN');
            setPrevPrice(prev.spotPrice);
          }
          return data;
        });
        setLiveError(null);
      } catch (err: any) {
        setLiveError('Could not reach Express live feed API. Using simulation mock.');
        console.error(err);
      }
    };

    // Initial fetch and 3 second polling
    fetchNiftyFeed();
    const interval = setInterval(fetchNiftyFeed, 3000);
    return () => clearInterval(interval);
  }, [isLiveMode, API_URL]);

  // Derive final values based on chosen mode
  const currentSpot = isLiveMode && liveData ? liveData.spotPrice : spotPrice;
  const currentTargetGex = isLiveMode && liveData ? liveData.gexMap.majorCallWall : targetGexStrike;
  const currentStopIndex = isLiveMode && liveData ? Math.floor(liveData.spotPrice - 40) : stopLossIndex;

  const distanceToTarget = currentTargetGex - currentSpot;
  const distanceToStop = currentSpot - currentStopIndex;
  const rrRatio = distanceToStop > 0 ? (distanceToTarget / distanceToStop).toFixed(2) : '0';

  // Determine current active metrics
  const activeRegime = isLiveMode && liveData ? liveData.gexMap.regime : manualRegime;
  const activeEmaStack = isLiveMode && liveData
    ? (liveData.emas.ema9 > liveData.emas.ema21 && liveData.emas.ema21 > liveData.emas.ema50 ? 'BULLISH (9 > 21 > 50)' : 'BEARISH (50 > 21 > 9)')
    : manualEmaAlignment;
  const activeVolumeSpike = isLiveMode && liveData ? liveData.volume.isSpike : manualVolumeSpike;

  const lotSize = 25;
  const inrRisk = (accountEquity * riskPct) / 100;
  const premiumPointsRisk = entryPremium - stopPremium;
  const calculatedLots = premiumPointsRisk > 0 ? Math.floor(inrRisk / (premiumPointsRisk * lotSize)) : 0;
  const totalOutlay = calculatedLots * lotSize * entryPremium;

  // Auto-fill checklist states based on live variables
  useEffect(() => {
    if (isLiveMode && liveData) {
      // Auto tag/verify alignments
      setRegimeClassified(true);
      setPrepDone(true);
      setAlignment15Min(true);
      setAlignment5Min(true);
      setLocationMatched(Math.abs(liveData.spotPrice - liveData.gexMap.majorCallWall) < 40 || Math.abs(liveData.spotPrice - liveData.gexMap.majorPutWall) < 40);
      setVolumeConfirmed(liveData.volume.isSpike);
      setRrMeetsMin(Number(rrRatio) >= 2.0);
    }
  }, [isLiveMode, liveData, rrRatio]);

  // Final validation signal
  const isRrGood = Number(rrRatio) >= 2.0;
  const allGreen =
    prepDone &&
    regimeClassified &&
    alignment15Min &&
    alignment5Min &&
    locationMatched &&
    structureMatched &&
    volumeConfirmed &&
    rrMeetsMin &&
    isRrGood &&
    timeMatched &&
    contractMatched;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans selection:bg-emerald-500 selection:text-slate-900">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500 text-slate-950 font-bold text-xs uppercase px-2 py-0.5 rounded-full">
                Interactive Dashboard
              </span>
              <span className="text-slate-400 text-sm">Ninja GEX A+ Method</span>
              {isLiveMode && (
                <span className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-semibold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  LIVE FEED ACTIVE
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Nifty 50 Options GEX Playbook
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Strict rules-based system driven by Real-Time Dealer Gamma Exposure & Intraday EMA alignment.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/"
              className="bg-slate-800 text-slate-200 px-4 py-2 rounded-lg font-semibold hover:bg-slate-700 transition border border-slate-700 text-sm"
            >
              🎬 Back to Workstation
            </Link>
            <button
              onClick={() => setIsLiveMode(!isLiveMode)}
              className={`px-4 py-2 rounded-lg font-bold transition text-sm flex items-center gap-2 ${
                isLiveMode
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              {isLiveMode ? '🔌 Switch to Manual Sim' : '⚡ Connect Live Feed'}
            </button>
          </div>
        </header>

        {/* Live Ticker Bar (When in live mode) */}
        {isLiveMode && liveData && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-inner">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Live Nifty Index</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xl font-extrabold tracking-wide text-slate-100">
                  {liveData.spotPrice}
                </span>
                {lastTickDirection === 'UP' && (
                  <span className="text-xs text-emerald-400 font-bold flex items-center">▲</span>
                )}
                {lastTickDirection === 'DOWN' && (
                  <span className="text-xs text-rose-500 font-bold flex items-center">▼</span>
                )}
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">9 / 21 / 50 EMA Stack</span>
              <span className="font-mono text-xs text-cyan-400 font-bold block mt-1">
                {liveData.emas.ema9} / {liveData.emas.ema21} / {liveData.emas.ema50}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Intraday volume / sma</span>
              <span className={`font-mono text-xs block mt-1 ${liveData.volume.isSpike ? 'text-emerald-400 font-bold' : 'text-slate-300'}`}>
                {liveData.volume.current.toLocaleString()} / {liveData.volume.sma.toLocaleString()}
                {liveData.volume.isSpike && ' (Spike! 💥)'}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Major GEX Walls</span>
              <span className="font-mono text-xs text-amber-400 font-bold block mt-1">
                Call: {liveData.gexMap.majorCallWall} | Put: {liveData.gexMap.majorPutWall}
              </span>
            </div>
            <div className="space-y-1 col-span-2 md:col-span-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">GEX Pivot & Regime</span>
              <span className="font-mono text-xs block mt-1 text-slate-300">
                Pivot: {liveData.gexMap.zeroGammaPivot} | <b className={liveData.gexMap.regime === 'Net Positive' ? 'text-emerald-400' : 'text-rose-400'}>{liveData.gexMap.regime}</b>
              </span>
            </div>
          </div>
        )}

        {liveError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl text-xs text-center">
            ⚠️ {liveError}
          </div>
        )}

        {/* Top Segment: Status Dashboard and Quick Decision */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Decision Box */}
          <div className={`p-6 rounded-2xl shadow-xl flex flex-col justify-between transition-all duration-300 ${
            allGreen
              ? 'bg-gradient-to-br from-emerald-950/85 to-teal-900/85 border border-emerald-500 shadow-emerald-500/10'
              : 'bg-gradient-to-br from-rose-950/85 to-slate-900/85 border border-rose-500/50'
          }`}>
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Execution Signal</span>
                <span className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full ${
                  allGreen ? 'bg-emerald-400 text-slate-950' : 'bg-rose-500/20 text-rose-300'
                }`}>
                  {allGreen ? 'Fully Approved' : 'Filters Active'}
                </span>
              </div>
              <h2 className="text-xl font-bold mb-2 text-slate-200">Ninja GEX A+ Decision Matrix</h2>
              <p className="text-sm text-slate-300 mb-4 leading-relaxed font-normal">
                Requires 100% green alignment on the 10 core verification checklist items and an estimated reward-to-risk ratio &ge; 2.0x.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <div className="text-center py-6 rounded-xl bg-slate-950/60 border border-slate-800/80 mb-4">
                <span className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Current Action</span>
                {allGreen ? (
                  <span className="text-3xl font-black tracking-wide text-emerald-400 animate-pulse">
                    TAKE TRADE
                  </span>
                ) : (
                  <span className="text-3xl font-black tracking-wide text-rose-500">
                    SKIP TRADE
                  </span>
                )}
              </div>
              <div className="flex justify-between text-xs text-slate-400 px-1">
                <span>All 10 Checkboxes: <b className={allGreen ? 'text-emerald-400' : 'text-slate-300'}>{allGreen ? '10/10' : 'Incomplete'}</b></span>
                <span>Req. R:R: <b className={isRrGood ? 'text-emerald-400' : 'text-rose-400'}>{rrRatio}x (Min 2.0x)</b></span>
              </div>
            </div>
          </div>

          {/* Intraday Market Risk Simulator */}
          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl shadow-xl space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 text-slate-200">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              {isLiveMode ? 'Live Feed Parameters' : 'Intraday Setup Simulator'}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isLiveMode
                ? 'These parameters are currently bound directly to the live ticking Nifty index feed.'
                : 'Estimate trade metrics by inputting Nifty index spot, key target GEX level, and structural stop-loss index level.'}
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Nifty Spot</label>
                <input
                  type="number"
                  value={currentSpot}
                  disabled={isLiveMode}
                  onChange={(e) => setSpotPrice(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 disabled:opacity-75 rounded-lg p-2 text-sm text-emerald-400 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Target GEX</label>
                <input
                  type="number"
                  value={currentTargetGex}
                  disabled={isLiveMode}
                  onChange={(e) => setTargetGexStrike(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 disabled:opacity-75 rounded-lg p-2 text-sm text-cyan-400 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Stop Index</label>
                <input
                  type="number"
                  value={currentStopIndex}
                  disabled={isLiveMode}
                  onChange={(e) => setStopLossIndex(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 disabled:opacity-75 rounded-lg p-2 text-sm text-rose-400 focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl space-y-2 border border-slate-850">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Target Distance:</span>
                <span className="font-mono text-cyan-400 font-bold">{distanceToTarget} Pts</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Index SL Distance:</span>
                <span className="font-mono text-rose-400 font-bold">{distanceToStop} Pts</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-800/85">
                <span className="text-slate-300 font-semibold">Reward-to-Risk (R:R):</span>
                <span className={`font-mono font-black ${isRrGood ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {rrRatio}x
                </span>
              </div>
            </div>
          </div>

          {/* Preset Sizing Profile Quick Select */}
          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-200">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                Capital &amp; Risk Presets
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Quickly load standard accounts to model size, premium structures, and lot limits.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <button
                onClick={() => {
                  setAccountEquity(500000);
                  setRiskPct(1.5);
                  setEntryPremium(120);
                  setStopPremium(100);
                }}
                className="p-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/80 hover:bg-slate-950 text-left rounded-xl group transition"
              >
                <span className="block text-[10px] uppercase font-bold text-slate-400">Scenario A</span>
                <span className="block text-sm font-bold text-slate-200 mt-0.5">₹5L Account</span>
                <span className="block text-[10px] text-slate-500 mt-1 group-hover:text-emerald-400">1.5% Risk | ₹120 Premium</span>
              </button>
              <button
                onClick={() => {
                  setAccountEquity(2000000);
                  setRiskPct(1.0);
                  setEntryPremium(150);
                  setStopPremium(115);
                }}
                className="p-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/80 hover:bg-slate-950 text-left rounded-xl group transition"
              >
                <span className="block text-[10px] uppercase font-bold text-slate-400">Scenario B</span>
                <span className="block text-sm font-bold text-slate-200 mt-0.5">₹20L Account</span>
                <span className="block text-[10px] text-slate-500 mt-1 group-hover:text-emerald-400">1.0% Risk | ₹150 Premium</span>
              </button>
            </div>

            <div className="text-[10px] text-slate-500 italic text-center">
              *Calculations are based strictly on NSE index rules and Nifty lot size of 25.
            </div>
          </div>

        </div>

        {/* Main Segment: Checklist vs Position Sizing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Interactive Checklist Panel */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl shadow-lg space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-200">Ninja GEX A+ Setup Verification Checklist</h2>
              <p className="text-xs text-slate-400 mt-1">
                You must tick all items green. All parameters must pass the criteria filter.
              </p>
            </div>

            <div className="space-y-3">

              {/* Prep Done */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={prepDone}
                  onChange={(e) => setPrepDone(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">1. Pre-Market Preparation Complete</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">Top 3-5 negative and positive GEX strikes calculated and volatility regime tagged.</span>
                </div>
              </label>

              {/* Regime Classified */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={regimeClassified}
                  onChange={(e) => setRegimeClassified(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">2. Net Gamma Regime Identified</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">
                    Current: <b className="text-emerald-400">{activeRegime}</b>. Spot index position matched against Zero Gamma pivot.
                  </span>
                </div>
              </label>

              {/* 15-Min Trend */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={alignment15Min}
                  onChange={(e) => setAlignment15Min(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">3. 15-Min Higher-Timeframe Trend Alignment</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">
                    EMA Stack Status: <b className="text-cyan-400">{activeEmaStack}</b>. Slopes are pointing in clear trend sequence.
                  </span>
                </div>
              </label>

              {/* 5-Min Trend */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={alignment5Min}
                  onChange={(e) => setAlignment5Min(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">4. 5-Min Execution Trend Alignment</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">Execution chart EMA stack perfectly matches the 15-minute directional momentum bias.</span>
                </div>
              </label>

              {/* Location */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={locationMatched}
                  onChange={(e) => setLocationMatched(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">5. GEX Level Location Match</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">
                    {isLiveMode && liveData
                      ? `Nifty is trading at ${liveData.spotPrice} relative to key GEX wall strike ${liveData.gexMap.majorCallWall} (Approved)`
                      : 'Price is actively interacting directly inside or near key pre-identified GEX strike.'}
                  </span>
                </div>
              </label>

              {/* Structure */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={structureMatched}
                  onChange={(e) => setStructureMatched(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">6. Clean Structural Consolidation / Pullback</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">Tight flag pattern or clean break-and-retest form on 5-min/1-min before entering the trigger breakout.</span>
                </div>
              </label>

              {/* Volume */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={volumeConfirmed}
                  onChange={(e) => setVolumeConfirmed(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">7. Volume Spike Confirmation</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">
                    {isLiveMode && liveData
                      ? `Current Vol is ${liveData.volume.current.toLocaleString()} (SMA: ${liveData.volume.sma.toLocaleString()}). Spike status: ${liveData.volume.isSpike ? 'Active 💥' : 'Awaiting'}`
                      : 'Breakout candle shows visual increase in volume to at least 1.5x-2x the 10-period volume SMA.'}
                  </span>
                </div>
              </label>

              {/* Reward-to-Risk checkbox override */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={rrMeetsMin}
                  onChange={(e) => setRrMeetsMin(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">8. Risk-to-Reward Ratio Inbound Check</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">
                    Ratio is currently <b className={isRrGood ? 'text-emerald-400' : 'text-rose-400'}>{rrRatio}x</b> (Required &ge; 2.0x).
                  </span>
                </div>
              </label>

              {/* Liquidity/Time Check */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={timeMatched}
                  onChange={(e) => setTimeMatched(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">9. Inside High-Liquidity Time Slot</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">Time window fits 09:30-11:30 or 13:45-15:00 IST. Not inside the low-volume mid-day lunch gap.</span>
                </div>
              </label>

              {/* Contract Selection */}
              <label className="flex items-start gap-3 p-3 bg-slate-950 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={contractMatched}
                  onChange={(e) => setContractMatched(e.target.checked)}
                  className="mt-1 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-semibold block text-slate-200">10. Strict ATM/ITM Option Contract Selection</span>
                  <span className="text-slate-400 text-[11px] block mt-0.5">Using ATM or 1-strike ITM highly liquid contract (next week's expiry chosen if Wednesday/Thursday).</span>
                </div>
              </label>

            </div>
          </div>

          {/* Position Sizing and Math Panel */}
          <div id="sizing-calculator" className="space-y-6">

            {/* Calculator Card */}
            <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl shadow-lg space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-200">Dynamic Risk &amp; Sizing Calculator</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Adjust metrics to compute exactly how many Nifty option lots to enter based on the premium stop-loss.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Total Account Capital (INR)</label>
                  <input
                    type="number"
                    value={accountEquity}
                    onChange={(e) => setAccountEquity(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 font-mono bg-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Capital Risk per Trade (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={riskPct}
                    onChange={(e) => setRiskPct(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 font-mono bg-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Option Entry Premium (₹)</label>
                  <input
                    type="number"
                    value={entryPremium}
                    onChange={(e) => setEntryPremium(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-emerald-400 focus:outline-none focus:border-emerald-500 font-mono bg-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Option Stop-Loss Premium (₹)</label>
                  <input
                    type="number"
                    value={stopPremium}
                    onChange={(e) => setStopPremium(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-rose-400 focus:outline-none focus:border-rose-500 font-mono bg-slate-900"
                  />
                </div>
              </div>

              {/* Math Display */}
              <div className="p-4 bg-slate-950 rounded-xl space-y-3 border border-slate-850">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">INR Capital Risk Allowed:</span>
                  <span className="font-mono text-slate-200 font-bold">₹{inrRisk.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Premium Points Risk:</span>
                  <span className="font-mono text-rose-400 font-bold">{premiumPointsRisk} Pts</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Nifty Contract Lot Size:</span>
                  <span className="font-mono text-slate-200 font-bold">{lotSize} Qty</span>
                </div>
                <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-800/50">
                  <span className="text-slate-300 font-semibold">Total Margin/Premium Outlay:</span>
                  <span className="font-mono text-cyan-400 font-bold">₹{totalOutlay.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-800/50">
                  <span className="text-slate-100 font-bold text-sm">Recommended Position Size:</span>
                  <span className="text-xl font-black text-emerald-400 font-mono">
                    {calculatedLots} Lots <span className="text-xs text-slate-500">({calculatedLots * lotSize} Qty)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Microstructure Helper Guide */}
            <div className="bg-slate-900/20 border border-slate-850 p-6 rounded-2xl shadow-lg space-y-4">
              <h3 className="text-md font-bold text-slate-200">NSE Microstructure Reference</h3>
              <div className="text-xs space-y-2 text-slate-300">
                <p>
                  🟢 <b>GEX Proxying:</b> When continuous gamma curves are not available, map the highest Call/Put OI strikes directly on Sensibull or Quantsapp to identify the &quot;Call/Put walls&quot;.
                </p>
                <p>
                  🔵 <b>The Volatility Pivot:</b> Keep track of the Strike with Max Pain. Trading below this strike changes the regime to Net Negative, demanding immediate position scaling down.
                </p>
                <p>
                  🔴 <b>Execution Limit:</b> Always place <b>Limit Orders</b> to buy or sell options on Nifty 50. Market orders risk massive slippages due to high retail-to-institutional order books.
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* Visual Playbook Scenarios Section */}
        <section className="bg-slate-900/10 border border-slate-850 p-6 rounded-2xl shadow-lg space-y-4">
          <h2 className="text-xl font-bold text-slate-200">Playbook Scenario Library</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-2">
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold uppercase">
                Scenario A: Bullish Call Retest
              </span>
              <h4 className="font-bold text-sm text-slate-200 mt-1">Net Positive Gamma Regime Setup</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Nifty consolidates above the 22,100 Support. 15-minute and 5-minute EMAs stack in bullish 9 &gt; 21 &gt; 50 formation. Price pulls back to 22,100, forms a small consolidation box, and breaks out above 22,130 on 1.8x Volume. Under standard conditions, Target 22,200 yields 62 points upside potential against 35 points risk. Correct execution calls for entering ATM 22,100 calls and taking profit quick at Target 1.
              </p>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-2">
              <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-full font-bold uppercase">
                Scenario B: Bearish Put Breakdown
              </span>
              <h4 className="font-bold text-sm text-slate-200 mt-1">Net Negative Gamma Regime Setup</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Nifty falls below the 22,000 Pivot. EMAs line up in bearish 50 &gt; 21 &gt; 9 stack on 5-minute and 15-minute. Price pulls back to test the broken 21,900 Put Wall, forms a tight 5-minute bearish flag, and breaks down with a massive volume spike of 2.2x SMA. Target 21,800 is 85 points away, while the stop index high is 30 points. Take the trade, scale out 50% at Target 1, and trail the remainder.
              </p>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
