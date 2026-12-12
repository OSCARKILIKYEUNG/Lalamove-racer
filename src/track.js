/**
 * LALAMOVE: TOY EXPRESS (v5) — Closed-Loop 5-Room 3D Orange Hot Wheels Track System
 * Matches the exact 5-Room Apartment Floorplan (Image 1) & Hot Wheels Unleashed Visual Style (Image 2):
 *   1. LIVING ROOM (NW): Checkered Start/Finish Straight -> East into Bedroom
 *   2. BEDROOM (N-Center): Sweeping S-Curve past Bed & Slippers -> East into Dining Room
 *   3. DINING ROOM (NE): Northbound Sweep around Giant Round Dining Table -> South into Kitchen
 *   4. KITCHEN (SE): South Straight -> Elevated COOKBOOK RAMP -> Double-Decker 360° Spiral Loop
 *      wrapping the Kitchen Island Column -> Underpass West into Bathroom!
 *   5. BATHROOM (SW): Serpentine S-Curve across Shimmering Blue Flood Water -> North back to Living Room!
 *
 * Includes:
 * - Smooth 600-sample closed CatmullRomCurve3 with true 3D elevation & banking
 * - Satin-glossy extruded Hot Wheels Orange plastic track deck + chamfered side guardrails + underside
 * - Painted White Directional Arrows, Checkered Start/Finish Line & Miniature Sector Signposts
 * - Overpass-safe local-window spline projection (`projectCar`) for smooth rail grinding & lap/sector timing!
 */
import * as THREE from 'three';

export const TRACK_W = 5.4;
export const TRACK_HALF_W = TRACK_W * 0.5;
export const RAIL_H = 0.44;
export const RAIL_T = 0.24;
export const DECK_T = 0.18;

// Exact 5-Room Closed-Loop Clockwise 3D Control Points matching Image 1 & Image 2!
// Apartment extents: X in [-72, +72], Z in [-46, +46]
// Room dividers:
//   Top Row (Z in [-46, +2]): Living [-72,-24], Bedroom [-24,+22], Dining [+22,+72]
//   Bottom Row (Z in [+2, +46]): Bathroom [-72,+2], Kitchen [+2,+72]
// Flat track deck sits cleanly at y = 0.22 (bottom underside at y = 0.04, resting cleanly above floors & water!)
const RAW_CONTROL_POINTS = [
  // --- S1: LIVING ROOM (Start/Finish Straight heading East +X -> Bedroom doorway at X=-24) ---
  [-50, 0.22, -32], // 0: Checkered Start/Finish!
  [-32, 0.22, -32],
  [-20, 0.22, -31], // Crosses Living->Bedroom doorway (X=-24, Z=-31)

  // --- S2: BEDROOM (Decreasing-Radius Slipper S-Curve: wide entry -> tightening late-apex exit into Dining!) ---
  [-12, 0.22, -22],
  [-8,  0.22, -10],
  [1,   0.22, -5.0],
  [13,  0.22, -4.5],
  [19.5, 0.22, -8.5], // Tightening late-apex kink before Dining doorway!
  [26,  0.22, -7],  // Crosses Bedroom->Dining doorway (X=+22, Z=-6.5)

  // --- S3: DINING ROOM (Sweeps North around Round Dining Table -> East -> South into Kitchen at Z=+2) ---
  [33,  0.22, -15],
  [34,  0.22, -29],
  [42,  0.22, -37],
  [56,  0.22, -36],
  [64,  0.22, -26],
  [64,  0.22, -8],
  [64,  0.22, +10], // Crosses Dining->Kitchen doorway (X=+64, Z=+2)

  // --- S4: KITCHEN (East straight -> South turn -> COOKBOOK RAMP -> Elevated 360° Spiral around Island Pillar -> Underpass West!) ---
  [63,  0.22, +29],
  [55,  0.22, +38],
  [45,  0.22, +38], // Approach to Cookbook Ramp
  [36.5, 1.65, +38], // Climbing up stacked vintage Cookbooks!
  [28.5, 2.82, +37.2], // Crest of COOKBOOK RAMP (y = 2.82 — cleanly above stacked book top y = 2.16!)
  [18.5, 2.88, +33.8], // Upper Spiral SW arc around Island Pillar (23.2, 22.8)!
  [11.8, 2.80, +23.5], // Upper Spiral West Overpass — 2.40 clearance above lower exit at y=0.22!
  [17.5, 1.90, +13.0], // Spiral NW descending around Island Pillar!
  [29.0, 0.96, +13.0], // Spiral NE descending!
  [34.5, 0.36, +23.0], // Spiral East ground landing!
  [30.8, 0.22, +30.6], // Spiral SE ground arc (clean 2m+ clearance from both Island & Cookbooks!)
  [18.5, 0.22, +29.8], // Passes cleanly south of Kitchen Island & underneath elevated West overpass!
  [10.2, 0.22, +18.2], // Heading straight West into Bathroom doorway (X=+2, Z=+17)!

  // --- S5: BATHROOM (Serpentine S-Curve through Shimmering Blue Water Pool -> SW Turn -> North to Living Room!) ---
  [-4,  0.22, +16], // Crosses Kitchen->Bathroom doorway (X=+2, Z=+16.5)
  [-15, 0.22, +14], // North crest of water S-curve
  [-26, 0.22, +24], // South dip near tub/toilet/sink
  [-39, 0.22, +17], // Second water crest!
  [-51, 0.22, +32], // Wide sweeping SW corner splash!
  [-61, 0.22, +28], // Rounding into Northbound straight!
  [-61, 0.22, +12],
  [-61, 0.22, -6],  // Crosses Bathroom->Living doorway (X=-61, Z=+2)
  [-61, 0.22, -24],
  [-57, 0.22, -31], // Sweeps cleanly back onto Checkered Start/Finish!
];

/**
 * Determine room & landmark name from 3D spline position for HUD & 5-Room lighting!
 */
export function classifyTrackZone(x, y, z) {
  if (x < 2 && z >= 2) {
    const inWater = x > -56 && x < -4 && z > 10 && z < 35;
    return {
      room: 'bathroom',
      sector: 5,
      sectorName: 'S5 Bathroom Splash',
      landmark: inWater ? 'BATHROOM WATER S-CURVE' : 'BATHROOM TILE CHICANE',
      inWater,
    };
  }
  if (x >= 2 && z >= 2) {
    let landmark = 'KITCHEN TILE STRAIGHT';
    if (y > 0.7 && x >= 24 && z >= 32) landmark = 'COOKBOOK RAMP';
    else if (x >= 8 && x <= 35 && z >= 10 && z <= 36) landmark = 'KITCHEN 360° SPIRAL';
    return {
      room: 'kitchen',
      sector: 4,
      sectorName: 'S4 Kitchen Spiral',
      landmark,
      inWater: false,
    };
  }
  if (x >= 22 && z < 2) {
    return {
      room: 'dining',
      sector: 3,
      sectorName: 'S3 Dining Room',
      landmark: 'DINING TABLE HAIRPIN',
      inWater: false,
    };
  }
  if (x >= -24 && x < 22 && z < 2) {
    return {
      room: 'bedroom',
      sector: 2,
      sectorName: 'S2 Bedroom Sweep',
      landmark: 'BEDROOM SLIPPER S-CURVE',
      inWater: false,
    };
  }
  return {
    room: 'living',
    sector: 1,
    sectorName: 'S1 Living Room',
    landmark: x > -54 && x < -36 && z < -28 ? 'START / FINISH STRAIGHT' : 'LIVING ROOM BOULEVARD',
    inWater: false,
  };
}

