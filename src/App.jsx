import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import GlobalCrisisMap from './components/GlobalCrisisMap';
import ActiveModulesPanel from './components/ActiveModulesPanel';
import BlockchainLedgerFeed from './components/BlockchainLedgerFeed';
import ARHUDModal from './components/ARHUDModal';
import ProofOfLifeModal from './components/ProofOfLifeModal';
import { INITIAL_DRONES, INITIAL_VICTIMS, SAFE_ZONES } from './data/mockData';
import { CheckCircle2, AlertTriangle, Radio, Navigation, Volume2 } from 'lucide-react';

export default function App() {
  // Main Telemetry & State
  const [drones, setDrones] = useState(INITIAL_DRONES);
  const [victims, setVictims] = useState(INITIAL_VICTIMS);
  const [safeZones, setSafeZones] = useState(SAFE_ZONES);
  const [selectedVictim, setSelectedVictim] = useState(null);
  const [activeRoute, setActiveRoute] = useState(null);

  // Active Module Toggles
  const [satMeshActive, setSatMeshActive] = useState(true);
  const [semanticCompressActive, setSemanticCompressActive] = useState(true);
  const [pqcActive, setPqcActive] = useState(true);

  // System Lockdown State
  const [systemLockdown, setSystemLockdown] = useState(false);

  // Modals
  const [isARHUDOpen, setIsARHUDOpen] = useState(false);
  const [isProofOfLifeOpen, setIsProofOfLifeOpen] = useState(false);

  // Live Streamed Feeds
  const [telemetryData, setTelemetryData] = useState({ satelliteLatencyMs: 19, kineticEnergyKw: '44.6' });
  const [acousticAlerts, setAcousticAlerts] = useState([
    {
      id: 'AC-1049',
      timestamp: new Date().toISOString(),
      sector: 'Sector 4 - South Pier',
      impactType: 'Reinforced Concrete Shearing',
      decibels: 114,
      frequencyHz: 420,
      confidenceScore: 0.96,
      lat: 37.7725,
      lng: -122.4180
    }
  ]);
  const [blockchainLedger, setBlockchainLedger] = useState([
    {
      txHash: '0x9d4a...81f3',
      blockHeight: 1489201,
      timestamp: new Date().toISOString(),
      type: 'AID_DELIVERY',
      item: 'Medical Plasma & Hemostat Kit',
      recipient: 'Drone Aegis-3 -> POL-9102',
      validator: 'Node-US-West-4 (PQC Verified)',
      status: 'Confirmed'
    }
  ]);

  // Toast Alerts State
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (title, message, type = 'info') => {
    setToastMessage({ title, message, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Subscribe to Express SSE Backend Stream
  useEffect(() => {
    const eventSource = new EventSource('/api/stream');

    eventSource.addEventListener('telemetry_tick', (e) => {
      const data = JSON.parse(e.data);
      setTelemetryData(prev => ({ ...prev, ...data }));
    });

    eventSource.addEventListener('acoustic_alert', (e) => {
      const alert = JSON.parse(e.data);
      setAcousticAlerts(prev => [alert, ...prev.slice(0, 15)]);
    });

    eventSource.addEventListener('blockchain_tx', (e) => {
      const tx = JSON.parse(e.data);
      setBlockchainLedger(prev => [tx, ...prev.slice(0, 15)]);
    });

    return () => {
      eventSource.close();
    };
  }, []);

  // Also fetch proof of life victims periodically from backend API
  const refreshVictimsFromAPI = async () => {
    try {
      const res = await fetch('/api/proof-of-life');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        // Merge API victims with initial victims
        const apiVictims = data.data.map(item => ({
          id: item.id,
          name: item.victimName,
          lat: item.coordinates.lat,
          lng: item.coordinates.lng,
          heatPulseIndex: item.triageCategory === 'Red' ? 0.98 : 0.82,
          triageCategory: item.triageCategory,
          vitalStatus: item.vitalStatus,
          heartRate: item.heartRate,
          spO2: item.spO2,
          depthUnderDebrisMeters: 1.2,
          sector: item.sector,
          notes: item.notes
        }));
        setVictims(apiVictims);
      }
    } catch (err) {
      console.warn('API refresh silent fail:', err);
    }
  };

  useEffect(() => {
    refreshVictimsFromAPI();
  }, []);

  // 1. Core Feature: 'Deploy Drone Swarm' Button
  const handleDeployDrones = () => {
    // Animate drones moving to form optimized Wi-Fi coverage mesh over victims
    const updatedDrones = drones.map((drone, idx) => {
      // Reposition drone closer to victim heat clusters
      const targetVictim = victims[idx % victims.length];
      const offsetLat = (Math.random() - 0.5) * 0.002;
      const offsetLng = (Math.random() - 0.5) * 0.002;

      return {
        ...drone,
        lat: targetVictim.lat + offsetLat,
        lng: targetVictim.lng + offsetLng,
        status: 'WI-FI BUBBLE ACTIVE',
        activeMesh: true,
        wifiBubbleRadiusMeters: 650,
        battery: Math.max(30, drone.battery - 2)
      };
    });

    setDrones(updatedDrones);
    showToast(
      'DRONE SWARM DEPLOYED',
      'Autonomous units repositioned. 5G Emergency Wi-Fi Bubble active across Sector 4 & 7.',
      'success'
    );
  };

  // 2. Core Feature: 'Generate Triage Route' Button
  const handleGenerateTriageRoute = async (targetVictim) => {
    const victim = targetVictim || victims[0];
    const safeZone = safeZones[0];

    try {
      const res = await fetch('/api/triage-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          victimCoords: { lat: victim.lat, lng: victim.lng },
          safeZoneCoords: { lat: safeZone.lat, lng: safeZone.lng }
        })
      });
      const data = await res.json();
      if (data.success) {
        setActiveRoute(data.route.waypoints ? data.route : data.route);
        setSelectedVictim(victim);
        showToast(
          'TRIAGE ROUTE CALCULATED',
          `Evacuation path generated for ${victim.name} (${data.route.totalDistanceMeters}m distance, ${data.route.estimatedTimeMinutes} min transit).`,
          'amber'
        );
      }
    } catch (err) {
      // Fallback route calculation
      const path = [
        { lat: victim.lat, lng: victim.lng, elevationMeters: 14, waypointName: 'Pick point' },
        { lat: (victim.lat + safeZone.lat)/2 + 0.002, lng: (victim.lng + safeZone.lng)/2 - 0.002, elevationMeters: 22, waypointName: 'Midpoint' },
        { lat: safeZone.lat, lng: safeZone.lng, elevationMeters: 8, waypointName: 'Safe Zone Evac Center' }
      ];
      setActiveRoute({
        totalDistanceMeters: 2450,
        estimatedTimeMinutes: 14,
        elevationGainMeters: 26,
        waypoints: path
      });
      showToast('TRIAGE ROUTE CALCULATED', `Path generated for ${victim.name}`, 'amber');
    }
  };

  // 3. Core Feature: 'Haptic Egress' Simulator
  const handleTriggerHaptic = () => {
    // 1) Trigger physical vibration API if browser supports
    if ('vibrate' in navigator) {
      // SOS Morse Pattern: 3 short, 3 long, 3 short
      navigator.vibrate([100, 100, 100, 100, 100, 300, 300, 100, 300, 100, 300, 300, 100, 100, 100, 100, 100]);
    }

    // 2) Synthesize Audio Beep Feedback using Web Audio API
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime); // 880Hz A5 note
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.8);
      }
    } catch (err) {
      // Audio context silenced or blocked by user gesture policy
    }

    showToast(
      'HAPTIC SOS PULSE DISPATCHED',
      'Tactical rhythmic vibration pattern & sound wave transmitted to local field egress receivers.',
      'amber'
    );
  };

  // Emergency Beacon Override Dispatch
  const handleEmergencyBeacon = () => {
    showToast(
      'EMERGENCY BEACON DISPATCHED',
      'High-decibel optical flare & RF spectrum emergency strobe active across all emergency channels.',
      'red'
    );
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 overflow-hidden text-slate-100 font-mono">
      {/* Top Header Navigation */}
      <Header
        systemLockdown={systemLockdown}
        setSystemLockdown={setSystemLockdown}
        onOpenARHUD={() => setIsARHUDOpen(true)}
        onOpenProofOfLife={() => setIsProofOfLifeOpen(true)}
        satLinkConnected={satMeshActive}
        pqcActive={pqcActive}
      />

      {/* Main Body Grid */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Telemetry Sidebar */}
        <Sidebar
          drones={drones}
          satLinkConnected={satMeshActive}
          telemetryData={telemetryData}
          onDeployDrones={handleDeployDrones}
          onEmergencyBeacon={handleEmergencyBeacon}
        />

        {/* Central Canvas: Interactive Global Crisis Map */}
        <GlobalCrisisMap
          victims={victims}
          drones={drones}
          safeZones={safeZones}
          activeRoute={activeRoute}
          onGenerateTriageRoute={handleGenerateTriageRoute}
          onDeployDrones={handleDeployDrones}
          selectedVictim={selectedVictim}
          setSelectedVictim={setSelectedVictim}
        />

        {/* Right Active Modules Panel */}
        <ActiveModulesPanel
          satMeshActive={satMeshActive}
          setSatMeshActive={setSatMeshActive}
          semanticCompressActive={semanticCompressActive}
          setSemanticCompressActive={setSemanticCompressActive}
          pqcActive={pqcActive}
          setPqcActive={setPqcActive}
          onOpenARHUD={() => setIsARHUDOpen(true)}
          onOpenProofOfLife={() => setIsProofOfLifeOpen(true)}
          onTriggerHaptic={handleTriggerHaptic}
        />
      </div>

      {/* Bottom Blockchain & Acoustic Ledger Feed */}
      <BlockchainLedgerFeed
        blockchainLedger={blockchainLedger}
        acousticAlerts={acousticAlerts}
      />

      {/* AR Night Vision / Thermal HUD Modal */}
      <ARHUDModal
        isOpen={isARHUDOpen}
        onClose={() => setIsARHUDOpen(false)}
      />

      {/* Proof of Life Database Modal */}
      <ProofOfLifeModal
        isOpen={isProofOfLifeOpen}
        onClose={() => setIsProofOfLifeOpen(false)}
        onRefreshData={refreshVictimsFromAPI}
      />

      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className={`fixed bottom-16 right-6 z-50 p-4 rounded-xl border backdrop-blur-md shadow-[0_0_25px_rgba(0,0,0,0.8)] max-w-md flex items-start space-x-3 transition-all animate-bounce ${
          toastMessage.type === 'success'
            ? 'bg-slate-950/95 border-emerald-500 text-emerald-300'
            : toastMessage.type === 'amber'
            ? 'bg-slate-950/95 border-amber-500 text-amber-300'
            : 'bg-slate-950/95 border-red-500 text-red-300'
        }`}>
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          ) : toastMessage.type === 'amber' ? (
            <Navigation className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          )}

          <div>
            <div className="font-bold text-xs uppercase tracking-wider">{toastMessage.title}</div>
            <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">{toastMessage.message}</div>
          </div>
        </div>
      )}
    </div>
  );
}
