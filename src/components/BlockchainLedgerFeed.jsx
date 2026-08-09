import React, { useState } from 'react';
import { Database, Volume2, ShieldCheck, Activity, ChevronUp, ChevronDown, Cpu, Box, Radio } from 'lucide-react';

export default function BlockchainLedgerFeed({
  blockchainLedger,
  acousticAlerts
}) {
  const [activeTab, setActiveTab] = useState('blockchain'); // 'blockchain' or 'acoustic'
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <footer className="bg-slate-950/90 border-t border-slate-800 font-mono z-30 select-none backdrop-blur-md">
      {/* Top Header Controls Bar */}
      <div className="h-10 px-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-3">
          {/* Tab 1: Blockchain Ledger */}
          <button
            onClick={() => setActiveTab('blockchain')}
            className={`flex items-center space-x-2 px-3 py-1 rounded font-bold transition-all ${
              activeTab === 'blockchain'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>IMMUTABLE AID LEDGER ({blockchainLedger.length})</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </button>

          {/* Tab 2: Acoustic Fingerprinting */}
          <button
            onClick={() => setActiveTab('acoustic')}
            className={`flex items-center space-x-2 px-3 py-1 rounded font-bold transition-all ${
              activeTab === 'acoustic'
                ? 'bg-amber-950 text-amber-300 border border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>ACOUSTIC FINGERPRINTING ALERTS ({acousticAlerts.length})</span>
          </button>
        </div>

        {/* Expand / Collapse Control */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center space-x-1 text-slate-400 hover:text-cyan-300 transition-colors"
        >
          <span>{isExpanded ? 'MINIMIZE FEED' : 'EXPAND FULL FEED'}</span>
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Feed Ticker Grid */}
      <div className={`transition-all duration-300 overflow-x-auto ${isExpanded ? 'h-48 overflow-y-auto' : 'h-14'} p-2 bg-slate-950/80`}>
        {activeTab === 'blockchain' ? (
          /* Blockchain Ledger Stream */
          <div className="flex items-center space-x-3 min-w-max">
            {blockchainLedger.map((tx, idx) => (
              <div
                key={idx}
                className="bg-slate-900 p-2 rounded-lg border border-slate-800 hover:border-cyan-500/50 transition-all text-xs space-y-1 w-80 flex-shrink-0 tactical-border"
              >
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold text-cyan-400">{tx.txHash}</span>
                  <span className="text-emerald-400 font-bold px-1 bg-emerald-950 rounded border border-emerald-800">
                    BLK #{tx.blockHeight}
                  </span>
                </div>

                <div className="text-slate-200 font-bold text-[11px] truncate flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-amber-400" />
                  <span>{tx.item}</span>
                </div>

                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Target: <b className="text-slate-300">{tx.recipient}</b></span>
                  <span className="text-cyan-300">{tx.validator}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Acoustic Fingerprinting Alerts Stream */
          <div className="flex items-center space-x-3 min-w-max">
            {acousticAlerts.map((ac, idx) => (
              <div
                key={idx}
                className="bg-slate-900 p-2 rounded-lg border border-red-900/60 hover:border-red-500/50 transition-all text-xs space-y-1 w-80 flex-shrink-0 tactical-border-danger"
              >
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold text-red-400 flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-red-400 animate-ping" />
                    {ac.id}
                  </span>
                  <span className="text-amber-400 font-bold px-1 bg-amber-950 rounded border border-amber-800">
                    {ac.decibels} dB | {ac.frequencyHz} Hz
                  </span>
                </div>

                <div className="text-slate-200 font-bold text-[11px] truncate">
                  {ac.impactType}
                </div>

                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Sector: <b className="text-slate-300">{ac.sector}</b></span>
                  <span className="text-emerald-400 font-bold">CONF: {(ac.confidenceScore * 100).toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
}