/**
 * Build procedural satin-glossy Hot Wheels orange plastic texture with subtle extruded lane lines & micro-sheen!
 */
function createHotWheelsTrackTexture(aniso = 8) {
  const W = 512, H = 512;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Rich iconic Hot Wheels / Lalamove glossy translucent-feel orange plastic
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0.00, '#dc5410');
  g.addColorStop(0.08, '#f06818');
  g.addColorStop(0.50, '#f87220');
  g.addColorStop(0.92, '#f06818');
  g.addColorStop(1.00, '#dc5410');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle longitudinal molded plastic guide grooves (authentic Hot Wheels track ribs!)
  ctx.fillStyle = 'rgba(255, 220, 175, 0.14)';
  for (const x of [96, 104, 252, 260, 408, 416]) {
    ctx.fillRect(x, 0, 3, H);
  }
  ctx.fillStyle = 'rgba(130, 36, 4, 0.16)';
  for (const x of [99, 255, 411]) {
    ctx.fillRect(x, 0, 2, H);
  }

  // Subtle track connector joint seam across the strip every repeat
  ctx.fillStyle = 'rgba(110, 32, 4, 0.24)';
  ctx.fillRect(0, H - 4, W, 4);
  ctx.fillStyle = 'rgba(255, 210, 165, 0.22)';
  ctx.fillRect(0, 0, W, 2);

  // Fine injection-molded micro-scuff variation
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * W, y = Math.random() * H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,240,220,0.035)' : 'rgba(120,40,8,0.035)';
    ctx.fillRect(x, y, 2, 16 + Math.random() * 28);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = aniso;
  return tex;
}

/**
 * High-Craft UE5-Grade PBR Lalamove Orange Track Texture Suite (Albedo + Roughness + Bump)
 * Rich satin-molded orange track with realistic rubber tire-wear lanes, crisp painted white racing shoulder lines,
 * molded connector seams & subtle specular roughness variation so sunlight & cast shadows look hyper-tactile!
 */
function createLalamovePBRTrackTextures(aniso) {
  const W = 1024, H = 1024;
  const cAlb = document.createElement('canvas'); cAlb.width = W; cAlb.height = H;
  const ctxA = cAlb.getContext('2d');
  const cRgh = document.createElement('canvas'); cRgh.width = W; cRgh.height = H;
  const ctxR = cRgh.getContext('2d');
  const cBmp = document.createElement('canvas'); cBmp.width = W; cBmp.height = H;
  const ctxB = cBmp.getContext('2d');

  // 1. Rich grounded Lalamove terracotta-orange gradient (darker recessed gutters, vivid warm center)
  const g = ctxA.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0.00, '#b83f08');
  g.addColorStop(0.09, '#e05812');
  g.addColorStop(0.14, '#c4460a'); // Inner curb shadow groove
  g.addColorStop(0.20, '#eb651b');
  g.addColorStop(0.50, '#f37024');
  g.addColorStop(0.80, '#eb651b');
  g.addColorStop(0.86, '#c4460a');
  g.addColorStop(0.91, '#e05812');
  g.addColorStop(1.00, '#b83f08');
  ctxA.fillStyle = g; ctxA.fillRect(0, 0, W, H);

  // Satin roughness base (rails glossier 0.24, deck tactile 0.36, tire lanes slightly polished 0.22)
  const rg = ctxR.createLinearGradient(0, 0, W, 0);
  rg.addColorStop(0.00, '#3e3e3e');
  rg.addColorStop(0.12, '#646464');
  rg.addColorStop(0.32, '#424242'); // Tire wear glossy sheen
  rg.addColorStop(0.50, '#626262');
  rg.addColorStop(0.68, '#424242');
  rg.addColorStop(0.88, '#646464');
  rg.addColorStop(1.00, '#3e3e3e');
  ctxR.fillStyle = rg; ctxR.fillRect(0, 0, W, H);
  ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, W, H);

  // 2. Crisp molded longitudinal racing guide ribs (albedo + bump!)
  for (const x of [200, 214, 505, 519, 810, 824]) {
    ctxA.fillStyle = 'rgba(255, 224, 184, 0.16)'; ctxA.fillRect(x, 0, 5, H);
    ctxA.fillStyle = 'rgba(112, 30, 4, 0.22)';    ctxA.fillRect(x + 5, 0, 4, H);
    ctxB.fillStyle = '#c8c8c8'; ctxB.fillRect(x, 0, 5, H);
    ctxB.fillStyle = '#404040'; ctxB.fillRect(x + 5, 0, 4, H);
  }

  // 3. Subtle dark rubber tire-wear racing grooves + fine satin micro-grain
  let seed = 4409;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (const laneX of [330, 694]) {
    const lg = ctxA.createLinearGradient(laneX - 75, 0, laneX + 75, 0);
    lg.addColorStop(0, 'rgba(60, 24, 8, 0)');
    lg.addColorStop(0.5, 'rgba(60, 24, 8, 0.13)');
    lg.addColorStop(1, 'rgba(60, 24, 8, 0)');
    ctxA.fillStyle = lg; ctxA.fillRect(laneX - 75, 0, 150, H);
  }
  for (let i = 0; i < 4200; i++) {
    const px = rand() * W, py = rand() * H;
    const bright = rand() > 0.5;
    ctxA.fillStyle = bright ? 'rgba(255,240,220,0.055)' : 'rgba(95,28,4,0.065)';
    ctxA.fillRect(px, py, 2, 12 + rand() * 26);
    ctxB.fillStyle = bright ? 'rgba(175,175,175,0.20)' : 'rgba(85,85,85,0.20)';
    ctxB.fillRect(px, py, 2, 10 + rand() * 18);
  }

  // 4. Crisp painted motorsport edge stripes & subtle dashed centerline!
  ctxA.fillStyle = 'rgba(255, 250, 242, 0.78)';
  ctxA.fillRect(142, 0, 12, H);
  ctxA.fillRect(W - 154, 0, 12, H);
  ctxA.fillStyle = 'rgba(255, 245, 224, 0.42)';
  for (let y = 64; y < H; y += 256) {
    ctxA.fillRect(W * 0.5 - 5, y, 10, 116);
  }

  // 5. Soft track-section connector seam (subtle, non-distracting!)
  ctxA.fillStyle = 'rgba(90, 24, 4, 0.14)'; ctxA.fillRect(0, H - 4, W, 4);
  ctxA.fillStyle = 'rgba(255, 218, 178, 0.14)'; ctxA.fillRect(0, 0, W, 3);
  ctxB.fillStyle = '#565656'; ctxB.fillRect(0, H - 4, W, 4);
  ctxB.fillStyle = '#a0a0a0'; ctxB.fillRect(0, 0, W, 3);

  const wrap = (canvas, srgb) => {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    return t;
  };
  return {
    map: wrap(cAlb, true),
    roughnessMap: wrap(cRgh, false),
    bumpMap: wrap(cBmp, false),
  };
}

/**
 * Photorealistic 1024x1024 Aviation Tarmac & Concrete Viaduct Parapet PBR Suite (for Akagi Airport Sunset Touge!)
 * Deep weathered aviation asphalt with glossy sunset-reflecting tire grooves, crisp yellow-black taxiway centerline,
 * painted runway white edge lines, and chamfered concrete viaduct guardrails with reflective amber aviation chevrons!
 */
