import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-Memory Proof-of-Life Database
const proofOfLifeDatabase = [
  {
    id: 'POL-8841',
    victimName: 'Dr. Elena Rostova',
    coordinates: { lat: 37.7749, lng: -122.4194 },
    sector: 'Grid 7A - Financial District',
    vitalStatus: 'Stable',
    heartRate: 74,
    spO2: '98%',
    dnaHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    verifiedTimestamp: new Date(Date.now() - 3600000).toISOString(),
    notes: 'Trapped beneath secondary beam structure. Safe oxygen pocket.',
    triageCategory: 'Yellow'
  },
  {
    id: 'POL-9102',
    victimName: 'Marcus Vance',
    coordinates: { lat: 37.7785, lng: -122.4150 },
    sector: 'Grid 4B - Port Logistics',
    vitalStatus: 'Critical',
    heartRate: 118,
    spO2: '91%',
    dnaHash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    verifiedTimestamp: new Date(Date.now() - 1800000).toISOString(),
    notes: 'Compound fracture left femur. Rapid blood loss stabilized via field tourniquet.',
    triageCategory: 'Red'
  },
  {
    id: 'POL-1033',
    victimName: 'Sarah & Leo Chen',
    coordinates: { lat: 37.7710, lng: -122.4230 },
    sector: 'Grid 9C - Residential Tower B',
    vitalStatus: 'Good',
    heartRate: 82,
    spO2: '99%',
    dnaHash: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e',
    verifiedTimestamp: new Date(Date.now() - 900000).toISOString(),
    notes: 'Mother and child sheltered in stairwell B. Supply drop requested.',
    triageCategory: 'Green'
  }
];

// In-Memory Acoustic Alert Stream history
let acousticAlerts = [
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
  },
  {
    id: 'AC-1048',
    timestamp: new Date(Date.now() - 45000).toISOString(),
    sector: 'Sector 2 - Substation 9',
    impactType: 'Structural Steel Buckling',
    decibels: 98,
    frequencyHz: 880,
    confidenceScore: 0.91,
    lat: 37.7760,
    lng: -122.4210
  }
];

// In-Memory Blockchain Transactions
let blockchainLedger = [
  {
    txHash: '0x9d4a...81f3',
    blockHeight: 1489201,
    timestamp: new Date(Date.now() - 120000).toISOString(),
    type: 'AID_DELIVERY',
    item: 'Medical Plasma & Hemostat Kit',
    recipient: 'Drone Aegis-3 -> POL-9102',
    validator: 'Node-US-West-4 (PQC Verified)',
    status: 'Confirmed'
  },
  {
    txHash: '0x7c1e...3e09',
    blockHeight: 1489200,
    timestamp: new Date(Date.now() - 280000).toISOString(),
    type: 'MESH_ACTIVATION',
    item: 'LEO Ku-Band Relay Node #12',
    recipient: 'Sector 4 Emergency Bubble',
    validator: 'Node-Orbital-Relay-1',
    status: 'Confirmed'
  }
];

// --- API ENDPOINTS ---

// GET /api/proof-of-life
app.get('/api/proof-of-life', (req, res) => {
  res.json({ success: true, data: proofOfLifeDatabase });
});

// POST /api/proof-of-life
app.post('/api/proof-of-life', (req, res) => {
  const { victimName, coordinates, sector, vitalStatus, heartRate, spO2, notes, triageCategory } = req.body;
  if (!victimName || !coordinates) {
    return res.status(400).json({ error: 'Victim name and coordinates are required' });
  }

  const newRecord = {
    id: `POL-${Math.floor(1000 + Math.random() * 9000)}`,
    victimName,
    coordinates,
    sector: sector || 'Grid Unmapped',
    vitalStatus: vitalStatus || 'Unknown',
    heartRate: heartRate || 80,
    spO2: spO2 || '98%',
    dnaHash: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
    verifiedTimestamp: new Date().toISOString(),
    notes: notes || 'Registered via Aegis Field Terminal',
    triageCategory: triageCategory || 'Yellow'
  };

  proofOfLifeDatabase.unshift(newRecord);
  res.status(201).json({ success: true, data: newRecord });
});

