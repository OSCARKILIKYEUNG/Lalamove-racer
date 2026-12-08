// Original course coordinates. The scene transform converts these to metres.
export const AIRPORT_APRON_LAYOUT = { x: -55, z: 10, width: 820, length: 680 };
export const AIRPORT_RUNWAY_LAYOUT = { x: -140, z: 25, yaw: -0.58, width: 46, length: 560 };
export const AIRPORT_HANGAR_LAYOUT = { x: -248, z: 140, yaw: 0.28 };
export const AIRPORT_TERMINALS = [
  { x: 256, z: -182, ry: -Math.PI * 0.5, len: 68, jb: false, gate: 'TERMINAL 1', model: 'airport-terminal-1-ref.glb' },
  { x: 252, z: -10,  ry: Math.PI,        len: 72, jb: true,  gate: 'GATE B1' },
  { x: 248, z: +68,  ry: Math.PI,        len: 64, jb: true,  gate: 'GATE B2' },
];
export const AIRPORT_STANDS = [
  { x: 142, z: +14, ry: 1.25, livery: 'lala', marshaler: true, model: 'airport-a350-detail.glb' },
  { x: 112, z: -48, ry: 0.72, livery: 'blue', marshaler: false, model: 'airport-a380.glb' },
  { x: -34, z: +64, ry: 2.35, livery: 'teal', marshaler: true, model: 'airport-b787.glb' },
];

export const AIRPORT_CARGO_EQUIPMENT = [
  { x: -21, z: 113, ry: 0.30, name: 'Cargo apron container loader', model: 'open/vinish-container-loader.glb' },
  { x: -43, z: 119, ry: -0.24, name: 'Cargo apron belt loader', model: 'open/vinish-belt-loader.glb' },
  { x: -10, z: 95, ry: -0.38, name: 'Cargo apron passenger stairs', model: 'airport-ref-passenger-stairs.glb' },
  { x: 132, z: -6, ry: 1.25, name: 'Terminal apron passenger stairs', model: 'airport-ref-passenger-stairs.glb' },
  // The 1.694 m sign hangs from Terminal 1's 7 m canopy soffit.
  { x: 256, y: 3.49, z: -166, ry: 0, name: 'Terminal 1 canopy wayfinding', model: 'airport-ref-apron-marker.glb' },
];

export const AIRPORT_CATERING_MODEL = 'airport-ref-catering-truck.glb';
export const AIRPORT_PARKED_CATERING = [
  { x: 162, z: -24, ry: -1.1 },
  { x: -16, z: 88, ry: 0.4 },
  { x: -120, z: 198, ry: 1.8 },
];
