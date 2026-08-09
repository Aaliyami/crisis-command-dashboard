import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Navigation, 
  Radio, 
  Flame, 
  ShieldCheck, 
  Compass,
  TriangleAlert
} from 'lucide-react';
import { RUBBLE_ZONES } from '../data/mockData';

export default function GlobalCrisisMap({
  victims,
  drones,
  safeZones,
  activeRoute,
  onGenerateTriageRoute,
  onDeployDrones,
  selectedVictim,
  setSelectedVictim
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);
  const routePolylineRef = useRef(null);
  const wifiBubblesGroupRef = useRef(null);
  const rubbleGroupRef = useRef(null);

  const [mapLayer, setMapLayer] = useState('tactical');
  const [showHeatmaps, setShowHeatmaps] = useState(true);
  const [showWifiMesh, setShowWifiMesh] = useState(true);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [showRubble, setShowRubble] = useState(true);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Map instance centered over disaster zone (San Francisco grid coords)
      const map = L.map(mapContainerRef.current, {
        center: [37.7749, -122.4194],
        zoom: 14,
        zoomControl: false,
        attributionControl: false
      });

      // Dark Tactical Tile Layer (CartoDB Dark Matter)
      const tileUrl = mapLayer === 'tactical'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

      L.tileLayer(tileUrl, {
        maxZoom: 19,
        subdomains: 'abcd'
      }).addTo(map);

      // Add Zoom Control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Feature Groups
      wifiBubblesGroupRef.current = L.layerGroup().addTo(map);
      rubbleGroupRef.current = L.layerGroup().addTo(map);
      markersGroupRef.current = L.layerGroup().addTo(map);
      routePolylineRef.current = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Tile Layer if changed
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    
    // Clear old tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const tileUrl = mapLayer === 'tactical'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

    L.tileLayer(tileUrl, {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(map);
  }, [mapLayer]);

  // Render Victims, Drones, Wi-Fi Bubbles, and Safe Zones
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;

    markersGroupRef.current.clearLayers();
    wifiBubblesGroupRef.current.clearLayers();

    // 1. Render Victims with Pulsing Thermal Heat Signatures
    if (showHeatmaps) {
      victims.forEach((v) => {
        const isRed = v.triageCategory === 'Red';
        const isYellow = v.triageCategory === 'Yellow';

        const colorClass = isRed ? '#ef4444' : isYellow ? '#f59e0b' : '#10b981';

        // Custom Glowing HTML Icon
        const victimIcon = L.divIcon({
          className: 'custom-victim-icon',
          html: `
            <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
              <div style="position: absolute; width: 36px; height: 36px; border-radius: 50%; background: ${colorClass}; opacity: 0.3; animation: signal-wave 2s infinite;"></div>
              <div style="position: absolute; width: 20px; height: 20px; border-radius: 50%; background: ${colorClass}; opacity: 0.8; box-shadow: 0 0 12px ${colorClass};"></div>
              <div style="position: relative; width: 10px; height: 10px; border-radius: 50%; background: #ffffff;"></div>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });

        const marker = L.marker([v.lat, v.lng], { icon: victimIcon })
          .bindPopup(`
            <div style="font-family: monospace; padding: 4px;">
              <div style="display: flex; justify-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
                <span style="font-weight: bold; color: ${colorClass}; font-size: 13px;">${v.id}</span>
                <span style="background: ${colorClass}22; color: ${colorClass}; border: 1px solid ${colorClass}; font-size: 10px; padding: 1px 6px; border-radius: 4px; font-weight: bold;">
                  TRIAGE: ${v.triageCategory.toUpperCase()}
                </span>
              </div>
              <div style="font-size: 12px; font-weight: bold; color: #f8fafc; margin-bottom: 2px;">${v.name}</div>
              <div style="font-size: 11px; color: #94a3b8;">Sector: ${v.sector}</div>
              <div style="font-size: 11px; color: #94a3b8; margin-top: 4px;">
                Vitals: <b>${v.vitalStatus}</b> (HR: ${v.heartRate} bpm | SpO2: ${v.spO2})
              </div>
              <div style="font-size: 11px; color: #00f0ff; margin-top: 2px;">
                Debris Depth: <b>${v.depthUnderDebrisMeters}m</b>
              </div>
              <div style="font-size: 10px; color: #cbd5e1; font-style: italic; margin-top: 6px; background: #0f172a; padding: 4px; border-radius: 4px;">
                "${v.notes}"
              </div>
            </div>
          `);

        marker.on('click', () => setSelectedVictim(v));
        markersGroupRef.current.addLayer(marker);
      });
    }

    // 2. Render Drone Swarm & Wi-Fi Mesh Bubbles
    drones.forEach((d) => {
      const droneIcon = L.divIcon({
        className: 'custom-drone-icon',
        html: `
          <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 32px; height: 32px; border: 1px dashed #00f0ff; border-radius: 50%; animation: radar-sweep 4s linear infinite;"></div>
            <div style="width: 14px; height: 14px; background: #00f0ff; transform: rotate(45deg); border: 2px solid #ffffff; box-shadow: 0 0 10px #00f0ff;"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([d.lat, d.lng], { icon: droneIcon })
        .bindPopup(`
          <div style="font-family: monospace; padding: 4px;">
            <div style="font-weight: bold; color: #00f0ff; font-size: 13px; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
              ${d.name} (${d.id})
            </div>
            <div style="font-size: 11px; color: #e2e8f0;">Status: <b>${d.status}</b></div>
            <div style="font-size: 11px; color: #10b981;">Battery: <b>${d.battery}%</b></div>
            <div style="font-size: 11px; color: #f59e0b;">Kinetic Output: <b>${d.kineticHarvesterOutput}</b></div>
            <div style="font-size: 11px; color: #00f0ff; margin-top: 4px;">
              Wi-Fi Mesh Bubble Radius: <b>${d.wifiBubbleRadiusMeters} meters</b>
            </div>
          </div>
        `);

      markersGroupRef.current.addLayer(marker);

      // Render Expanding Wi-Fi Bubble Perimeter
      if (showWifiMesh && d.activeMesh) {
        const bubble = L.circle([d.lat, d.lng], {
          radius: d.wifiBubbleRadiusMeters,
          color: '#00f0ff',
          fillColor: '#00f0ff',
          fillOpacity: 0.12,
          weight: 1.5,
          dashArray: '4, 8'
        });
        wifiBubblesGroupRef.current.addLayer(bubble);
      }
    });

    // 3. Render Safe Zones
    if (showSafeZones) {
      safeZones.forEach((sz) => {
        const safeIcon = L.divIcon({
          className: 'custom-safezone-icon',
          html: `
            <div style="position: relative; width: 34px; height: 34px; background: rgba(16, 185, 129, 0.2); border: 2px solid #10b981; border-radius: 8px; display: flex; items-center; justify-content: center; box-shadow: 0 0 12px rgba(16, 185, 129, 0.4);">
              <span style="color: #10b981; font-weight: bold; font-family: monospace; font-size: 14px;">SAFE</span>
            </div>
          `,
          iconSize: [34, 34],
          iconAnchor: [17, 17]
        });

        const marker = L.marker([sz.lat, sz.lng], { icon: safeIcon })
          .bindPopup(`
            <div style="font-family: monospace; padding: 4px;">
              <div style="font-weight: bold; color: #10b981; font-size: 13px; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
                ${sz.name}
              </div>
              <div style="font-size: 11px; color: #e2e8f0;">Capacity: <b>${sz.capacity}</b></div>
              <div style="font-size: 11px; color: #94a3b8;">Medical Responders: <b>${sz.medicalStaff} ON SITE</b></div>
              <div style="font-size: 11px; color: #10b981; margin-top: 4px;">Status: ${sz.status}</div>
            </div>
          `);

        markersGroupRef.current.addLayer(marker);
      });
    }

  }, [victims, drones, safeZones, showHeatmaps, showWifiMesh, showSafeZones]);

  // Render Rubble / Debris Zones
  useEffect(() => {
    if (!mapInstanceRef.current || !rubbleGroupRef.current) return;
    rubbleGroupRef.current.clearLayers();
    if (!showRubble) return;

    RUBBLE_ZONES.forEach((rz) => {
      const isCritical = rz.severity === 'CRITICAL';
      const isHigh = rz.severity === 'HIGH';
      const fillColor = isCritical ? '#ef4444' : isHigh ? '#f97316' : '#f59e0b';
      const borderColor = isCritical ? '#dc2626' : isHigh ? '#ea580c' : '#d97706';

      // Filled debris zone circle
      const circle = L.circle([rz.lat, rz.lng], {
        radius: rz.radiusMeters,
        color: borderColor,
        fillColor,
        fillOpacity: 0.22,
        weight: 2,
        dashArray: isCritical ? null : '6, 4'
      });

      // Outer hazard ring
      const outerRing = L.circle([rz.lat, rz.lng], {
        radius: rz.radiusMeters + 40,
        color: borderColor,
        fillOpacity: 0,
        weight: 1,
        dashArray: '3, 9',
        opacity: 0.5
      });

      // Rubble marker icon
      const rubbleIcon = L.divIcon({
        className: '',
        html: `
          <div style="
            background: ${fillColor}22;
            border: 2px solid ${borderColor};
            border-radius: 4px;
            padding: 2px 5px;
            font-family: monospace;
            font-size: 9px;
            font-weight: bold;
            color: ${fillColor};
            white-space: nowrap;
            box-shadow: 0 0 8px ${fillColor}66;
            backdrop-filter: blur(4px);
          ">
            ⚠ ${rz.type.replace(/_/g, ' ')}
          </div>`,
        iconAnchor: [0, 0]
      });

      const labelMarker = L.marker([rz.lat + 0.0008, rz.lng + 0.001], { icon: rubbleIcon });

      const popupHtml = `
        <div style="font-family: monospace; padding: 4px; min-width: 220px;">
          <div style="font-weight: bold; color: ${fillColor}; font-size: 12px; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
            ⚠ ${rz.id} — ${rz.name}
          </div>
          <div style="font-size: 11px; color: #e2e8f0;">Severity: <b style="color:${fillColor}">${rz.severity}</b></div>
          <div style="font-size: 11px; color: #94a3b8;">Structural Risk: <b>${rz.structuralRisk}</b></div>
          <div style="font-size: 11px; color: #f59e0b;">Debris Depth: <b>${rz.debrisDepthMeters}m</b></div>
          <div style="font-size: 11px; color: #ef4444;">Victims Trapped: <b>${rz.victimsTrapped}</b></div>
          <div style="font-size: 10px; color: #cbd5e1; font-style: italic; margin-top: 6px; background: #0f172a; padding: 4px; border-radius: 4px;">
            "${rz.notes}"
          </div>
        </div>`;

      circle.bindPopup(popupHtml);
      outerRing.bindPopup(popupHtml);
      labelMarker.bindPopup(popupHtml);

      rubbleGroupRef.current.addLayer(outerRing);
      rubbleGroupRef.current.addLayer(circle);
      rubbleGroupRef.current.addLayer(labelMarker);
    });
  }, [showRubble]);

  // Render Triage Evacuation Route Polyline
  useEffect(() => {
    if (!mapInstanceRef.current || !routePolylineRef.current) return;

    routePolylineRef.current.clearLayers();

    if (activeRoute && activeRoute.waypoints && activeRoute.waypoints.length > 0) {
      const latLngs = activeRoute.waypoints.map(wp => [wp.lat, wp.lng]);

      // Glowing Polyline Overlay
      const polyline = L.polyline(latLngs, {
        color: '#00f0ff',
        weight: 5,
        opacity: 0.9,
        dashArray: '10, 10'
      });

      // Ambient outer pulse glow line
      const polylineGlow = L.polyline(latLngs, {
        color: '#00f0ff',
        weight: 12,
        opacity: 0.3
      });

      routePolylineRef.current.addLayer(polylineGlow);
      routePolylineRef.current.addLayer(polyline);

      // Fit map bounds to show triage route
      mapInstanceRef.current.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    }
  }, [activeRoute]);

  return (
    <div className="relative flex-1 h-full w-full bg-slate-950 overflow-hidden font-mono select-none">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top-Left: Action Buttons */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-slate-950/90 p-2 rounded-lg border border-slate-800 backdrop-blur-md tactical-border">
        <button
          onClick={onDeployDrones}
          className="px-3 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 text-xs font-bold flex items-center space-x-1.5 shadow-[0_0_12px_rgba(0,240,255,0.3)] transition-all"
        >
          <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>DEPLOY DRONE SWARM</span>
        </button>

        <button
          onClick={() => onGenerateTriageRoute(selectedVictim || victims[0])}
          className="px-3 py-1.5 rounded bg-amber-950 hover:bg-amber-900 border border-amber-500/60 text-amber-300 text-xs font-bold flex items-center space-x-1.5 shadow-[0_0_12px_rgba(245,158,11,0.3)] transition-all"
        >
          <Navigation className="w-4 h-4 text-amber-400" />
          <span>GENERATE TRIAGE ROUTE</span>
        </button>
      </div>

      {/* Top-Left second row: Map Layer Toggle */}
      <div className="absolute top-14 left-3 z-10 flex items-center space-x-1 bg-slate-950/90 p-1.5 rounded-lg border border-slate-800 backdrop-blur-md text-xs">
        <button
          onClick={() => setMapLayer('tactical')}
          className={`px-2.5 py-1 rounded font-bold transition-colors ${mapLayer === 'tactical' ? 'bg-cyan-950 text-cyan-400 border border-cyan-700' : 'text-slate-400 hover:text-slate-200'}`}
        >
          TACTICAL
        </button>
        <button
          onClick={() => setMapLayer('satellite')}
          className={`px-2.5 py-1 rounded font-bold transition-colors ${mapLayer === 'satellite' ? 'bg-cyan-950 text-cyan-400 border border-cyan-700' : 'text-slate-400 hover:text-slate-200'}`}
        >
          SATELLITE
        </button>
      </div>

      {/* Top-Right: Layer Toggles stacked vertically */}
      <div className="absolute top-3 right-3 z-10 bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 backdrop-blur-md tactical-border flex flex-col gap-2 text-xs">
        <label className="flex items-center space-x-1.5 cursor-pointer text-slate-300 hover:text-red-300">
          <input type="checkbox" checked={showHeatmaps} onChange={(e) => setShowHeatmaps(e.target.checked)} className="accent-red-400" />
          <Flame className="w-3.5 h-3.5 text-red-400" />
          <span>HEAT SIGNATURES</span>
        </label>

        <label className="flex items-center space-x-1.5 cursor-pointer text-slate-300 hover:text-cyan-300">
          <input type="checkbox" checked={showWifiMesh} onChange={(e) => setShowWifiMesh(e.target.checked)} className="accent-cyan-400" />
          <Radio className="w-3.5 h-3.5 text-cyan-400" />
          <span>WI-FI BUBBLES</span>
        </label>

        <label className="flex items-center space-x-1.5 cursor-pointer text-slate-300 hover:text-emerald-300">
          <input type="checkbox" checked={showSafeZones} onChange={(e) => setShowSafeZones(e.target.checked)} className="accent-emerald-400" />
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>SAFE ZONES</span>
        </label>

        <label className="flex items-center space-x-1.5 cursor-pointer text-slate-300 hover:text-orange-300">
          <input type="checkbox" checked={showRubble} onChange={(e) => setShowRubble(e.target.checked)} className="accent-orange-400" />
          <span className="text-orange-400 text-sm leading-none">⚠</span>
          <span>RUBBLE ZONES</span>
        </label>
      </div>

      {/* Selected Victim / Active Route Overlay Box */}
      {activeRoute && (
        <div className="absolute bottom-4 left-4 z-10 bg-slate-950/95 p-3 rounded-lg border border-cyan-500/40 w-80 shadow-[0_0_20px_rgba(0,0,0,0.8)] backdrop-blur-md tactical-border">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
            <div className="flex items-center space-x-2 text-cyan-400">
              <Navigation className="w-4 h-4 animate-pulse" />
              <span className="text-xs font-bold tracking-wider">ACTIVE TRIAGE ROUTE</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
              ELEVATION OPTIMIZED
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500">Target Victim:</span>
              <span className="font-bold text-amber-400">{selectedVictim ? selectedVictim.name : 'POL-9102'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Est. Distance:</span>
              <span className="font-bold text-slate-200">{activeRoute.totalDistanceMeters} meters</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Est. Transit Time:</span>
              <span className="font-bold text-cyan-300">{activeRoute.estimatedTimeMinutes} mins</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Elev. Gain:</span>
              <span className="font-bold text-emerald-400">+{activeRoute.elevationGainMeters}m</span>
            </div>
          </div>
        </div>
      )}

      {/* Map Reticle Legend Watermark */}
      <div className="absolute bottom-4 right-16 z-10 pointer-events-none opacity-40 hidden md:block">
        <div className="flex items-center space-x-2 text-[10px] text-cyan-400 font-bold tracking-widest">
          <Compass className="w-4 h-4 animate-spin-slow" />
          <span>GRID SEC-09 • LAT 37.7749 N | LNG 122.4194 W</span>
        </div>
      </div>
    </div>
  );
}
