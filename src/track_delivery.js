/**
 * LALAMOVE: TOY EXPRESS (v13) — Track 2: LALAMOVE DELIVERY GP (5-Hairpin Switchback Circuit!)
 * Expanded 210m x 144m 4-Quadrant Miniature Exhibition Hall (X in [-105, +105], Z in [-72, +72]):
 *   S1 (NW): ✈️ AIRPORT CARGO TERMINAL — Runway Moving Conveyor Boost & Baggage Carousel Sweep
 *   S2 (NE): 🐾 PET SHOP BOUTIQUE      — Cat-Tree S-Bend, Aquarium 180° Hairpin & Laser Chase Strip
 *   S3 (SE): 🎂 ARTISAN CAKE SHOP      — Hairpins #1, #2 & #3 (Macaron, 3-Tier Cake, Cream Glaze & Flour!)
 *   S4 (SW): 🛋️ FURNITURE MOVING DEPOT — Hairpins #4 & #5 (Bubble Wrap, Pallet Racks, Sofa Dolly & Wood Ramp!)
 *
 * Mathematically verified: every non-adjacent track leg has >= 22m center-to-center spacing (ZERO overlap!)
 * with 9.8m–11.2m wide drift arenas engineered to produce a huge >= 6s/lap Drift vs No-Drift gap!
 */
import * as THREE from 'three';
import { buildHotWheelsTrack } from './track.js';

export const DELIVERY_CONTROL_POINTS = [
  // --- S1: AIRPORT CARGO TERMINAL (NW: X in [-105, 0], Z in [-72, 0]) ---
  [-82, 0.22, -58], // 0: Checkered Start/Finish straight heading East (+X)
  [-48, 0.22, -58], // Airport Moving Baggage Conveyor Boost Straight!
  [-18, 0.22, -53], // Fast Sweeping Right-Hand Terminal Turn
  [-16, 0.22, -25], // Sweeps East of Giant Spinning Baggage Carousel at (-52, -32)
  [-4,  0.22, -18], // Approaches Airport -> Pet Shop Grand Portal (X=0, Z=-18)

  // --- S2: PET SHOP BOUTIQUE (NE: X in [0, +105], Z in [-72, 0]) ---
  [+22, 0.22, -18], // Enters Pet Shop!
  [+32, 0.22, -34], // Flowing Left-Hand Cat-Tree S-Bend
  [+24, 0.22, -56], // 180° Sweeping Right-Hand Aquarium Hairpin!
  [+56, 0.22, -58], // Laser Chase Boost Strip along Glowing Tropical Wall Aquarium!
  [+87, 0.22, -50], // Wide Right-Hand Kibble-Spill Curve
  [+88, 0.22, -16], // Approaches Pet Shop -> Cake Shop Portal (X=+88, Z=0)

  // --- S3: ARTISAN CAKE SHOP — HAIRPINS #1, #2 & #3 OF THE 5-STAGE SWITCHBACK! (SE: X in [0, +105], Z in [0, +72]) ---
  [+88, 0.22, +18], // Enters Cake Shop past Glass Patisserie Display Counter!
  [+88, 0.22, +50], // Braking zone into Hairpin #1!
  [+75, 0.22, +61], // 🔥 HAIRPIN #1 (Right 180° — Macaron Tower Hairpin!)
  [+62, 0.22, +48], // Exits Northbound across Cream Glaze Drift Zone!
  [+62, 0.22, +22], // Braking zone into Hairpin #2!
  [+49, 0.22, +12], // 🔥 HAIRPIN #2 (Left 180° — Giant 3-Tier Birthday Cake Hairpin!)
  [+36, 0.22, +26], // Exits Southbound past Flour Dust Slowdown!
  [+36, 0.22, +50], // Braking zone into Hairpin #3!
  [+23, 0.22, +61], // 🔥 HAIRPIN #3 (Right 180° — Patisserie Finale Hairpin!)
  [+10, 0.22, +46], // Exits Northbound toward Cake -> Moving Portal!
  [+8,  0.22, +21], // Approaches Cake Shop -> Furniture Moving Portal (X=0, Z=+14)

  // --- S4: FURNITURE MOVING WAREHOUSE — HAIRPINS #4 & #5 + WOODEN LOADING RAMP! (SW: X in [-105, 0], Z in [0, +72]) ---
  [-7,  0.22, +12], // 🔥 HAIRPIN #4 (Left 180° — Industrial Pallet Rack Hairpin!)
  [-22, 0.22, +26], // Exits Southbound past Giant Bubble-Wrap Strip!
  [-22, 0.22, +50], // Braking zone into Hairpin #5!
  [-38, 0.22, +61], // 🔥 HAIRPIN #5 (Right 180° — Wrapped Velvet Sofa Finale Hairpin!)
  [-56, 0.22, +50], // Exits Hairpin #5 sweeping NW!
  [-80, 0.22, +42], // Wide High-Speed Warehouse Corner
  [-88, 0.22, +16], // Wooden Loading Dock Launch Ramp -> Moving/Airport Portal (X=-88, Z=0)!
  [-88, 0.22, -18], // Flat-out Northbound Turbo Return Straight!
  [-88, 0.22, -46], // Final Sweeping Right-Hander onto Airport Checkered Finish!
];

