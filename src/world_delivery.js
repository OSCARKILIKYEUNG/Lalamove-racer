/**
 * LALAMOVE: TOY EXPRESS (v13) — Museum-Grade 4-Zone Lalamove Delivery World & 8 On-Track Gimmicks
 * Expanded 210m x 144m Exhibition Hall (X in [-105, +105], Z in [-72, +72]), zero `transmission` -> 60 FPS mobile!
 *
 * Real-World-Reference Miniature Setpieces + 8 Bespoke On-Track Boost/Slowdown Gimmicks:
 *   S1 AIRPORT CARGO (NW):
 *     - Real slatted spinning Baggage Carousel w/ 12 ribbed hard-shell suitcases (handles, casters, tags),
 *       Check-in Desk w/ scale & monitors, stanchions, LED Departures Board, Lalamove Finish Gantry
 *     - GIMMICK 1A (Boost): Scrolling Moving Baggage Conveyor Belt ON track deck
 *     - GIMMICK 1B (Hazard): Fallen Hard-Shell Suitcase Cluster on outer corner lane
 *   S2 PET SHOP (NE):
 *     - Panoramic 54m Illuminated Wall Aquarium w/ driftwood, coral, kelp & 30 animated tropical fish,
 *       Multi-Tier Woven-Sisal Cat Tree (perches, condo, tunnel, pom-pom), puffed foil `PAW PRO` bags,
 *       pet-food shelving w/ 48 cans, twin steel bowls, plush pet beds & dog bones
 *     - GIMMICK 2A (Boost): Animated Cat-Laser Chase Boost Strip + bouncing red laser dot ON deck
 *     - GIMMICK 2B (Hazard): Torn Kibble Bag + 80 spilled kibble pellets on inner corner lane
 *   S3 ARTISAN CAKE SHOP + HAIRPINS #1-#3 (SE):
 *     - Curved Glass Patisserie Counter (3 shelves, warm LEDs, slice cakes & croissants), Giant 3-Tier
 *       Frosted Strawberry Birthday Cake (drip glaze, cream rosettes, leafy berries, flickering candles),
 *       Pastel Macaron Towers, Parisian Bistro Tables & Chairs, Striped Café Awning & Stand Mixer
 *     - GIMMICK 3A (Drift Gain): Silky Cream Glaze Drift Zone (1.55x faster Drift charge!)
 *     - GIMMICK 3B (Hazard): Overturned Flour Sack + White Flour Dust Spill slowdown
 *   S4 FURNITURE MOVING WAREHOUSE + HAIRPINS #4-#5 (SW):
 *     - Wheeled Hardwood Moving Dolly w/ 4 red swivel casters carrying Wrapped Velvet 3-Seater Sofa w/
 *       orange Lalamove ratchet straps, Industrial Blue-Orange Pallet Racks w/ safety guards & Euro-pallets,
 *       Detailed `FRAGILE` Corrugated Boxes (top flap seams, barcode labels, tape), Red Hand-Trucks & Cones
 *     - GIMMICK 4A (Hazard): Unrolled Translucent Bubble-Wrap Pop Strip on Hairpin #4->#5 inner lane
 *     - GIMMICK 4B (Boost/Jump): Slatted Wooden Truck Loading Dock Launch Ramp (+Clean Landing Surge!)
 */
import * as THREE from 'three';
import { createSunlitSkyDomeTexture } from './textures.js';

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

// =========================================================================
// REAL-WORLD PROCEDURAL TEXTURES
// =========================================================================

function createTerrazzoTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#d4dde8'; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(110, 128, 148, 0.36)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const flecks = ['#98a9bc', '#bbc8d6', '#7c8fa4', '#eef4fa', '#6985a8'];
  for (let i = 0; i < 480; i++) {
    ctx.fillStyle = flecks[i % flecks.length];
    ctx.fillRect((i * 97) % 512, (i * 193) % 512, 3 + (i % 4), 2 + (i % 3));
  }
  return makeTex(c, { repeat: [16, 11], aniso });
}

function createParquetTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#cfa06c'; ctx.fillRect(0, 0, 512, 512);
  const cols = ['#c69660', '#d4a672', '#bd8c56', '#d9ae7c'];
  for (let y = 0; y < 512; y += 32) {
    const off = ((y / 32) % 2) * 128;
    for (let x = -128; x < 512; x += 256) {
      ctx.fillStyle = cols[((x + y) >>> 5) & 3];
      ctx.fillRect(x + off, y, 254, 30);
      ctx.fillStyle = 'rgba(84, 50, 20, 0.16)';
      ctx.fillRect(x + off, y + 30, 256, 2);
      ctx.fillRect(x + off + 254, y, 2, 32);
    }
  }
  return makeTex(c, { repeat: [14, 10], aniso });
}

function createBakeryMarbleTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#f6ece2' : '#ecccd4';
      ctx.fillRect(col * 128, r * 128, 128, 128);
      ctx.strokeStyle = 'rgba(182, 138, 150, 0.22)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(col * 128 + 14, r * 128 + 20);
      ctx.quadraticCurveTo(col * 128 + 64, r * 128 + 68, col * 128 + 114, r * 128 + 110);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(164, 138, 132, 0.30)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  return makeTex(c, { repeat: [15, 10], aniso });
}

function createWarehouseConcreteTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#a4acb4'; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(48,54,62,0.08)';
    ctx.fillRect((i * 73) % 512, (i * 151) % 512, 6 + (i % 10), 4 + (i % 8));
  }
  // Subtle industrial joint grid + yellow safety lane tint
  ctx.strokeStyle = 'rgba(64, 70, 78, 0.36)'; ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);
  return makeTex(c, { repeat: [14, 10], aniso });
}

function createConveyorBeltTex(aniso) {
  const c = makeCanvas(256, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#1e2228'; ctx.fillRect(0, 0, 256, 512);
  // Real rubber conveyor ribbed slats + bold glowing cyan/yellow forward direction chevrons!
  for (let y = 0; y < 512; y += 24) {
    ctx.fillStyle = '#2b313a'; ctx.fillRect(14, y, 228, 14);
    ctx.fillStyle = '#14171c'; ctx.fillRect(14, y + 14, 228, 10);
  }
  // Brushed aluminum side guide trim
  ctx.fillStyle = '#b4c0cc'; ctx.fillRect(0, 0, 16, 512); ctx.fillRect(240, 0, 16, 512);
  ctx.fillStyle = '#ffbe26'; ctx.fillRect(16, 0, 7, 512); ctx.fillRect(233, 0, 7, 512);
  // Crisp high-visibility forward conveyor chevrons
  for (let cy = 96; cy < 500; cy += 160) {
    ctx.fillStyle = '#48f6ff';
    ctx.beginPath();
    ctx.moveTo(128, cy - 44); ctx.lineTo(206, cy + 20); ctx.lineTo(180, cy + 40);
    ctx.lineTo(128, cy - 2);  ctx.lineTo(76, cy + 40);  ctx.lineTo(50, cy + 20);
    ctx.closePath(); ctx.fill();
  }
  return makeTex(c, { repeat: [1, 3], aniso });
}

function createLaserBoostTex(aniso) {
  const c = makeCanvas(256, 512), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, 'rgba(255, 42, 92, 0.0)');
  g.addColorStop(0.25, 'rgba(255, 42, 92, 0.42)');
  g.addColorStop(0.5, 'rgba(255, 220, 232, 0.92)');
  g.addColorStop(0.75, 'rgba(255, 42, 92, 0.42)');
  g.addColorStop(1, 'rgba(255, 42, 92, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 512);
  for (let cy = 88; cy < 500; cy += 128) {
    ctx.fillStyle = '#ff4872';
    ctx.beginPath();
    ctx.moveTo(128, cy - 42); ctx.lineTo(204, cy + 16); ctx.lineTo(176, cy + 34);
    ctx.lineTo(128, cy - 4);  ctx.lineTo(80, cy + 34);  ctx.lineTo(52, cy + 16);
    ctx.closePath(); ctx.fill();
  }
  return makeTex(c, { repeat: [1, 3], aniso });
}

function createCreamGlazeTex(aniso) {
  const c = makeCanvas(256, 512), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, 'rgba(255, 236, 242, 0.0)');
  g.addColorStop(0.14, 'rgba(255, 232, 240, 0.88)');
  g.addColorStop(0.5, 'rgba(255, 248, 244, 0.95)');
  g.addColorStop(0.86, 'rgba(255, 212, 228, 0.88)');
  g.addColorStop(1, 'rgba(255, 236, 242, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 512);
  // Glossy pink strawberry icing swirls + rainbow sprinkles!
  ctx.strokeStyle = 'rgba(255, 130, 172, 0.55)'; ctx.lineWidth = 10;
  for (let y = 40; y < 500; y += 90) {
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.bezierCurveTo(96, y - 30, 160, y + 30, 214, y);
    ctx.stroke();
  }
  const sprCols = ['#ff598f', '#ffd166', '#48dbfb', '#55efc4', '#a29bfe'];
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = sprCols[i % sprCols.length];
    ctx.fillRect(36 + ((i * 53) % 184), (i * 89) % 500, 10, 4);
  }
  return makeTex(c, { repeat: [1, 2], aniso });
}

