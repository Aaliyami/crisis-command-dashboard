import React from 'react';
import { Satellite, Zap, BatteryCharging, Radio, ShieldAlert, Cpu, Activity, AlertOctagon } from 'lucide-react';

export default function Sidebar({ 
  drones, 
  satLinkConnected, 
  telemetryData,
  onDeployDrones,
  onEmergencyBeacon
}) {
  // Calculate average swarm battery
  const avgBattery = drones.length > 0 
    ? Math.round(drones.reduce((acc, d) => acc + d.battery, 0) / drones.length)
    : 0;

  return (
    <aside className="w-80 bg-slate-950/80 border-r border-slate-800 flex flex-col h-full overflow-y-auto font-mono z-20 tactical-grid">
      {/* Sidebar Header */}
      <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="text-xs font-bold tracking-wider text-slate-200 uppercase">SYSTEM TELEMETRY</span>
        </div>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
          LIVE FEED
        </span>
      </div>

      <div className="p-3 space-y-4 flex-1">
        {/* 1. SATELLITE LINK MODULE */}
        <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800 hover:border-cyan-500/40 transition-all tactical-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <Satellite className={`w-4 h-4 ${satLinkConnected ? 'text-cyan-400 animate-spin-slow' : 'text-amber-500'}`} />
              <h3 className="text-xs font-bold text-slate-200">LEO SATELLITE MESH</h3>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${satLinkConnected ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-amber-950 text-amber-400 border border-amber-800'}`}>
              {satLinkConnected ? 'CONNECTED' : 'DEGRADED'}
            </span>
          </div>

          <div className="space-y-2 text-[11px]">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Signal Stability</span>
                <span className="text-cyan-300 font-bold">{satLinkConnected ? '99.4%' : '64.2%'}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${satLinkConnected ? 'bg-cyan-400 shadow-[0_0_8px_#00f0ff]' : 'bg-amber-500'}`}
                  style={{ width: satLinkConnected ? '99.4%' : '64.2%' }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">LATENCY</span>
                <span className="text-xs font-bold text-slate-200">{telemetryData.satelliteLatencyMs || 19} ms</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">ORBIT AZIMUTH</span>
                <span className="text-xs font-bold text-slate-200">142° / Ku-Band</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. DRONE SWARM BATTERY & FLEET HEALTH */}
        <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800 hover:border-cyan-500/40 transition-all tactical-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <BatteryCharging className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-200">DRONE SWARM FLEET</h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400">
              {drones.length} UNITS ACTIVE
            </span>
          </div>

          {/* Average Battery Meter */}
          <div className="mb-3">
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Avg Swarm Charge</span>
              <span className={`font-bold ${avgBattery > 50 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {avgBattery}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${avgBattery > 50 ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-amber-400'}`}
                style={{ width: `${avgBattery}%` }}
              ></div>
            </div>
          </div>

          {/* Drone Unit List */}
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {drones.map((drone) => (
              <div key={drone.id} className="bg-slate-950 p-2 rounded border border-slate-800/80 flex items-center justify-between text-[11px]">
                <div className="flex items-center space-x-2">
                  <span className={`w-2 h-2 rounded-full ${drone.activeMesh ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'}`}></span>
                  <div>
                    <div className="font-bold text-slate-200">{drone.name}</div>
                    <div className="text-[9px] text-slate-500">{drone.status} • Mesh {drone.wifiBubbleRadiusMeters}m</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`font-bold ${drone.battery > 70 ? 'text-emerald-400' : drone.battery > 40 ? 'text-amber-400' : 'text-red-400'}`}>
                    {drone.battery}%
                  </span>
                  <div className="text-[9px] text-slate-400">{drone.kineticHarvesterOutput}</div>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={onDeployDrones}
            className="w-full mt-3 py-2 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold flex items-center justify-center space-x-2 shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all"
          >
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>DEPLOY DRONE SWARM (WI-FI BUBBLE)</span>
          </button>
        </div>

        {/* 3. KINETIC ENERGY LEVELS */}
        <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800 hover:border-cyan-500/40 transition-all tactical-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold text-slate-200">KINETIC ENERGY HARVEST</h3>
            </div>
            <span className="text-[10px] font-bold text-amber-400">
              {telemetryData.kineticEnergyKw || '44.6'} kW
            </span>
          </div>

          <div className="space-y-2 text-[11px]">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Capacitor Grid Storage</span>
                <span className="text-amber-300 font-bold">88.2%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-400 shadow-[0_0_8px_#f59e0b] transition-all duration-500"
                  style={{ width: '88.2%' }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">PIEZO OUTPUT</span>
                <span className="text-xs font-bold text-amber-400">18.4 kW</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">RESERVE CELL</span>
                <span className="text-xs font-bold text-emerald-400">FULL (26.2 kW)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. EMERGENCY OVERRIDE & FLARE */}
        <div className="bg-slate-950/90 rounded-lg p-3 border border-red-900/50 tactical-border-danger">
          <div className="flex items-center space-x-2 mb-2 text-red-400">
            <AlertOctagon className="w-4 h-4 animate-pulse" />
            <h3 className="text-xs font-bold tracking-wider">BEACON OVERRIDE</h3>
          </div>
          <p className="text-[10px] text-slate-400 mb-2 leading-relaxed">
            Broadcast distress pulse across all RF & optical acoustic spectrums.
          </p>
          <button
            onClick={onEmergencyBeacon}
            className="w-full py-2 rounded bg-gradient-to-r from-red-950 to-red-900 hover:from-red-900 hover:to-red-800 border border-red-500/60 text-red-200 text-xs font-bold flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all"
          >
            <ShieldAlert className="w-4 h-4 text-red-400 animate-ping" />
            <span>EMERGENCY BEACON DISPATCH</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
