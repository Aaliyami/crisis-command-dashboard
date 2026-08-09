export const INITIAL_DRONES = [
  {
    id: 'DRONE-AEGIS-1',
    name: 'Aegis Sentinel 1',
    lat: 37.7770,
    lng: -122.4170,
    battery: 94,
    status: 'PATROLLING',
    kineticHarvesterOutput: '4.2 kW',
    wifiBubbleRadiusMeters: 450,
    activeMesh: true,
    signalStrength: '100%'
  },
  {
    id: 'DRONE-AEGIS-2',
    name: 'Aegis Vanguard 2',
    lat: 37.7735,
    lng: -122.4220,
    battery: 78,
    status: 'DEPLOYED',
    kineticHarvesterOutput: '3.8 kW',
    wifiBubbleRadiusMeters: 550,
    activeMesh: true,
    signalStrength: '96%'
  },
  {
    id: 'DRONE-AEGIS-3',
    name: 'Aegis Rescuer 3',
    lat: 37.7715,
    lng: -122.4110,
    battery: 89,
    status: 'STANDBY',
    kineticHarvesterOutput: '0.0 kW',
    wifiBubbleRadiusMeters: 300,
    activeMesh: false,
    signalStrength: '88%'
  },
  {
    id: 'DRONE-AEGIS-4',
    name: 'Aegis Relay 4',
    lat: 37.7800,
    lng: -122.4190,
    battery: 62,
    status: 'PATROLLING',
    kineticHarvesterOutput: '5.1 kW',
    wifiBubbleRadiusMeters: 600,
    activeMesh: true,
    signalStrength: '92%'
  }
];

export const INITIAL_VICTIMS = [
  {
    id: 'POL-8841',
    name: 'Dr. Elena Rostova',
    lat: 37.7749,
    lng: -122.4194,
    heatPulseIndex: 0.94,
    triageCategory: 'Yellow',
    vitalStatus: 'Stable',
    heartRate: 74,
    spO2: '98%',
    depthUnderDebrisMeters: 1.4,
    sector: 'Grid 7A - Financial District',
    notes: 'Safe oxygen pocket located under collapsed beam.'
  },
  {
    id: 'POL-9102',
    name: 'Marcus Vance',
    lat: 37.7785,
    lng: -122.4150,
    heatPulseIndex: 0.99,
    triageCategory: 'Red',
    vitalStatus: 'Critical',
    heartRate: 118,
    spO2: '91%',
    depthUnderDebrisMeters: 3.1,
    sector: 'Grid 4B - Port Logistics',
    notes: 'Compound fracture left femur. Field tourniquet deployed.'
  },
  {
    id: 'POL-1033',
    name: 'Sarah & Leo Chen',
    lat: 37.7710,
    lng: -122.4230,
    heatPulseIndex: 0.81,
    triageCategory: 'Green',
    vitalStatus: 'Good',
    heartRate: 82,
    spO2: '99%',
    depthUnderDebrisMeters: 0.0,
    sector: 'Grid 9C - Residential Tower B',
    notes: 'Sheltered in stairwell B. Supply drop requested.'
  },
  {
    id: 'POL-1194',
    name: 'Unidentified Thermal Signature',
    lat: 37.7730,
    lng: -122.4280,
    heatPulseIndex: 0.92,
    triageCategory: 'Red',
    vitalStatus: 'Faint Pulse',
    heartRate: 52,
    spO2: '86%',
    depthUnderDebrisMeters: 2.8,
    sector: 'Grid 12F - Industrial Park',
    notes: 'Acoustic mic detected faint tapping signal.'
  }
];

export const RUBBLE_ZONES = [
  {
    id: 'RBL-001',
    name: 'Collapsed Bridge Span — Sector 4',
    type: 'BRIDGE_COLLAPSE',
    severity: 'CRITICAL',
    lat: 37.7785,
    lng: -122.4150,
    radiusMeters: 180,
    debrisDepthMeters: 4.2,
    structuralRisk: 'EXTREME',
    victimsTrapped: 3,
    notes: 'Main span collapsed. Reinforced concrete debris field. Active gas leak detected.'
  },
  {
    id: 'RBL-002',
    name: 'Residential Tower B Partial Collapse',
    type: 'BUILDING_COLLAPSE',
    severity: 'HIGH',
    lat: 37.7710,
    lng: -122.4230,
    radiusMeters: 120,
    debrisDepthMeters: 2.8,
    structuralRisk: 'HIGH',
    victimsTrapped: 1,
    notes: 'Floors 3-7 pancaked. Stairwell B structurally intact. Survivors sheltering inside.'
  },
  {
    id: 'RBL-003',
    name: 'Industrial Park Warehouse Collapse',
    type: 'INDUSTRIAL_COLLAPSE',
    severity: 'CRITICAL',
    lat: 37.7730,
    lng: -122.4280,
    radiusMeters: 220,
    debrisDepthMeters: 5.1,
    structuralRisk: 'EXTREME',
    victimsTrapped: 2,
    notes: 'Steel frame buckled. Hazardous chemical storage compromised. CBRN risk elevated.'
  },
  {
    id: 'RBL-004',
    name: 'Financial District Facade Collapse',
    type: 'FACADE_COLLAPSE',
    severity: 'MODERATE',
    lat: 37.7749,
    lng: -122.4194,
    radiusMeters: 90,
    debrisDepthMeters: 1.6,
    structuralRisk: 'MODERATE',
    victimsTrapped: 1,
    notes: 'Glass and masonry debris on street level. Underground parking structure compromised.'
  },
  {
    id: 'RBL-005',
    name: 'Port Logistics Hub — Crane Collapse',
    type: 'INFRASTRUCTURE_COLLAPSE',
    severity: 'HIGH',
    lat: 37.7800,
    lng: -122.4100,
    radiusMeters: 150,
    debrisDepthMeters: 3.4,
    structuralRisk: 'HIGH',
    victimsTrapped: 0,
    notes: 'Gantry crane toppled onto container yard. Access road blocked. Flooding risk.'
  }
];

export const SAFE_ZONES = [
  {
    id: 'SAFE-ALPHA',
    name: 'Safe Zone Alpha (Civic Center Park)',
    lat: 37.7650,
    lng: -122.4300,
    capacity: '450/1000',
    status: 'OPERATIONAL',
    medicalStaff: 18,
    suppliesHoursRemaining: 72
  },
  {
    id: 'SAFE-BRAVO',
    name: 'Safe Zone Bravo (Mission Bay Evac)',
    lat: 37.7790,
    lng: -122.4050,
    capacity: '820/1200',
    status: 'HIGH_CAPACITY',
    medicalStaff: 24,
    suppliesHoursRemaining: 48
  }
];
