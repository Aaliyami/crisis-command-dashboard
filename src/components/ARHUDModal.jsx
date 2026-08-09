import React, { useState, useEffect, useRef } from 'react';
import { X, Eye, Camera, Crosshair } from 'lucide-react';

export default function ARHUDModal({ isOpen, onClose }) {
  const videoRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null); // null | 'denied' | 'simulated'
  const [filterMode, setFilterMode] = useState('infrared');
  const [loading, setLoading] = useState(false);

  const startCamera = async () => {
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setCameraError(null);
    } catch (err) {
      // Permission denied or no camera
      setCameraError('denied');
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  // Clean up on close
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setCameraError(null);
      setCameraActive(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filterClass =
    filterMode === 'infrared' ? 'night-vision-green' :
    filterMode === 'thermal'  ? 'night-vision-thermal' :
    'night-vision-cyber';

  const isSimulated = cameraError === 'denied' || cameraError === 'simulated';

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col font-mono overflow-hidden">

      {/* ── Header ── */}
      <div className="shrink-0 h-14 bg-slate-950 border-b border-emerald-500/40 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3 text-emerald-400">
          <Eye className="w-5 h-5 animate-pulse" />
          <span className="text-sm font-bold tracking-widest">AR INFRARED / THERMAL TACTICAL HUD</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 font-bold">
            {cameraActive ? 'LIVE FEED' : isSimulated ? 'SIMULATED' : 'STANDBY'}
          </span>
        </div>

        {/* Filter buttons — only shown when feed is active */}
        {(cameraActive || isSimulated) && (
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded border border-slate-700 text-xs">
            {[['infrared','INFRARED NVG','emerald'], ['thermal','CYBER THERMAL','cyan'], ['cyber','PHOSPHOR CRT','purple']].map(([val, label, color]) => (
              <button
                key={val}
                onClick={() => setFilterMode(val)}
                className={`px-3 py-1 rounded font-bold transition-all ${
                  filterMode === val
                    ? `bg-${color}-950 text-${color}-300 border border-${color}-500`
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          {cameraActive && (
            <button
              onClick={stopCamera}
              className="px-3 py-1.5 rounded text-xs font-bold bg-red-950 text-red-300 border border-red-500 hover:bg-red-900 transition-all"
            >
              STOP CAMERA
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-red-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="relative flex-1 bg-slate-950 overflow-hidden">

        {/* State 1: Idle — show activate prompt */}
        {!cameraActive && !isSimulated && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950">
            <div className="text-center p-10 bg-slate-900 rounded-2xl border border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.15)] max-w-sm w-full mx-4">
              <div className="w-20 h-20 rounded-full bg-emerald-950 border-2 border-emerald-500 flex items-center justify-center mx-auto mb-5">
                <Camera className="w-10 h-10 text-emerald-400" />
              </div>
              <p className="text-emerald-300 font-bold text-base mb-1 tracking-wide">AR HUD — CAMERA OFFLINE</p>
              <p className="text-slate-400 text-xs mb-8 leading-relaxed">
                Activate your device camera to enable live infrared tactical overlay, or run in simulation mode.
              </p>
              <button
                onClick={startCamera}
                disabled={loading}
                className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] mb-3"
              >
                <Camera className="w-4 h-4" />
                {loading ? 'REQUESTING ACCESS...' : 'ACTIVATE CAMERA FEED'}
              </button>
              <button
                onClick={() => setCameraError('simulated')}
                className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold transition-all"
              >
                USE SIMULATED FEED INSTEAD
              </button>
            </div>
          </div>
        )}

        {/* State 2: Camera denied */}
        {cameraError === 'denied' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950">
            <div className="text-center p-8 bg-slate-900 rounded-2xl border border-red-500/40 max-w-sm w-full mx-4">
              <p className="text-red-400 font-bold text-sm mb-2">CAMERA ACCESS DENIED</p>
              <p className="text-slate-400 text-xs mb-6 leading-relaxed">
                Your browser blocked camera access. Check your browser's address bar for the camera icon and allow access, then try again.
              </p>
              <button
                onClick={startCamera}
                className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold mb-2 transition-all"
              >
                TRY AGAIN
              </button>
              <button
                onClick={() => setCameraError('simulated')}
                className="w-full py-2.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-600 text-emerald-300 text-xs font-bold transition-all"
              >
                USE SIMULATED FEED
              </button>
            </div>
          </div>
        )}

        {/* Live video — hidden until active */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover ${filterClass} ${cameraActive ? 'block' : 'hidden'}`}
        />

        {/* Simulated tactical grid feed */}
        {isSimulated && (
          <div className={`absolute inset-0 w-full h-full tactical-grid ${filterClass}`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-emerald-400/60 font-bold text-xs tracking-widest animate-pulse">
                  OPTICAL SIMULATION ACTIVE
                </p>
              </div>
            </div>
          </div>
        )}

        {/* HUD overlay — shown when feed is active (camera or simulated) */}
        {(cameraActive || isSimulated) && (
          <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-8">
            {/* Compass bar */}
            <div className="flex justify-center">
              <div className="bg-slate-950/80 border border-emerald-500/60 px-6 py-1.5 rounded-full text-emerald-400 text-xs font-bold tracking-widest flex items-center gap-5">
                <span>W 270°</span>
                <span className="text-slate-500">•</span>
                <span>285°</span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-300 font-black border-x border-emerald-500/60 px-4">NW 315°</span>
                <span className="text-slate-500">•</span>
                <span>330°</span>
                <span className="text-slate-500">•</span>
                <span>N 360°</span>
              </div>
            </div>

            {/* Center reticle */}
            <div className="relative max-w-lg w-full mx-auto h-64 border border-emerald-500/30 rounded-xl flex items-center justify-center">
              <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-emerald-400" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-emerald-400" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-emerald-400" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-emerald-400" />
              <div className="relative flex items-center justify-center">
                <Crosshair className="w-14 h-14 text-emerald-400 animate-spin-slow" />
                <div className="absolute w-3 h-3 bg-emerald-400/40 rounded-full animate-ping" />
              </div>
              <div className="absolute -bottom-8 bg-slate-950/90 border border-emerald-500 px-4 py-1.5 rounded text-[11px] text-emerald-300 font-bold flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>HUMAN THERMAL SIGNATURE</span>
                <span className="text-emerald-600">|</span>
                <span>DIST: 14.2m</span>
                <span className="text-emerald-600">|</span>
                <span className="text-cyan-400">CONF: 98.4%</span>
              </div>
            </div>

            {/* Bottom telemetry */}
            <div className="flex justify-between text-[11px] text-emerald-400 font-bold">
              <div className="bg-slate-950/80 p-3 rounded border border-emerald-500/30 space-y-1">
                <div>ALTITUDE: 42.8m</div>
                <div>BARO: 1013.2 hPa</div>
                <div>TEMP: 19.4°C</div>
              </div>
              <div className="bg-slate-950/80 p-3 rounded border border-emerald-500/30 text-right space-y-1">
                <div>ZOOM: 2.4X</div>
                <div>FOV: 84°</div>
                <div className="text-cyan-400">PQC: ACTIVE</div>
              </div>
            </div>
          </div>
        )}

        {/* Scanline effect — purely visual, pointer-events none */}
        <div className="absolute inset-0 z-10 pointer-events-none scanlines opacity-40" />
      </div>
    </div>
  );
}