function createAirportTarmacRoadTextures(aniso) {
  const W = 1024, H = 1024;
  const cAlb = document.createElement('canvas'); cAlb.width = W; cAlb.height = H;
  const ctxA = cAlb.getContext('2d');
  const cRgh = document.createElement('canvas'); cRgh.width = W; cRgh.height = H;
  const ctxR = cRgh.getContext('2d');
  const cBmp = document.createElement('canvas'); cBmp.width = W; cBmp.height = H;
  const ctxB = cBmp.getContext('2d');

  // 1. Concrete airport viaduct guardrails (u in 0..0.12 and 0.88..1.00) with weathering & dual-stripe aviation markers
  ctxA.fillStyle = '#c4c0b8'; ctxA.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#c8c8c8'; ctxR.fillRect(0, 0, W, H);
  ctxB.fillStyle = '#9e9e9e'; ctxB.fillRect(0, 0, W, H);
  // Subtle concrete base grime & top metallic crash-rail sheen on viaduct parapets
  const railGrimeL = ctxA.createLinearGradient(0, 0, Math.floor(W * 0.12), 0);
  railGrimeL.addColorStop(0.0, '#787d86');
  railGrimeL.addColorStop(0.55, '#c8c5be');
  railGrimeL.addColorStop(0.85, '#9ea2aa');
  railGrimeL.addColorStop(1.0, '#444850');
  ctxA.fillStyle = railGrimeL; ctxA.fillRect(0, 0, Math.floor(W * 0.12), H);
  const railGrimeR = ctxA.createLinearGradient(W, 0, Math.floor(W * 0.88), 0);
  railGrimeR.addColorStop(0.0, '#787d86');
  railGrimeR.addColorStop(0.55, '#c8c5be');
  railGrimeR.addColorStop(0.85, '#9ea2aa');
  railGrimeR.addColorStop(1.0, '#444850');
  ctxA.fillStyle = railGrimeR; ctxA.fillRect(Math.floor(W * 0.88), 0, W - Math.floor(W * 0.88), H);
  // Metallic horizontal W-beam crash rail band along inner parapet face
  ctxR.fillStyle = '#606060';
  ctxR.fillRect(62, 0, 32, H);
  ctxR.fillRect(W - 94, 0, 32, H);
  for (let y = 0; y < H; y += 128) {
    ctxA.fillStyle = 'rgba(34, 38, 46, 0.42)'; ctxA.fillRect(0, y, W, 6);
    ctxB.fillStyle = '#2e2e2e'; ctxB.fillRect(0, y, W, 6);
    // Crisp aviation safety reflector blocks along guardrail inner rim
    ctxA.fillStyle = (y / 128) % 2 === 0 ? '#ff7c1e' : '#f4f6f8';
    ctxA.fillRect(70, y + 36, 26, 48);
    ctxA.fillRect(W - 96, y + 36, 26, 48);
    ctxR.fillStyle = '#242424';
    ctxR.fillRect(70, y + 36, 26, 48);
    ctxR.fillRect(W - 96, y + 36, 26, 48);
  }

  // 2. Dry sun-baked weathered aviation asphalt deck (high micro-grain detail, ZERO watery/wet mirror look!)
  const xL = Math.floor(W * 0.12), xR = Math.floor(W * 0.88), roadW = xR - xL;
  const rGrad = ctxA.createLinearGradient(xL, 0, xR, 0);
  rGrad.addColorStop(0.00, '#262a32');
  rGrad.addColorStop(0.07, '#343a44');
  rGrad.addColorStop(0.28, '#2b3038'); // Subtle dry rubber tire-wear lane
  rGrad.addColorStop(0.50, '#3a414c'); // Crown
  rGrad.addColorStop(0.72, '#2b3038'); // Subtle dry rubber tire-wear lane
  rGrad.addColorStop(0.93, '#343a44');
  rGrad.addColorStop(1.00, '#262a32');
  ctxA.fillStyle = rGrad; ctxA.fillRect(xL, 0, roadW, H);

  // Roughness: strictly DRY matte-satin asphalt (0.80..0.95) — subtle tire-track sheen without any wet/puddle glare!
  const rg = ctxR.createLinearGradient(xL, 0, xR, 0);
  rg.addColorStop(0.00, '#f2f2f2');
  rg.addColorStop(0.26, '#cfd0d0');
  rg.addColorStop(0.50, '#e4e4e4');
  rg.addColorStop(0.74, '#cfd0d0');
  rg.addColorStop(1.00, '#f2f2f2');
  ctxR.fillStyle = rg; ctxR.fillRect(xL, 0, roadW, H);
  ctxB.fillStyle = '#808080'; ctxB.fillRect(xL, 0, roadW, H);

  // 3. Deterministic dry asphalt weathering patches + fine mineral aggregate + steel expansion seam!
  let seed = 8243;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // Subtle dry rubber/tar tonal variation (matte roughness only — NO dark glossy wet puddles!)
  for (let i = 0; i < 42; i++) {
    const px = xL + 40 + rand() * (roadW - 80);
    const py = rand() * H;
    const rx = 28 + rand() * 68;
    const ry = 46 + rand() * 130;
    const darker = rand() > 0.5;
    ctxA.fillStyle = darker ? 'rgba(14, 17, 22, 0.08)' : 'rgba(130, 138, 148, 0.05)';
    ctxA.beginPath(); ctxA.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctxA.fill();
  }

  // Fine mineral asphalt pebble grain (crisp albedo + micro-bump -> Sobel Tangent-Space Normal Map!)
  for (let i = 0; i < 12500; i++) {
    const px = xL + rand() * roadW, py = rand() * H, sz = 1.2 + rand() * 2.4;
    const bright = rand() > 0.48;
    ctxA.fillStyle = bright ? 'rgba(210, 218, 228, 0.10)' : 'rgba(12, 14, 18, 0.16)';
    ctxA.fillRect(px, py, sz, sz);
    ctxB.fillStyle = bright ? 'rgba(228,228,228,0.32)' : 'rgba(34,34,34,0.34)';
    ctxB.fillRect(px, py, sz, sz);
  }

  // Subtle metallic viaduct deck expansion seam with recessed twin grooves
  ctxA.fillStyle = 'rgba(12, 15, 20, 0.48)'; ctxA.fillRect(xL, H - 8, roadW, 8);
  ctxA.fillStyle = 'rgba(148, 158, 172, 0.32)'; ctxA.fillRect(xL, H - 5, roadW, 2);
  ctxR.fillStyle = '#383838'; ctxR.fillRect(xL, H - 7, roadW, 5);
  ctxB.fillStyle = '#202020'; ctxB.fillRect(xL, H - 8, roadW, 8);
  ctxB.fillStyle = '#d4d4d4'; ctxB.fillRect(xL, H - 5, roadW, 2);

  // 4. Authentic International Airport Markings: White Runway Edge Stripes + Black-Bordered Taxiway Yellow Centerline!
  ctxA.fillStyle = 'rgba(244, 246, 248, 0.86)';
  ctxA.fillRect(xL + 22, 0, 12, H);
  ctxA.fillRect(xR - 34, 0, 12, H);

  // Black contrast outline + vivid aviation taxiway yellow dashed centerline
  for (let y = 56; y < H; y += 256) {
    ctxA.fillStyle = '#12151a';
    ctxA.fillRect(W * 0.5 - 14, y - 4, 28, 152);
    ctxA.fillStyle = '#f6c324';
    ctxA.fillRect(W * 0.5 - 8, y, 16, 144);
    ctxR.fillStyle = '#888888';
    ctxR.fillRect(W * 0.5 - 8, y, 16, 144);
  }

  // 5. Convert 1024x1024 asphalt height canvas into a true RGB Tangent-Space Normal Map via Sobel filter!
  const cNrm = document.createElement('canvas'); cNrm.width = W; cNrm.height = H;
  const ctxN = cNrm.getContext('2d');
  const srcImg = ctxB.getImageData(0, 0, W, H).data;
  const dstImg = ctxN.createImageData(W, H);
  const dst = dstImg.data;
  const nStrength = 2.8;
  for (let y = 0; y < H; y++) {
    const ym = ((y - 1 + H) % H) * W;
    const y0 = y * W;
    const yp = ((y + 1) % H) * W;
    for (let x = 0; x < W; x++) {
      const xm = (x - 1 + W) % W;
      const xp = (x + 1) % W;
      const hL = srcImg[(y0 + xm) * 4] / 255;
      const hR = srcImg[(y0 + xp) * 4] / 255;
      const hU = srcImg[(ym + x) * 4] / 255;
      const hD = srcImg[(yp + x) * 4] / 255;
      const dx = (hR - hL) * nStrength;
      const dy = (hD - hU) * nStrength;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const o = (y0 + x) * 4;
      dst[o + 0] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      dst[o + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      dst[o + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      dst[o + 3] = 255;
    }
  }
  ctxN.putImageData(dstImg, 0, 0);

  const wrap = (canvas, srgb) => {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    return t;
  };
  return {
    map: wrap(cAlb, true),
    roughnessMap: wrap(cRgh, false),
    normalMap: wrap(cNrm, false),
  };
}

/**
 * Create crisp white painted directional chevron texture for track straights.
 */
function createArrowDecalTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.moveTo(128, 36);
  ctx.lineTo(222, 190);
  ctx.lineTo(166, 190);
  ctx.lineTo(166, 468);
  ctx.lineTo(90, 468);
  ctx.lineTo(90, 190);
  ctx.lineTo(34, 190);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Create crisp Checkered Start/Finish Gate decal texture.
 */
function createCheckeredLineTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const cols = 8, rows = 4;
  const cw = 512 / cols, ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#181a1e' : '#fafaf8';
      ctx.fillRect(col * cw, r * ch, cw, ch);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Miniature Circuit Sector Signpost (inspired by the tiny "SECTOR 3 / 1" sign in Image 2!).
 */
function createSectorSignpost(title, numStr) {
  const grp = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: '#555c66', metalness: 0.85, roughness: 0.25 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 16), poleMat);
  base.position.y = 0.04; grp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.2, 10), poleMat);
  pole.position.y = 1.1; pole.castShadow = true; grp.add(pole);

  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8f9fa'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#22262c'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, 236, 236);
  ctx.fillStyle = '#f16622'; ctx.fillRect(16, 16, 224, 68);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 32px "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, 128, 52);
  ctx.fillStyle = '#181c22'; ctx.font = '900 116px "Arial Black", sans-serif';
  ctx.fillText(numStr, 128, 168);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const boardMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 });
  const sideMat = new THREE.MeshStandardMaterial({ color: '#e2e5e8', roughness: 0.45 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.09), [sideMat, sideMat, sideMat, sideMat, boardMat, boardMat]);
  board.position.y = 2.45; board.castShadow = true; grp.add(board);
  return grp;
}