function createBubbleWrapTex(aniso) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(218, 240, 255, 0.68)'; ctx.fillRect(0, 0, 256, 256);
  for (let y = 16; y < 256; y += 32) {
    const ox = ((y / 32) % 2) * 16;
    for (let x = 16; x < 256; x += 32) {
      const gx = (x + ox) % 256;
      const rg = ctx.createRadialGradient(gx - 3, y - 3, 2, gx, y, 12);
      rg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      rg.addColorStop(0.7, 'rgba(175, 218, 245, 0.65)');
      rg.addColorStop(1, 'rgba(92, 138, 174, 0.50)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(gx, y, 11.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  return makeTex(c, { repeat: [2, 5], aniso });
}

function createWoodRampTex(aniso) {
  const c = makeCanvas(256, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#c89458'; ctx.fillRect(0, 0, 256, 512);
  // Slatted hardwood dock planks + yellow-black hazard edge stripes!
  for (let y = 0; y < 512; y += 42) {
    ctx.fillStyle = y % 84 === 0 ? '#be884c' : '#cfa064';
    ctx.fillRect(24, y, 208, 38);
    ctx.fillStyle = '#5c3c1c'; ctx.fillRect(24, y + 38, 208, 4);
  }
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? '#f6c424' : '#1c2026';
    ctx.fillRect(0, y, 24, 32);
    ctx.fillRect(232, y, 24, 32);
  }
  return makeTex(c, { aniso });
}

function createFlightBoardTex(aniso) {
  const c = makeCanvas(1024, 384), ctx = c.getContext('2d');
  ctx.fillStyle = '#0d1520'; ctx.fillRect(0, 0, 1024, 384);
  ctx.fillStyle = '#f16622'; ctx.fillRect(0, 0, 1024, 74);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 38px "Segoe UI", sans-serif';
  ctx.fillText('✈  LALAMOVE AIR CARGO · DEPARTURES', 32, 50);
  const rows = [
    ['LL-143', 'HONG KONG EXPRESS', 'GATE A14', 'ON TIME', '#32e882'],
    ['LL-208', 'PET BOUTIQUE VIP',  'GATE B02', 'BOARDING', '#ffd038'],
    ['LL-315', 'CAKE COLD-CHAIN',   'GATE C09', 'PRIORITY', '#32e882'],
    ['LL-490', 'HOME MOVE 5-TON',   'GATE D04', 'ON TIME', '#32e882'],
  ];
  ctx.font = '700 28px Consolas, monospace';
  rows.forEach((r, idx) => {
    const y = 130 + idx * 62;
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.01)';
    ctx.fillRect(16, y - 34, 992, 50);
    ctx.fillStyle = '#ffd24c'; ctx.fillText(r[0], 34, y);
    ctx.fillStyle = '#e8f0f8'; ctx.fillText(r[1], 185, y);
    ctx.fillStyle = '#72d8ff'; ctx.fillText(r[2], 590, y);
    ctx.fillStyle = r[4];      ctx.fillText(r[3], 795, y);
  });
  return makeTex(c, { aniso });
}

function createBannerTex(title, subtitle, bgHex, accentHex, aniso) {
  const c = makeCanvas(1024, 256), ctx = c.getContext('2d');
  ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = accentHex; ctx.fillRect(0, 0, 1024, 22); ctx.fillRect(0, 234, 1024, 22);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = '900 68px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(title, 512, 126);
  ctx.fillStyle = 'rgba(255,255,255,0.90)';
  ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(subtitle, 512, 190);
  return makeTex(c, { aniso });
}

function createMovingBoxTex(aniso) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#c9965e'; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(92,58,24,0.06)' : 'rgba(255,235,205,0.05)';
    ctx.fillRect(0, y, 256, 3);
  }
  // Real top flap split line + Lalamove orange packing tape
  ctx.fillStyle = '#6c4824'; ctx.fillRect(0, 34, 256, 4);
  ctx.fillStyle = '#f16622'; ctx.fillRect(0, 0, 256, 34);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('LALAMOVE · DELIVER FASTER', 128, 23);
  // White shipping barcode sticker
  ctx.fillStyle = '#faf8f4'; ctx.fillRect(154, 48, 84, 52);
  ctx.fillStyle = '#181a1e';
  for (let bx = 162; bx < 230; bx += 6) ctx.fillRect(bx, 56, (bx % 12 === 0) ? 3 : 1.5, 34);
  // Red Fragile stamp
  ctx.strokeStyle = '#9c221b'; ctx.lineWidth = 4; ctx.strokeRect(20, 114, 216, 118);
  ctx.fillStyle = '#b4261e'; ctx.font = '900 34px sans-serif';
  ctx.fillText('FRAGILE', 128, 162);
  ctx.fillStyle = '#3c2512'; ctx.font = '800 19px sans-serif';
  ctx.fillText('▲ THIS SIDE UP ▲', 128, 206);
  return makeTex(c, { aniso });
}

function createKibbleBagTex(aniso) {
  const c = makeCanvas(256, 384), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#1e8a6c'); g.addColorStop(1, '#125040');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 48, 256, 84);
  ctx.fillStyle = '#18382e'; ctx.font = '900 36px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PAW PRO', 128, 102);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 20px sans-serif';
  ctx.fillText('GRAIN-FREE KIBBLE', 128, 176);
  // Transparent viewing window filled with kibble dots!
  ctx.fillStyle = '#5c381c'; ctx.beginPath(); ctx.roundRect(42, 208, 172, 128, 22); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#7c4d26' : '#4a2b14';
    ctx.beginPath(); ctx.arc(58 + (i * 29) % 140, 224 + (i * 23) % 96, 6, 0, Math.PI * 2); ctx.fill();
  }
  return makeTex(c, { aniso });
}

function createSisalRopeTex(aniso) {
  const c = makeCanvas(128, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#d4b888'; ctx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(130, 96, 52, 0.36)' : 'rgba(255, 244, 220, 0.25)';
    ctx.fillRect(0, y, 128, 4);
  }
  return makeTex(c, { repeat: [2, 6], aniso });
}

function createSuitcaseRibTex(hex, aniso) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = hex; ctx.fillRect(0, 0, 256, 256);
  for (let x = 16; x < 256; x += 28) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 6, 0, 5, 256);
  }
  return makeTex(c, { aniso });
}

function createStripedAwningTex(aniso) {
  const c = makeCanvas(256, 128), ctx = c.getContext('2d');
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? '#e8688c' : '#fff8f2';
    ctx.fillRect(x, 0, 32, 128);
  }
  return makeTex(c, { repeat: [6, 1], aniso });
}

function createContactAOTex() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  g.addColorStop(0, 'rgba(10, 12, 16, 0.58)');
  g.addColorStop(0.55, 'rgba(10, 12, 16, 0.24)');
  g.addColorStop(1, 'rgba(10, 12, 16, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return makeTex(c, { srgb: false, aniso: 2 });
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

function createAirportPanelTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#c8d6e4'; ctx.fillRect(0, 0, 512, 512);
  // Brushed architectural aluminum terminal panels with recessed shadow seams & rivets
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 256) {
      const g = ctx.createLinearGradient(x, y, x, y + 128);
      g.addColorStop(0, '#d8e3ee'); g.addColorStop(0.5, '#c6d4e2'); g.addColorStop(1, '#b5c6d8');
      ctx.fillStyle = g; ctx.fillRect(x + 3, y + 3, 250, 122);
      ctx.strokeStyle = 'rgba(42, 62, 84, 0.35)'; ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, 252, 124);
    }
  }
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(40,60,80,0.05)';
    ctx.fillRect((i * 73) % 512, (i * 131) % 512, 36, 2);
  }
  return makeTex(c, { repeat: [6, 1], aniso });
}

function createBeadboardWoodTex(baseHex, aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? 'rgba(255,248,236,0.10)' : 'rgba(60,40,20,0.08)';
    ctx.fillRect(x, 0, 30, 512);
    ctx.fillStyle = 'rgba(46, 34, 22, 0.28)'; ctx.fillRect(x + 29, 0, 3, 512);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.22)'; ctx.fillRect(x, 0, 2, 512);
  }
  return makeTex(c, { repeat: [7, 1], aniso });
}

function createParisianFlutedTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#f2dbe2'; ctx.fillRect(0, 0, 512, 512);
  // Classic Parisian patisserie recessed molding boxes with subtle gold inner trim!
  for (let x = 0; x < 512; x += 256) {
    ctx.fillStyle = '#f6e4ea'; ctx.fillRect(x + 18, 28, 220, 456);
    ctx.strokeStyle = '#d49aa8'; ctx.lineWidth = 8; ctx.strokeRect(x + 18, 28, 220, 456);
    ctx.strokeStyle = '#e8c474'; ctx.lineWidth = 3; ctx.strokeRect(x + 32, 42, 192, 428);
  }
  return makeTex(c, { repeat: [7, 1], aniso });
}

function createWarehouseBrickTex(aniso) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = '#b4aba0'; ctx.fillRect(0, 0, 512, 512); // Recessed mortar bed
  const brickCols = ['#9c4d3b', '#8d4332', '#a85944', '#7e3c2d', '#98503e'];
  let idx = 0;
  for (let y = 0; y < 512; y += 32) {
    const off = ((y / 32) % 2) * 48;
    for (let x = -48; x < 512; x += 96) {
      ctx.fillStyle = brickCols[(idx++) % brickCols.length];
      ctx.fillRect(x + off + 3, y + 3, 90, 26);
      ctx.fillStyle = 'rgba(255, 240, 220, 0.10)'; ctx.fillRect(x + off + 3, y + 3, 90, 5);
      ctx.fillStyle = 'rgba(30, 14, 10, 0.16)'; ctx.fillRect(x + off + 3, y + 24, 90, 5);
    }
  }
  return makeTex(c, { repeat: [8, 2], aniso });
}

function createFoliageLeafTex(aniso) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  let seed = 7711;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 145; i++) {
    const a = rand() * Math.PI * 2;
    const dist = Math.pow(rand(), 0.62) * 96;
    const x = 128 + Math.cos(a) * dist;
    const y = 128 + Math.sin(a) * dist;
    const rx = 14 + rand() * 16, ry = 8 + rand() * 10, rot = rand() * Math.PI;
    const lit = Math.max(0, Math.min(1, 0.65 - (y - 128) / 180 - (x - 128) / 260 + (rand() - 0.5) * 0.25));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = `rgb(${Math.round(52 + lit * 118)},${Math.round(108 + lit * 102)},${Math.round(40 + lit * 34)})`;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return makeTex(c, { aniso });
}

function createHorizonVistaTex(aniso) {
  const W = 2048, H = 512;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  let seed = 3109;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // Distant sunlit coastal mountains & city skyline seen outside the panoramic glass windows!
  ctx.fillStyle = '#7baad8';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) {
    const a = (x / W) * Math.PI * 2;
    const h = 205 + Math.sin(a * 3.0) * 52 + Math.sin(a * 7.0 + 1.2) * 28;
    ctx.lineTo(x, H - h);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#5c8fc2';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) {
    const a = (x / W) * Math.PI * 2;
    const h = 140 + Math.sin(a * 4.0 + 2.1) * 38 + Math.cos(a * 9.0) * 22;
    ctx.lineTo(x, H - h);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  // Sunlit city towers & distant airport control tower silhouettes along the horizon
  for (let i = 0; i < 180; i++) {
    const bx = rand() * W, bw = 8 + rand() * 18, bh = 22 + rand() * 58;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(218, 232, 246, 0.72)' : 'rgba(156, 188, 218, 0.76)';
    ctx.fillRect(bx, H - bh - 18, bw, bh + 18);
  }
  return makeTex(c, { aniso });
}

// High-Contrast 5:1 Warm-Golden-Sun / Deep-Cool-Sky Lighting Profiles (Rich Saturated Colors + Velvety Cool Shadows!)
export const DELIVERY_ROOM_PROFILES = {
  airport:  { sunCol: new THREE.Color('#ffebc6'), sunInt: 2.68, hemiSky: new THREE.Color('#4a92e2'), hemiInt: 0.44, fogCol: new THREE.Color('#7ebcf2'), envInt: 0.84 },
  petshop:  { sunCol: new THREE.Color('#ffe8c0'), sunInt: 2.65, hemiSky: new THREE.Color('#5298e0'), hemiInt: 0.44, fogCol: new THREE.Color('#80bef0'), envInt: 0.82 },
  cakeshop: { sunCol: new THREE.Color('#ffe6be'), sunInt: 2.55, hemiSky: new THREE.Color('#5a98de'), hemiInt: 0.45, fogCol: new THREE.Color('#8abce8'), envInt: 0.80 },
  moving:   { sunCol: new THREE.Color('#ffe9c2'), sunInt: 2.70, hemiSky: new THREE.Color('#4890e0'), hemiInt: 0.42, fogCol: new THREE.Color('#7ab8ee'), envInt: 0.82 },
};

/**
 * Build realistic detailed hard-shell rolling suitcase (ribbed shell, telescoping U-handle, 4 wheels, flight tag!)
 */
function buildRealisticSuitcase(colorHex, chromeMat, darkMat, lalaMat, aniso, isMobile) {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshPhysicalMaterial({ map: createSuitcaseRibTex(colorHex, aniso), roughness: 0.24, clearcoat: 0.78 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.55, 1.05), shellMat);
  body.position.y = 0.98; body.castShadow = !isMobile; g.add(body);
  // Dark perimeter zipper trim band
  const zip = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.58, 0.10), darkMat);
  zip.position.y = 0.98; g.add(zip);
  // Telescoping twin-pole chrome handle + grip bar
  for (const hx of [-0.36, 0.36]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.82, 8), chromeMat);
    pole.position.set(hx, 2.05, 0); g.add(pole);
  }
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.14), darkMat);
  grip.position.set(0, 2.46, 0); g.add(grip);
  // 4 Swivel caster wheels underneath
  for (const [wx, wz] of [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.10, 10), darkMat);
    wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.14, wz); g.add(wh);
  }
  // Lalamove orange flight tag
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.05), lalaMat);
  tag.position.set(0.62, 1.55, 0.56); tag.rotation.z = 0.18; g.add(tag);
  return g;
}

