import React, { useState, useEffect } from 'react';
import { Shield, Radio, AlertTriangle, Activity, Lock, Unlock, RefreshCw, Eye, FileText, Volume2, VolumeX } from 'lucide-react';

export default function Header({ 
  systemLockdown, 
  setSystemLockdown, 
  onOpenARHUD, 
  onOpenProofOfLife,
  satLinkConnected,
  pqcActive
}) {
  const [time, setTime] = useState(new Date().toUTCString());
  const [audioMuted, setAudioMuted] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toUTCString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 bg-slate-950/90 border-b border-cyan-500/30 px-4 flex items-center justify-between backdrop-blur-md z-30 select-none">
      {/* Brand & Tactical Title */}
      <div className="flex items-center space-x-3">
        <div className="relative flex items-center justify-center">
          <div className={`w-10 h-10 rounded-lg bg-cyan-950 border ${systemLockdown ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.4)]'} flex items-center justify-center transition-all`}>
            <Shield className={`w-6 h-6 ${systemLockdown ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`} />
          </div>
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
          </span>
        </div>

        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-black tracking-widest text-white uppercase font-mono">
              AEGIS<span className="text-cyan-400">-LINK</span>
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider font-mono rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
              v4.9 DISASTER OPS
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono flex items-center space-x-2">
            <span>DEFENSE SECTOR GRID 09-WEST</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              TACTICAL NETWORK ONLINE
            </span>
          </p>
        </div>
      </div>

      {/* Center Telemetry Pill Badges */}
      <div className="hidden lg:flex items-center space-x-3">
        <div className="px-3 py-1.5 rounded bg-slate-900/80 border border-slate-800 flex items-center space-x-2 text-xs font-mono">
          <Radio className={`w-4 h-4 ${satLinkConnected ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
          <span className="text-slate-300">LEO MESH:</span>
          <span className={satLinkConnected ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
            {satLinkConnected ? 'SYNCED (19ms)' : 'DEGRADED'}
          </span>
        </div>

        <div className="px-3 py-1.5 rounded bg-slate-900/80 border border-slate-800 flex items-center space-x-2 text-xs font-mono">
          <Lock className={`w-4 h-4 ${pqcActive ? 'text-cyan-400' : 'text-slate-500'}`} />
          <span className="text-slate-300">SECURITY:</span>
          <span className={pqcActive ? 'text-cyan-400 font-bold' : 'text-slate-400'}>
            {pqcActive ? 'KYBER-1024 PQC' : 'STANDARD AES-256'}
          </span>
        </div>

        <div className="px-3 py-1.5 rounded bg-slate-900/80 border border-slate-800 flex items-center space-x-2 text-xs font-mono text-cyan-300">
          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>UTC: {time.substring(17, 25)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onOpenARHUD}
          className="px-3 py-1.5 rounded bg-gradient-to-r from-emerald-950 to-teal-900 border border-emerald-500/50 hover:border-emerald-400 text-emerald-300 text-xs font-mono font-bold flex items-center space-x-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)] transition-all"
        >
          <Eye className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="hidden sm:inline">AR HUD</span>
        </button>

        <button
          onClick={onOpenProofOfLife}
          className="px-3 py-1.5 rounded bg-gradient-to-r from-cyan-950 to-blue-900 border border-cyan-500/50 hover:border-cyan-400 text-cyan-300 text-xs font-mono font-bold flex items-center space-x-1.5 shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all"
        >
          <FileText className="w-4 h-4 text-cyan-400" />
          <span className="hidden sm:inline">PROOF OF LIFE</span>
        </button>

        <button
          onClick={() => setAudioMuted(!audioMuted)}
          className="p-1.5 rounded bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 transition-colors"
          title={audioMuted ? "Unmute Audio Feedback" : "Mute Audio Feedback"}
        >
          {audioMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
        </button>

        <button
          onClick={() => setSystemLockdown(!systemLockdown)}
          className={`px-3 py-1.5 rounded text-xs font-mono font-bold flex items-center space-x-1.5 border transition-all ${
            systemLockdown
              ? 'bg-red-950/90 border-red-500 text-red-300 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]'
              : 'bg-slate-900 border-slate-700 hover:border-red-500/50 text-slate-300 hover:text-red-400'
          }`}
        >
          {systemLockdown ? <Lock className="w-4 h-4 text-red-400" /> : <Unlock className="w-4 h-4 text-slate-400" />}
          <span>{systemLockdown ? 'LOCKDOWN ACTIVE' : 'LOCKDOWN'}</span>
        </button>
      </div>
    </header>
  );
}