/**
 * Build a complete Closed-Loop 3D Orange Hot Wheels Track + Physics Projection Helper!
 * Supports default Track 1 (5-Room Apartment) or custom Track 2+ configs (e.g. Lalamove Delivery Circuit).
 */
export function sampleTrack(customConfig = null) {
  const ctrlPts = customConfig?.controlPoints || RAW_CONTROL_POINTS;
  const zoneFn = customConfig?.classifyZone || classifyTrackZone;
  const OPEN = !!customConfig?.open; // Sprint mode: point-to-point spline, no wraparound
  const vecPts = ctrlPts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(vecPts, !OPEN, 'catmullrom', customConfig?.tension ?? 0.48);

  const N = customConfig?.sampleCount || 640;
  // Index helper: closed loops wrap, open sprints clamp at both ends.
  const idxAt = (i) => OPEN
    ? THREE.MathUtils.clamp(i, 0, N - 1)
    : ((i % N) + N) % N;
  const totalLength = curve.getLength();
  const samples = [];

  const upWorld = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < N; i++) {
    const u = OPEN ? i / (N - 1) : i / N;
    const pos = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u).normalize();
    // Horizontal right vector keeping track deck naturally level horizontally while climbing slopes!
    const right = new THREE.Vector3().crossVectors(tangent, upWorld).normalize();
    const normal = new THREE.Vector3().crossVectors(right, tangent).normalize();
    const zone = zoneFn(pos.x, pos.y, pos.z);
    samples.push({
      i,
      u,
      s: u * totalLength,
      pos,
      tangent,
      right,
      normal,
      curvature: 0,
      zone,
    });
  }

  // Compute signed horizontal curvature for track width and slowdown zones.
  for (let i = 0; i < N; i++) {
    const prev = samples[idxAt(i - 4)];
    const next = samples[idxAt(i + 4)];
    const dTan = new THREE.Vector3().subVectors(next.tangent, prev.tangent);
    const ds = (8 / N) * totalLength;
    samples[i].curvature = dTan.dot(samples[i].right) / Math.max(0.1, ds);
  }

  // --- DYNAMIC DRIFT-FRIENDLY TRACK HALF-WIDTH PROFILE ---
  const DOORWAY_CENTERS = [
    [-24, -31.0], [+22, -6.5], [-61, +2.0], [+64, +2.0], [+2, +16.5],
  ];
  const rawHalfW = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const sp = samples[i];
    if (customConfig?.computeHalfW) {
      rawHalfW[i] = customConfig.computeHalfW(sp);
      continue;
    }
    const { x, y, z } = sp.pos;
    let hwTarget = 4.50; // Wide 9.0m straightaway for full outside-inside-outside drift entries!

    // 1. Technical doorway bottlenecks (6.3m wide — clean sightline & smooth drift transitions!)
    for (const [dx, dz] of DOORWAY_CENTERS) {
      const dist = Math.hypot(x - dx, z - dz);
      if (dist < 8.5) {
        const t = Math.cos((dist / 8.5) * Math.PI * 0.5);
        hwTarget = Math.min(hwTarget, THREE.MathUtils.lerp(hwTarget, 3.15, t * t));
      }
    }

    // 2. Bedroom S-Curve DECREASING-RADIUS corner: wide 8.6m entry -> 7.2m exit (huge drift room!)
    if (sp.zone.room === 'bedroom' && x > -2 && x < 21) {
      const prog = THREE.MathUtils.clamp((x + 2) / 22, 0, 1);
      hwTarget = Math.min(hwTarget, THREE.MathUtils.lerp(4.30, 3.60, prog));
    }

    // 3. Dining Room Hairpin & S-curve past chairs: 7.7m wide for sweeping counter-steer drifts!
    if (sp.zone.room === 'dining' && z < -12) {
      hwTarget = Math.min(hwTarget, 3.85);
    }

    // 4. Kitchen Cookbook Ramp: 6.1m wide bridge atop stacked oversized vintage cookbooks!
    if (sp.zone.room === 'kitchen' && y > 0.45 && x >= 24 && z >= 32) {
      hwTarget = Math.min(hwTarget, 3.05);
    }

    // 5. Kitchen 360° Island Spiral DECREASING-RADIUS: 7.9m upper entry -> 6.5m exit!
    if (sp.zone.room === 'kitchen' && sp.zone.landmark === 'KITCHEN 360° SPIRAL') {
      const spiralTight = y > 1.8 ? 3.95 : (y > 0.7 ? 3.50 : 3.25);
      hwTarget = Math.min(hwTarget, spiralTight);
    }

    // 6. Bathroom Water S-Curve: generous 7.9m wide slippery drift playground!
    if (sp.zone.room === 'bathroom' && sp.zone.inWater) {
      hwTarget = Math.min(hwTarget, 3.95);
    }

    rawHalfW[i] = hwTarget;
  }

  // Smooth circularly over 19-sample kernel so rail transitions flow silkily with zero abrupt kinks!
  for (let i = 0; i < N; i++) {
    let acc = 0, wSum = 0;
    for (let k = -9; k <= 9; k++) {
      const wt = 1.0 - Math.abs(k) / 10.0;
      acc += rawHalfW[idxAt(i + k)] * wt;
      wSum += wt;
    }
    const hwSmooth = acc / wSum;
    samples[i].halfW = hwSmooth;

    // Slim 0.55m Plush Carpet Slowdown Apron only on wide flat corners — rewards clean drift without cramping!
    const sp = samples[i];
    const allowCarpet = customConfig?.carpetEnabled !== false;
    const hasCarpet =
      allowCarpet &&
      sp.pos.y < 0.35 &&
      !sp.zone.inWater &&
      Math.abs(sp.curvature) > 0.042 &&
      hwSmooth >= 3.20;
    sp.carpetW = hasCarpet ? 0.55 : 0.0;
  }

  return { curve, samples, totalLength, N, OPEN, idxAt };
}