export function buildDeliveryWorld(scene, track, maxAniso = 8, isMobile = false) {
  const colliders = [];
  const samples = track.samples;
  const N = track.N;
  const dummy = new THREE.Object3D();

  // Strict track-clearance guard so NO collider can ever block or pinch ANY of the 720 samples!
  const isTrackClearXZ = (cx, cz, pad = 1.2) => {
    for (let i = 0; i < N; i += 3) {
      const sp = samples[i];
      if (Math.hypot(cx - sp.pos.x, cz - sp.pos.z) < (sp.halfW || 5.2) + pad) return false;
    }
    return true;
  };
  const addBoxCollider = (cx, cz, w, d, maxY = 12, label = 'prop') => {
    const rad = Math.hypot(w * 0.5, d * 0.5);
    if (!isTrackClearXZ(cx, cz, rad * 0.72 + 0.8)) return;
    colliders.push({ type: 'box', cx, cz, hx: w * 0.5, hz: d * 0.5, maxY, label });
  };
  const addCircleCollider = (cx, cz, r, maxY = 12, label = 'prop') => {
    if (!isTrackClearXZ(cx, cz, r + 0.8)) return;
    colliders.push({ type: 'circle', cx, cz, r, maxY, label });
  };

  const aoMat = new THREE.MeshBasicMaterial({ map: createContactAOTex(), transparent: true, depthWrite: false, opacity: 0.86 });
  const aoGeo = new THREE.PlaneGeometry(1, 1); aoGeo.rotateX(-Math.PI / 2);
  const addAO = (x, z, sx, sz) => {
    const m = new THREE.Mesh(aoGeo, aoMat);
    m.position.set(x, 0.025, z); m.scale.set(sx, 1, sz); scene.add(m);
  };

  // Shared high-precision PBR architectural materials (ZERO flat untextured slabs, ZERO `transmission`!)
  const wallAir   = new THREE.MeshStandardMaterial({ map: createAirportPanelTex(maxAniso), roughness: 0.44, metalness: 0.24 });
  const wallPet   = new THREE.MeshStandardMaterial({ map: createBeadboardWoodTex('#d8e6d4', maxAniso), roughness: 0.68 });
  const wallCake  = new THREE.MeshStandardMaterial({ map: createParisianFlutedTex(maxAniso), roughness: 0.58 });
  const wallMove  = new THREE.MeshStandardMaterial({ map: createWarehouseBrickTex(maxAniso), roughness: 0.86 });
  const wainAir   = new THREE.MeshStandardMaterial({ color: '#2b476a', roughness: 0.48, metalness: 0.18 });
  const wainPet   = new THREE.MeshStandardMaterial({ map: createBeadboardWoodTex('#2e6c56', maxAniso), roughness: 0.58 });
  const wainCake  = new THREE.MeshStandardMaterial({ color: '#cf688a', roughness: 0.48 });
  const wainMove  = new THREE.MeshStandardMaterial({ color: '#3b434d', roughness: 0.72 });
  const trimMat   = new THREE.MeshStandardMaterial({ color: '#f8f5ef', roughness: 0.38 });
  const darkMat   = new THREE.MeshStandardMaterial({ color: '#202630', roughness: 0.50, metalness: 0.25 });
  const steelMat  = new THREE.MeshStandardMaterial({ color: '#8a96a4', metalness: 0.84, roughness: 0.24 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e4eaf2', metalness: 0.94, roughness: 0.14 });
  const brassMat  = new THREE.MeshStandardMaterial({ color: '#dfb254', metalness: 0.86, roughness: 0.24 });
  const lalaOrange = new THREE.MeshStandardMaterial({ color: '#f16622', roughness: 0.32, metalness: 0.12 });
  const woodOak   = new THREE.MeshStandardMaterial({ color: '#c68e54', roughness: 0.54 });
  const woodWalnut = new THREE.MeshStandardMaterial({ color: '#6e4728', roughness: 0.58 });
  const glassMat  = new THREE.MeshPhysicalMaterial({ color: '#c8ecff', roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.24, envMapIntensity: 2.0 });
  const winGlassMat = new THREE.MeshPhysicalMaterial({ color: '#c0e8ff', roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.08, fog: false, envMapIntensity: 1.4 });

  // =========================================================================
  // 1. SUNLIT PANORAMIC 4-ROOM ARCHITECTURAL HALL (SKY + CLOUDS OUTSIDE HUGE
  //    GLASS CURTAIN WALLS & OVERHEAD SKYLIGHT TRUSSES CASTING CRISP SHADOWS!)
  // =========================================================================
  // A) Vivid Sunlit Azure Sky Dome & Distant Skyline visible through ALL Panoramic Windows & Skylights!
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(480, 32, 18),
    new THREE.MeshBasicMaterial({ map: createSunlitSkyDomeTexture(maxAniso), side: THREE.BackSide, fog: false, depthWrite: false })
  );
  scene.add(skyDome);

  const vistaCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(340, 340, 120, 48, 1, true),
    new THREE.MeshBasicMaterial({ map: createHorizonVistaTex(maxAniso), side: THREE.BackSide, transparent: true, alphaTest: 0.08, fog: true })
  );
  vistaCyl.position.y = 42;
  scene.add(vistaCyl);

  // Exterior sunlit concrete airport tarmac / courtyard surround outside the glass walls (prevents floating edges!)
  const extGround = new THREE.Mesh(
    new THREE.PlaneGeometry(760, 760),
    new THREE.MeshStandardMaterial({ color: '#7a8a98', roughness: 0.92 })
  );
  extGround.rotation.x = -Math.PI / 2; extGround.position.y = -0.14; scene.add(extGround);

  // B) Full 210m x 144m Four-Quadrant High-Craft Textured Room Floors (with crisp shadows & specular polish!)
  const addFloor = (x, z, w, d, mat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); m.receiveShadow = true; scene.add(m);
  };
  addFloor(-52.5, -36, 105, 72, new THREE.MeshStandardMaterial({ map: createTerrazzoTex(maxAniso), roughness: 0.24, metalness: 0.08 }));
  addFloor(+52.5, -36, 105, 72, new THREE.MeshStandardMaterial({ map: createParquetTex(maxAniso), roughness: 0.48 }));
  addFloor(+52.5, +36, 105, 72, new THREE.MeshStandardMaterial({ map: createBakeryMarbleTex(maxAniso), roughness: 0.20, metalness: 0.06 }));
  addFloor(-52.5, +36, 105, 72, new THREE.MeshStandardMaterial({ map: createWarehouseConcreteTex(maxAniso), roughness: 0.62 }));

  // C) Panoramic Sunlit Glass Curtain Perimeter Walls (Textured Lower Dado + Tall Sunlit Mullion Windows + Upper Fascia!)
  const WH = 24;
  const addPanoramicWall = (x, z, w, d, wallMat, wainMat, mullionMat) => {
    const isAlongX = w >= d;
    const span = isAlongX ? w : d;
    const thick = isAlongX ? d : w;
    // Lower textured solid wall dado (0..6.2m) + crisp baseboard + chair-rail sill
    const dadoH = 6.2;
    const dado = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? span : thick, dadoH, isAlongX ? thick : span), wallMat);
    dado.position.set(x, dadoH * 0.5, z); dado.receiveShadow = true; dado.castShadow = true; scene.add(dado);
    const bb = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? span + 0.1 : thick + 0.3, 1.0, isAlongX ? thick + 0.3 : span + 0.1), trimMat);
    bb.position.set(x, 0.5, z); scene.add(bb);
    const wain = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? span + 0.06 : thick + 0.16, 3.6, isAlongX ? thick + 0.16 : span + 0.06), wainMat);
    wain.position.set(x, 2.8, z); wain.receiveShadow = true; scene.add(wain);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? span + 0.2 : thick + 0.48, 0.48, isAlongX ? thick + 0.48 : span + 0.2), trimMat);
    sill.position.set(x, dadoH + 0.2, z); sill.castShadow = true; scene.add(sill);

    // Upper architectural crown fascia beam (21.6..24m)
    const crown = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? span : thick + 0.3, 2.4, isAlongX ? thick + 0.3 : span), wallMat);
    crown.position.set(x, WH - 1.2, z); crown.castShadow = true; scene.add(crown);
    const midTransom = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? span : 0.45, 0.42, isAlongX ? 0.45 : span), mullionMat);
    midTransom.position.set(x, 14.2, z); midTransom.castShadow = true; scene.add(midTransom);

    // Architectural vertical window mullions every 12m (casts crisp rhythmic sunlit window shadows onto the floor & track!)
    const bays = Math.max(2, Math.round(span / 12));
    for (let i = 0; i <= bays; i++) {
      const off = -span * 0.5 + (i / bays) * span;
      const mx = isAlongX ? x + off : x;
      const mz = isAlongX ? z : z + off;
      const col = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? 0.65 : thick + 0.2, WH - dadoH, isAlongX ? thick + 0.2 : 0.65), mullionMat);
      col.position.set(mx, dadoH + (WH - dadoH) * 0.5, mz);
      col.castShadow = true; col.receiveShadow = true;
      scene.add(col);
    }
    // Crystal-clear sunlit architectural glass glazing (zero fog washout so vibrant blue sky & clouds shine through!)
    const pane = new THREE.Mesh(new THREE.BoxGeometry(isAlongX ? span - 0.5 : 0.14, WH - dadoH - 2.6, isAlongX ? 0.14 : span - 0.5), winGlassMat);
    pane.position.set(x, dadoH + (WH - dadoH - 2.4) * 0.5, z);
    scene.add(pane);
  };

  addPanoramicWall(-52.5, -72, 105, 1.6, wallAir,  wainAir,  darkMat);
  addPanoramicWall(+52.5, -72, 105, 1.6, wallPet,  wainPet,  woodWalnut);
  addPanoramicWall(+52.5, +72, 105, 1.6, wallCake, wainCake, trimMat);
  addPanoramicWall(-52.5, +72, 105, 1.6, wallMove, wainMove, darkMat);
  addPanoramicWall(-105, -36, 1.6, 72, wallAir,  wainAir,  darkMat);
  addPanoramicWall(-105, +36, 1.6, 72, wallMove, wainMove, darkMat);
  addPanoramicWall(+105, -36, 1.6, 72, wallPet,  wainPet,  woodWalnut);
  addPanoramicWall(+105, +36, 1.6, 72, wallCake, wainCake, trimMat);

  // D) Textured Interior Room Partition Walls with Grand Trimmed Portals + Sunlit Clerestory Transoms!
  const addSolidPartition = (x, z, w, d, wallMat, wainMat) => {
    const ph = 13.8;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, ph, d), wallMat);
    m.position.set(x, ph * 0.5, z); m.receiveShadow = true; m.castShadow = true; scene.add(m);
    const bb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, 1.0, d + 0.26), trimMat);
    bb.position.set(x, 0.5, z); scene.add(bb);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 4.0, d + 0.16), wainMat);
    ws.position.set(x, 3.0, z); ws.receiveShadow = true; scene.add(ws);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.42, d + 0.34), trimMat);
    rail.position.set(x, 5.2, z); scene.add(rail);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.40, 0.55, d + 0.40), trimMat);
    cap.position.set(x, ph + 0.2, z); cap.castShadow = true; scene.add(cap);
  };
  const addPortalWall = (axis, fixed, a0, a1, pCenter, pW, mat, wMat) => {
    const p0 = pCenter - pW * 0.5, p1 = pCenter + pW * 0.5, pH = 12.2;
    if (axis === 'x') {
      if (p0 > a0) addSolidPartition(fixed, (a0 + p0) * 0.5, 1.6, p0 - a0, mat, wMat);
      if (a1 > p1) addSolidPartition(fixed, (p1 + a1) * 0.5, 1.6, a1 - p1, mat, wMat);
      const hdr = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, pW + 0.4), mat);
      hdr.position.set(fixed, pH + 1.1, pCenter); hdr.castShadow = true; scene.add(hdr);
      for (const pz of [p0, p1]) {
        const j = new THREE.Mesh(new THREE.BoxGeometry(2.3, pH, 1.1), trimMat);
        j.position.set(fixed, pH * 0.5, pz); j.castShadow = true; scene.add(j);
      }
      const lint = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.1, pW + 1.8), lalaOrange);
      lint.position.set(fixed, pH + 0.2, pCenter); lint.castShadow = true; scene.add(lint);
    } else {
      if (p0 > a0) addSolidPartition((a0 + p0) * 0.5, fixed, p0 - a0, 1.6, mat, wMat);
      if (a1 > p1) addSolidPartition((p1 + a1) * 0.5, fixed, a1 - p1, 1.6, mat, wMat);
      const hdr = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.4, 2.2, 1.8), mat);
      hdr.position.set(pCenter, pH + 1.1, fixed); hdr.castShadow = true; scene.add(hdr);
      for (const px of [p0, p1]) {
        const j = new THREE.Mesh(new THREE.BoxGeometry(1.1, pH, 2.3), trimMat);
        j.position.set(px, pH * 0.5, fixed); j.castShadow = true; scene.add(j);
      }
      const lint = new THREE.Mesh(new THREE.BoxGeometry(pW + 1.8, 1.1, 2.5), lalaOrange);
      lint.position.set(pCenter, pH + 0.2, fixed); lint.castShadow = true; scene.add(lint);
    }
  };
  addPortalWall('x', 0, -72, 0, -18, 15.0, wallAir, wainAir);
  addPortalWall('z', 0, 0, +105, +88, 15.0, wallPet, wainPet);
  addPortalWall('x', 0, 0, +72, +14, 16.0, wallCake, wainCake);
  addPortalWall('z', 0, -105, 0, -88, 15.0, wallMove, wainMove);

  // E) Overhead Sunlit Skylight Roof Trusses & Architectural Beams across ALL 4 Rooms (Casts dramatic sunbeams & crisp shadows!)
  const trussGeo = new THREE.BoxGeometry(0.95, 1.25, 144);
  const trussXs = [-90, -68, -46, -24, 24, 48, 72, 92];
  const trussInst = new THREE.InstancedMesh(trussGeo, steelMat, trussXs.length);
  trussInst.castShadow = true;
  trussXs.forEach((tx, idx) => {
    dummy.position.set(tx, 23.4, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    trussInst.setMatrixAt(idx, dummy.matrix);
  });
  trussInst.instanceMatrix.needsUpdate = true; scene.add(trussInst);

  const purlinGeo = new THREE.BoxGeometry(210, 0.65, 0.72);
  const purlinZs = [-56, -34, -14, 16, 38, 58];
  const purlinInst = new THREE.InstancedMesh(purlinGeo, darkMat, purlinZs.length);
  purlinInst.castShadow = !isMobile;
  purlinZs.forEach((pz, idx) => {
    dummy.position.set(0, 22.8, pz); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    purlinInst.setMatrixAt(idx, dummy.matrix);
  });
  purlinInst.instanceMatrix.needsUpdate = true; scene.add(purlinInst);

  // Warm Glowing Architectural Pendant Lamps hanging over Pet Shop, Cake Shop & Airport Terminal!
  const lampCordMat = darkMat;
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: '#fff2cc' });
  for (const [lx, lz, shadeMat] of [
    [-52, -56, chromeMat], [-30, -36, chromeMat], [42, -48, brassMat], [72, -32, brassMat],
    [72, 34, brassMat], [49, 20, brassMat], [22, 38, brassMat], [-40, 36, darkMat], [-74, 26, darkMat],
  ]) {
    const lg = new THREE.Group(); lg.position.set(lx, 0, lz);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8.2, 6), lampCordMat);
    cord.position.y = 18.8; lg.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.3, 16, 1, true), shadeMat);
    shade.position.y = 14.5; lg.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), lampGlowMat);
    bulb.position.y = 14.0; lg.add(bulb);
    scene.add(lg);
  }

  // F) Parked Lalamove Cargo Jet Tail & Wing visible outside S1 Airport Panoramic Glass Windows!
  const planeGrp = new THREE.Group(); planeGrp.position.set(-64, 0, -108); planeGrp.rotation.y = 0.24;
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 46, 20), trimMat);
  fuselage.rotation.z = Math.PI / 2; fuselage.position.y = 7.4; planeGrp.add(fuselage);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 0.9), lalaOrange);
  tailFin.position.set(-18, 14.2, 0); tailFin.rotation.z = 0.26; planeGrp.add(tailFin);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(10, 0.7, 42), steelMat);
  wing.position.set(2, 6.2, 0); planeGrp.add(wing);
  scene.add(planeGrp);

  // G) Architectural Indoor Potted Ficus/Olive Planters in Airport Lounge, Pet Shop & Parisian Café!
  const leafTex = createFoliageLeafTex(maxAniso);
  const planterPotMat = new THREE.MeshStandardMaterial({ color: '#d8cfc2', roughness: 0.72 });
  const leafLitMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.72, color: '#a8d45a' });
  const leafDeepMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.80, color: '#3b7838' });
  const planterPts = [
    [-98, -64], [-10, -64], [-96, -8], [10, -64], [98, -62], [98, -8],
    [98, 64], [8, 64], [-98, 64], [-6, 6],
  ].filter(([px, pz]) => isTrackClearXZ(px, pz, 3.2));
  const puffGeo = new THREE.PlaneGeometry(4.2, 4.2);
  const pCrownInst = new THREE.InstancedMesh(puffGeo, leafLitMat, Math.max(1, planterPts.length * 3));
  const pLowInst   = new THREE.InstancedMesh(puffGeo, leafDeepMat, Math.max(1, planterPts.length * 3));
  pCrownInst.castShadow = true; pLowInst.castShadow = !isMobile;
  let pci = 0, pli = 0;
  planterPts.forEach(([px, pz], idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.05, 1.8, 14), planterPotMat);
    pot.position.set(px, 0.9, pz); pot.castShadow = true; pot.receiveShadow = true; scene.add(pot);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 3.2, 8), woodWalnut);
    stem.position.set(px, 3.1, pz); stem.castShadow = true; scene.add(stem);
    addAO(px, pz, 3.4, 3.4);
    for (let k = 0; k < 3; k++) {
      const a = idx + k * 2.09;
      dummy.position.set(px + Math.cos(a) * 0.7, 5.2 + (k % 2) * 0.5, pz + Math.sin(a) * 0.7);
      dummy.rotation.set(-0.2, a, 0.2); dummy.scale.setScalar(0.85); dummy.updateMatrix();
      pCrownInst.setMatrixAt(pci++, dummy.matrix);
      dummy.position.set(px + Math.cos(a + 1.0) * 1.1, 4.1, pz + Math.sin(a + 1.0) * 1.1);
      dummy.rotation.set(0.3, a + 1.0, -0.15); dummy.scale.setScalar(0.88); dummy.updateMatrix();
      pLowInst.setMatrixAt(pli++, dummy.matrix);
    }
  });
  pCrownInst.instanceMatrix.needsUpdate = true; pLowInst.instanceMatrix.needsUpdate = true;
  scene.add(pCrownInst, pLowInst);

  // =========================================================================
  // 2. S1 AIRPORT CARGO TERMINAL (NW: X in [-105, 0], Z in [-72, 0])
  // =========================================================================
  // Overhead Lalamove Start/Finish Gantry at Start/Finish line!
  const sp0 = samples[0];
  const gantry = new THREE.Group();
  alignGroupToTrack(gantry, sp0, 0, 0);
  const gHalf = sp0.halfW + 1.0;
  for (const sgn of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.0, 9.6, 1.0), steelMat);
    pil.position.set(sgn * gHalf, 4.8, 0); pil.castShadow = true; gantry.add(pil);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 1.6), darkMat);
    ft.position.set(sgn * gHalf, 0.22, 0); gantry.add(ft);
  }
  const gBeam = new THREE.Mesh(
    new THREE.BoxGeometry(gHalf * 2 + 1.8, 2.4, 1.1),
    new THREE.MeshStandardMaterial({ map: createBannerTex('LALAMOVE DELIVERY GP', '5-HAIRPIN SWITCHBACK EDITION', '#f16622', '#18202c', maxAniso), roughness: 0.35 })
  );
  gBeam.position.set(0, 9.0, 0); gBeam.castShadow = true; gantry.add(gBeam);
  scene.add(gantry);

  // Giant Freestanding Outdoor Airport LED Flight Departure Monument + Twin Steel Pylons!
  const flightBoard = new THREE.Mesh(
    new THREE.BoxGeometry(30, 10.5, 1.0),
    new THREE.MeshStandardMaterial({ map: createFlightBoardTex(maxAniso), emissive: '#1e2c3e', emissiveIntensity: 0.45, roughness: 0.25 })
  );
  flightBoard.position.set(-50, 12.2, -70.6); flightBoard.castShadow = true; scene.add(flightBoard);
  for (const fx of [-61, -39]) {
    const fp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 12.0, 1.1), steelMat);
    fp.position.set(fx, 6.0, -70.6); fp.castShadow = true; scene.add(fp);
  }

  // REAL-WORLD SPINNING BAGGAGE CAROUSEL at (-52, -32) (with 48 individual slatted plates + stainless chute + 12 detailed suitcases!)
  const carouselGrp = new THREE.Group();
  carouselGrp.position.set(-52, 0, -32);
  const cSkirt = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 12.2, 1.35, 36), steelMat);
  cSkirt.position.y = 0.68; cSkirt.castShadow = true; cSkirt.receiveShadow = true; carouselGrp.add(cSkirt);
  const cTopRim = new THREE.Mesh(new THREE.TorusGeometry(11.3, 0.28, 10, 36), chromeMat);
  cTopRim.rotation.x = Math.PI / 2; cTopRim.position.y = 1.38; carouselGrp.add(cTopRim);
  const cHub = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 4.4, 28), new THREE.MeshStandardMaterial({ color: '#d4dce6', roughness: 0.34 }));
  cHub.position.y = 2.6; cHub.castShadow = true; carouselGrp.add(cHub);
  // Stainless baggage entry chute hood
  const cChute = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 6.4), steelMat);
  cChute.position.set(0, 3.0, -6.4); cChute.castShadow = true; carouselGrp.add(cChute);
  const cCurtain = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 0.16), darkMat);
  cCurtain.position.set(0, 2.4, -3.2); carouselGrp.add(cCurtain);
  // Blue Baggage Claim 04 overhead pylon sign
  const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 4.2, 14), chromeMat);
  cPole.position.y = 6.6; carouselGrp.add(cPole);
  const cSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.0, 2.0),
    new THREE.MeshStandardMaterial({ map: createBannerTex('BAGGAGE 04', 'LALA AIR EXPRESS', '#1552a4', '#ffd038', maxAniso), roughness: 0.32 })
  );
  cSign.position.y = 9.0; carouselGrp.add(cSign);

  // Rotating ring: 48 individual black rubber conveyor slats (`InstancedMesh`) + 12 real-world ribbed hard-shell suitcases!
  const carouselSpinGrp = new THREE.Group();
  const slatGeo = new THREE.BoxGeometry(3.8, 0.16, 0.92);
  const slatInst = new THREE.InstancedMesh(slatGeo, darkMat, 48);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 8.6, 1.42, Math.sin(a) * 8.6);
    dummy.rotation.set(0, -a, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    slatInst.setMatrixAt(i, dummy.matrix);
  }
  slatInst.instanceMatrix.needsUpdate = true;
  carouselSpinGrp.add(slatInst);

  const bagPalette = ['#d62828', '#1d8a78', '#f4a261', '#26619c', '#7b2cbf', '#e9c46a', '#f16622', '#264653', '#ef476f', '#118ab2', '#52b788', '#e76f51'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sc = buildRealisticSuitcase(bagPalette[i], chromeMat, darkMat, lalaOrange, maxAniso, isMobile);
    sc.position.set(Math.cos(a) * 8.6, 1.48, Math.sin(a) * 8.6);
    sc.rotation.y = -a + (i % 3 - 1) * 0.25;
    carouselSpinGrp.add(sc);
  }
  carouselGrp.add(carouselSpinGrp);
  scene.add(carouselGrp);
  addAO(-52, -32, 26, 26);
  addCircleCollider(-52, -32, 12.2, 10, 'airport_carousel');

  // Realistic Check-In Desk w/ Scale, Monitors & Velvet Stanchions at (-99, -24)
  const checkIn = new THREE.Group(); checkIn.position.set(-99, 0, -24); checkIn.rotation.y = Math.PI / 2;
  const ciBody = new THREE.Mesh(new THREE.BoxGeometry(16, 3.6, 3.8), wainAir); ciBody.position.y = 1.8; checkIn.add(ciBody);
  const ciDesk = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.42, 4.4), trimMat); ciDesk.position.y = 3.7; checkIn.add(ciDesk);
  const ciScale = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 3.6), steelMat); ciScale.position.set(-10.6, 0.33, 0); checkIn.add(ciScale);
  for (const mx of [-4.2, 0, 4.2]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.9, 10), darkMat); stand.position.set(mx, 4.35, -0.4); checkIn.add(stand);
    const mon = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.4, 0.16), new THREE.MeshBasicMaterial({ color: '#42d6ff' }));
    mon.position.set(mx, 5.1, -0.35); checkIn.add(mon);
  }
  // Retractable velvet stanchion queue posts
  for (let s = -6; s <= 6; s += 4) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.8, 10), chromeMat);
    st.position.set(s, 1.4, 4.8); checkIn.add(st);
    const sb = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.50, 0.16, 12), darkMat);
    sb.position.set(s, 0.08, 4.8); checkIn.add(sb);
    if (s < 6) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.22, 0.06), lalaOrange);
      belt.position.set(s + 2, 2.55, 4.8); checkIn.add(belt);
    }
  }
  scene.add(checkIn);

  // Air-Cargo Wooden Pallets w/ Lalamove Boxes & Straps
  const boxTex = createMovingBoxTex(maxAniso);
  const boxMat = new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.76 });
  for (const [px, pz, ry] of [[-70, -14, 0.2], [-34, -10, -0.15], [-10, -64, 0.35]]) {
    if (!isTrackClearXZ(px, pz, 3.8)) continue;
    const pg = new THREE.Group(); pg.position.set(px, 0, pz); pg.rotation.y = ry;
    const pal = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.50, 4.4), woodOak); pal.position.y = 0.25; pg.add(pal);
    const cr = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.4, 3.6), boxMat); cr.position.y = 2.2; cr.castShadow = true; pg.add(cr);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(4.52, 3.5, 0.36), lalaOrange); strap.position.y = 2.2; pg.add(strap);
    scene.add(pg);
    addAO(px, pz, 6.4, 5.4);
    addBoxCollider(px, pz, 5.4, 4.4, 5, 'air_cargo_pallet');
  }

  // Glowing Runway Approach Marker Lamps flanking S1 Airport straight!
  const rLampPts = [];
  for (let i = 6; i <= 48; i += 4) {
    const sp = samples[i % N];
    for (const sgn of [-1, 1]) {
      rLampPts.push([sp.pos.x + sp.right.x * sgn * (sp.halfW + 0.85), sp.pos.z + sp.right.z * sgn * (sp.halfW + 0.85)]);
    }
  }
  const rLampInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.34, 0.75, 10), new THREE.MeshBasicMaterial({ color: '#42f6ff' }), rLampPts.length);
  rLampPts.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 0.38, lz); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    rLampInst.setMatrixAt(i, dummy.matrix);
  });
  rLampInst.instanceMatrix.needsUpdate = true;
  scene.add(rLampInst);

  // =========================================================================
  // 3. S2 PET SHOP BOUTIQUE (NE: X in [0, +105], Z in [-72, 0])
  // =========================================================================
  // REAL-WORLD 54m PANORAMIC ILLUMINATED WALL AQUARIUM along Z = -69.2!
  const aqGrp = new THREE.Group(); aqGrp.position.set(54, 0, -69.2);
  const aqCab = new THREE.Mesh(new THREE.BoxGeometry(56, 3.6, 4.0), woodWalnut); aqCab.position.y = 1.8; aqGrp.add(aqCab);
  for (let dx = -24; dx <= 24; dx += 8) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 0.14), woodOak); door.position.set(dx, 1.8, 2.04); aqGrp.add(door);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), chromeMat); kn.position.set(dx + 2.4, 2.1, 2.18); aqGrp.add(kn);
  }
  const aqWater = new THREE.Mesh(
    new THREE.BoxGeometry(54.8, 11.2, 3.0),
    new THREE.MeshStandardMaterial({ color: '#14a8cc', emissive: '#087298', emissiveIntensity: 0.62, roughness: 0.14, transparent: true, opacity: 0.76 })
  );
  aqWater.position.y = 9.2; aqGrp.add(aqWater);
  const aqHood = new THREE.Mesh(new THREE.BoxGeometry(56.4, 1.3, 4.2), darkMat); aqHood.position.y = 15.4; aqGrp.add(aqHood);
  // Driftwood branches, coral rocks & swaying kelp inside the aquarium!
  const coralCols = ['#ff6b7a', '#ff9f43', '#a66cff', '#2ed573', '#ffd166'];
  for (let c = 0; c < 14; c++) {
    const cx = -23 + c * 3.5;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 + (c % 3) * 0.4, 0), new THREE.MeshStandardMaterial({ color: coralCols[c % 5], roughness: 0.72 }));
    rock.position.set(cx, 4.4, 0.2); aqGrp.add(rock);
    const kelp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 4.2 + (c % 3) * 1.6, 6), new THREE.MeshStandardMaterial({ color: '#28a862', roughness: 0.8 }));
    kelp.position.set(cx + 0.9, 6.2, -0.3); kelp.rotation.z = (c % 2 === 0 ? 0.12 : -0.12); aqGrp.add(kelp);
  }
  scene.add(aqGrp);
  addBoxCollider(54, -69.2, 56.4, 4.4, 16, 'pet_aquarium');

  // 30 Animated Tropical Fish swimming inside the panoramic aquarium (`InstancedMesh`)!
  const FISH_COUNT = isMobile ? 18 : 30;
  const fishGeo = new THREE.ConeGeometry(0.48, 1.45, 6); fishGeo.rotateZ(-Math.PI / 2);
  const fishInst = new THREE.InstancedMesh(fishGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' }), FISH_COUNT);
  const fishData = [];
  const fishCols = ['#ff6b2b', '#ffd026', '#ff4fa8', '#48f2ff', '#a8ff48'].map((h) => new THREE.Color(h));
  for (let i = 0; i < FISH_COUNT; i++) {
    fishInst.setColorAt(i, fishCols[i % fishCols.length]);
    fishData.push({
      x0: 28 + (i / FISH_COUNT) * 50,
      y: 5.2 + (i % 5) * 1.85,
      z: -68.6 + ((i % 3) - 1) * 0.55,
      spd: 2.2 + (i % 4) * 0.75,
      dir: i % 2 === 0 ? 1 : -1,
      ph: i * 1.1,
    });
  }
  if (fishInst.instanceColor) fishInst.instanceColor.needsUpdate = true;
  scene.add(fishInst);

  // Freestanding Seaside Pet Shop Wooden Billboard + Twin Posts
  const petSign = new THREE.Mesh(
    new THREE.BoxGeometry(28, 6.2, 0.8),
    new THREE.MeshStandardMaterial({ map: createBannerTex('PAW EXPRESS PET SHOP', 'KIBBLE · AQUARIUM · SAME-DAY VAN', '#1a7256', '#ffd038', maxAniso), roughness: 0.35 })
  );
  petSign.position.set(103.8, 11.8, -34); petSign.rotation.y = -Math.PI / 2; petSign.castShadow = true; scene.add(petSign);
  for (const pz of [-44, -24]) {
    const pp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 12.0, 0.9), woodWalnut);
    pp.position.set(103.8, 6.0, pz); pp.castShadow = true; scene.add(pp);
  }

  // REAL-WORLD MULTI-TIER WOVEN-SISAL CAT CLIMBING TREE at (+58, -32)!
  const catTree = new THREE.Group(); catTree.position.set(58, 0, -32);
  const sisalMat = new THREE.MeshStandardMaterial({ map: createSisalRopeTex(maxAniso), roughness: 0.94 });
  const fleeceMat = new THREE.MeshStandardMaterial({ color: '#f2eadc', roughness: 0.94 });
  const plushTeal = new THREE.MeshStandardMaterial({ color: '#3b9c90', roughness: 0.90 });
  const ctBase = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.95, 13.0), fleeceMat); ctBase.position.y = 0.48; ctBase.receiveShadow = true; catTree.add(ctBase);
  for (const [px, pz, h] of [[-3.6, -3.6, 7.2], [3.6, -3.6, 10.6], [0, 3.4, 14.2]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.95, h, 16), sisalMat);
    post.position.set(px, 0.95 + h * 0.5, pz); post.castShadow = true; catTree.add(post);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.65, 22), plushTeal);
    plat.position.set(px, 0.95 + h, pz); plat.castShadow = true; catTree.add(plat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.32, 8, 22), fleeceMat);
    rim.rotation.x = Math.PI / 2; rim.position.set(px, 1.38 + h, pz); catTree.add(rim);
  }
  // Cat Condo House + Cylindrical Plush Tunnel + Hanging Pom-Pom!
  const condo = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.6, 5.4), fleeceMat); condo.position.set(-2.4, 5.4, 1.2); condo.castShadow = true; catTree.add(condo);
  const cHole = new THREE.Mesh(new THREE.CircleGeometry(1.45, 16), darkMat); cHole.position.set(-2.4, 5.3, 3.94); catTree.add(cHole);
  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 4.8, 16, 1, true), plushTeal);
  tunnel.rotation.z = Math.PI / 2; tunnel.position.set(2.8, 6.2, 1.0); catTree.add(tunnel);
  const pomRope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), sisalMat); pomRope.position.set(2.4, 13.8, 3.4); catTree.add(pomRope);
  const pomBall = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), lalaOrange); pomBall.position.set(2.4, 12.6, 3.4); catTree.add(pomBall);
  scene.add(catTree);
  addAO(58, -32, 16, 16);
  addBoxCollider(58, -32, 13.0, 13.0, 15, 'cat_tree');

  // Wooden Pet Boutique Shelf stocked with 36 Colorful Pet Food Cans + Puffed Foil `PAW PRO` Kibble Bags!
  const kibbleMat = new THREE.MeshStandardMaterial({ map: createKibbleBagTex(maxAniso), roughness: 0.48 });
  for (const [kx, kz, ry] of [[68, -8, -0.3], [58, -7, 0.2], [8, -42, 0.4], [8, -50, -0.2]]) {
    if (!isTrackClearXZ(kx, kz, 3.4)) continue;
    const bagGeo = new THREE.BoxGeometry(3.6, 5.8, 2.3, 4, 6, 4);
    const bp = bagGeo.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      const y = bp.getY(i);
      const bulge = 1.0 + 0.18 * Math.cos((y / 2.9) * Math.PI * 0.5);
      bp.setZ(i, bp.getZ(i) * bulge);
    }
    bagGeo.computeVertexNormals();
    const bag = new THREE.Mesh(bagGeo, kibbleMat);
    bag.position.set(kx, 2.9, kz); bag.rotation.y = ry; bag.castShadow = true; scene.add(bag);
    addAO(kx, kz, 4.8, 3.6);
    addBoxCollider(kx, kz, 3.8, 2.8, 6, 'kibble_bag');
  }
  // Elevated Stainless-Steel Twin Pet Food Bowls + Plush Round Pet Beds!
  for (const [bx, bz, col] of [[44, -14, '#e64956'], [74, -22, '#2d8bd8'], [40, -44, '#24b468']]) {
    if (!isTrackClearXZ(bx, bz, 2.6)) continue;
    const bg = new THREE.Group(); bg.position.set(bx, 0, bz);
    const rack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 2.4), woodWalnut); rack.position.y = 0.45; bg.add(rack);
    for (const ox of [-1.05, 1.05]) {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.65, 18), chromeMat); bowl.position.set(ox, 0.78, 0); bg.add(bowl);
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.15, 14), new THREE.MeshStandardMaterial({ color: ox < 0 ? '#5c381c' : '#58c8f2', roughness: 0.4 }));
      fill.position.set(ox, 1.04, 0); bg.add(fill);
    }
    scene.add(bg); addAO(bx, bz, 5.4, 3.4);
  }
  // Instanced Neon Tennis Balls & Cream Dog Bones cleanly scattered outside Pet Shop track!
  const ballPts = [], bonePts = [];
  for (let i = 0; i < 42; i++) {
    const x = 6 + ((i * 47) % 94), z = -66 + ((i * 29) % 60);
    if (isTrackClearXZ(x, z, 1.6)) (i % 2 === 0 ? ballPts : bonePts).push([x, z]);
  }
  const ballInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.60, 12, 10), new THREE.MeshStandardMaterial({ color: '#c4f228', roughness: 0.88 }), Math.max(1, ballPts.length));
  ballPts.forEach(([x, z], i) => { dummy.position.set(x, 0.60, z); dummy.rotation.set(0, i, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); ballInst.setMatrixAt(i, dummy.matrix); });
  ballInst.instanceMatrix.needsUpdate = true; scene.add(ballInst);

  // Real sculpted dog bones (shaft + 4 rounded knuckle ends) + tennis balls casting shadows!
  const boneMat = new THREE.MeshStandardMaterial({ color: '#ede4d2', roughness: 0.62 });
  const boneShaftGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.5, 8); boneShaftGeo.rotateZ(Math.PI / 2);
  const boneKnuckleGeo = new THREE.SphereGeometry(0.24, 8, 8);
  const boneShaftInst = new THREE.InstancedMesh(boneShaftGeo, boneMat, Math.max(1, bonePts.length));
  const boneKnuckleInst = new THREE.InstancedMesh(boneKnuckleGeo, boneMat, Math.max(1, bonePts.length * 4));
  boneShaftInst.castShadow = !isMobile; boneKnuckleInst.castShadow = !isMobile;
  let bki = 0;
  bonePts.forEach(([x, z], i) => {
    const ry = i * 0.9, c = Math.cos(ry), s = Math.sin(ry);
    dummy.position.set(x, 0.22, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    boneShaftInst.setMatrixAt(i, dummy.matrix);
    for (const [lx, lz] of [[-0.75, -0.18], [-0.75, 0.18], [0.75, -0.18], [0.75, 0.18]]) {
      dummy.position.set(x + lx * c - lz * s, 0.24, z + lx * s + lz * c);
      dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
      boneKnuckleInst.setMatrixAt(bki++, dummy.matrix);
    }
  });
  boneShaftInst.instanceMatrix.needsUpdate = true; boneKnuckleInst.instanceMatrix.needsUpdate = true;
  scene.add(boneShaftInst, boneKnuckleInst);

  // =========================================================================
  // 4. S3 ARTISAN CAKE SHOP + HAIRPINS #1, #2, #3 (SE: X in [0, +105], Z in [0, +72])
  // =========================================================================
  // Sunlit Open-Air Parisian Patisserie Pergola Awning + Timber Posts + Monument Sign!
  const awnMat = new THREE.MeshStandardMaterial({ map: createStripedAwningTex(maxAniso), roughness: 0.72, side: THREE.DoubleSide });
  const awnS = new THREE.Mesh(new THREE.BoxGeometry(58, 0.45, 6.2), awnMat);
  awnS.position.set(52, 8.6, 70.6); awnS.rotation.x = 0.24; awnS.castShadow = true; scene.add(awnS);
  for (let px = 26; px <= 78; px += 13) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 9.0, 10), trimMat);
    col.position.set(px, 4.5, 72.2); col.castShadow = true; scene.add(col);
  }
  const cakeSign = new THREE.Mesh(
    new THREE.BoxGeometry(28, 5.4, 0.8),
    new THREE.MeshStandardMaterial({ map: createBannerTex('LALA PATISSERIE', '5-HAIRPIN BAKERY · COLD-CHAIN VAN', '#c2406c', '#ffe49e', maxAniso), roughness: 0.35 })
  );
  cakeSign.position.set(52, 12.6, 71.8); cakeSign.rotation.y = Math.PI; cakeSign.castShadow = true; scene.add(cakeSign);

  // REAL-WORLD GIANT 3-TIER FROSTED STRAWBERRY BIRTHDAY CAKE at (+49, +36) (Hairpin #2 hero centerpiece!)
  const spongeCream = new THREE.MeshPhysicalMaterial({ color: '#fff2e2', roughness: 0.44, clearcoat: 0.22 });
  const pinkIcing   = new THREE.MeshPhysicalMaterial({ color: '#ff8ab0', roughness: 0.20, clearcoat: 0.88 });
  const chocoIcing  = new THREE.MeshPhysicalMaterial({ color: '#562e1e', roughness: 0.24, clearcoat: 0.78 });
  const berryRed    = new THREE.MeshPhysicalMaterial({ color: '#e61c32', roughness: 0.14, clearcoat: 0.95 });
  const leafGreen   = new THREE.MeshStandardMaterial({ color: '#2ea048', roughness: 0.65 });

  const cakeGrp = new THREE.Group(); cakeGrp.position.set(49, 0, 36);
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.6, 2.2, 28), trimMat); standBase.position.y = 1.1; cakeGrp.add(standBase);
  const standPlate = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.8, 0.55, 28), chromeMat); standPlate.position.y = 2.35; cakeGrp.add(standPlate);
  const tiers = [
    { r: 6.2, h: 3.4, y: 4.3, mat: spongeCream, drip: pinkIcing },
    { r: 4.5, h: 3.0, y: 7.5, mat: pinkIcing,   drip: chocoIcing },
    { r: 3.0, h: 2.6, y: 10.3, mat: spongeCream, drip: pinkIcing },
  ];
  for (const t of tiers) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, t.h, 28), t.mat);
    body.position.y = t.y; body.castShadow = true; cakeGrp.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(t.r + 0.14, t.r + 0.14, 0.45, 28), t.drip);
    cap.position.y = t.y + t.h * 0.5 - 0.1; cakeGrp.add(cap);
    const cnt = Math.round(t.r * 2.4);
    for (let k = 0; k < cnt; k++) {
      const a = (k / cnt) * Math.PI * 2;
      const rx = Math.cos(a) * (t.r - 0.22), rz = Math.sin(a) * (t.r - 0.22);
      // 3D scalloped frosting drip bead hanging down side
      const drp = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.42 + (k % 3) * 0.22, 6, 8), t.drip);
      drp.position.set(Math.cos(a) * (t.r + 0.08), t.y + t.h * 0.5 - 0.55, Math.sin(a) * (t.r + 0.08)); cakeGrp.add(drp);
      // Whipped cream rosette or fresh strawberry w/ green leaf!
      if (k % 2 === 0) {
        const ros = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), trimMat);
        ros.position.set(rx, t.y + t.h * 0.5 + 0.22, rz); cakeGrp.add(ros);
      } else {
        const ber = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.62, 10), berryRed);
        ber.position.set(rx, t.y + t.h * 0.5 + 0.34, rz); cakeGrp.add(ber);
        const lf = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 0.08, 6), leafGreen);
        lf.position.set(rx, t.y + t.h * 0.5 + 0.06, rz); cakeGrp.add(lf);
      }
    }
  }
  const candleFlames = [];
  const flameOuter = new THREE.MeshBasicMaterial({ color: '#ffae24' });
  const flameInner = new THREE.MeshBasicMaterial({ color: '#fff8c4' });
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const cx = Math.cos(a) * 1.5, cz = Math.sin(a) * 1.5;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.3, 10), k % 2 === 0 ? lalaOrange : pinkIcing);
    candle.position.set(cx, 12.7, cz); cakeGrp.add(candle);
    const fl = new THREE.Group(); fl.position.set(cx, 14.1, cz);
    fl.add(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.78, 8), flameOuter));
    fl.add(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.44, 8), flameInner));
    cakeGrp.add(fl); candleFlames.push(fl);
  }
  scene.add(cakeGrp);
  addAO(49, 36, 16, 16);
  addCircleCollider(49, 36, 6.8, 15, 'giant_birthday_cake');

  // REAL-WORLD CURVED GLASS REFRIGERATED PATISSERIE COUNTER at (+100, +34) along East Bakery Wall!
  const pCounter = new THREE.Group(); pCounter.position.set(100.5, 0, 34); pCounter.rotation.y = -Math.PI / 2;
  const pcBase = new THREE.Mesh(new THREE.BoxGeometry(24, 3.2, 4.8), new THREE.MeshStandardMaterial({ color: '#f2c8d4', roughness: 0.45 }));
  pcBase.position.y = 1.6; pCounter.add(pcBase);
  const pcGlass = new THREE.Mesh(new THREE.BoxGeometry(23.6, 3.8, 4.4), glassMat); pcGlass.position.y = 5.1; pCounter.add(pcGlass);
  const pcTop = new THREE.Mesh(new THREE.BoxGeometry(24.2, 0.35, 4.8), chromeMat); pcTop.position.y = 7.1; pCounter.add(pcTop);
  for (const sy of [3.5, 5.2]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.12, 3.6), chromeMat); sh.position.y = sy; pCounter.add(sh);
    for (let px = -9; px <= 9; px += 3.6) {
      const tart = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.85, 14), px % 2 === 0 ? pinkIcing : chocoIcing);
      tart.position.set(px, sy + 0.48, 0); pCounter.add(tart);
    }
  }
  scene.add(pCounter);

  // Giant Pastel Macaron Towers + Parisian Marble Bistro Tables around Hairpins #1-#3!
  const macCols = ['#ff8fb4', '#7ee2c6', '#c6a4ff', '#ffe278', '#ffa96c'];
  for (const [mx, mz] of [[75, 36], [23, 36], [98, 62], [68, 68], [16, 68]]) {
    if (!isTrackClearXZ(mx, mz, 3.2)) continue;
    const mg = new THREE.Group(); mg.position.set(mx, 0, mz);
    for (let s = 0; s < 5; s++) {
      const mMat = new THREE.MeshPhysicalMaterial({ color: macCols[(s + Math.abs(mx)) % macCols.length], roughness: 0.34, clearcoat: 0.32 });
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.56, 18), mMat); b1.position.y = s * 1.48 + 0.28; mg.add(b1);
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.66, 0.36, 18), trimMat); fl.position.y = s * 1.48 + 0.72; mg.add(fl);
      const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.75, 0.56, 18), mMat); b2.position.y = s * 1.48 + 1.16; b2.castShadow = !isMobile; mg.add(b2);
    }
    scene.add(mg); addAO(mx, mz, 4.8, 4.8);
    addCircleCollider(mx, mz, 2.0, 8, 'macaron_tower');
  }
  // Pink Ribbon Cake Delivery Boxes (`InstancedMesh`)
  const giftPts = [];
  for (let i = 0; i < 28; i++) {
    const x = 6 + ((i * 41) % 94), z = 6 + ((i * 29) % 62);
    if (isTrackClearXZ(x, z, 2.0)) giftPts.push([x, z]);
  }
  const giftInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), new THREE.MeshStandardMaterial({ color: '#ffb6cb', roughness: 0.48 }), Math.max(1, giftPts.length));
  giftPts.forEach(([x, z], i) => { dummy.position.set(x, 0.70, z); dummy.rotation.set(0, i * 0.5, 0); dummy.scale.setScalar(0.85 + (i % 3) * 0.2); dummy.updateMatrix(); giftInst.setMatrixAt(i, dummy.matrix); });
  giftInst.instanceMatrix.needsUpdate = true; scene.add(giftInst);

  // =========================================================================
  // 5. S4 FURNITURE MOVING WAREHOUSE + HAIRPINS #4 & #5 (SW: X in [-105, 0], Z in [0, +72])
  // =========================================================================
  const moveSign = new THREE.Mesh(
    new THREE.BoxGeometry(30, 6.4, 0.6),
    new THREE.MeshStandardMaterial({ map: createBannerTex('LALAMOVE HOME MOVE', 'SOFAS · BOXES · 5-HAIRPIN DEPOT', '#f16622', '#1d2430', maxAniso), roughness: 0.35 })
  );
  moveSign.position.set(-52, 12.2, 70.6); moveSign.rotation.y = Math.PI; moveSign.castShadow = true; scene.add(moveSign);
  for (const mx of [-63, -41]) {
    const mp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 12.0, 0.95), steelMat);
    mp.position.set(mx, 6.0, 70.6); mp.castShadow = true; scene.add(mp);
  }

  // REAL-WORLD WHEELED HARDWOOD MOVING DOLLY + WRAPPED DESIGNER VELVET SOFA & ORANGE RATCHET STRAPS at (-62, +26)!
  const dollyGrp = new THREE.Group(); dollyGrp.position.set(-62, 0, 26);
  const dDeck = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.85, 10.2), woodOak); dDeck.position.y = 1.35; dDeck.castShadow = true; dollyGrp.add(dDeck);
  const casterRed = new THREE.MeshStandardMaterial({ color: '#d82e2e', roughness: 0.45 });
  for (const [wx, wz] of [[-6.0, -3.8], [6.0, -3.8], [-6.0, 3.8], [6.0, 3.8]]) {
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), steelMat); fork.position.set(wx, 0.90, wz); dollyGrp.add(fork);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.42, 14), casterRed);
    wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.58, wz); dollyGrp.add(wh);
  }
  // Detailed 3-Seater Rounded Velvet Sofa w/ Rolled Armrests & Throw Pillows!
  const velvetMat = new THREE.MeshPhysicalMaterial({ color: '#266d86', roughness: 0.84, sheen: 0.85 });
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.8, 5.2), velvetMat); sBase.position.set(-1.6, 2.7, 1.0); sBase.castShadow = true; dollyGrp.add(sBase);
  for (const cx of [-4.6, -1.6, 1.4]) {
    const csh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 4.4), velvetMat); csh.position.set(cx, 3.9, 1.1); dollyGrp.add(csh);
    const bck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 1.3), velvetMat); bck.position.set(cx, 5.4, -0.8); bck.castShadow = true; dollyGrp.add(bck);
  }
  for (const ax of [-6.4, 3.2]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 5.3, 14), velvetMat);
    arm.rotation.x = Math.PI / 2; arm.position.set(ax, 4.4, 1.0); dollyGrp.add(arm);
  }
  // Translucent Protective Moving Wrap + Bright Lalamove Orange Ratchet Straps + Buckles!
  for (const sx of [-4.4, 1.2]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.2, 5.5), lalaOrange); st.position.set(sx, 4.3, 1.0); dollyGrp.add(st);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.25), chromeMat); bk.position.set(sx, 4.6, 3.8); dollyGrp.add(bk);
  }
  // Stacked Detailed Lalamove Boxes on Dolly
  const db1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 3.6), boxMat); db1.position.set(5.2, 3.6, -1.6); db1.castShadow = true; dollyGrp.add(db1);
  const db2 = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.9, 2.9), boxMat); db2.position.set(5.2, 6.8, -1.6); db2.rotation.y = 0.24; db2.castShadow = true; dollyGrp.add(db2);
  scene.add(dollyGrp);
  addAO(-62, 26, 18, 13);
  addBoxCollider(-62, 26, 15.2, 10.4, 9, 'moving_dolly_sofa');

  // REAL-WORLD INDUSTRIAL PALLET RACKING (Blue Perforated Uprights, Orange Beams, Yellow Foot Guards, Euro-Pallets!)
  const rackBlue = new THREE.MeshStandardMaterial({ color: '#1b4a8c', metalness: 0.55, roughness: 0.42 });
  const guardYel = new THREE.MeshStandardMaterial({ color: '#f5c224', roughness: 0.45 });
  for (const [rx, rz, ry] of [[-7, 64, 0], [-38, 36, Math.PI / 2], [-58, 6.5, 0], [-36, 6.5, 0], [-100, 44, Math.PI / 2]]) {
    if (!isTrackClearXZ(rx, rz, 4.2)) continue;
    const rg = new THREE.Group(); rg.position.set(rx, 0, rz); rg.rotation.y = ry;
    for (const px of [-5.8, 5.8]) {
      for (const pz of [-1.8, 1.8]) {
        const up = new THREE.Mesh(new THREE.BoxGeometry(0.45, 14.0, 0.45), rackBlue); up.position.set(px, 7.0, pz); rg.add(up);
        const gd = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.4, 0.68), guardYel); gd.position.set(px, 0.7, pz); rg.add(gd);
      }
    }
    for (const sy of [3.6, 7.8, 12.0]) {
      const bm = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.48, 3.8), lalaOrange); bm.position.y = sy; rg.add(bm);
      for (const bx of [-3.4, 0, 3.4]) {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 3.2), woodOak); ep.position.set(bx, sy + 0.36, 0); rg.add(ep);
        const mb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.8), boxMat); mb.position.set(bx, sy + 1.80, 0); mb.castShadow = !isMobile; rg.add(mb);
      }
    }
    scene.add(rg);
    addBoxCollider(rx, rz, ry ? 4.4 : 12.2, ry ? 12.2 : 4.4, 15, 'warehouse_rack');
  }

  // Scattered Corrugated Moving Boxes + Orange Safety Cones (`InstancedMesh`)
  const mBoxPts = [], conePts = [];
  for (let i = 0; i < 52; i++) {
    const x = -100 + ((i * 37) % 94), z = 6 + ((i * 23) % 62);
    if (isTrackClearXZ(x, z, 2.2)) (i % 3 === 0 ? conePts : mBoxPts).push([x, z]);
  }
  const mBoxInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 2.0, 2.4), boxMat, Math.max(1, mBoxPts.length));
  mBoxPts.forEach(([x, z], i) => { dummy.position.set(x, 1.0, z); dummy.rotation.set(0, i * 0.5, 0); dummy.scale.setScalar(0.85 + (i % 3) * 0.22); dummy.updateMatrix(); mBoxInst.setMatrixAt(i, dummy.matrix); });
  mBoxInst.instanceMatrix.needsUpdate = true; scene.add(mBoxInst);

  const coneInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.46, 1.35, 10), lalaOrange, Math.max(1, conePts.length));
  conePts.forEach(([x, z], i) => { dummy.position.set(x, 0.68, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); coneInst.setMatrixAt(i, dummy.matrix); });
  coneInst.instanceMatrix.needsUpdate = true; scene.add(coneInst);

  // =========================================================================
  // 6. ALL 8 BESPOKE ON-TRACK ROOM BOOST & SLOWDOWN GIMMICKS (HIGH CONTRAST!)
  // =========================================================================
  // 1A. S1 AIRPORT: Animated Moving Baggage Conveyor Belt Boost (idx 12..34 — receives real shadows!)
  const convTex = createConveyorBeltTex(maxAniso);
  const convMat = new THREE.MeshStandardMaterial({ map: convTex, roughness: 0.42, metalness: 0.18, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
  const convMid = samples[23 % N];
  const convMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 22.0), convMat);
  convMesh.geometry.rotateX(-Math.PI / 2);
  convMesh.receiveShadow = true;
  alignGroupToTrack(convMesh, convMid, 0, 0.046);
  scene.add(convMesh);

  // 1B. S1 AIRPORT: Fallen Hard-Shell Suitcases on Outer Edge (idx 64..74, lat = -3.8)!
  const fallenBags = new THREE.Group();
  const fSp = samples[69 % N];
  alignGroupToTrack(fallenBags, fSp, -3.5, 0.04);
  for (let b = 0; b < 3; b++) {
    const sc = buildRealisticSuitcase(bagPalette[b * 3], chromeMat, darkMat, lalaOrange, maxAniso, isMobile);
    sc.scale.setScalar(0.75);
    sc.position.set((b - 1) * 0.55, 0.45, (b - 1) * 2.1);
    sc.rotation.set(Math.PI * 0.48, b * 0.9, 0.25);
    fallenBags.add(sc);
  }
  scene.add(fallenBags);

  // 2A. S2 PET SHOP: Animated Cat-Laser Chase Boost Strip + Bouncing Red Laser Dot (idx 175..205)!
  const laserTex = createLaserBoostTex(maxAniso);
  const laserMat = new THREE.MeshBasicMaterial({ map: laserTex, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
  const laserMid = samples[190 % N];
  const laserMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 24.0), laserMat);
  laserMesh.geometry.rotateX(-Math.PI / 2);
  alignGroupToTrack(laserMesh, laserMid, 0, 0.048);
  scene.add(laserMesh);
  // Crisp glowing flat red cat-laser spot projected on the road deck (not a floating red ball!)
  const laserDot = new THREE.Group();
  const ldHalo = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18), new THREE.MeshBasicMaterial({ color: '#ff1e46', transparent: true, opacity: 0.48, depthWrite: false, blending: THREE.AdditiveBlending }));
  ldHalo.rotation.x = -Math.PI / 2; ldHalo.position.y = -0.05; laserDot.add(ldHalo);
  const ldCore = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), new THREE.MeshBasicMaterial({ color: '#ffd8e0', depthWrite: false }));
  ldCore.rotation.x = -Math.PI / 2; ldCore.position.y = -0.04; laserDot.add(ldCore);
  scene.add(laserDot);

  // 2B. S2 PET SHOP: Spilled Kibble Slowdown Patch (idx 218..232, inner right lane lat = +2.4)!
  const kibSp = samples[225 % N];
  const kibInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: '#5c3618', roughness: 0.88 }), 70);
  for (let i = 0; i < 70; i++) {
    const si = (219 + (i % 13)) % N;
    const sp = samples[si];
    const lat = 1.6 + (((i * 37) % 100) / 100) * 2.6;
    dummy.position.set(sp.pos.x + sp.right.x * lat, sp.pos.y + 0.14, sp.pos.z + sp.right.z * lat);
    dummy.rotation.set(i, i * 0.7, 0); dummy.scale.setScalar(0.8 + (i % 4) * 0.16); dummy.updateMatrix();
    kibInst.setMatrixAt(i, dummy.matrix);
  }
  kibInst.instanceMatrix.needsUpdate = true; scene.add(kibInst);

  // 3A. S3 CAKE SHOP: Silky Cream Glaze Drift Zone (idx 320..352 — glossy PBR icing receiving real shadows!)
  const creamTex = createCreamGlazeTex(maxAniso);
  const creamMat = new THREE.MeshPhysicalMaterial({ map: creamTex, roughness: 0.16, clearcoat: 0.85, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const creamMid = samples[336 % N];
  const creamMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 24.0), creamMat);
  creamMesh.geometry.rotateX(-Math.PI / 2);
  creamMesh.receiveShadow = true;
  alignGroupToTrack(creamMesh, creamMid, 0, 0.045);
  scene.add(creamMesh);

  // 3B. S3 CAKE SHOP: Overturned Flour Sack + White Flour Dust Spill (idx 398..412, outer left lane lat = -2.4)!
  const flourSp = samples[405 % N];
  const flCan = makeCanvas(256, 256), flCtx = flCan.getContext('2d');
  const flg = flCtx.createRadialGradient(128, 128, 12, 128, 128, 118);
  flg.addColorStop(0, 'rgba(255, 254, 250, 0.96)');
  flg.addColorStop(0.6, 'rgba(248, 244, 236, 0.84)');
  flg.addColorStop(1, 'rgba(248, 244, 236, 0.0)');
  flCtx.fillStyle = flg; flCtx.fillRect(0, 0, 256, 256);
  const flourMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 10.5),
    new THREE.MeshBasicMaterial({ map: makeTex(flCan, { aniso: maxAniso }), transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  flourMesh.geometry.rotateX(-Math.PI / 2);
  alignGroupToTrack(flourMesh, flourSp, -2.1, 0.045);
  scene.add(flourMesh);

  // 4A. S4 MOVING WAREHOUSE: Unrolled Giant Bubble-Wrap Pop Strip (idx 536..552, inner right lane lat = +2.2)!
  const bubTex = createBubbleWrapTex(maxAniso);
  const bubMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 14.0),
    new THREE.MeshBasicMaterial({ map: bubTex, transparent: true, opacity: 0.90, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  bubMesh.geometry.rotateX(-Math.PI / 2);
  alignGroupToTrack(bubMesh, samples[544 % N], 2.1, 0.046);
  scene.add(bubMesh);

  // 4B. S4 MOVING WAREHOUSE: Wooden Truck Loading Dock Launch Ramp (idx 646..658, center lane)!
  const rampGrp = new THREE.Group();
  alignGroupToTrack(rampGrp, samples[652 % N], 0, 0.02);
  const rampMat = new THREE.MeshStandardMaterial({ map: createWoodRampTex(maxAniso), roughness: 0.55 });
  const rampBoard = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.18, 9.2), rampMat);
  rampBoard.position.set(0, 0.68, 0);
  rampBoard.rotation.x = 0.145; // Smooth launch slope!
  rampBoard.castShadow = true; rampBoard.receiveShadow = true; rampGrp.add(rampBoard);
  const rampSupport = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.25, 1.4), steelMat);
  rampSupport.position.set(0, 0.62, -3.7); rampGrp.add(rampSupport);
  scene.add(rampGrp);

  // =========================================================================
  // 7. DETERMINISTIC RUNTIME EVALUATION FOR ALL 8 ROOM GIMMICKS
  // =========================================================================
  let boostTimer = 0, boostCooldown = 0, boostLabel = '';
  let bumpCooldown = 0, rampCooldown = 0, inAirFromRamp = false;

  const gimmicks = {
    colliders: [],
    reset() { boostTimer = 0; boostCooldown = 0; boostLabel = ''; bumpCooldown = 0; rampCooldown = 0; inAirFromRamp = false; },
    update(dt, timeSec, car, proj, audio, particles, racing) {
      // Scroll Airport Conveyor Belt & Pet Shop Laser Strip smoothly!
      convTex.offset.y = -(timeSec * 2.8) % 1;
      laserTex.offset.y = -(timeSec * 3.2) % 1;
      // Skitter the bright red cat-laser dot down the Pet Shop straight!
      const lIdx = 175 + Math.floor(((timeSec * 14) % 30));
      const lsp = samples[lIdx % N];
      const lLat = Math.sin(timeSec * 5.2) * 1.4;
      laserDot.position.set(lsp.pos.x + lsp.right.x * lLat, lsp.pos.y + 0.18, lsp.pos.z + lsp.right.z * lLat);

      boostTimer = Math.max(0, boostTimer - dt);
      boostCooldown = Math.max(0, boostCooldown - dt);
      bumpCooldown = Math.max(0, bumpCooldown - dt);
      rampCooldown = Math.max(0, rampCooldown - dt);

      const fx = {
        boostAccel: 0, boostMaxSpeed: 0, slowCapSpeed: 0,
        soapSlip: false, tailwind: false, launchVy: 0, rampLiftY: 0,
        bumpShake: 0, driftChargeMult: 1.0, hudAlert: '', activeKey: '',
      };
      if (!racing || !proj) return fx;
      const idx = proj.idx, lat = proj.lat;

      // 1A: Airport Moving Conveyor Boost
      if (idx >= 12 && idx <= 34 && Math.abs(lat) < 2.9 && boostCooldown <= 0) {
        boostTimer = 0.90; boostCooldown = 2.0; boostLabel = '✈ AIRPORT CONVEYOR BOOST!';
        audio?.playPickupBoing?.();
      }
      // 1B: Airport Fallen Suitcase Hazard (outer left edge)
      if (idx >= 64 && idx <= 74 && lat < -2.3) {
        fx.slowCapSpeed = 12.5; fx.hudAlert = '🧳 SUITCASE HIT · SLOWDOWN!';
        if (bumpCooldown <= 0) { bumpCooldown = 0.45; fx.bumpShake = 0.20; audio?.playBumpThud?.(0.75); }
      }
      // 2A: Pet Shop Cat-Laser Chase Boost
      if (idx >= 175 && idx <= 205 && Math.abs(lat) < 2.6 && boostCooldown <= 0) {
        boostTimer = 0.90; boostCooldown = 2.0; boostLabel = '🐾 LASER CHASE BOOST!';
        audio?.playPickupBoing?.();
      }
      // 2B: Pet Shop Spilled Kibble Slowdown (inner right edge)
      if (idx >= 218 && idx <= 232 && lat > 1.4) {
        fx.slowCapSpeed = 13.0; fx.hudAlert = '🦴 SPILLED KIBBLE · SLOWDOWN!';
        if (bumpCooldown <= 0) { bumpCooldown = 0.35; fx.bumpShake = 0.14; car.bounceVel = Math.max(car.bounceVel, 3.2); }
      }
      // 3A: Cake Shop Silky Cream Glaze Drift Zone (1.55x faster Drift charge!)
      if (idx >= 320 && idx <= 354 && Math.abs(lat) < 3.6) {
        fx.driftChargeMult = 1.55;
        fx.hudAlert = '🎂 CREAM GLAZE · FAST DRIFT!';
      }
      // 3B: Cake Shop Flour Dust Slowdown (outer left edge)
      if (idx >= 398 && idx <= 412 && lat < -0.5) {
        fx.slowCapSpeed = 12.2; fx.hudAlert = '🌾 FLOUR SPILL · SLOWDOWN!';
        particles?.spawnDriftSmoke?.(car.x, car.y + 0.2, car.z, 0, 0);
      }
      // 4A: Moving Warehouse Bubble-Wrap Pop Slowdown (inner right edge)
      if (idx >= 536 && idx <= 552 && lat > 0.6) {
        fx.slowCapSpeed = 13.4; fx.hudAlert = '🫧 BUBBLE WRAP POP · SLOWDOWN!';
        if (bumpCooldown <= 0) { bumpCooldown = 0.22; fx.bumpShake = 0.12; car.bounceVel = Math.max(car.bounceVel, 2.8); audio?.playWoodClack?.(0.5); }
      }
      // 4B: Moving Warehouse Wooden Loading Dock Ramp Launch + Clean Landing Boost!
      if (idx >= 646 && idx <= 658 && Math.abs(lat) < 2.75) {
        const frac = THREE.MathUtils.clamp((idx - 646) / 12, 0, 1);
        fx.rampLiftY = frac * 1.15;
        fx.hudAlert = '🚚 LOADING RAMP LAUNCH!';
        if (idx >= 655 && rampCooldown <= 0 && Math.hypot(car.vx, car.vz) > 12) {
          fx.launchVy = 7.4; rampCooldown = 2.4; inAirFromRamp = true;
          audio?.playJumpWhoosh?.();
        }
      }
      if (inAirFromRamp && car.airY <= 0.04 && rampCooldown < 2.0) {
        inAirFromRamp = false;
        boostTimer = 1.05; boostLabel = '🚚 CLEAN LANDING SURGE!';
        audio?.playPickupBoing?.();
      }

      if (boostTimer > 0) {
        fx.boostAccel = Math.max(fx.boostAccel, 30.0);
        fx.boostMaxSpeed = Math.max(fx.boostMaxSpeed, 34.8); // ~146 km/h boost!
        fx.hudAlert = boostLabel;
        fx.activeKey = 'delivery_boost';
      }
      return fx;
    },
  };

  return {
    colliders,
    gimmicks,
    updateWorld(dt, timeSec) {
      carouselSpinGrp.rotation.y = timeSec * 0.45;
      for (let i = 0; i < FISH_COUNT; i++) {
        const f = fishData[i];
        const span = 50;
        const pos = ((f.x0 - 28 + timeSec * f.spd * f.dir) % span + span) % span;
        dummy.position.set(28 + pos, f.y + Math.sin(timeSec * 2.4 + f.ph) * 0.36, f.z);
        dummy.rotation.set(0, f.dir > 0 ? 0 : Math.PI, Math.sin(timeSec * 8 + f.ph) * 0.14);
        dummy.scale.setScalar(1); dummy.updateMatrix();
        fishInst.setMatrixAt(i, dummy.matrix);
      }
      fishInst.instanceMatrix.needsUpdate = true;
      for (let k = 0; k < candleFlames.length; k++) {
        const s = 0.86 + Math.sin(timeSec * 12 + k * 1.9) * 0.18;
        candleFlames[k].scale.set(1, s, 1);
      }
    },
  };
}
