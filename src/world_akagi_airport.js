/**
 * LALAMOVE: TOY EXPRESS (v16 ULTRA) — Photoreal Sunset Twilight International Micro-Airport (Akagi 1:1 Downhill!)
 * All 3 Photorealism Phases Integrated:
 * - Phase 1 (Cinema Lighting & Atmosphere): Real-time Rayleigh/Mie sunset sky shader w/ drifting backlit clouds,
 *   animated sunset-glitter coastal bay ocean, height mist band, soft additive optical glow halos (190+ taxiway
 *   blue lights, 100 chasing runway 07R Rabbit lamps, PAPI, strobes) & high-mast floodlights.
 * - Phase 2 (Near-Track & Architectural Craft): Reflective cat's-eye road studs, illuminated hairpin corner chevrons,
 *   metallic viaduct expansion joints, ICAO illuminated taxiway/runway signboxes, real 3D recessed terminal interiors,
 *   painted aircraft stand ERA markings, runway shoulder grass & perimeter fence, ARFF Fire Station + 8x8 Panther
 *   crash tender, real 3D parallax harbor skyscraper skyline & 3D twin-tower cable-stayed coastal bridge!
 * - Phase 3 (Living Dynamic Airport): Patrolling checkered FOLLOW ME car, 3-car animated baggage tug train,
 *   cruising apron shuttle bus, waving ground marshaler, climbing takeoff widebody w/ wingtip trails,
 *   2 distant inbound landing aircraft on glideslope & animated red/green runway stop-bar lights!
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { AIRPORT_WORLD_SCALE } from './vehicle_dimensions.js';
import { buildAirportCoast } from './airport_coast.js';
import { addAirportBillboards } from './airport_billboards.js';
import {
  AIRPORT_APRON_LAYOUT, AIRPORT_CARGO_EQUIPMENT, AIRPORT_CATERING_MODEL, AIRPORT_HANGAR_LAYOUT, AIRPORT_PARKED_CATERING,
  AIRPORT_RUNWAY_LAYOUT, AIRPORT_STANDS, AIRPORT_TERMINALS,
} from './airport_layout.js';
import {
  createAirportMaterialKit,
  buildTerminalWithJetbridge,
  buildMaintenanceHangar,
  buildPushbackTractor,
  buildCateringHiLiftTruck,
  buildJetFuelTanker,
  buildApronBus,
  buildWindsock,
  buildICAOSignbox,
  buildCrashFireStation,
  buildFireTruckPanther,
  buildFollowMeCar,
  buildBaggageTugTrain,
  buildApronMarshaler,
} from './airport_models.js';

const MOBILE_MODELS = new Set([
  'airport-a350-detail.glb',
  'airport-apron-bus.glb',
  'airport-baggage-train.glb',
  'airport-fire-station.glb',
  'airport-jet-bridge-upgraded.glb',
  'airport-pavilion.glb',
  'airport-pushback-detail.glb',
  'airport-ref-catering-truck.glb',
  'airport-ref-guide-buggy.glb',
  'airport-terminal-1-ref.glb',
  'nasa_radar_dish.glb',
  'three_ferrari.glb',
]);

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function makeTex(c, { srgb = true, repeat = null, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

function createPerimeterMeshTexture(aniso) {
  const c = makeCanvas(512, 64), ctx = c.getContext('2d');
  ctx.strokeStyle = '#a0a7a9';
  ctx.lineWidth = 1.2;
  for (let y = -8; y <= 64; y += 8) {
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 4) ctx.lineTo(x, y + (x % 8 === 0 ? 0 : 4));
    ctx.stroke();
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 4) ctx.lineTo(x, y - (x % 8 === 0 ? 0 : 4));
    ctx.stroke();
  }
  return makeTex(c, { aniso });
}

function createSoftGlowTex() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  g.addColorStop(0.16, 'rgba(255, 255, 255, 0.85)');
  g.addColorStop(0.42, 'rgba(255, 255, 255, 0.28)');
  g.addColorStop(0.72, 'rgba(255, 255, 255, 0.06)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.00)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return makeTex(c, { srgb: true, aniso: 2 });
}

function createApronConcreteTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#4e545e'; ctx.fillRect(0, 0, 512, 512);
  let seed = 3191;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // Multi-tone weathered concrete slab tiles with tarred expansion joints & subtle oil/tire stains
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      const shade = 74 + Math.floor(rand() * 18);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      ctx.fillRect(x + 2, y + 2, 124, 124);
      ctx.strokeStyle = 'rgba(14, 18, 24, 0.45)'; ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y + 1, 126, 126);
    }
  }
  // Organic apron tire-scrub & hydraulic weathering blotches
  for (let i = 0; i < 24; i++) {
    const px = rand() * 512, py = rand() * 512, r = 18 + rand() * 44;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(18, 22, 28, 0.24)' : 'rgba(110, 116, 128, 0.12)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(10,14,20,0.08)';
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  return makeTex(c, { repeat: [26, 22], aniso });
}

function createApronStandMarkingTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  // Red-and-white dashed Equipment Restraint Area (ERA) safety perimeter box
  ctx.strokeStyle = 'rgba(220, 44, 44, 0.82)'; ctx.lineWidth = 10;
  ctx.setLineDash([28, 16]);
  ctx.strokeRect(26, 26, 460, 460);
  ctx.setLineDash([]);
  // Black-bordered vivid aviation yellow nose-wheel lead-in line + aircraft type stop bars!
  ctx.fillStyle = 'rgba(16, 20, 26, 0.85)'; ctx.fillRect(244, 52, 24, 408);
  ctx.fillStyle = '#f6c324'; ctx.fillRect(250, 56, 12, 400);
  for (const [sy, lbl] of [[126, 'A350'], [178, 'B787'], [230, 'B777']]) {
    ctx.fillStyle = '#14181e'; ctx.fillRect(202, sy - 6, 108, 16);
    ctx.fillStyle = '#f6c324'; ctx.fillRect(206, sy - 3, 100, 10);
    ctx.fillStyle = '#f6c324'; ctx.font = '900 22px "Segoe UI", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(lbl, 318, sy + 7);
  }
  // Yellow-black hazard service vehicle corridor on side
  ctx.strokeStyle = 'rgba(246, 195, 36, 0.72)'; ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, 428, 428);
  return makeTex(c, { aniso });
}

function createRunway07RTex(aniso) {
  const W = 512, H = 2048;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#232730'; ctx.fillRect(0, 0, W, H);
  // Asphalt longitudinal aggregate grain
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(6,8,12,0.09)';
    ctx.fillRect((i * 73) % W, (i * 197) % H, 2, 10);
  }
  // Realistic dense rubber touchdown skid marks along both landing zones!
  for (const [y0, y1] of [[240, 1180], [1340, 1840]]) {
    const rg = ctx.createLinearGradient(0, y0, 0, y1);
    rg.addColorStop(0, 'rgba(8,10,14,0)');
    rg.addColorStop(0.28, 'rgba(8,10,14,0.58)');
    rg.addColorStop(0.75, 'rgba(8,10,14,0.28)');
    rg.addColorStop(1, 'rgba(8,10,14,0)');
    ctx.fillStyle = rg; ctx.fillRect(112, y0, 288, y1 - y0);
  }
  // Outer white runway edge stripes
  ctx.fillStyle = '#f2f5f8';
  ctx.fillRect(24, 0, 14, H);
  ctx.fillRect(W - 38, 0, 14, H);
  // Piano-key threshold markings at both ends
  for (const ty of [48, H - 180]) {
    for (let x = 58; x <= W - 82; x += 42) ctx.fillRect(x, ty, 24, 132);
  }
  // Bold "07R" runway designation numbers
  ctx.fillStyle = '#f2f5f8'; ctx.font = '900 104px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('07R', W * 0.5, 320);
  // Dashed runway centerline
  for (let y = 410; y < H - 240; y += 160) ctx.fillRect(W * 0.5 - 8, y, 16, 92);
  // Aiming point blocks + touchdown zone bars
  ctx.fillRect(92, 520, 48, 190); ctx.fillRect(W - 140, 520, 48, 190);
  for (const ty of [780, 960]) {
    for (const bx of [96, 124, W - 148, W - 120]) ctx.fillRect(bx, ty, 16, 86);
  }
  return makeTex(c, { aniso });
}

function createGrassShoulderTex(aniso) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#243426'; ctx.fillRect(0, 0, 256, 256);
  // Mowed aviation airfield grass stripes (classic airport turf pattern!)
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(56, 82, 52, 0.42)' : 'rgba(24, 38, 26, 0.36)';
    ctx.fillRect(0, y, 256, 32);
  }
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 124, 72, 0.14)' : 'rgba(14, 22, 16, 0.18)';
    ctx.fillRect((i * 53) % 256, (i * 97) % 256, 2, 4);
  }
  return makeTex(c, { repeat: [4, 24], aniso });
}

function createOceanRippleBumpTex(aniso) {
  const S = 256;
  const c = makeCanvas(S, S), ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) {
    for (let x = 0; x < S; x += 2) {
      const u = (x / S) * Math.PI * 2;
      const v = (y / S) * Math.PI * 2;
      const w = Math.sin(u * 4 + Math.cos(v * 3) * 1.4) * 0.45
              + Math.cos(v * 6 - u * 2) * 0.35
              + Math.sin((u + v) * 9) * 0.20;
      const val = Math.max(0, Math.min(255, Math.round(128 + w * 92)));
      ctx.fillStyle = `rgb(${val},${val},${val})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  return makeTex(c, { srgb: false, repeat: [46, 46], aniso });
}

function createChevronSignTex(turnSide, aniso) {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  if (turnSide < 0) {
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.fillStyle = '#14171c'; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#ffbe28';
  ctx.beginPath();
  ctx.moveTo(28, 14); ctx.lineTo(74, 14); ctx.lineTo(112, 64); ctx.lineTo(74, 114);
  ctx.lineTo(28, 114); ctx.lineTo(66, 64); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ff8c20'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 122, 122);
  return makeTex(c, { aniso });
}

function createSkyscraperWindowTex(aniso) {
  const c = makeCanvas(256, 512), ctx = c.getContext('2d');
  // Sleek dark twilight architectural curtain-wall glass (NOT orange brick walls!)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#121828');
  g.addColorStop(0.6, '#181e30');
  g.addColorStop(1.0, '#0e1220');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 512);
  // Subtle vertical glass mullion lines
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let x = 0; x < 256; x += 16) ctx.fillRect(x, 0, 2, 512);

  // Sparse, authentic twilight office lighting (~14% lit windows grouped in realistic floor ribbons!)
  let seed = 9917;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let y = 18; y < 492; y += 16) {
    const floorLit = rand() > 0.58;
    for (let x = 8; x < 246; x += 16) {
      const r = rand();
      if ((floorLit && r > 0.52) || r > 0.90) {
        ctx.fillStyle = r > 0.80 ? '#ffe0a4' : (r > 0.64 ? '#9cd8ff' : '#ffbb74');
        ctx.fillRect(x, y, 10, 4);
      }
    }
  }
  return makeTex(c, { repeat: [1, 2], aniso });
}

function createApronStencilDecalTex(text, colorHex, aniso) {
  const c = makeCanvas(512, 256), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  ctx.fillStyle = 'rgba(14, 18, 24, 0.52)';
  ctx.fillRect(24, 34, 464, 188);
  ctx.strokeStyle = colorHex; ctx.lineWidth = 10;
  ctx.strokeRect(32, 42, 448, 172);
  ctx.fillStyle = colorHex;
  ctx.font = '900 112px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 132, 420);
  return makeTex(c, { aniso });
}

function createTravelatorTex(aniso) {
  const c = makeCanvas(256, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#1b2430'; ctx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 20) {
    ctx.fillStyle = '#283444'; ctx.fillRect(18, y, 220, 11);
    ctx.fillStyle = '#121820'; ctx.fillRect(18, y + 11, 220, 9);
  }
  ctx.fillStyle = '#e0e6ee'; ctx.fillRect(0, 0, 18, 512); ctx.fillRect(238, 0, 18, 512);
  ctx.fillStyle = '#ffbe28'; ctx.fillRect(18, 0, 8, 512); ctx.fillRect(230, 0, 8, 512);
  for (let cy = 92; cy < 500; cy += 156) {
    ctx.fillStyle = '#4ef8ff';
    ctx.beginPath();
    ctx.moveTo(128, cy - 42); ctx.lineTo(204, cy + 18); ctx.lineTo(178, cy + 36);
    ctx.lineTo(128, cy - 2);  ctx.lineTo(78, cy + 36);  ctx.lineTo(52, cy + 18);
    ctx.closePath(); ctx.fill();
  }
  return makeTex(c, { repeat: [1, 3], aniso });
}

function createBannerTex(title, subtitle, bgHex, accentHex, aniso) {
  const c = makeCanvas(1024, 256), ctx = c.getContext('2d');
  ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = accentHex; ctx.fillRect(0, 0, 1024, 22); ctx.fillRect(0, 234, 1024, 22);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = '900 66px "Segoe UI", sans-serif';
  ctx.fillText(title, 512, 126);
  ctx.fillStyle = '#ffe5b8';
  ctx.font = '700 32px "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 512, 188);
  return makeTex(c, { aniso });
}

function createContactAOTex() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  g.addColorStop(0, 'rgba(6, 8, 16, 0.68)');
  g.addColorStop(0.55, 'rgba(6, 8, 16, 0.28)');
  g.addColorStop(1, 'rgba(6, 8, 16, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return makeTex(c, { srgb: false, aniso: 2 });
}

function createWarmPoolTex() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255, 228, 181, 0.36)');
  g.addColorStop(0.42, 'rgba(255, 220, 163, 0.14)');
  g.addColorStop(0.74, 'rgba(255, 210, 155, 0.04)');
  g.addColorStop(1.0, 'rgba(255, 210, 155, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return makeTex(c, { srgb: true, aniso: 2 });
}

function alignGroupToTrack(grp, sp, latOffset = 0, yOffset = 0) {
  grp.position.set(
    sp.pos.x + sp.right.x * latOffset,
    sp.pos.y + yOffset,
    sp.pos.z + sp.right.z * latOffset
  );
  const m = new THREE.Matrix4();
  const negTan = sp.tangent.clone().negate();
  m.makeBasis(sp.right, sp.normal, negTan);
  grp.quaternion.setFromRotationMatrix(m);
}

function buildApronCone(kit) {
  const cone = new THREE.Group();
  const rubber = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.08, 0.70), kit.rubberMat);
  rubber.position.y = 0.04;
  cone.add(rubber);
  const orange = new THREE.MeshStandardMaterial({ color: '#f46628', roughness: 0.80 });
  const stripe = new THREE.MeshStandardMaterial({ color: '#e8e4da', roughness: 0.58 });
  for (const [bottom, top, start, end, material] of [
    [0.27, 0.18, 0.08, 0.52, orange],
    [0.18, 0.135, 0.52, 0.70, stripe],
    [0.135, 0.048, 0.70, 1.10, orange],
  ]) {
    const section = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, end - start, 10), material);
    section.position.y = (start + end) * 0.5;
    cone.add(section);
  }
  return cone;
}

const coastalLight = {
  sunCol: new THREE.Color('#ffe2bf'), sunInt: 1.66,
  hemiSky: new THREE.Color('#cfdee9'), hemiInt: 0.94,
  fogCol: new THREE.Color('#a09d9e'), envInt: 0.86,
};
export const AIRPORT_ROOM_PROFILES = {
  air_s1: coastalLight, air_s2: coastalLight, air_s3: coastalLight, air_s4: coastalLight,
};

export function buildAirportWorld(scene, track, maxAniso = 8, isMobile = false) {
  const colliders = [];
  const samples = track.samples;
  const railFrame = (sp, side) => track.railFrames?.[side < 0 ? 0 : 1][sp.i];
  const railPoint = (sp, side, offset) => {
    const rail = railFrame(sp, side);
    const { pos, right } = rail ?? sp;
    return pos.clone().addScaledVector(right, side * (offset + (rail ? 0 : sp.halfW)));
  };
  const N = track.N;
  const dummy = new THREE.Object3D();
  const kit = createAirportMaterialKit(maxAniso);
  const softGlowTex = createSoftGlowTex();
  const billboardsReady = addAirportBillboards(scene, track, maxAniso, isMobile);

  const spinFans = [];
  const strobeLights = [];
  const animatedWindsocks = [];
  const emergencyBeacons = [];
  const animatedMarshalers = [];

  // Strict track-clearance guard so NO collider or prop ever blocks the 1,459m downhill Akagi road!
  const isTrackClearXZ = (cx, cz, pad = 2.0) => {
    for (let i = 0; i < N; i += 3) {
      const sp = samples[i];
      if (Math.hypot(cx - sp.pos.x, cz - sp.pos.z) < (sp.halfW || 5.6) + pad) return false;
    }
    return true;
  };
  const addBoxCollider = (cx, cz, w, d, maxY = 18, label = 'airport_prop') => {
    const rad = Math.hypot(w * 0.5, d * 0.5);
    if (!isTrackClearXZ(cx, cz, rad * 0.72 + 1.0)) return;
    colliders.push({ type: 'box', cx, cz, hx: w * 0.5, hz: d * 0.5, maxY, label });
  };
  const addCircleCollider = (cx, cz, r, maxY = 18, label = 'airport_prop') => {
    if (!isTrackClearXZ(cx, cz, r + 1.0)) return;
    colliders.push({ type: 'circle', cx, cz, r, maxY, label });
  };

  const aoMat = new THREE.MeshBasicMaterial({ map: createContactAOTex(), transparent: true, depthWrite: false, opacity: 0.88 });
  const aoGeo = new THREE.PlaneGeometry(1, 1); aoGeo.rotateX(-Math.PI / 2);
  const addAO = (x, z, sx, sz, y = 0.05) => {
    const m = new THREE.Mesh(aoGeo, aoMat);
    m.position.set(x, y, z); m.scale.set(sx, 1, sz); scene.add(m);
  };

  const makeHaloSprite = (hex, size = 3.2, opacity = 0.85) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: softGlowTex,
      color: hex,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    sp.scale.set(size, size, 1);
    return sp;
  };

  // =========================================================================
  // 1. REAL-TIME PHYSICAL SUNSET SKY DOME (Paired w/ Real Camera `venice_sunset_1k.hdr` IBL!) + SMOOTH GLSL OCEAN!
  // =========================================================================
  const coast = buildAirportCoast(scene, isMobile);

  // Real 3D Twin-Tower Cable-Stayed Coastal Suspension Bridge across the Sunset Bay (like Tsing Ma / Kansai Sky Gate!)
  {
    const brGrp = new THREE.Group();
    brGrp.position.set(-390, -2.5, -245);
    brGrp.rotation.y = 0.52;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(360, 3.2, 11), kit.darkMat);
    deck.position.y = 26; brGrp.add(deck);
    // Warm amber glowing bridge street-lamp ribbon along full span
    const deckLights = new THREE.Mesh(new THREE.BoxGeometry(356, 0.75, 11.4), kit.glowAmber);
    deckLights.position.y = 28.1; brGrp.add(deckLights);
    for (const tx of [-92, 92]) {
      for (const tz of [-5.2, 5.2]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(4.2, 92, 3.4), kit.steelMat);
        leg.position.set(tx, 46, tz); brGrp.add(leg);
      }
      for (const cy of [46, 72, 90]) {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.2, 13.5), kit.steelMat);
        cross.position.set(tx, cy, 0); brGrp.add(cross);
      }
      const bBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), kit.glowRed);
      bBeacon.position.set(tx, 93.8, 0); brGrp.add(bBeacon);
      const bHalo = makeHaloSprite('#ff2a38', 11.0, 0.85);
      bHalo.position.set(tx, 93.8, 0); brGrp.add(bHalo);
      strobeLights.push(bBeacon);
      // Fan of gleaming sunset-lit steel stay cables!
      for (let c = 1; c <= 5; c++) {
        for (const dir of [-1, 1]) {
          const spanX = dir * c * 16.5;
          const topY = 88 - c * 4.5;
          const len = Math.hypot(spanX, topY - 27);
          const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, len, 5), kit.chromeMat);
          cab.position.set(tx + spanX * 0.5, (topY + 27) * 0.5, 4.6);
          cab.rotation.z = Math.atan2(spanX, topY - 27);
          brGrp.add(cab);
        }
      }
    }
    scene.add(brGrp);
  }

  // Smooth Real-Time GLSL Sunset Coastal Ocean Shader (zero distant moiré stripes, Fresnel sky reflection + sun glitter path!)
  // Main Weathered Concrete International Airport Tarmac Island Plateau
  const apronMesh = new THREE.Mesh(
    new THREE.BoxGeometry(AIRPORT_APRON_LAYOUT.width, 3.0, AIRPORT_APRON_LAYOUT.length),
    new THREE.MeshStandardMaterial({ map: createApronConcreteTex(maxAniso), roughness: 0.76, metalness: 0.08 })
  );
  apronMesh.position.set(AIRPORT_APRON_LAYOUT.x, -1.5, AIRPORT_APRON_LAYOUT.z);
  apronMesh.name = 'Original concrete apron';
  apronMesh.receiveShadow = true;
  scene.add(apronMesh);

  // Airport Seawall Perimeter Security Fence (InstancedMesh posts + upper rail framing the island edge!)
  {
    const fencePts = [];
    for (let x = -455; x <= 345; x += 24) { fencePts.push([x, -325, 0]); fencePts.push([x, 345, 0]); }
    for (let z = -305; z <= 325; z += 24) { fencePts.push([-458, z, Math.PI / 2]); fencePts.push([348, z, Math.PI / 2]); }
    const fPostInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.14, 3.6, 6), kit.steelMat, fencePts.length);
    const fWireInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(24, 2.8),
      new THREE.MeshStandardMaterial({
        map: createPerimeterMeshTexture(maxAniso), metalness: 0.56, roughness: 0.65,
        side: THREE.DoubleSide, alphaTest: 0.19, alphaToCoverage: !isMobile,
      }),
      fencePts.length
    );
    const fRailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(24, 0.065, 0.065), kit.steelMat, fencePts.length);
    fencePts.forEach(([fx, fz, ry], idx) => {
      dummy.position.set(fx, 1.8, fz); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
      fPostInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(fx, 1.7, fz); dummy.updateMatrix();
      fWireInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(fx, 3.12, fz); dummy.updateMatrix();
      fRailInst.setMatrixAt(idx, dummy.matrix);
    });
    fPostInst.instanceMatrix.needsUpdate = true; fWireInst.instanceMatrix.needsUpdate = true;
    fRailInst.instanceMatrix.needsUpdate = true;
    scene.add(fPostInst, fWireInst, fRailInst);
  }

  // Painted International Runway 07R / 25L + Lush Mowed Airfield Grass Shoulders!
  const runwayGrp = new THREE.Group();
  runwayGrp.position.set(AIRPORT_RUNWAY_LAYOUT.x, 0.03, AIRPORT_RUNWAY_LAYOUT.z);
  runwayGrp.rotation.y = AIRPORT_RUNWAY_LAYOUT.yaw;
  const runwayMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(AIRPORT_RUNWAY_LAYOUT.width, AIRPORT_RUNWAY_LAYOUT.length),
    new THREE.MeshStandardMaterial({ map: createRunway07RTex(maxAniso), roughness: 0.56, metalness: 0.10, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  runwayMesh.name = 'Original Runway 07R pavement';
  runwayMesh.rotation.x = -Math.PI / 2; runwayMesh.receiveShadow = true; runwayGrp.add(runwayMesh);
  const grassMat = new THREE.MeshStandardMaterial({ map: createGrassShoulderTex(maxAniso), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1 });
  const verges = [];
  for (const gx of [-37, 37]) {
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(24, 560), grassMat);
    gr.rotation.x = -Math.PI / 2; gr.position.set(gx, -0.005, 0); gr.receiveShadow = true;
    runwayGrp.add(gr);
    verges.push(gr);
  }
  scene.add(runwayGrp);

  // =========================================================================
  // 2. GRAND ILLUMINATED START, CHECKPOINT 1-3 & FINISH RUNWAY GANTRIES
  // =========================================================================
  const addTrackArch = (sampleIdx, title, sub, bgHex, accentHex = '#ffd048') => {
    const sp = samples[Math.min(N - 1, Math.max(0, sampleIdx))];
    const g = new THREE.Group();
    alignGroupToTrack(g, sp, 0, 0);
    const hw = sp.halfW + 1.05;
    for (const sgn of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 9.6, 10), kit.steelMat);
      pil.position.set(sgn * hw, 4.8, 0); pil.castShadow = true; g.add(pil);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), kit.glowAmber);
      beacon.position.set(sgn * hw, 10.1, 0); g.add(beacon);
      const halo = makeHaloSprite('#ffaa38', 3.4, 0.78);
      halo.position.set(sgn * hw, 10.1, 0); g.add(halo);
    }
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(hw * 2 + 1.8, 2.5, 0.9),
      new THREE.MeshStandardMaterial({
        map: createBannerTex(title, sub, bgHex, accentHex, maxAniso),
        emissive: bgHex, emissiveIntensity: 0.28, roughness: 0.35,
      })
    );
    board.position.set(0, 8.8, 0); board.castShadow = true; g.add(board);
    scene.add(g);
  };
  addTrackArch(0,   '✈ AKAGI AIRPORT',      'DEPARTURES SKYBRIDGE · DOWNHILL START', '#f16622', '#141c2c');
  addTrackArch(282, 'CHECKPOINT 1',         'S2 AIRSIDE GLASS CONCOURSE',            '#1a5fb4', '#ffd048');
  addTrackArch(514, 'CHECKPOINT 2',         'S3 INTERNATIONAL CARGO APRON',          '#167a62', '#ffd048');
  addTrackArch(725, 'CHECKPOINT 3',         'S4 RUNWAY 07R & HANGAR GAUNTLET',       '#b83254', '#ffd048');
  addTrackArch(N - 1, '🏁 RUNWAY 07R FINISH', 'AKAGI AIRPORT · SPRINT FINISH', '#f16622', '#fff4cc');

  // =========================================================================
  // 3. PHASE 2 NEAR-TRACK VIADUCT DETAILS: CAT'S EYES, HAIRPIN CHEVRONS, EXPANSION JOINTS & ICAO SIGNBOXES!
  // =========================================================================
  // A) Reflective Cat's-Eye Road Studs lining both edges of the entire 1,459m course (1 Draw Call!)
  {
    const studPts = [];
    for (let i = 3; i < N - 3; i += 6) {
      const sp = samples[i];
      for (const sgn of [-1, 1]) {
        const p = railPoint(sp, sgn, -0.36);
        studPts.push([p.x, p.y + 0.04, p.z]);
      }
    }
    const studInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.18, 0.06, 0.28),
      new THREE.MeshBasicMaterial({ color: '#ffd278' }),
      studPts.length
    );
    studPts.forEach(([sx, sy, sz], k) => {
      dummy.position.set(sx, sy, sz); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
      studInst.setMatrixAt(k, dummy.matrix);
    });
    studInst.instanceMatrix.needsUpdate = true;
    scene.add(studInst);
  }

  // Approach-facing bend chevrons on the outside of each sharp turn.
  {
    const chevSpecs = [];
    for (let i = 16; i < N - 16; i += 6) {
      const sp = samples[i];
      if (Math.abs(sp.curvature) > 0.044) {
        chevSpecs.push({ sp, turnSide: Math.sign(sp.curvature) });
      }
    }
    if (chevSpecs.length > 0) {
      const chevHousing = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 1.15, 0.14), kit.darkMat, chevSpecs.length);
      const chevPostInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 6), kit.steelMat, chevSpecs.length);
      const faceGeo = new THREE.PlaneGeometry(1.15, 1.15);
      let slot = 0;
      for (const turnSide of [-1, 1]) {
        const bends = chevSpecs.filter(spec => spec.turnSide === turnSide);
        if (!bends.length) continue;
        const tex = createChevronSignTex(turnSide, maxAniso);
        const mat = new THREE.MeshStandardMaterial({
          map: tex, emissive: '#ffaa20', emissiveMap: tex, emissiveIntensity: 0.65, roughness: 0.25,
        });
        const faces = new THREE.InstancedMesh(faceGeo, mat, bends.length);
        faces.name = turnSide < 0 ? 'Airport left bend chevrons' : 'Airport right bend chevrons';
        bends.forEach(({ sp }, i) => {
          const offset = -(sp.halfW + 0.62) * turnSide;
          dummy.scale.setScalar(1);
          alignGroupToTrack(dummy, sp, offset, 1.55);
          dummy.updateMatrix();
          chevHousing.setMatrixAt(slot, dummy.matrix);

          // The printed face sits just in front of the +Z side, towards approaching drivers.
          dummy.position.addScaledVector(sp.tangent, -0.072);
          dummy.updateMatrix();
          faces.setMatrixAt(i, dummy.matrix);

          alignGroupToTrack(dummy, sp, offset, 0.68);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          chevPostInst.setMatrixAt(slot++, dummy.matrix);
        });
        faces.instanceMatrix.needsUpdate = true;
        scene.add(faces);
      }
      chevHousing.instanceMatrix.needsUpdate = true;
      chevPostInst.instanceMatrix.needsUpdate = true;
      scene.add(chevHousing, chevPostInst);
    }
  }

  // C) Steel Viaduct Expansion Joint Strips on S1/S2 elevated deck (tactile road realism!)
  const expansionJointIndices = [60, 130, 210, 310, 410];
  {
    const ejMat = new THREE.MeshStandardMaterial({ color: '#586270', metalness: 0.85, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const ejIdx of expansionJointIndices) {
      const sp = samples[ejIdx];
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(sp.halfW * 2 - 0.4, 0.55), ejMat);
      strip.geometry.rotateX(-Math.PI / 2);
      alignGroupToTrack(strip, sp, 0, 0.03);
      scene.add(strip);
    }
  }

  // Route arrows follow the next stretch of the one-way circuit.
  const icaoSigns = [
    { idx: 18,  side: +1, mode: 'yellow', text: 'DEPARTURES · A1' },
    { idx: 266, side: -1, mode: 'black',  text: 'TWY B1' },
    { idx: 325, side: +1, mode: 'yellow', text: 'GATES B1–B2 · 07R' },
    { idx: 502, side: -1, mode: 'black',  text: 'CARGO APRON C4' },
    { idx: 710, side: +1, mode: 'red',    text: '07R-25L CAT III' },
    { idx: 860, side: -1, mode: 'red',    text: 'RUNWAY 07R HOLD' },
  ];
  const guidanceSigns = [];
  for (const sg of icaoSigns) {
    const sp = samples[sg.idx];
    const directional = sg.mode === 'yellow';
    let text = sg.text;
    if (directional) {
      const ahead = samples[Math.min(sg.idx + 12, N - 1)].pos.clone().sub(sp.pos);
      const angle = Math.atan2(ahead.dot(sp.right), ahead.dot(sp.tangent));
      const arrow = angle < -Math.PI / 8 ? '←' : angle > Math.PI / 8 ? '→' : '↑';
      text = angle < -Math.PI / 8 ? arrow + ' ' + text : text + ' ' + arrow;
    }
    const box = buildICAOSignbox(kit, sg.mode, text, maxAniso, { showBack: !directional });
    box.name = text;
    alignGroupToTrack(box, sp, sg.side * (sp.halfW + 2.6), 0);
    scene.add(box);
    guidanceSigns.push({ box, side: sg.side });
  }

  // E) S1 & S2 Graceful Curved-Arm Cantilever Viaduct Streetlamps + Warm Golden Road Halos!
  {
    const lampIndices = [];
    for (let i = 26; i <= 470; i += 32) lampIndices.push(i);
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.17, 7.8, 8);
    const armGeo = new THREE.CylinderGeometry(0.08, 0.10, 3.2, 6);
    const headGeo = new THREE.BoxGeometry(0.65, 0.18, 1.15);
    const ledGeo = new THREE.PlaneGeometry(0.55, 0.95);
    const lampBatches = isMobile
      ? [[poleGeo, kit.steelMat], [armGeo, kit.steelMat], [headGeo, kit.darkMat], [ledGeo, kit.glowAmber]]
        .map(([geometry, material]) => new THREE.InstancedMesh(geometry, material, lampIndices.length))
      : null;
    const lampHaloPositions = [];
    for (let k = 0; k < lampIndices.length; k++) {
      const sp = samples[lampIndices[k]];
      const preferredSide = k % 2 === 0 ? -1 : 1;
      const side = railFrame(sp, preferredSide) ? -preferredSide : preferredSide;
      const lg = new THREE.Group();
      const pole = new THREE.Mesh(poleGeo, kit.steelMat);
      pole.position.y = 3.9; pole.castShadow = !isMobile; lg.add(pole);
      // Curved cantilever outreach arm reaching inward over the viaduct asphalt!
      const arm = new THREE.Mesh(armGeo, kit.steelMat);
      arm.position.set(-side * 1.35, 8.15, 0);
      arm.rotation.z = side * 1.18; lg.add(arm);
      const head = new THREE.Mesh(headGeo, kit.darkMat);
      head.position.set(-side * 2.65, 8.55, 0); lg.add(head);
      const led = new THREE.Mesh(ledGeo, kit.glowAmber);
      led.rotation.x = Math.PI / 2; led.position.set(-side * 2.65, 8.44, 0); lg.add(led);
      alignGroupToTrack(lg, sp, side * (sp.halfW + 0.72), 0);
      if (lampBatches) {
        lg.updateMatrixWorld(true);
        lg.children.forEach((part, index) => lampBatches[index].setMatrixAt(k, part.matrixWorld));
      } else {
        scene.add(lg);
      }
      // World position of the warm LED fixture for 1-draw-call Points halo batch
      const wx = sp.pos.x + sp.right.x * (side * (sp.halfW + 0.72 - 2.65));
      const wy = sp.pos.y + 8.42;
      const wz = sp.pos.z + sp.right.z * (side * (sp.halfW + 0.72 - 2.65));
      lampHaloPositions.push(wx, wy, wz);
    }
    if (lampBatches) scene.add(...lampBatches);
    const lhGeo = new THREE.BufferGeometry();
    lhGeo.setAttribute('position', new THREE.Float32BufferAttribute(lampHaloPositions, 3));
    scene.add(new THREE.Points(lhGeo, new THREE.PointsMaterial({
      map: softGlowTex, color: '#ffdc9d', size: isMobile ? 3.5 : 4.5,
      sizeAttenuation: true, transparent: true, opacity: 0.52,
      blending: THREE.AdditiveBlending, depthWrite: false,
    })));
  }

  // F) S4 Runway 07R Alternating Red-and-White Airport Safety Markers + Painted Apron Stencil Decals!
  {
    const barPts = [];
    for (let i = 732; i < N - 14; i += 10) {
      const sp = samples[i];
      for (const side of [-1, 1]) {
        const stepIdx = Math.floor((i - 732) / 10);
        barPts.push({ pos: railPoint(sp, side, 1.55), red: (stepIdx + (side > 0 ? 1 : 0)) % 2 === 0 });
      }
    }
    const barGeo = new THREE.CylinderGeometry(0.16, 0.34, 0.68, 8);
    const redCount = barPts.filter((b) => b.red).length;
    const whtCount = barPts.length - redCount;
    const barRedMat = new THREE.MeshStandardMaterial({ color: '#c82428', roughness: 0.48, metalness: 0.08 });
    const barWhtMat = new THREE.MeshStandardMaterial({ color: '#c6ccd4', roughness: 0.56, metalness: 0.06 });
    const redBarInst = new THREE.InstancedMesh(barGeo, barRedMat, Math.max(1, redCount));
    const whtBarInst = new THREE.InstancedMesh(barGeo, barWhtMat, Math.max(1, whtCount));
    let ri = 0, wi = 0;
    for (const bp of barPts) {
      dummy.position.copy(bp.pos);
      dummy.position.y += 0.34;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      if (bp.red) redBarInst.setMatrixAt(ri++, dummy.matrix);
      else whtBarInst.setMatrixAt(wi++, dummy.matrix);
    }
    redBarInst.instanceMatrix.needsUpdate = true;
    whtBarInst.instanceMatrix.needsUpdate = true;
    scene.add(redBarInst, whtBarInst);

    // Large Painted Aviation Stencil Decals on the Apron Tarmac!
    const decalSpecs = [
      { text: 'TWY A',    col: '#f6c324', x: 96,   z: -94,  ry: 0.4,  w: 18, h: 9 },
      { text: 'GATE B1',  col: '#f6c324', x: 186,  z: -6,   ry: 1.55, w: 18, h: 9 },
      { text: 'CARGO C4', col: '#f6c324', x: -72,  z: 118,  ry: 0.25, w: 22, h: 10 },
      { text: '07R HOLD', col: '#ff4242', x: -194, z: 162,  ry: -0.5, w: 22, h: 10 },
    ];
    for (const ds of decalSpecs) {
      if (!isTrackClearXZ(ds.x, ds.z, 3.0)) continue;
      const dMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(ds.w, ds.h),
        new THREE.MeshStandardMaterial({
          map: createApronStencilDecalTex(ds.text, ds.col, maxAniso),
          transparent: true, roughness: 0.80, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
        })
      );
      dMesh.rotation.x = -Math.PI / 2; dMesh.rotation.z = ds.ry;
      dMesh.position.set(ds.x, 0.042, ds.z);
      scene.add(dMesh);
    }
  }

  // =========================================================================
  // 4. HERO SCULPTED AVIATION LANDMARKS (3D INTERIORS + 3 INDEPENDENT CAD .GLB HERO MODELS!)
  // =========================================================================
  // Passenger terminals and boarding bridges along S1 and S2.
  const jetbridgeHosts = [];
  const terminalHosts = [];
  for (const ts of AIRPORT_TERMINALS) {
    // Use independent CAD `./models/jetbridge_module.glb` instead of procedural jetbridge!
    const t = buildTerminalWithJetbridge(kit, ts.len, false, isMobile, ts.gate);
    t.position.set(ts.x, 0, ts.z); t.rotation.y = ts.ry;
    t.name = ts.gate;
    terminalHosts.push({ group: t, length: ts.len, model: ts.model, shellParts: [...t.children] });
    scene.add(t);
    if (ts.jb) {
      const jbHost = new THREE.Group();
      jbHost.position.set(7.5, 0, 0);
      t.add(jbHost);
      jetbridgeHosts.push(jbHost);
    }
  }

  // B) 3 Parked CAD A350-1000 Widebody Airliners (`./models/a350_widebody.glb`) + ERA Stand Markings + Marshalers!
  const standMarkMat = new THREE.MeshStandardMaterial({
    map: createApronStandMarkingTex(maxAniso), transparent: true, roughness: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
  });
  const parkedJetHosts = [];
  for (const js of AIRPORT_STANDS) {
    if (!isTrackClearXZ(js.x, js.z, 22)) continue;
    const host = new THREE.Group();
    host.position.set(js.x, 0, js.z);
    host.rotation.y = js.ry;
    host.name = 'Original aircraft stand ' + js.livery;
    scene.add(host);
    parkedJetHosts.push({ host, livery: js.livery });

    // Painted Aircraft Parking Stand Lead-in Line & ERA Safety Box underneath each parked widebody!
    const stand = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), standMarkMat);
    stand.rotation.x = -Math.PI / 2; stand.rotation.z = -js.ry;
    stand.position.set(js.x, 0.04, js.z); scene.add(stand);
    addAO(js.x, js.z, 46, 46, 0.06);
    addCircleCollider(js.x, js.z, 14, 14, 'widebody_airliner');

    // Animated Ground Marshaler standing cleanly ahead of the nose waving twin orange wands!
    if (js.marshaler) {
      const mx = js.x + Math.sin(js.ry) * 26;
      const mz = js.z + Math.cos(js.ry) * 26;
      if (isTrackClearXZ(mx, mz, 3.0)) {
        const msh = buildApronMarshaler(kit);
        msh.group.position.set(mx, 0, mz);
        msh.group.rotation.y = js.ry + Math.PI;
        scene.add(msh.group);
        animatedMarshalers.push(msh);
      }
    }
  }

  // C) 4th Dynamic CAD A350-1000 Airliner Climbing Majestically Into the Blazing Sunset Over Runway 07R!
  const takeoffJetGroup = new THREE.Group();
  takeoffJetGroup.name = 'Original takeoff path';
  const tkHalo = makeHaloSprite('#fff6d6', 7.5, 0.92);
  tkHalo.position.set(0, 2.2, 18.0); takeoffJetGroup.add(tkHalo);
  const trailMat = new THREE.MeshBasicMaterial({ color: '#ffd8b0', transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
  for (const sx of [-25.6, 25.6]) {
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 34), trailMat);
    tr.rotation.x = Math.PI / 2; tr.position.set(sx, 6.4, -22.0);
    takeoffJetGroup.add(tr);
  }
  scene.add(takeoffJetGroup);

  // C2) PHASE 3 + v20: 2 Distant Inbound Landing Aircraft (Upgraded to real Boeing 787-9 GLB!)
  const inboundPlanes = [];
  for (let p = 0; p < 2; p++) {
    const ig = new THREE.Group();
    const lLight = makeHaloSprite('#fff5d0', 11.5, 0.95);
    lLight.position.set(0, -0.3, 6.2); ig.add(lLight);
    const navL = makeHaloSprite('#ff2a38', 4.5, 0.8); navL.position.set(-7.5, 0.2, 0); ig.add(navL);
    const navR = makeHaloSprite('#24ff78', 4.5, 0.8); navR.position.set(+7.5, 0.2, 0); ig.add(navR);
    scene.add(ig);
    inboundPlanes.push({ group: ig, offset: p * 0.5 });
  }

  // D) Soaring 55m Architectural CAD ATC Control Tower (`./models/atc_control_tower.glb`) + Pinnacle Red Halo!
  const atcHost = new THREE.Group();
  atcHost.position.set(-148, 0, 74);
  const atcBeaconHalo = makeHaloSprite('#ff2a38', 6.5, 0.94);
  atcBeaconHalo.position.set(0, 55.2, 0);
  atcHost.add(atcBeaconHalo);
  strobeLights.push(atcBeaconHalo);
  scene.add(atcHost);
  const atcRadarRef = { node: null };
  addAO(-148, 74, 26, 26);
  addCircleCollider(-148, 74, 9.0, 56, 'atc_tower');

  // E) Open-Bay Aviation Maintenance Hangar + Giant Cutaway Spinning Turbofan Engine in S4!
  const hangar = buildMaintenanceHangar(kit, isMobile);
  hangar.group.position.set(AIRPORT_HANGAR_LAYOUT.x, 0, AIRPORT_HANGAR_LAYOUT.z);
  hangar.group.rotation.y = AIRPORT_HANGAR_LAYOUT.yaw;
  hangar.group.name = 'Original open maintenance hangar';
  scene.add(hangar.group);
  spinFans.push(...hangar.spinFans);
  addAO(-248, 140, 54, 54);

  // E2) PHASE 2 + BATCH 2: ARFF Fire Rescue Station + Independent CAD 8x8 Rosenbauer Panther Crash Tenders!
  let fireSt = null;
  if (isTrackClearXZ(-286, 86, 16)) {
    fireSt = buildCrashFireStation(kit, maxAniso);
    fireSt.position.set(-286, 0, 86);
    fireSt.rotation.y = 0.48;
    scene.add(fireSt);
    addAO(-286, 86, 36, 26);
    addBoxCollider(-286, 86, 28, 16, 12, 'arff_fire_station');
  }
  const pantherHosts = [];
  for (const [px, pz, pry] of [[-272, 108, 0.72], [-156, 224, -0.45]]) {
    if (!isTrackClearXZ(px, pz, 7.5)) continue;
    const pHost = new THREE.Group();
    pHost.position.set(px, 0, pz); pHost.rotation.y = pry;
    const hb = makeHaloSprite('#38a8ff', 3.4, 0.9); hb.position.set(-0.68, 3.82, 3.92); pHost.add(hb);
    const hr = makeHaloSprite('#ff2a38', 3.4, 0.9); hr.position.set(+0.68, 3.82, 3.92); pHost.add(hr);
    emergencyBeacons.push(hb, hr);
    scene.add(pHost);
    pantherHosts.push(pHost);
    addAO(px, pz, 10, 13);
    addBoxCollider(px, pz, 4.4, 11.4, 6, 'arff_panther');
  }

  // F) Fleet of Sculpted Ground Support Vehicles (JET A-1 Fuel Tankers upgraded to independent CAD `.glb`!)
  const fuelTankerHosts = [];
  const parkedServiceVehicles = [];
  const gseSpecs = [
    { type: 'push',  x: 158,  z: +38,  ry: 0.6 },
    { type: 'push',  x: +26,  z: +112, ry: 2.1 },
    { type: 'push',  x: -178, z: +142, ry: -0.9 },
    ...AIRPORT_PARKED_CATERING.map(position => ({ ...position, type: 'cater' })),
    { type: 'fuel',  x: +52,  z: +108, ry: -0.6 },
    { type: 'fuel',  x: -66,  z: +106, ry: 2.5 },
    { type: 'fuel',  x: -176, z: +242, ry: 0.8 },
    { type: 'bus',   x: 174,  z: +110, ry: -0.4 },
    { type: 'bus',   x: +8,   z: +198, ry: 1.5 },
    { type: 'bus',   x: -310, z: +176, ry: -1.2 },
  ];
  for (const gs of gseSpecs) {
    if (!isTrackClearXZ(gs.x, gs.z, 6.2)) continue;
    if (gs.type === 'fuel') {
      const fHost = new THREE.Group();
      fHost.position.set(gs.x, 0, gs.z); fHost.rotation.y = gs.ry;
      const amb = makeHaloSprite('#ffae28', 2.4, 0.85); amb.position.set(0, 3.68, 3.55); fHost.add(amb);
      emergencyBeacons.push(amb);
      scene.add(fHost);
      fuelTankerHosts.push(fHost);
    } else {
      let mesh;
      if (gs.type === 'push') mesh = buildPushbackTractor(kit);
      else if (gs.type === 'cater') mesh = buildCateringHiLiftTruck(kit, true);
      else mesh = buildApronBus(kit);
      mesh.position.set(gs.x, 0, gs.z); mesh.rotation.y = gs.ry;
      scene.add(mesh);
      parkedServiceVehicles.push({ group: mesh, type: gs.type });
    }
    addAO(gs.x, gs.z, 9, 11);
    addBoxCollider(gs.x, gs.z, 4.4, 9.8, 7, `gse_${gs.type}`);
  }

  // F2) PHASE 3: LIVE PATROLLING GROUND SUPPORT VEHICLES (Checkered FOLLOW ME Car + 3-Car Baggage Tug Train + Apron Bus!)
  const patrolVehicles = [];
  const lanePaint = new THREE.MeshStandardMaterial({ color: '#aaa99e', roughness: .86, side: THREE.DoubleSide });
  const servicePaint = [];
  function markServiceLanes(curve) {
    const length = curve.getLength();
    for (let s = 0; s + 2.5 < length; s += 8.4) {
      const start = curve.getPointAt(s / length);
      const end = curve.getPointAt((s + 2.5) / length);
      const edge = end.clone().sub(start).normalize().cross(new THREE.Vector3(0, 1, 0));
      for (const side of [-1, 1]) {
        const lateral = edge.clone().multiplyScalar(side * 1.90);
        const a = start.clone().add(lateral), b = end.clone().add(lateral);
        for (const [point, sign] of [[a, -1], [a, 1], [b, 1], [a, -1], [b, 1], [b, -1]]) {
          servicePaint.push(point.x + edge.x * sign * .035, .018, point.z + edge.z * sign * .035);
        }
      }
    }
  }
  const makePatrolPath = (pts, speed, buildRes, type) => {
    // Only use track-clear waypoints on flat apron below viaduct or wide apron lanes!
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true);
    markServiceLanes(curve);
    buildRes.group.name = 'Airport patrol ' + type;
    scene.add(buildRes.group);
    if (buildRes.beacon) {
      buildRes.beacon.add(makeHaloSprite('#ffae28', 1.25, 0.66));
      emergencyBeacons.push(buildRes.beacon);
    }
    patrolVehicles.push({ group: buildRes.group, beacon: buildRes.beacon, type, curve,
      speed, wheelStep: curve.getLength() * speed * AIRPORT_WORLD_SCALE, wheels: [], u: 0 });
  };
  // 1) FOLLOW ME Guide Car patrolling apron lane beside S2/S3!
  makePatrolPath([[90, 42], [18, 44], [-8, 12], [68, -2]], 0.045, buildFollowMeCar(kit), 'guide');
  // 2) 3-Car Baggage Tug Train looping across Airside Cargo Apron!
  makePatrolPath([[-78, 18], [-128, 36], [-104, 86], [-56, 62]], 0.032, buildBaggageTugTrain(kit), 'train');
  // 3) Live Cruising Apron Shuttle Bus near S1/S2 waterfront apron!
  {
    const liveBus = buildApronBus(kit);
    makePatrolPath([[88, -110], [56, -68], [86, -24], [116, -72]], 0.028, { group: liveBus, beacon: null }, 'bus');
  }
  const serviceLinesGeometry = new THREE.BufferGeometry();
  serviceLinesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(servicePaint, 3));
  serviceLinesGeometry.computeVertexNormals();
  const serviceLines = new THREE.Mesh(serviceLinesGeometry, lanePaint);
  serviceLines.name = 'Painted service lanes following original patrol paths';
  serviceLines.receiveShadow = true;
  scene.add(serviceLines);

  // G) 48+ Instanced CAD Corrugated LD3 Aviation Containers on 4-Wheel Roller Dollies (`./models/uld_ld3_dolly.glb`)!
  const uldPts = [];
  for (let i = 0; i < 65; i++) {
    const ux = -220 + ((i * 67) % 340);
    const uz = 68 + ((i * 43) % 160);
    if (isTrackClearXZ(ux, uz, 4.8) && Math.hypot(ux + 148, uz - 74) > 18) {
      uldPts.push([ux, uz, (i % 4) * (Math.PI / 2) + 0.15]);
    }
  }

  // All airport meshes and the Draco decoder are served with the game.
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('./assets/draco/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  if (isMobile) dracoLoader.setWorkerLimit(2);
  const loadedModels = new Map();
  const pendingModels = [];
  let activeMobileLoads = 0;
  function loadNextMobileModel() {
    if (activeMobileLoads >= 3 || !pendingModels.length) return;
    activeMobileLoads++;
    pendingModels.shift()().finally(() => {
      activeMobileLoads--;
      loadNextMobileModel();
    });
  }
  const loadGlb = (filename) => {
    if (!isMobile) return gltfLoader.loadAsync('./assets/models/' + filename);
    if (!loadedModels.has(filename)) {
      const asset = MOBILE_MODELS.has(filename) ? 'mobile/' + filename : filename;
      const load = new Promise((resolve, reject) => {
        pendingModels.push(() => gltfLoader.loadAsync('./assets/models/' + asset).then(resolve, reject));
        loadNextMobileModel();
      });
      loadedModels.set(filename, load);
    }
    return loadedModels.get(filename);
  };
  const loadStructure = (filename) => loadGlb(filename).catch((error) => {
    console.warn('Using original geometry for ' + filename, error);
    return null;
  });
  const loadScenicModel = isMobile ? loadStructure : loadGlb;
  const blendedGlass = new WeakMap();
  function useMobileGlass(material) {
    if (!(material?.transmission > 0)) return material;
    if (!blendedGlass.has(material)) {
      // Avoid redrawing the entire view for refraction through distant ground-service glass.
      const glass = material.clone();
      glass.opacity = Math.min(material.opacity, THREE.MathUtils.lerp(1, 0.35, material.transmission));
      glass.transmission = 0;
      glass.transmissionMap = null;
      glass.thicknessMap = null;
      glass.transparent = true;
      glass.depthWrite = false;
      glass.forceSinglePass = true;
      blendedGlass.set(material, glass);
    }
    return blendedGlass.get(material);
  }

  const setupAirlinerInstance = (templateScene, livery) => {
    const inst = templateScene.clone(true);
    inst.scale.setScalar(1 / AIRPORT_WORLD_SCALE);
    const liveryMap = {
      lala: { fuseMat: kit.fuselageLala, tailCol: 0xf16622, tailEm: 0x3e1708 },
      blue: { fuseMat: kit.fuselageBlue, tailCol: 0x1a5fb4, tailEm: 0x092042 },
      teal: { fuseMat: kit.fuselageTeal, tailCol: 0x168a72, tailEm: 0x083228 },
    }[livery] || { fuseMat: kit.fuselageLala, tailCol: 0xf16622, tailEm: 0x3e1708 };

    inst.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = !isMobile;
      obj.receiveShadow = true;
      const matName = obj.material?.name || '';
      if (matName === 'A350_Fuselage') {
        const m = obj.material.clone();
        if (livery !== 'lala' && liveryMap.fuseMat?.map) m.map = liveryMap.fuseMat.map;
        m.envMapIntensity = 1.25;
        obj.material = m;
      } else if (matName === 'A350_TailLivery') {
        const m = obj.material.clone();
        m.color.setHex(liveryMap.tailCol);
        m.emissive.setHex(liveryMap.tailEm);
        m.emissiveIntensity = 1.0;
        obj.material = m;
      }
    });
    for (const fanName of ['Fan_L', 'Fan_R']) {
      const fanNode = inst.getObjectByName(fanName);
      if (fanNode) spinFans.push(fanNode);
    }
    // Add glowing wingtip & dorsal strobe halo sprites!
    for (const [sx, sy, sz, col] of [[-32.1, 7.9, -8.5, '#ff2a38'], [32.1, 7.9, -8.5, '#24ff78'], [0, 10.4, 6.3, '#ff2a38']]) {
      const h = makeHaloSprite(col, 3.0, 0.88);
      h.position.set(sx, sy, sz);
      inst.add(h);
      strobeLights.push(h);
    }
    return inst;
  };

  const prepShadows = (root) => {
    root.traverse((o) => {
      if (o.isMesh) {
        if (isMobile) o.material = Array.isArray(o.material) ? o.material.map(useMobileGlass) : useMobileGlass(o.material);
        o.castShadow = !isMobile && !o.material?.transparent;
        o.receiveShadow = true;
        for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
          for (const texture of [material?.map, material?.roughnessMap, material?.normalMap]) {
            if (texture) texture.anisotropy = maxAniso;
          }
        }
      }
    });
    return root;
  };

  const cargoEquipmentReady = Promise.all(AIRPORT_CARGO_EQUIPMENT
    .filter(({ x, z }) => isTrackClearXZ(x, z, 6))
    .map(async ({ x, y = 0, z, ry, name, model }) => {
      const gltf = await loadStructure(model);
      if (!gltf) return;
      const equipment = prepShadows(isMobile ? gltf.scene.clone(true) : gltf.scene);
      equipment.name = name;
      equipment.position.set(x, y, z);
      equipment.rotation.y = ry;
      equipment.scale.setScalar(1 / AIRPORT_WORLD_SCALE);
      scene.add(equipment);
      if (y === 0) addAO(x, z, 4.8, 6.5);
    }));

  const upgradedBridgeReady = loadStructure('airport-jet-bridge-upgraded.glb');
  const originalBridgeReady = isMobile
    ? upgradedBridgeReady.then(bridge => bridge ? null : loadStructure('jetbridge_module.glb'))
    : loadGlb('jetbridge_module.glb');
  const readyPromise = Promise.all([
    loadScenicModel(AIRPORT_STANDS[0].model),
    loadScenicModel('atc_control_tower.glb'),
    loadScenicModel('uld_ld3_dolly.glb'),
    loadScenicModel('jet_fuel_tanker.glb'),
    loadScenicModel('panther_fire_truck.glb'),
    originalBridgeReady,
    loadScenicModel('nasa_radar_dish.glb'),
    loadScenicModel('airport-a380.glb'),
    loadScenicModel('airport-b787.glb'),
    loadScenicModel('amv_evtol.glb'),
    loadScenicModel('three_ferrari.glb'),
    isMobile ? null : loadGlb('khronos_traffic_cone.glb'),
    loadStructure('airport-pavilion.glb'),
    Promise.all(terminalHosts.filter(({ model }) => model).map(async ({ model }) => [model, await loadStructure(model)])),
    loadStructure('airport-vault-hangar.glb'),
    upgradedBridgeReady,
    fireSt && loadStructure('airport-fire-station.glb'),
    Promise.all([
      ['push', 'airport-pushback-detail.glb'], ['cater', AIRPORT_CATERING_MODEL],
      ['bus', 'airport-apron-bus.glb'], ['guide', 'airport-ref-guide-buggy.glb'], ['train', 'airport-baggage-train.glb'],
    ].map(async ([type, filename]) => [type, await loadStructure(filename)])),
  ]).then(([
    a350Gltf, atcGltf, uldGltf, fuelGltf, pantherGltf, jbGltf, dishGltf,
    a380Gltf, b787Gltf, evtolGltf, ferrariGltf, coneGltf, pavilionGltf, customTerminals, vaultGltf, upgradedBridge, fireGltf, fleet,
  ]) => {
    const toCourseUnits = 1 / AIRPORT_WORLD_SCALE;
    const terminalModels = new Map(customTerminals);
    for (const { group, length, model, shellParts } of terminalHosts) {
      const customTerminal = terminalModels.get(model);
      const terminalModel = customTerminal || pavilionGltf;
      if (!terminalModel) continue;
      const shell = prepShadows(terminalModel.scene.clone(true));
      if (customTerminal) {
        shell.scale.setScalar(toCourseUnits);
        group.remove(...shellParts);
      } else {
        shell.scale.set(toCourseUnits, toCourseUnits, toCourseUnits * length / 72);
        group.remove(...shellParts.filter(part => part.name !== 'Original terminal gate sign'));
      }
      group.add(shell);
    }
    if (vaultGltf) {
      const shell = prepShadows(vaultGltf.scene);
      shell.scale.setScalar(toCourseUnits);
      hangar.group.remove(...hangar.group.children.filter(part => part !== hangar.engineCradle));
      hangar.group.add(shell);
    }
    if (fireGltf) {
      fireSt.clear();
      const station = prepShadows(fireGltf.scene);
      station.scale.setScalar(toCourseUnits);
      fireSt.add(station);
    }
    const vehicleTemplates = new Map(fleet);
    for (const { group, type, beacon, wheels } of [...parkedServiceVehicles, ...patrolVehicles]) {
      const base = vehicleTemplates.get(type);
      if (!base) continue;
      const vehicle = prepShadows(base.scene.clone(true));
      vehicle.scale.setScalar(toCourseUnits);
      group.remove(...group.children.filter(part => part !== beacon));
      group.add(vehicle);
      const socketName = type === 'guide' ? 'GuideBeaconSocket' : 'BaggageBeaconSocket';
      const socket = beacon && vehicle.getObjectByName(socketName);
      if (beacon && socket) {
        beacon.material = new THREE.MeshBasicMaterial({ visible: false });
        group.worldToLocal(socket.getWorldPosition(beacon.position));
      }
      if (wheels) vehicle.traverse(node => {
        if (node.userData.airportWheelRadius > 0) wheels.push(node);
      });
    }
    // Helper: normalize any external open-source GLB via Box3 so it sits flush on y=0 at exact real-world scale!
    const normalizeGlb = (srcScene, targetSize, { envBoost = 1.2, rotX = 0, rotY = 0 } = {}) => {
      const wrap = new THREE.Group();
      const model = prepShadows(srcScene.clone(true));
      if (rotX) model.rotation.x = rotX;
      if (rotY) model.rotation.y = rotY;
      model.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if ('envMapIntensity' in m) m.envMapIntensity = envBoost;
        }
      });
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const sc = targetSize / maxDim;
      model.scale.setScalar(sc);
      model.position.set(-center.x * sc, -box.min.y * sc, -center.z * sc);
      wrap.add(model);
      return wrap;
    };

    // 1. Populate Real Mixed Commercial Widebody Fleet (Lalamove A350-1000 + AMVLab Airbus A380 + Boeing 787)!
    parkedJetHosts.forEach(({ host, livery }, idx) => {
      if (idx === 0 && a350Gltf) {
        host.add(setupAirlinerInstance(a350Gltf.scene, livery));
      } else if (idx === 1 && a380Gltf) {
        const a380 = prepShadows(a380Gltf.scene);
        a380.scale.setScalar(toCourseUnits);
        host.add(a380);
      } else if (idx === 2 && b787Gltf) {
        const b787 = prepShadows(b787Gltf.scene.clone(true));
        b787.scale.setScalar(toCourseUnits);
        host.add(b787);
      }
    });
    if (a350Gltf) takeoffJetGroup.add(setupAirlinerInstance(a350Gltf.scene, 'lala'));

    // Upgrade 2 Distant Inbound Landing Aircraft to real Boeing 787 Dreamliner GLBs!
    for (const ib of inboundPlanes) {
      if (!b787Gltf) break;
      const ibJet = normalizeGlb(b787Gltf.scene, 15.0, { envBoost: 1.2 });
      ibJet.position.y = -1.2;
      ib.group.add(ibJet);
    }

    // 2. Mount Architectural CAD ATC Control Tower & Hook Live Rotating `Radar_Dish`!
    if (atcGltf) {
      const atcModel = prepShadows(atcGltf.scene);
      atcHost.add(atcModel);
      atcRadarRef.node = atcModel.getObjectByName('Radar_Dish') || null;
    }

    // 3. Batch-Instance 48+ Corrugated LD3 Containers + 4-Wheel Roller Dollies across Cargo Apron!
    const uldParts = [];
    uldGltf?.scene.traverse((o) => {
      if (o.isMesh) uldParts.push({ geo: o.geometry, mat: o.material });
    });
    for (const part of uldParts) {
      const inst = new THREE.InstancedMesh(part.geo, part.mat, Math.max(1, uldPts.length));
      inst.castShadow = !isMobile;
      inst.receiveShadow = true;
      uldPts.forEach(([ux, uz, ry], idx) => {
        dummy.position.set(ux, 0, uz);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.setScalar(1.32);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      scene.add(inst);
    }

    // 4. Mount Batch 2 CAD JET A-1 Aviation Fuel Tankers (with Rounded Bevels + Baked Vertex AO!)
    for (const fh of fuelTankerHosts) {
      if (!fuelGltf) break;
      fh.add(prepShadows(fuelGltf.scene.clone(true)));
    }
    // 5. Mount Batch 2 CAD 8x8 Rosenbauer Panther Airport Crash Tenders!
    for (const ph of pantherHosts) {
      if (!pantherGltf) break;
      ph.add(prepShadows(pantherGltf.scene.clone(true)));
    }
    // 6. Mount Batch 2 CAD Articulated Glass-Wall Passenger Jetbridges onto Gate B1 & B2 Terminals!
    for (const jh of jetbridgeHosts) {
      if (!upgradedBridge && !jbGltf) break;
      const bridge = prepShadows((upgradedBridge || jbGltf).scene.clone(true));
      if (upgradedBridge) bridge.scale.setScalar(toCourseUnits);
      jh.add(bridge);
    }

    // 7. OFFICIAL NASA PUBLIC-DOMAIN 3D MODELS (`nasa/NASA-3D-Resources` GitHub!):
    // 7a) NASA 70m Deep Space Parabolic Radar Dish overlooking S3/S4 Runway 07R!
    if (dishGltf && isTrackClearXZ(-202, 54, 14)) {
      const dish = normalizeGlb(dishGltf.scene, 30.0, { envBoost: 1.15 });
      dish.position.set(-202, 0, 54);
      dish.rotation.y = -0.45;
      scene.add(dish);
      addAO(-202, 54, 26, 26, 0.05);
    }
    // 8. VIP AIRSIDE APRON SHOWCASE: Three.js Ferrari 458 Italia (Draco GLB) + AMVLab eVTOL Air Taxi + Khronos PBR Traffic Cones!
    // 8a) AMVLab eVTOL Air Taxi parked on S1/S2 Waterfront Vertiport Pad!
    if (evtolGltf && isTrackClearXZ(86, -86, 9)) {
      const evtol = normalizeGlb(evtolGltf.scene, 11.5, { envBoost: 1.35 });
      evtol.position.set(86, 0, -86);
      evtol.rotation.y = -0.8;
      scene.add(evtol);
      addAO(86, -86, 12, 12, 0.05);
      // Glowing cyan-gold vertiport perimeter ring on tarmac
      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(6.8, 7.6, 32),
        new THREE.MeshBasicMaterial({ color: '#ffbe42', transparent: true, opacity: 0.78, side: THREE.DoubleSide })
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.set(86, 0.05, -86);
      scene.add(padRing);
    }
    // 8b) Photorealistic Three.js Ferrari 458 Italia (Draco GLB w/ real sunset HDRI clearcoat!) in VIP Apron!
    for (const [fx, fz, fry] of [[78, -54, 0.42], [-126, 62, -0.85]]) {
      if (!ferrariGltf || !isTrackClearXZ(fx, fz, 5.5)) continue;
      const ferrari = normalizeGlb(ferrariGltf.scene, 6.2, { envBoost: 1.55 });
      ferrari.position.set(fx, 0, fz);
      ferrari.rotation.y = fry;
      scene.add(ferrari);
      addAO(fx, fz, 6.5, 4.0, 0.05);
    }
    // 8c) Khronos glTF-Sample-Assets Photorealistic PBR Traffic Cones framing VIP Apron & Aerospace Display!
    const mobileCone = isMobile ? buildApronCone(kit) : null;
    for (const [cx, cz] of [[72, -52], [75, -48], [84, -56], [80, -78], [92, -78], [-122, 58], [-130, 66]]) {
      if (!isTrackClearXZ(cx, cz, 3.0)) continue;
      const cone = mobileCone ? mobileCone.clone(true) : normalizeGlb(coneGltf.scene, 1.35, { envBoost: 1.15 });
      cone.position.set(cx, 0, cz);
      scene.add(cone);
    }
  });

  // H) 2 Animated Rippling Red-White Aviation Windsocks beside Runway 07R!
  for (const [wx, wz] of [[-188, 128], [-322, 254]]) {
    if (!isTrackClearXZ(wx, wz, 3.5)) continue;
    const ws = buildWindsock(kit);
    ws.group.position.set(wx, 0, wz);
    scene.add(ws.group);
    animatedWindsocks.push(ws);
  }

  // =========================================================================
  // 5. PHASE 1: GLOWING SUNSET AVIATION LIGHTING + OPTICAL HALOS + VOLUMETRIC FLOOD CONES!
  // =========================================================================
  // A) 190+ Sapphire-Blue Taxiway Edge Lights + 1-Draw-Call Additive Optical Glow Halos!
  const edgePts = [];
  for (let i = 4; i < N - 4; i += 10) {
    const sp = samples[i];
    for (const side of [-1, 1]) {
      edgePts.push(railPoint(sp, side, 0.35).toArray());
    }
  }
  const profile = rows => new THREE.LatheGeometry(rows.map(([radius, height]) => new THREE.Vector2(radius, height)), 14);
  const edgeBaseInst = new THREE.InstancedMesh(
    profile([[0.09, 0.00], [0.09, 0.026], [0.06, 0.034], [0.025, 0.072], [0.025, 0.34],
      [0.041, 0.358], [0.064, 0.377], [0.081, 0.407], [0.081, 0.426]]),
    new THREE.MeshStandardMaterial({ color: '#bd802e', roughness: 0.64, metalness: 0.22 }), edgePts.length,
  );
  const edgeGlowInst = new THREE.InstancedMesh(
    profile([[0.078, 0.423], [0.078, 0.444], [0.074, 0.454], [0.076, 0.469], [0.064, 0.487],
      [0.050, 0.503], [0.031, 0.513], [0, 0.516]]),
    new THREE.MeshStandardMaterial({ color: '#27679c', emissive: '#287fcc', emissiveIntensity: 0.92, roughness: 0.22 }),
    edgePts.length
  );
  const edgeHaloPos = new Float32Array(edgePts.length * 3);
  edgePts.forEach(([lx, ly, lz], k) => {
    dummy.position.set(lx, ly, lz); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    edgeBaseInst.setMatrixAt(k, dummy.matrix);
    edgeGlowInst.setMatrixAt(k, dummy.matrix);
    edgeHaloPos[k * 3 + 0] = lx;
    edgeHaloPos[k * 3 + 1] = ly + 0.47;
    edgeHaloPos[k * 3 + 2] = lz;
  });
  edgeBaseInst.instanceMatrix.needsUpdate = true;
  edgeGlowInst.instanceMatrix.needsUpdate = true;
  const edgeHaloGeo = new THREE.BufferGeometry();
  edgeHaloGeo.setAttribute('position', new THREE.BufferAttribute(edgeHaloPos, 3));
  const edgeHaloPoints = new THREE.Points(
    edgeHaloGeo,
    new THREE.PointsMaterial({
      map: softGlowTex,
      color: '#2ebeff',
      size: isMobile ? 0.76 : 1.02,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.54,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(edgeBaseInst, edgeGlowInst, edgeHaloPoints);

  // B) Animated Sequenced Runway 07R Approach "Rabbit" Optical Lamp Gantries (5 Glowing Lamps + Halos per Gantry!)
  const rabbitLights = [];
  const rabbitCount = 20;
  const rabbitPoleGeo = new THREE.CylinderGeometry(0.09, 0.13, 1.8, 8);
  const barSteelGeo = new THREE.BoxGeometry(3.2, 0.16, 0.22);
  const bulbGeo = new THREE.SphereGeometry(0.20, isMobile ? 6 : 10, isMobile ? 4 : 8);
  const rabbitMobile = isMobile ? {
    poles: new THREE.InstancedMesh(rabbitPoleGeo, kit.steelMat, rabbitCount),
    bars: new THREE.InstancedMesh(barSteelGeo, kit.darkMat, rabbitCount),
    bulbs: new THREE.InstancedMesh(bulbGeo, new THREE.MeshBasicMaterial(), rabbitCount * 5),
    haloPositions: [],
    haloColors: new THREE.BufferAttribute(new Float32Array(rabbitCount * 9), 3),
    lit: new Array(rabbitCount).fill(null),
  } : null;
  const rabbitPosition = new THREE.Vector3();
  const rabbitMatrix = new THREE.Matrix4();
  const rabbitColor = new THREE.Color();
  function placeRabbitInstance(batch, idx, frame, x, y) {
    rabbitMatrix.makeTranslation(x, y, 0).premultiply(frame);
    batch.setMatrixAt(idx, rabbitMatrix);
  }
  for (let i = 0; i < rabbitCount; i++) {
    const si = Math.min(N - 6, 735 + i * 11);
    const sp = samples[si];
    const preferredSide = i % 2 === 0 ? -1 : 1;
    // Place the full-width gantry on the outside where an inside parapet has been rounded.
    const side = railFrame(sp, preferredSide) ? -preferredSide : preferredSide;
    const g = new THREE.Group();
    alignGroupToTrack(g, sp, side * (sp.halfW + 2.2), 0);
    if (rabbitMobile) {
      g.updateMatrix();
      placeRabbitInstance(rabbitMobile.poles, i, g.matrix, 0, 0.9);
      placeRabbitInstance(rabbitMobile.bars, i, g.matrix, 0, 1.82);
      for (let b = -2; b <= 2; b++) {
        placeRabbitInstance(rabbitMobile.bulbs, i * 5 + b + 2, g.matrix, b * 0.68, 1.98);
        if (b % 2 !== 0) continue;
        rabbitPosition.set(b * 0.68, 1.98, 0).applyMatrix4(g.matrix);
        rabbitMobile.haloPositions.push(rabbitPosition.x, rabbitPosition.y, rabbitPosition.z);
      }
      continue;
    }
    const pole = new THREE.Mesh(rabbitPoleGeo, kit.steelMat);
    pole.position.y = 0.9; g.add(pole);
    const crossbar = new THREE.Mesh(barSteelGeo, kit.darkMat);
    crossbar.position.y = 1.82; g.add(crossbar);
    const mat = new THREE.MeshBasicMaterial({ color: '#ffbe44' });
    const haloMat = new THREE.SpriteMaterial({
      map: softGlowTex, color: '#ffc47b', transparent: true, opacity: 0.46,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const lampGroup = new THREE.Group(); lampGroup.position.y = 1.98;
    const halos = [];
    for (let b = -2; b <= 2; b++) {
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.x = b * 0.68;
      lampGroup.add(bulb);
      const hs = new THREE.Sprite(haloMat);
      hs.position.set(b * 0.68, 0, 0);
      hs.scale.set(1.55, 1.55, 1);
      lampGroup.add(hs);
      halos.push(hs);
    }
    g.add(lampGroup);
    scene.add(g);
    rabbitLights.push({ mesh: lampGroup, mat, haloMat, halos, idx: i });
  }
  if (rabbitMobile) {
    const halos = new THREE.BufferGeometry();
    halos.setAttribute('position', new THREE.Float32BufferAttribute(rabbitMobile.haloPositions, 3));
    halos.setAttribute('color', rabbitMobile.haloColors);
    const glow = new THREE.PointsMaterial({
      map: softGlowTex, size: 1.55, sizeAttenuation: true, vertexColors: true,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    scene.add(rabbitMobile.poles, rabbitMobile.bars, rabbitMobile.bulbs, new THREE.Points(halos, glow));
  }

  // B2) PHASE 3: Animated Flush Red/Green Runway Stop-Bar Lights across Runway 07R entry (idx 722)
  const stopBarMat = new THREE.MeshBasicMaterial({ color: '#ff2834' });
  const stopBarHaloMat = new THREE.SpriteMaterial({
    map: softGlowTex, color: '#ff2834', transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  {
    const sp = samples[722];
    const sbGrp = new THREE.Group();
    for (let lx = -sp.halfW + 0.9; lx <= sp.halfW - 0.9; lx += 1.45) {
      const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 8), stopBarMat);
      dot.position.set(lx, 0.04, 0); sbGrp.add(dot);
      const sh = new THREE.Sprite(stopBarHaloMat);
      sh.position.set(lx, 0.14, 0); sh.scale.set(1.5, 1.5, 1); sbGrp.add(sh);
    }
    alignGroupToTrack(sbGrp, sp, 0, 0);
    scene.add(sbGrp);
  }

  // Four PAPI lights along the runway, two red and two white.
  const papiSp = samples[918];
  const papiHolders = [];
  for (let k = 0; k < 4; k++) {
    const holder = new THREE.Group();
    const isRed = k < 2;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.9), kit.darkMat);
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.26, 12), isRed ? kit.glowRed : kit.glowWhite);
    lamp.position.z = 0.48;
    const halo = makeHaloSprite(isRed ? '#ff2a38' : '#fff8e4', 3.4, 0.88);
    halo.position.z = 0.56;
    holder.add(hood, lamp, halo);
    alignGroupToTrack(holder, papiSp, -(papiSp.halfW + 2.4 + k * 1.45), 0.55);
    scene.add(holder);
    papiHolders.push({ holder, hood, lamp, halo, isRed });
  }

  const fixturesReady = loadStructure('airport-trackside-fixtures.glb').then((gltf) => {
    if (!gltf) return;
    const assets = gltf.scene;
    const toCourseUnits = 1 / AIRPORT_WORLD_SCALE;
    const signTemplate = assets.getObjectByName('GuidanceSignHousing');
    if (signTemplate) {
      const platformGeo = new THREE.BoxGeometry(4.68, 0.18, 0.83);
      const stringerGeo = new THREE.BoxGeometry(5.25, 0.30, 0.13);
      for (const { box, side } of guidanceSigns) {
        const [housing, faceFront, faceBack, ...legs] = box.children;
        const shell = prepShadows(signTemplate.clone(true));
        shell.scale.setScalar(toCourseUnits);
        faceFront.position.z = 0.225;
        faceBack.position.z = -0.225;
        box.remove(housing, ...legs);
        box.add(shell);
        // Support the sign's mounting feet from the existing viaduct deck.
        const platform = new THREE.Mesh(platformGeo, kit.concreteMat);
        platform.position.set(-0.23 * side, -0.09, 0);
        box.add(prepShadows(platform));
        for (const z of [-0.25, 0.25]) {
          const stringer = new THREE.Mesh(stringerGeo, kit.steelMat);
          stringer.position.set(-0.81 * side, -0.22, z);
          box.add(prepShadows(stringer));
        }
      }
    }
    const redTemplate = assets.getObjectByName('PapiRed');
    const whiteTemplate = assets.getObjectByName('PapiWhite');
    for (const { holder, hood, lamp, halo, isRed } of papiHolders) {
      const template = isRed ? redTemplate : whiteTemplate;
      if (!template) continue;
      const projector = prepShadows(template.clone(true));
      projector.scale.setScalar(toCourseUnits);
      holder.position.y = runwayGrp.position.y + 0.55;
      holder.rotation.set(0, Math.atan2(-papiSp.right.z, papiSp.right.x), 0);
      halo.position.set(0, 0.104, 0.46);
      halo.scale.set(1.6, 1.6, 1);
      halo.material.opacity = 0.48;
      holder.remove(hood, lamp);
      holder.add(projector);
    }
  });

  // High-mast apron floodlights and broad pools of warm light.
  const warmPoolMat = new THREE.MeshBasicMaterial({
    map: createWarmPoolTex(),
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const poolGeo = new THREE.PlaneGeometry(34, 34); poolGeo.rotateX(-Math.PI / 2);

  const towerCoords = [
    [224, -190], [108, -124], [228, -48], [164, +46], [96, +188],
    [-2, +176], [-78, +124], [-136, +186], [-212, +166], [-284, +188], [-346, +196], [-180, +68],
  ].filter(([tx, tz]) => isTrackClearXZ(tx, tz, 4.0));
  for (const [tx, tz] of towerCoords) {
    const tg = new THREE.Group(); tg.position.set(tx, 0, tz);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.62, 24, 10), kit.steelMat);
    mast.position.y = 12; mast.castShadow = !isMobile; tg.add(mast);
    const head = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.5, 1.2), kit.darkMat);
    head.position.y = 24.2; tg.add(head);
    const lamps = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.15), kit.glowAmber);
    lamps.position.set(0, 24.2, 0.64); tg.add(lamps);
    const lampsB = lamps.clone(); lampsB.rotation.y = Math.PI; lampsB.position.z = -0.64; tg.add(lampsB);
    // Optical halo burst at the top of each high-mast tower!
    const topHalo = makeHaloSprite('#ffe1a5', 8.4, 0.41);
    topHalo.position.set(0, 24.2, 0); tg.add(topHalo);
    const pool = new THREE.Mesh(poolGeo, warmPoolMat);
    pool.position.y = 0.06; tg.add(pool);
    scene.add(tg);
  }

  // =========================================================================
  // 6. PURE TOUGE SURFACE RESPONSE (NO ARCADE BOOST STRIPS — AUTHENTIC AIRPORT DRIVING!)
  // =========================================================================
  let lastJointIdx = -1;
  const gimmicks = {
    reset() { lastJointIdx = -1; },
    update(dt, simTime, car, proj, audio, particles, racing) {
      const out = { boostAccel: 0, boostMaxSpeed: 0, slowCapSpeed: 0, soapSlip: false, driftChargeMult: 1.0, rampLiftY: 0, launchVy: 0, bumpShake: 0, hudAlert: '', activeKey: '' };
      if (!racing || !proj) return out;
      const idx = proj.idx;

      // Subtle tactile bridge expansion-joint suspension click when crossing viaduct joints at speed!
      for (const ej of expansionJointIndices) {
        if (Math.abs(idx - ej) <= 1 && lastJointIdx !== ej) {
          lastJointIdx = ej;
          if (Math.hypot(car.vx, car.vz) > 8.0) {
            car.bounceVel = Math.max(car.bounceVel, 0.55);
            out.bumpShake = 0.035;
          }
        }
      }
      return out;
    },
  };

  // =========================================================================
  // 7. ALIVE AIRPORT WORLD ANIMATION LOOP (< 0.4ms/frame!)
  // =========================================================================
  const _pPos = new THREE.Vector3();
  const _pTan = new THREE.Vector3();
  function updateWorld(dt, simTime) {
    // 1. Live Physical Sunset Sky Clouds + Smooth GLSL Coastal Bay Ocean Waves
    coast.update(simTime);

    // 2. Spinning Turbofan Engine Blades on all parked jets + cutaway hangar engine
    for (const fan of spinFans) fan.rotation.z += dt * 4.8;
    // 3. Rotating Parabolic ATC Surveillance Radar Dish (inside CAD `atc_control_tower.glb`!)
    if (atcRadarRef.node) atcRadarRef.node.rotation.y += dt * 1.65;
    // 4. Flashing Aviation Strobe Beacons + Emergency Fire/Patrol Lightbars
    const strobeOn = (simTime % 1.2) < 0.16;
    for (const st of strobeLights) st.scale.setScalar(strobeOn ? 1.45 : 0.72);
    const emOn = Math.floor(simTime * 5.0) % 2 === 0;
    emergencyBeacons.forEach((b, idx) => {
      const lit = (idx % 2 === 0) ? emOn : !emOn;
      b.scale.setScalar(lit ? 1.35 : 0.65);
    });

    // 5. Sequenced Chasing Runway 07R Approach "Rabbit" Flasher Lamps + Optical Halos!
    const rabPhase = (simTime * 14.0) % rabbitCount;
    if (rabbitMobile) {
      let changed = false;
      for (let i = 0; i < rabbitCount; i++) {
        const dist = (i - rabPhase + rabbitCount) % rabbitCount;
        const hot = dist < 2.2 || dist > rabbitCount - 2.2;
        if (hot === rabbitMobile.lit[i]) continue;
        rabbitMobile.lit[i] = hot;
        changed = true;
        rabbitColor.setHex(hot ? 0xffffff : 0xff9e38);
        for (let b = 0; b < 5; b++) rabbitMobile.bulbs.setColorAt(i * 5 + b, rabbitColor);
        rabbitColor.setHex(hot ? 0xfff8dc : 0xff9628).multiplyScalar(hot ? 0.66 : 0.32);
        for (let b = 0; b < 3; b++) {
          rabbitMobile.haloColors.setXYZ(i * 3 + b, rabbitColor.r, rabbitColor.g, rabbitColor.b);
        }
      }
      if (changed) {
        rabbitMobile.bulbs.instanceColor.needsUpdate = true;
        rabbitMobile.haloColors.needsUpdate = true;
      }
    }
    for (const rl of rabbitLights) {
      const dist = (rl.idx - rabPhase + rabbitCount) % rabbitCount;
      const hot = dist < 2.2 || dist > rabbitCount - 2.2;
      rl.mat.color.setHex(hot ? 0xffffff : 0xff9e38);
      rl.haloMat.color.setHex(hot ? 0xfff8dc : 0xff9628);
      rl.haloMat.opacity = hot ? 0.66 : 0.32;
      rl.mesh.scale.setScalar(hot ? 1.26 : 0.94);
    }

    // 6. Animated Red/Green Runway Stop-Bar Clearance Pulse
    const clearedGreen = (simTime % 6.0) > 2.4;
    stopBarMat.color.setHex(clearedGreen ? 0x24ff78 : 0xff2834);
    stopBarHaloMat.color.setHex(clearedGreen ? 0x24ff78 : 0xff2834);

    // 7. Rippling Aviation Windsocks + Waving Ground Crew Marshalers!
    for (const ws of animatedWindsocks) {
      ws.pivot.rotation.y = 0.65 + Math.sin(simTime * 1.4) * 0.18;
      ws.sockRings.forEach((seg, idx) => {
        seg.position.y = -idx * 0.08 + Math.sin(simTime * 5.2 - idx * 0.8) * 0.10;
      });
    }
    for (const msh of animatedMarshalers) {
      const wave = Math.sin(simTime * 4.5) * 0.42;
      msh.arms[0].rotation.z = 0.55 + wave;
      msh.arms[1].rotation.z = -0.55 - wave;
    }

    // 8. Patrolling Ground Support Vehicles (FOLLOW ME Car, 3-Car Baggage Tug Train, Apron Bus!)
    for (const pv of patrolVehicles) {
      pv.u = (pv.u + dt * pv.speed) % 1.0;
      pv.curve.getPointAt(pv.u, _pPos);
      pv.curve.getTangentAt(pv.u, _pTan);
      pv.group.position.copy(_pPos);
      pv.group.rotation.y = Math.atan2(_pTan.x, _pTan.z);
      for (const wheel of pv.wheels) {
        wheel.rotation.x = (wheel.rotation.x + dt * pv.wheelStep / wheel.userData.airportWheelRadius) % (2 * Math.PI);
      }
    }

    // 9. Hero Climbing Takeoff CAD A350-1000 Widebody Airliner Over Runway 07R Into the Sunset!
    const tCycle = (simTime * 0.036) % 1.0;
    const tx = THREE.MathUtils.lerp(40, -390, tCycle);
    const tz = THREE.MathUtils.lerp(-140, 290, tCycle);
    const ty = 12 + Math.pow(tCycle, 1.35) * 120;
    takeoffJetGroup.position.set(tx, ty, tz);
    takeoffJetGroup.rotation.set(-0.22 * Math.min(1, tCycle * 2.5), Math.atan2(-430, 430), 0.06 * Math.sin(tCycle * Math.PI));

    // 10. 2 Distant Inbound Landing Aircraft Descending Along the Sunset Glideslope Toward Runway 07R!
    for (const ib of inboundPlanes) {
      const u = (simTime * 0.022 + ib.offset) % 1.0;
      const ix = THREE.MathUtils.lerp(440, -25, u);
      const iz = THREE.MathUtils.lerp(-420, -110, u);
      const iy = THREE.MathUtils.lerp(135, 16, u);
      ib.group.position.set(ix, iy, iz);
      ib.group.rotation.set(0.08, Math.atan2(-465, 310), 0);
    }
  }

  return {
    colliders,
    gimmicks,
    updateWorld,
    readyPromise: Promise.all([readyPromise, cargoEquipmentReady, fixturesReady, coast.ready, billboardsReady]).then(() => {
      dracoLoader.dispose();
      loadedModels.clear();
    }),
    loadLighting: coast.loadLighting,
    pavement: { apron: apronMesh, runway: runwayMesh, verges },
  };
}