export const AIRPORT_FINISH_LINE_LENGTH = 2.8;

export function buildAirportDeckExtensions(samples, { approachLength = 34, runoffLength = 28 } = {}) {
  const spacing = samples[1].s - samples[0].s;
  const extend = (sample, length, before) => {
    const count = Math.ceil(length / spacing);
    return Array.from({ length: count }, (_, row) => {
      const offset = (before ? row - count : row + 1) * length / count;
      return {
        ...sample,
        i: -1,
        s: sample.s + offset,
        pos: sample.pos.clone().addScaledVector(sample.tangent, offset),
      };
    });
  };
  return {
    approach: extend(samples[0], approachLength, true),
    runoff: extend(samples.at(-1), runoffLength, false),
  };
}

export function buildAirportRailFrames(samples) {
  const spacing = samples[1].s - samples[0].s;
  const up = new THREE.Vector3(0, 1, 0);
  return [-1, 1].map(side => {
    const edge = samples.map(sp => sp.pos.clone().addScaledVector(sp.right, side * sp.halfW));
    const last = edge.length - 1;
    const repaired = new Set();

    // When an inside offset is wider than the bend's radius, it folds over itself.
    // Round off that loop between sound sections of rail, leaving the racing samples in place.
    for (let i = 0; i < last - 2; i++) {
      const a = edge[i], b = edge[i + 1];
      const abX = b.x - a.x, abZ = b.z - a.z;
      const searchEnd = Math.min(last - 1, i + Math.ceil(6 * samples[i].halfW / spacing));
      for (let j = i + 2; j <= searchEnd; j++) {
        const c = edge[j], d = edge[j + 1];
        const cdX = d.x - c.x, cdZ = d.z - c.z;
        const det = abX * cdZ - abZ * cdX;
        if (Math.abs(det) < 1e-8) continue;
        const acX = c.x - a.x, acZ = c.z - a.z;
        const t = (acX * cdZ - acZ * cdX) / det;
        const u = (acX * abZ - acZ * abX) / det;
        if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
        const crossing = a.clone().lerp(b, t);
        const farY = THREE.MathUtils.lerp(c.y, d.y, u);
        if (Math.abs(crossing.y - farY) > 0.75) continue;

        const start = Math.max(0, i - 2);
        const end = Math.min(last, j + 3);
        const startPoint = edge[start], endPoint = edge[end];
        // Extend the rounding beyond the crossing so the outer face of the rail has room too.
        crossing.y = (startPoint.y + endPoint.y) * 0.5;
        const turn = new THREE.QuadraticBezierCurve3(startPoint, crossing, endPoint);
        for (let row = start; row <= end; row++) {
          edge[row] = turn.getPoint((row - start) / (end - start));
          repaired.add(row);
        }
        i = end - 1;
        break;
      }
    }

    return edge.map((pos, i) => {
      if (!repaired.has(i)) return null;
      const tangent = edge[Math.min(last, i + 1)].clone().sub(edge[Math.max(0, i - 1)]).normalize();
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      return { pos, right, normal: new THREE.Vector3().crossVectors(right, tangent).normalize() };
    });
  });
}

export function buildAirportDeckCollision(samples, railFrames) {
  const active = new Uint8Array(samples.length);
  const edges = railFrames.map((frames, i) => {
    const side = i === 0 ? -1 : 1;
    return frames.map((frame, row) => {
      if (frame) {
        // Include the ends of the adjoining straight so the collision follows the rail through the join.
        active.fill(1, Math.max(0, row - 6), Math.min(samples.length, row + 7));
        return frame.pos;
      }
      const sample = samples[row];
      return sample.pos.clone().addScaledVector(sample.right, side * sample.halfW);
    });
  });
  const outline = [...edges[0], ...[...edges[1]].reverse()];

  function getRailContact(x, z, sampleIndex, clearance) {
    // Undefined selects the regular spline-wall collision outside the repaired bends.
    if (!active[sampleIndex]) return undefined;

    let inside = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const a = outline[i], b = outline[j];
      if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) {
        inside = !inside;
      }
    }

    let nearestSq = Infinity, nearestX = 0, nearestZ = 0, normalX = 0, normalZ = 0;
    const start = Math.max(0, sampleIndex - 34);
    const end = Math.min(samples.length - 1, sampleIndex + 34);
    for (let side = 0; side < edges.length; side++) {
      const rail = edges[side];
      for (let i = start; i < end; i++) {
        const a = rail[i], b = rail[i + 1];
        const dx = b.x - a.x, dz = b.z - a.z;
        const segmentSq = dx * dx + dz * dz;
        if (segmentSq < 1e-8) continue;
        const t = THREE.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / segmentSq, 0, 1);
        const rx = x - (a.x + dx * t), rz = z - (a.z + dz * t);
        const distanceSq = rx * rx + rz * rz;
        if (distanceSq >= nearestSq) continue;
        nearestSq = distanceSq;
        nearestX = rx; nearestZ = rz;
        const orientation = (side === 0 ? -1 : 1) / Math.sqrt(segmentSq);
        normalX = -dz * orientation; normalZ = dx * orientation;
      }
    }

    const distance = Math.sqrt(nearestSq);
    const penetration = clearance - (inside ? distance : -distance);
    if (!Number.isFinite(distance) || penetration <= 0) return null;
    if (distance > 1e-6) {
      const orientation = (inside ? -1 : 1) / distance;
      normalX = nearestX * orientation; normalZ = nearestZ * orientation;
    }
    return { normalX, normalZ, penetration };
  }

  function triangleHeight(a, b, c, x, z) {
    const abX = b.x - a.x, abZ = b.z - a.z;
    const acX = c.x - a.x, acZ = c.z - a.z;
    const det = abX * acZ - abZ * acX;
    if (Math.abs(det) < 1e-8) return undefined;
    const ax = x - a.x, az = z - a.z;
    const t = (ax * acZ - az * acX) / det;
    const u = (abX * az - abZ * ax) / det;
    if (t < -1e-6 || u < -1e-6 || t + u > 1.000001) return undefined;
    return a.y + t * (b.y - a.y) + u * (c.y - a.y);
  }

  function getDeckHeight(x, z, sampleIndex) {
    if (!active[sampleIndex]) return undefined;
    const start = Math.max(0, sampleIndex - 34);
    const end = Math.min(samples.length - 1, sampleIndex + 34);
    for (let i = start; i < end; i++) {
      const a = edges[0][i], b = samples[i].pos, c = edges[1][i];
      const p = edges[0][i + 1], q = samples[i + 1].pos, r = edges[1][i + 1];
      // Match the two triangle pairs used by the visible asphalt deck.
      const height = triangleHeight(a, q, p, x, z) ?? triangleHeight(a, b, q, x, z)
        ?? triangleHeight(b, r, q, x, z) ?? triangleHeight(b, c, r, x, z);
      if (height !== undefined) return height;
    }
    return undefined;
  }

  return { getRailContact, getDeckHeight };
}