// POST /api/semantic-compress
app.post('/api/semantic-compress', (req, res) => {
  const { damageDescription } = req.body;
  if (!damageDescription) {
    return res.status(400).json({ error: 'damageDescription is required' });
  }

  const rawBytes = Buffer.byteLength(damageDescription, 'utf8');
  
  // Extract key concept vectors (Mock NLP / Semantic Tokenizer)
  const keywords = damageDescription.toLowerCase().match(/\b(collapsed?|bridge|fire|trapped|victim|water|medical|bleeding|structural|structural|power|gas|hazard|pier|building)\b/g) || ['general_damage'];
  const severityVector = damageDescription.toLowerCase().includes('critical') || damageDescription.toLowerCase().includes('trapped') ? 'SEV_CRITICAL_1' : 'SEV_MODERATE_2';

  const conceptPacket = {
    packetId: `PKT-${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp: new Date().toISOString(),
    tokens: keywords,
    severityVector,
    byteSizeOriginal: rawBytes,
    byteSizeCompressed: Math.max(128, Math.floor(rawBytes * 0.08)), // ~92% compression ratio
    compressionRatio: `${((1 - (Math.max(128, Math.floor(rawBytes * 0.08)) / rawBytes)) * 100).toFixed(1)}%`,
    binaryPreview: `0x7E ${Math.floor(Math.random()*255).toString(16).padStart(2,'0')} 01 FC A9 4B ${severityVector.substring(0,4)} 7F`,
    status: 'READY_FOR_LEO_UPLINK'
  };

  res.json({ success: true, packet: conceptPacket });
});

// POST /api/triage-route
app.post('/api/triage-route', (req, res) => {
  const { victimCoords, safeZoneCoords } = req.body;
  
  const start = victimCoords || { lat: 37.7785, lng: -122.4150 };
  const end = safeZoneCoords || { lat: 37.7650, lng: -122.4300 };

  // Calculate 5-point interpolated safe path avoiding simulated high-hazard elevation grids
  const steps = 6;
  const path = [];
  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps;
    // Add realistic hazard detour arc
    const curveDeviationLat = Math.sin(ratio * Math.PI) * 0.0035;
    const curveDeviationLng = Math.sin(ratio * Math.PI) * -0.0025;
    
    path.push({
      lat: start.lat + (end.lat - start.lat) * ratio + curveDeviationLat,
      lng: start.lng + (end.lng - start.lng) * ratio + curveDeviationLng,
      elevationMeters: Math.floor(12 + Math.sin(ratio * Math.PI * 2) * 8 + i * 2),
      hazardScore: (Math.random() * 0.15).toFixed(2),
      waypointName: i === 0 ? 'Victim Pick Point' : i === steps ? 'Safe Zone Evac Center' : `Checkpoint ${i}`
    });
  }

  res.json({
    success: true,
    route: {
      routeId: `TRG-ROUTE-${Math.floor(1000 + Math.random() * 9000)}`,
      totalDistanceMeters: 2450,
      estimatedTimeMinutes: 14,
      elevationGainMeters: 26,
      riskLevel: 'LOW_RISK_SURFACE',
      waypoints: path
    }
  });
});

// GET /api/stream - Server Sent Events for live simulation updates
app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  // Initial event
  sendEvent('system_connected', { message: 'Aegis Telemetry Channel Active' });

  // Stream updates every 5 seconds
  const intervalId = setInterval(() => {
    // Random Telemetry jitter
    const satLatency = Math.floor(18 + Math.random() * 8);
    const acousticProb = Math.random();

    if (acousticProb > 0.6) {
      const newAcousticAlert = {
        id: `AC-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        sector: `Grid ${Math.floor(1 + Math.random() * 9)}${['A','B','C'][Math.floor(Math.random()*3)]}`,
        impactType: ['Seismic Impact Pulse', 'Micro-Tremor Anomaly', 'Acoustic Debris Compression', 'High Decibel Distress Pulse'][Math.floor(Math.random()*4)],
        decibels: Math.floor(85 + Math.random() * 35),
        frequencyHz: Math.floor(200 + Math.random() * 1000),
        confidenceScore: parseFloat((0.85 + Math.random() * 0.14).toFixed(2)),
        lat: 37.7700 + (Math.random() - 0.5) * 0.02,
        lng: -122.4200 + (Math.random() - 0.5) * 0.02
      };
      sendEvent('acoustic_alert', newAcousticAlert);
    }

    if (Math.random() > 0.7) {
      const newBlock = {
        txHash: `0x${Array.from({length: 8}, () => Math.floor(Math.random()*16).toString(16)).join('')}...${Math.floor(Math.random()*9000+1000)}`,
        blockHeight: 1489200 + Math.floor(Math.random() * 50),
        timestamp: new Date().toISOString(),
        type: ['AID_DELIVERY', 'WATER_PURIFICATION_UNIT', 'POWER_CELL_DROP', 'TACTICAL_SURGEON_REINFORCEMENT'][Math.floor(Math.random()*4)],
        item: ['Trauma Pack Alpha', 'Satellite Transceiver Node', 'Portable Oxygen Generator'][Math.floor(Math.random()*3)],
        recipient: `Drone Swarm Unit ${Math.floor(1 + Math.random()*8)}`,
        validator: 'Node-PQC-Dilithium-5',
        status: 'Confirmed'
      };
      sendEvent('blockchain_tx', newBlock);
    }

    sendEvent('telemetry_tick', {
      satelliteLatencyMs: satLatency,
      satelliteLinkQuality: '99.4%',
      kineticEnergyKw: (42.5 + Math.random() * 2.1).toFixed(1),
      timestamp: new Date().toISOString()
    });

  }, 4000);

  req.on('close', () => {
    clearInterval(intervalId);
  });
});

app.listen(PORT, () => {
  console.log(`[Aegis-Link Backend Server] Listening on http://localhost:${PORT}`);
});