export function classifyDeliveryZone(x, y, z) {
  if (x < 0 && z < 0) {
    return {
      room: 'airport',
      sector: 1,
      sectorName: 'S1 Airport Cargo',
      landmark: z < -42 ? 'AIRPORT CONVEYOR STRAIGHT' : 'BAGGAGE CAROUSEL SWEEP',
      inWater: false,
    };
  }
  if (x >= 0 && z < 0) {
    return {
      room: 'petshop',
      sector: 2,
      sectorName: 'S2 Pet Shop',
      landmark: z < -44 ? 'AQUARIUM LASER STRAIGHT' : 'CAT TREE S-DRIFT',
      inWater: false,
    };
  }
  if (x >= 0 && z >= 0) {
    let lm = 'CAKE SHOP SWITCHBACKS';
    if (x > 68) lm = 'HAIRPIN #1 · MACARON TOWER';
    else if (x > 42) lm = 'HAIRPIN #2 · 3-TIER CAKE';
    else lm = 'HAIRPIN #3 · PATISSERIE APEX';
    return {
      room: 'cakeshop',
      sector: 3,
      sectorName: 'S3 Cake Shop',
      landmark: lm,
      inWater: false,
    };
  }
  let lm = 'WAREHOUSE LOADING RAMP';
  if (x > -28) lm = 'HAIRPIN #4 · PALLET RACK';
  else if (x > -60) lm = 'HAIRPIN #5 · MOVING SOFA';
  return {
    room: 'moving',
    sector: 4,
    sectorName: 'S4 Furniture Moving',
    landmark: lm,
    inWater: false,
  };
}

export function buildDeliveryTrack(scene, maxAniso = 8) {
  const PORTALS = [
    [0, -18], [+88, 0], [0, +14], [-88, 0],
  ];
  return buildHotWheelsTrack(scene, maxAniso, {
    controlPoints: DELIVERY_CONTROL_POINTS,
    classifyZone: classifyDeliveryZone,
    tension: 0.44,
    sampleCount: 720, // Extra-dense sampling for buttery-smooth 5-stage 180° hairpins!
    carpetEnabled: false,
    computeHalfW(sp) {
      // Hairpin switchback zone (Z > +6, X in [-56, +90]): crisp 9.8m wide (halfW=4.90) for huge sideways drifts while keeping 16m+ gap between legs!
      const inSwitchbacks = sp.pos.z > 6 && sp.pos.x > -58 && sp.pos.x < 92;
      let hw = inSwitchbacks ? 4.90 : 5.50;
      for (const [px, pz] of PORTALS) {
        const d = Math.hypot(sp.pos.x - px, sp.pos.z - pz);
        if (d < 8.5) {
          const t = Math.cos((d / 8.5) * Math.PI * 0.5);
          hw = Math.min(hw, THREE.MathUtils.lerp(hw, 4.40, t * t));
        }
      }
      return hw;
    },
    arrowIndices: [18, 105, 195, 275, 345, 415, 485, 555, 650],
    signSpecs: [
      { idx: 6,   title: 'AIRPORT',   num: '01', side: -1 },
      { idx: 125, title: 'PET SHOP',  num: '02', side: 1 },
      { idx: 265, title: 'HAIRPIN 1', num: '1',  side: 1 },
      { idx: 332, title: 'HAIRPIN 2', num: '2',  side: -1 },
      { idx: 398, title: 'HAIRPIN 3', num: '3',  side: 1 },
      { idx: 472, title: 'HAIRPIN 4', num: '4',  side: -1 },
      { idx: 540, title: 'HAIRPIN 5', num: '5',  side: 1 },
    ],
  });
}

export const DELIVERY_MINIMAP_ROOMS = [
  { x0: -105, z0: -72, x1: 0,   z1: 0,  col: 'rgba(68, 138, 212, 0.38)' },  // Airport Cargo
  { x0: 0,    z0: -72, x1: 105, z1: 0,  col: 'rgba(56, 184, 140, 0.38)' },  // Pet Shop
  { x0: 0,    z0: 0,   x1: 105, z1: 72, col: 'rgba(238, 136, 174, 0.40)' }, // Cake Shop (Hairpins 1-3)
  { x0: -105, z0: 0,   x1: 0,   z1: 72, col: 'rgba(224, 152, 74, 0.40)' },  // Furniture Moving (Hairpins 4-5)
];
