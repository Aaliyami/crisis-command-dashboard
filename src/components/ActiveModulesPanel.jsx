import React, { useState } from 'react';
import { 
  Radio, 
  Cpu, 
  Lock, 
  Send, 
  Vibrate, 
  Eye, 
  FileText, 
  CheckCircle2, 
  Zap, 
  Sliders, 
  Share2, 
  Binary,
  Layers
} from 'lucide-react';

export default function ActiveModulesPanel({
  satMeshActive,
  setSatMeshActive,
  semanticCompressActive,
  setSemanticCompressActive,
  pqcActive,
  setPqcActive,
  onOpenARHUD,
  onOpenProofOfLife,
  onTriggerHaptic
}) {
  // Semantic Compression Tool State
  const [damageInput, setDamageInput] = useState(
    'Bridge collapsed near Sector 4 logistics hub. 3 victims trapped under reinforced concrete span. Severe arterial bleeding on victim POL-9102. High water levels rising.'
  );
  const [compressedPacket, setCompressedPacket] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [packetSent, setPacketSent] = useState(false);

  // Haptic simulator pulse visual trigger
  const [isVibrating, setIsVibrating] = useState(false);

  // Handle Semantic Compression POST call
  const handleCompress = async () => {
    if (!damageInput.trim()) return;
    setIsCompressing(true);
    setPacketSent(false);

    try {
      const response = await fetch('/api/semantic-compress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ damageDescription: damageInput })
      });
      const data = await response.json();
      if (data.success) {
        setCompressedPacket(data.packet);
      }
    } catch (err) {
      // Fallback local compression simulation if server unreachable
      const rawBytes = new Blob([damageInput]).size;
      const compBytes = Math.max(96, Math.floor(rawBytes * 0.07));
      setCompressedPacket({
        packetId: `PKT-${Math.floor(100000 + Math.random() * 900000)}`,
        timestamp: new Date().toISOString(),
        tokens: damageInput.toLowerCase().match(/\b(bridge|collapsed|victims|bleeding|water)\b/g) || ['hazard'],
        severityVector: 'SEV_CRITICAL_1',
        byteSizeOriginal: rawBytes,
        byteSizeCompressed: compBytes,
        compressionRatio: `${((1 - (compBytes / rawBytes)) * 100).toFixed(1)}%`,
        binaryPreview: '0x7E 4F 01 FC A9 4B SEV1 7F',
        status: 'READY_FOR_LEO_UPLINK'
      });
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSendPacket = () => {
    setPacketSent(true);
    setTimeout(() => setPacketSent(false), 3000);
  };

  const triggerHapticSOS = () => {
    setIsVibrating(true);
    onTriggerHaptic();
    setTimeout(() => setIsVibrating(false), 2500);
  };

  return (
    <aside className="w-96 bg-slate-950/80 border-l border-slate-800 flex flex-col h-full overflow-y-auto font-mono z-20 tactical-grid">
      {/* Panel Header */}
      <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold tracking-wider text-slate-200 uppercase">ACTIVE MODULES & TOOLS</span>
        </div>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
          PQC CIPHER READY
        </span>
      </div>

      <div className="p-3 space-y-4 flex-1">
        {/* 1. MODULE TOGGLE SWITCHES */}
        <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800 space-y-3 tactical-border">
          <h3 className="text-xs font-bold text-slate-300 tracking-wider uppercase flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            CORE TRANSMISSION PROTOCOLS
          </h3>

          {/* Toggle 1: LEO Satellite Mesh */}
          <div className="flex items-center justify-between p-2 bg-slate-950 rounded border border-slate-800/80">
            <div className="flex items-center space-x-2.5">
              <Radio className={`w-4 h-4 ${satMeshActive ? 'text-cyan-400 animate-pulse' : 'text-slate-600'}`} />
              <div>
                <div className="text-xs font-bold text-slate-200">LEO Satellite Mesh</div>
                <div className="text-[10px] text-slate-500">Orbital relay beam steering</div>
              </div>
            </div>

            <button
              onClick={() => setSatMeshActive(!satMeshActive)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors relative ${satMeshActive ? 'bg-cyan-600' : 'bg-slate-800'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${satMeshActive ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Toggle 2: Semantic Compression */}
          <div className="flex items-center justify-between p-2 bg-slate-950 rounded border border-slate-800/80">
            <div className="flex items-center space-x-2.5">
              <Binary className={`w-4 h-4 ${semanticCompressActive ? 'text-emerald-400' : 'text-slate-600'}`} />
              <div>
                <div className="text-xs font-bold text-slate-200">Semantic Compression</div>
                <div className="text-[10px] text-slate-500">Sub-1KB concept vectorization</div>
              </div>
            </div>

            <button
              onClick={() => setSemanticCompressActive(!semanticCompressActive)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors relative ${semanticCompressActive ? 'bg-emerald-600' : 'bg-slate-800'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${semanticCompressActive ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Toggle 3: PQC Encryption */}
          <div className="flex items-center justify-between p-2 bg-slate-950 rounded border border-slate-800/80">
            <div className="flex items-center space-x-2.5">
              <Lock className={`w-4 h-4 ${pqcActive ? 'text-cyan-400' : 'text-slate-600'}`} />
              <div>
                <div className="text-xs font-bold text-slate-200">PQC Encryption</div>
                <div className="text-[10px] text-slate-500">Kyber-1024 & Dilithium signature</div>
              </div>
            </div>

            <button
              onClick={() => setPqcActive(!pqcActive)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors relative ${pqcActive ? 'bg-cyan-600' : 'bg-slate-800'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${pqcActive ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* 2. SEMANTIC COMPRESS TOOL */}
        <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800 space-y-2 tactical-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400">
              <Zap className="w-4 h-4" />
              <span>SEMANTIC COMPRESS TOOL</span>
            </div>
            <span className="text-[10px] text-slate-400">1KB CONCEPT PACKET</span>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed">
            Convert detailed tactical damage reports into ultra-dense 1KB tokenized vectors for low-bandwidth sat-uplink.
          </p>

          <textarea
            value={damageInput}
            onChange={(e) => setDamageInput(e.target.value)}
            rows={3}
            className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 font-mono focus:border-cyan-500 focus:outline-none resize-none"
            placeholder="Type damage report..."
          />

          <button
            onClick={handleCompress}
            disabled={isCompressing}
            className="w-full py-2 rounded bg-gradient-to-r from-emerald-950 to-teal-900 hover:from-emerald-900 hover:to-teal-800 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center justify-center space-x-2 shadow-[0_0_12px_rgba(16,185,129,0.2)] transition-all"
          >
            <Binary className="w-4 h-4 text-emerald-400" />
            <span>{isCompressing ? 'COMPRESSING CONCEPT PACKET...' : 'COMPRESS TO 1KB PACKET'}</span>
          </button>

          {/* Compressed Output Result Card */}
          {compressedPacket && (
            <div className="bg-slate-950 p-2.5 rounded border border-emerald-500/40 text-[11px] space-y-1.5 animate-fade-in">
              <div className="flex justify-between items-center text-emerald-400 font-bold border-b border-slate-800 pb-1">
                <span>{compressedPacket.packetId}</span>
                <span className="text-[10px] px-1 bg-emerald-950 border border-emerald-700 rounded">
                  {compressedPacket.compressionRatio} REDUCTION
                </span>
              </div>

              <div className="flex justify-between text-slate-400">
                <span>Original Size: <b className="text-slate-200">{compressedPacket.byteSizeOriginal} bytes</b></span>
                <span>Packet Size: <b className="text-emerald-400">{compressedPacket.byteSizeCompressed} bytes</b></span>
              </div>

              <div className="bg-slate-900 p-1.5 rounded border border-slate-800 text-[10px] text-cyan-300 overflow-x-auto">
                <div>Vector Tokens: {JSON.stringify(compressedPacket.tokens)}</div>
                <div className="text-slate-400 mt-1 font-mono">HexStream: {compressedPacket.binaryPreview}</div>
              </div>

              <button
                onClick={handleSendPacket}
                className="w-full mt-1 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 text-xs font-bold flex items-center justify-center space-x-1.5"
              >
                {packetSent ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">TRANSMITTED TO LEO SATELLITE!</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-cyan-400" />
                    <span>BROADCAST CONCEPT PACKET</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* 3. HAPTIC EGRESS SIMULATOR */}
        <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800 space-y-2 tactical-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-bold text-amber-400">
              <Vibrate className={`w-4 h-4 ${isVibrating ? 'animate-bounce text-amber-300' : ''}`} />
              <span>HAPTIC EGRESS SIMULATOR</span>
            </div>
            <span className="text-[10px] text-slate-400">MORSE SOS PULSE</span>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed">
            Uses Web Vibration API to emit rhythmic acoustic & tactile SOS pulses for visually/auditory impaired field personnel.
          </p>

          <button
            onClick={triggerHapticSOS}
            className={`w-full py-2.5 rounded text-xs font-bold flex items-center justify-center space-x-2 border transition-all ${
              isVibrating
                ? 'bg-amber-500 text-slate-950 border-amber-300 animate-pulse shadow-[0_0_20px_rgba(245,158,11,0.6)]'
                : 'bg-slate-950 hover:bg-amber-950 border-amber-500/50 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
            }`}
          >
            <Vibrate className="w-4 h-4" />
            <span>{isVibrating ? 'TRANSMITTING SOS RHYTHMIC PULSE...' : 'EMIT RHYTHMIC SOS HAPTIC PULSE'}</span>
          </button>
        </div>

        {/* 4. AR HUD LAUNCHER BUTTON */}
        <button
          onClick={onOpenARHUD}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-teal-950 via-cyan-950 to-slate-900 border border-cyan-500/50 hover:border-cyan-400 text-cyan-200 text-xs font-bold flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(0,240,255,0.25)] transition-all tactical-border"
        >
          <Eye className="w-5 h-5 text-cyan-400 animate-pulse" />
          <span>LAUNCH AR INFRARED HUD OVERLAY</span>
        </button>

        {/* 5. PROOF OF LIFE LOGGING MODAL BUTTON */}
        <button
          onClick={onOpenProofOfLife}
          className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center space-x-2 transition-all"
        >
          <FileText className="w-4 h-4 text-cyan-400" />
          <span>VIEW / REGISTER PROOF-OF-LIFE RECORDS</span>
        </button>
      </div>
    </aside>
  );
}