function createGroundedRoadMaterial(aniso, roadColour) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#a5aaa6';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = roadColour || '#737b7e';
  ctx.fillRect(29, 0, 198, 128);
  ctx.fillStyle = '#d2d4cf';
  ctx.fillRect(36, 0, 3, 128);
  ctx.fillRect(217, 0, 3, 128);
  ctx.fillStyle = '#e8e1ca';
  ctx.fillRect(126, 40, 4, 47);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = aniso;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.96 });
}

export function buildHotWheelsTrack(scene, maxAniso = 8, customConfig = null) {
  const { curve, samples, totalLength, N, OPEN, idxAt } = sampleTrack(customConfig);
  // =========================================================================
  // 1. EXTRUDE 3D HOT WHEELS ORANGE PLASTIC TRACK DECK + DYNAMIC WIDTH RAILS
  // =========================================================================
  const isAirportTarmac = customConfig?.style === 'airport_tarmac';
  const isGroundedTarmac = customConfig?.style === 'grounded_tarmac';
  const hasTarmacDeck = isAirportTarmac || isGroundedTarmac;
  const finishLineLength = AIRPORT_FINISH_LINE_LENGTH;
  const P = 12;
  const railFrames = hasTarmacDeck ? buildAirportRailFrames(samples) : null;
  const deckCollision = railFrames ? buildAirportDeckCollision(samples, railFrames) : null;
  const { approach, runoff } = hasTarmacDeck && OPEN
    ? buildAirportDeckExtensions(samples, customConfig?.deckExtensions) : { approach: [], runoff: [] };
  const startApproachLength = approach.length ? -approach[0].s : 0;
  const finishRunoffLength = runoff.length ? runoff.at(-1).s - totalLength : 0;
  const deckRows = [...approach, ...samples, ...(OPEN ? runoff : [samples[0]])];
  const positions = new Float32Array(deckRows.length * P * 3);
  const uvs = new Float32Array(deckRows.length * P * 2);
  const indices = [];

  const lastRow = OPEN ? N - 1 : N; // raster effects on the timed portion
  for (let i = 0; i < deckRows.length; i++) {
    const sp = deckRows[i];
    const hw = sp.halfW;
    const rw = hw + RAIL_T;
    const profile = [
      [-rw, -DECK_T, 0.00],
      [-rw,  RAIL_H * 0.85, 0.04],
      [-hw - 0.05, RAIL_H, 0.06],
      [-hw, RAIL_H * 0.92, 0.08],
      [-hw, 0.0, 0.12],
      [0.0, 0.0, 0.50],
      [+hw, 0.0, 0.88],
      [+hw, RAIL_H * 0.92, 0.92],
      [+hw + 0.05, RAIL_H, 0.94],
      [+rw, RAIL_H * 0.85, 0.96],
      [+rw, -DECK_T, 1.00],
      [-rw, -DECK_T, 0.00],
    ];
    const distance = OPEN ? sp.s * (N - 1) / N : i * totalLength / N;
    const vCoord = distance / 7.5;
    for (let j = 0; j < P; j++) {
      const [px, py, uCoord] = profile[j];
      const idx = i * P + j;
      const rail = px === 0 ? null : railFrames?.[px < 0 ? 0 : 1][sp.i];
      const frame = rail ?? sp;
      const offset = rail ? px - Math.sign(px) * hw : px;
      positions[idx * 3 + 0] = frame.pos.x + frame.right.x * offset + frame.normal.x * py;
      positions[idx * 3 + 1] = frame.pos.y + frame.right.y * offset + frame.normal.y * py;
      positions[idx * 3 + 2] = frame.pos.z + frame.right.z * offset + frame.normal.z * py;
      uvs[idx * 2 + 0] = uCoord;
      uvs[idx * 2 + 1] = vCoord;
    }
  }

  for (let i = 0; i < deckRows.length - 1; i++) {
    for (let j = 0; j < P - 1; j++) {
      const a = i * P + j;
      const b = a + 1;
      const c = (i + 1) * P + j;
      const d = c + 1;
      // Outward/Upward CCW winding: (d-a)x(c-a) = (+right+tan)x(+tan) = (+right)x(+tan) = +normal!
      indices.push(a, d, c, a, b, d);
    }
  }

  const trackGeo = new THREE.BufferGeometry();
  trackGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  trackGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  trackGeo.setIndex(indices);
  trackGeo.computeVertexNormals();

  let trackMat;
  if (isGroundedTarmac) {
    trackMat = createGroundedRoadMaterial(maxAniso, customConfig?.roadColour);
  } else if (isAirportTarmac) {
    const roadPbr = createAirportTarmacRoadTextures(maxAniso);
    trackMat = new THREE.MeshStandardMaterial({
      map: roadPbr.map,
      roughnessMap: roadPbr.roughnessMap,
      normalMap: roadPbr.normalMap,
      normalScale: new THREE.Vector2(0.72, 0.72),
      color: '#ffffff',
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.36, // Authentic DRY fine-grain aviation asphalt — zero wet/watery sheen!
    });
  } else {
    const trackPbr = createLalamovePBRTrackTextures(maxAniso);
    trackMat = new THREE.MeshPhysicalMaterial({
      map: trackPbr.map,
      roughnessMap: trackPbr.roughnessMap,
      bumpMap: trackPbr.bumpMap,
      bumpScale: 0.028,
      color: '#ffffff',
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.68,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.15,
    });
  }
  const trackMesh = new THREE.Mesh(trackGeo, trackMat);
  trackMesh.name = isGroundedTarmac ? 'Grounded race deck' : 'Airport race deck';
  trackMesh.castShadow = true;
  trackMesh.receiveShadow = true;
  scene.add(trackMesh);

  // Subtle dark contact shadow ribbon directly under the track on floor level (grounds the plastic track cleanly!)
  const shadowMat = new THREE.MeshBasicMaterial({ color: '#14100c', transparent: true, opacity: 0.28, depthWrite: false });
  const shPos = new Float32Array((N + 1) * 2 * 3);
  const shIdx = [];
  for (let i = 0; i <= lastRow; i++) {
    const sp = samples[idxAt(i)];
    const sw = sp.halfW + RAIL_T + 0.36;
    const baseY = sp.pos.y > 0.65 ? -10 : 0.026; // Only ground shadow where track hugs the floor!
    for (let k = 0; k < 2; k++) {
      const sgn = k === 0 ? -1 : 1;
      const idx = i * 2 + k;
      shPos[idx * 3 + 0] = sp.pos.x + sp.right.x * sgn * sw;
      shPos[idx * 3 + 1] = baseY;
      shPos[idx * 3 + 2] = sp.pos.z + sp.right.z * sgn * sw;
    }
    if (i < lastRow && sp.pos.y <= 0.65 && samples[idxAt(i + 1)].pos.y <= 0.65) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      shIdx.push(a, d, c, a, b, d);
    }
  }
  const shGeo = new THREE.BufferGeometry();
  shGeo.setAttribute('position', new THREE.BufferAttribute(shPos, 3));
  shGeo.setIndex(shIdx);
  if (!isGroundedTarmac) scene.add(new THREE.Mesh(shGeo, shadowMat));

  // --- PLUSH CARPET SLOWDOWN APRON STRIPS ON CORNER EDGES (Punishes running wide or cutting apex!) ---
  const carpCan = document.createElement('canvas'); carpCan.width = 128; carpCan.height = 128;
  const cCtx = carpCan.getContext('2d');
  cCtx.fillStyle = '#8b6d52'; cCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1800; i++) {
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(240,224,198,0.22)' : 'rgba(58,40,26,0.28)';
    cCtx.fillRect((i * 37) % 128, (i * 73) % 128, 3, 2);
  }
  // Subtle warning border strip along inner edge of carpet slowdown zone
  cCtx.fillStyle = 'rgba(235, 195, 130, 0.65)'; cCtx.fillRect(0, 0, 10, 128);
  const carpTex = new THREE.CanvasTexture(carpCan);
  carpTex.colorSpace = THREE.SRGBColorSpace;
  carpTex.wrapS = carpTex.wrapT = THREE.RepeatWrapping;
  const carpMat = new THREE.MeshPhysicalMaterial({
    map: carpTex, roughness: 0.96, metalness: 0.0, sheen: 0.95, sheenColor: new THREE.Color('#f4e2c8'),
    polygonOffset: true, polygonOffsetFactor: -1,
  });
  const carpPositions = [];
  const carpUvs = [];
  const carpIndices = [];
  let carpVtx = 0;
  for (let i = 0; i < lastRow; i++) {
    const sp0 = samples[idxAt(i)];
    const sp1 = samples[idxAt(i + 1)];
    if (sp0.carpetW <= 0 || sp1.carpetW <= 0) continue;
    for (const side of [-1, 1]) {
      const w0 = sp0.halfW, cw0 = sp0.carpetW;
      const w1 = sp1.halfW, cw1 = sp1.carpetW;
      const inner0 = side * (w0 - cw0), outer0 = side * (w0 - 0.03);
      const inner1 = side * (w1 - cw1), outer1 = side * (w1 - 0.03);
      const yOff = 0.030;
      const pts = [
        [sp0.pos.x + sp0.right.x * inner0, sp0.pos.y + yOff, sp0.pos.z + sp0.right.z * inner0, 0, i * 0.45],
        [sp0.pos.x + sp0.right.x * outer0, sp0.pos.y + yOff, sp0.pos.z + sp0.right.z * outer0, 1, i * 0.45],
        [sp1.pos.x + sp1.right.x * inner1, sp1.pos.y + yOff, sp1.pos.z + sp1.right.z * inner1, 0, (i + 1) * 0.45],
        [sp1.pos.x + sp1.right.x * outer1, sp1.pos.y + yOff, sp1.pos.z + sp1.right.z * outer1, 1, (i + 1) * 0.45],
      ];
      for (const [px, py, pz, uu, vv] of pts) {
        carpPositions.push(px, py, pz);
        carpUvs.push(uu, vv);
      }
      if (side > 0) carpIndices.push(carpVtx, carpVtx + 3, carpVtx + 2, carpVtx, carpVtx + 1, carpVtx + 3);
      else carpIndices.push(carpVtx, carpVtx + 2, carpVtx + 3, carpVtx, carpVtx + 3, carpVtx + 1);
      carpVtx += 4;
    }
  }
  if (carpIndices.length > 0) {
    const carpGeo = new THREE.BufferGeometry();
    carpGeo.setAttribute('position', new THREE.Float32BufferAttribute(carpPositions, 3));
    carpGeo.setAttribute('uv', new THREE.Float32BufferAttribute(carpUvs, 2));
    carpGeo.setIndex(carpIndices);
    carpGeo.computeVertexNormals();
    const carpMesh = new THREE.Mesh(carpGeo, carpMat);
    carpMesh.receiveShadow = true;
    scene.add(carpMesh);
  }

  // Elevated Track Support Architecture:
  // - Airport Tarmac Viaduct: Sculpted concrete T-Cap Bridge Piers (`InstancedMesh` — ONLY 2 draw calls!)
  // - Classic Apartment Track: Clear acrylic miniature support risers under Kitchen Spiral
  let pierMaterial = null;
  if (isAirportTarmac) {
    const pierPts = [];
    if (approach.length) {
      for (const fraction of [0.24, 0.74]) {
        pierPts.push(approach[Math.round(fraction * (approach.length - 1))]);
      }
    }
    for (let i = 6; i < N - 6; i += 18) {
      const sp = samples[i];
      if (sp.pos.y > 1.2) pierPts.push(sp);
    }
    const pierMat = pierMaterial = new THREE.MeshStandardMaterial({ color: '#a4a7a8', roughness: 0.84 });
    const colGeo = new THREE.CylinderGeometry(1.15, 1.43, 1.0, 28);
    const pierCap = new THREE.Shape();
    for (const [i, point] of [[-1.50, -.55], [1.50, -.55], [5.12, .16], [5.12, .50],
      [-5.12, .50], [-5.12, .16]].entries()) {
      if (i === 0) pierCap.moveTo(...point);
      else pierCap.lineTo(...point);
    }
    pierCap.closePath();
    const capGeo = new THREE.ExtrudeGeometry(pierCap, {
      depth: 1.98, bevelEnabled: true, bevelThickness: .085, bevelSize: .075, bevelSegments: 2, steps: 1,
    });
    capGeo.translate(0, 0, -.99);
    const colInst = new THREE.InstancedMesh(colGeo, pierMat, Math.max(1, pierPts.length));
    const capInst = new THREE.InstancedMesh(capGeo, pierMat, Math.max(1, pierPts.length));
    const feet = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.54, 1.68, .26, 24), pierMat, pierPts.length);
    const bearingMat = new THREE.MeshStandardMaterial({ color: '#404247', metalness: 0.36, roughness: 0.72 });
    const bearings = new THREE.InstancedMesh(new THREE.BoxGeometry(0.89, 0.093, 1.16), bearingMat, pierPts.length * 4);
    colInst.castShadow = true; colInst.receiveShadow = true;
    capInst.castShadow = true; capInst.receiveShadow = true;
    const pDummy = new THREE.Object3D();
    pierPts.forEach((sp, k) => {
      const h = Math.max(0.5, sp.pos.y - DECK_T - 0.8);
      const yaw = Math.atan2(sp.tangent.x, sp.tangent.z);
      pDummy.position.set(sp.pos.x, h * 0.5, sp.pos.z);
      pDummy.rotation.set(0, yaw, 0);
      pDummy.scale.set(1, h, 1);
      pDummy.updateMatrix();
      colInst.setMatrixAt(k, pDummy.matrix);

      pDummy.position.set(sp.pos.x, sp.pos.y - DECK_T - 0.55, sp.pos.z);
      pDummy.rotation.set(0, yaw, 0);
      pDummy.scale.set(1, 1, 1);
      pDummy.updateMatrix();
      capInst.setMatrixAt(k, pDummy.matrix);
      pDummy.position.set(sp.pos.x, 0.13, sp.pos.z);
      pDummy.updateMatrix();
      feet.setMatrixAt(k, pDummy.matrix);
      for (let i = 0; i < 4; i++) {
        const spread = [-3.75, -1.26, 1.26, 3.75][i];
        pDummy.position.set(sp.pos.x + Math.cos(yaw) * spread, sp.pos.y - DECK_T - .03,
          sp.pos.z - Math.sin(yaw) * spread);
        pDummy.updateMatrix();
        bearings.setMatrixAt(k * 4 + i, pDummy.matrix);
      }
    });
    colInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    feet.receiveShadow = true;
    bearings.receiveShadow = true;
    scene.add(colInst, capInst, feet, bearings);
  } else if (!isGroundedTarmac) {
    const riserMat = new THREE.MeshPhysicalMaterial({
      color: '#d8e8f2', roughness: 0.12, transparent: true, opacity: 0.55, clearcoat: 1.0,
    });
    for (let i = 0; i < N; i += 14) {
      const sp = samples[i];
      if (sp.pos.y > 0.75 && !(sp.pos.x > 25 && sp.pos.z > 33)) {
        const h = sp.pos.y - DECK_T;
        if (h > 0.35) {
          for (const side of [-1, 1]) {
            if (sp.pos.x < 18 && side < 0) continue;
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, h, 10), riserMat);
            post.position.set(
              sp.pos.x + sp.right.x * side * (sp.halfW + 0.14),
              h * 0.5,
              sp.pos.z + sp.right.z * side * (sp.halfW + 0.14)
            );
            post.castShadow = true;
            scene.add(post);
          }
        }
      }
    }
  }

  const mRot = new THREE.Matrix4();
  const negTan = new THREE.Vector3();

  // =========================================================================
  // 3. CHECKERED START/FINISH GATE, DIRECTIONAL CHEVRONS & MINIATURE SECTOR SIGNS
  // =========================================================================
  const placeTrackDecal = (sampleIdx, width, length, tex) => {
    const sp = samples[idxAt(sampleIdx)];
    const geo = new THREE.PlaneGeometry(width, length);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: tex, transparent: true, roughness: 0.42, polygonOffset: true, polygonOffsetFactor: -2,
      })
    );
    m.position.copy(sp.pos).addScaledVector(sp.normal, 0.032);
    negTan.copy(sp.tangent).negate();
    mRot.makeBasis(sp.right, sp.normal, negTan);
    m.quaternion.setFromRotationMatrix(mRot);
    m.receiveShadow = true;
    scene.add(m);
  };

  // Checkered Start/Finish Line in Living Room (`sampleIdx = 0`)
  placeTrackDecal(0, samples[0].halfW * 2 - 0.14, finishLineLength, createCheckeredLineTexture());
  // Sprint mode: separate checkered FINISH line at the final sample.
  if (OPEN && customConfig?.finishLine !== false) {
    placeTrackDecal(N - 1, samples[N - 1].halfW * 2 - 0.14, finishLineLength, createCheckeredLineTexture());
  }

  // White Directional Arrows along straights across all rooms!
  const arrowTex = createArrowDecalTexture();
  const arrowIndices = customConfig?.arrowIndices || [28, 108, 198, 255, 304, 388, 470, 560, 610];
  for (const idx of arrowIndices) {
    placeTrackDecal(idx, 1.55, 3.1, arrowTex);
  }

  // Miniature Sector Marker Signposts
  const signSpecs = customConfig?.signSpecs || [
    { idx: 6,   title: 'START', num: '01', side: -1 },
    { idx: 80,  title: 'SEC 2', num: '2',  side: 1 },
    { idx: 185, title: 'SEC 3', num: '3',  side: -1 },
    { idx: 332, title: 'SEC 4', num: '1',  side: 1 },
    { idx: 490, title: 'SEC 5', num: '5',  side: 1 },
  ];
  for (const ss of signSpecs) {
    const sp = samples[idxAt(ss.idx)];
    const sign = createSectorSignpost(ss.title, ss.num);
    sign.position.set(
      sp.pos.x + sp.right.x * ss.side * (sp.halfW + 1.15),
      OPEN ? sp.pos.y : 0,
      sp.pos.z + sp.right.z * ss.side * (sp.halfW + 1.15)
    );
    sign.rotation.y = Math.atan2(-sp.tangent.x, -sp.tangent.z);
    scene.add(sign);
  }

  // =========================================================================
  // 4. OVERPASS-SAFE LOCAL-WINDOW SPLINE PROJECTION FOR PHYSICS & TIMING
  // =========================================================================
  function projectCar(x, y, z, hintIdx = 0, fullSearch = false) {
    let bestIdx = idxAt(hintIdx);
    let bestDistSq = Infinity;

    if (fullSearch) {
      for (let i = 0; i < N; i++) {
        const sp = samples[i];
        const dx = x - sp.pos.x, dy = (y - sp.pos.y) * 2.2, dz = z - sp.pos.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = i; }
      }
    } else {
      const win = 34;
      for (let off = -win; off <= win; off++) {
        const i = idxAt(hintIdx + off);
        const sp = samples[i];
        const dx = x - sp.pos.x, dy = (y - sp.pos.y) * 2.4, dz = z - sp.pos.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = i; }
      }
    }

    const sp = samples[bestIdx];
    const next = samples[idxAt(bestIdx + 1)];
    const prev = samples[idxAt(bestIdx - 1)];

    const relX = x - sp.pos.x;
    const relZ = z - sp.pos.z;
    const along = relX * sp.tangent.x + relZ * sp.tangent.z;
    const segLen = totalLength / N;
    const frac = THREE.MathUtils.clamp(along / segLen, -0.5, 0.5);

    const interpPos = sp.pos.clone();
    if ((startApproachLength && bestIdx === 0 && along < 0) ||
        (finishRunoffLength && bestIdx === N - 1 && along > 0)) {
      const horizontal = sp.tangent.x ** 2 + sp.tangent.z ** 2;
      const offset = THREE.MathUtils.clamp(along / horizontal, -startApproachLength, finishRunoffLength);
      interpPos.addScaledVector(sp.tangent, offset);
    } else if (frac >= 0) interpPos.lerp(next.pos, frac);
    else interpPos.lerp(prev.pos, -frac);

    const lat = (x - interpPos.x) * sp.right.x + (z - interpPos.z) * sp.right.z;
    const pitchSlope = sp.tangent.y / Math.max(0.01, Math.hypot(sp.tangent.x, sp.tangent.z));

    const halfW = sp.halfW || TRACK_HALF_W;
    const carpetW = sp.carpetW || 0;
    const onCarpetApron = carpetW > 0 && Math.abs(lat) > (halfW - carpetW - 0.35);

    return {
      idx: bestIdx,
      s: sp.s,
      progress: OPEN ? bestIdx / (N - 1) : bestIdx / N,
      pos: interpPos,
      tangent: sp.tangent,
      right: sp.right,
      normal: sp.normal,
      deckY: deckCollision?.getDeckHeight(x, z, bestIdx) ?? interpPos.y,
      lat,
      halfW,
      carpetW,
      onCarpetApron,
      pitchSlope,
      curvature: sp.curvature,
      zone: sp.zone,
    };
  }

  return {
    curve,
    samples,
    totalLength,
    N,
    open: OPEN,
    startApproachLength,
    finishRunoffLength,
    finishLineLength,
    road: trackMesh,
    railFrames,
    getRailContact: deckCollision?.getRailContact,
    pierMaterial,
    projectCar,
  };
}
