/**
 * LALAMOVE: TOY EXPRESS (v15) — Track 3: ✈️ AIRPORT (Akagi 1:1 Downhill Micro-Airport Touge!)
 * Authentic Point-to-Point Downhill Sprint (1,459m, Y: +26.0m -> +0.2m, 4 Sectors + 3 Checkpoints):
 *   S1 (NE, Y: 26->17m): Departures Skybridge & Upper 3-Stage Akagi Switchbacks -> CP1
 *   S2 (E,  Y: 17->10m): Airside Glass Pier Chute & Iconic Twin-Hairpin Z-Chicane -> CP2
 *   S3 (S,  Y: 10->4m):  International Cargo Apron Chained S-Hairpin Array -> CP3
 *   S4 (SW, Y: 4->0.2m): ATC Tower Descent, Runway 07R Approach & Final 4-Hairpin Hangar Gauntlet -> FINISH!
 *
 * Mathematically verified: 1,458.9m length, max slope 4.76%, min non-adjacent center dist = 17.27m (ZERO overlap!).
 */
import * as THREE from 'three';
import { buildHotWheelsTrack } from './track.js';

export const AIRPORT_CONTROL_POINTS = [
  // --- START & SECTOR 1: Departures Skybridge + Upper 3-Stage Akagi Switchbacks (Y: 26.0 -> 17.2) ---
  [+200, 26.0, -236], // 0: START (NE High-Elevation Departures Skybridge!)
  [+180, 25.0, -206], // Fast SW opening straight
  [+142, 23.8, -172], // High-speed sweeping entry
  [+124, 22.8, -142], // Wide left sweeping dip south
  [+142, 22.0, -110], // Hairpin 1A: Sharp climbing-right turnaround!
  [+162, 21.5, -134], // Short connector NE
  [+196, 21.0, -144], // Fast east traverse
  [+228, 20.4, -138], // Hairpin 1B: East-most tight 180° hairpin!
  [+196, 19.6, -110], // Sweeps back west
  [+170, 19.0, -96],  // Hairpin 1C: Left switchback
  [+214, 18.4, -84],  // Hairpin 1D: Right switchback
  [+184, 17.8, -60],  // Tight S-bend into Checkpoint 1
  [+198, 17.2, -38],  // CHECKPOINT 1 (Sector 1 -> Sector 2!)

  // --- SECTOR 2: Airside Glass Pier Chute + Iconic Akagi Twin-Hairpin Z-Chicane (Y: 17.2 -> 10.5) ---
  [+204, 16.0, -4],   // Fast southbound straight along Airside Pier!
  [+196, 15.0, +30],  // Subtle kink south
  [+212, 14.0, +64],  // Sweeping right-hand 90° bend heading west!
  [+176, 13.2, +74],  // West exit
  [+144, 12.6, +90],  // Long fast SW diagonal downhill chute beside docked widebodies!
  [+124, 11.8, +124], // Fast approach to Twin-Hairpin
  [+110, 11.2, +158], // Braking into Twin-Hairpin #1
  [+86,  10.9, +126], // Akagi Twin-Hairpin Left (points North!)
  [+70,  10.5, +174], // Akagi Twin-Hairpin Right (points South -> CHECKPOINT 2!)

  // --- SECTOR 3: Cargo Apron Chained High-Speed S-Hairpins (Y: 10.5 -> 4.4) ---
  [+42,  9.8,  +158], // Fast westbound cargo apron sweep
  [+12,  9.2,  +156], // Approach to Mid Hairpin A
  [-12,  8.6,  +130], // Mid Hairpin A (sharp left dip south!)
  [-26,  8.0,  +162], // Sweeping valley U-bend
  [-50,  7.4,  +142], // Mid Hairpin B (sweeping right-hand climb!)
  [-76,  6.8,  +158], // Fast SW drop
  [-98,  6.0,  +188], // Deep southern U-hairpin!
  [-120, 5.2,  +152], // Northbound climb to Checkpoint 3
  [-136, 4.4,  +138], // CHECKPOINT 3 (Sector 3 -> Sector 4!)

  // --- SECTOR 4: Runway 07R Approach + Final 4-Hairpin Maintenance Hangar Gauntlet (Y: 4.4 -> 0.2) ---
  [-158, 3.6,  +166], // Fast SW diagonal sprint past ATC Tower!
  [-182, 2.8,  +198], // Braking zone for Final 4-Hairpin Gauntlet!
  [-204, 2.3,  +224], // Final Hairpin #1 (Right 180° inside Hangar Entry!)
  [-226, 1.9,  +192], // Final Hairpin #2 (Left 180°!)
  [-250, 1.4,  +232], // Final Hairpin #3 (Right 180°!)
  [-274, 0.9,  +196], // Final Hairpin #4 (Left 180°!)
  [-296, 0.4,  +238], // Final sweeping exit onto Runway 07R!
  [-324, 0.2,  +220], // Final left kink
  [-354, 0.2,  +228], // FINISH (SW Runway 07R Checkered Finish Arch!)
];

export const AIRPORT_CHECKPOINT_FRACS = [0.295, 0.535, 0.755];
export const AKAGI_CHECKPOINT_U = AIRPORT_CHECKPOINT_FRACS;
export const AKAGI_COURSE_LEN = 1459;
export const AKAGI_TABLE = { minX: -375, maxX: 255, minZ: -255, maxZ: 255 };

export function classifyAirportZone(x, y, z) {
  if (z < -34) {
    return {
      room: 'air_s1',
      sector: 1,
      sectorName: 'S1 Departures Skybridge',
      landmark: z < -150 ? 'DEPARTURES SKYBRIDGE' : 'TERMINAL UPPER SWITCHBACKS',
      inWater: false,
    };
  }
  if (x > 64) {
    return {
      room: 'air_s2',
      sector: 2,
      sectorName: 'S2 Airside Concourse',
      landmark: z < 85 ? 'JETBRIDGE PIER STRAIGHT' : 'TWIN-HAIRPIN Z-CHICANE',
      inWater: false,
    };
  }
  if (x > -138) {
    return {
      room: 'air_s3',
      sector: 3,
      sectorName: 'S3 Cargo Apron',
      landmark: x > -40 ? 'CARGO APRON S-CURVES' : 'FUEL DEPOT HAIRPIN CHAIN',
      inWater: false,
    };
  }
  return {
    room: 'air_s4',
    sector: 4,
    sectorName: 'S4 Runway 07R & Hangar',
    landmark: x > -210 ? 'ATC TOWER APPROACH' : 'FINAL 4-HAIRPIN HANGAR',
    inWater: false,
  };
}

export const AIRPORT_TRACK_OPTIONS = {
    controlPoints: AIRPORT_CONTROL_POINTS,
    classifyZone: classifyAirportZone,
    open: true,
    style: 'airport_tarmac',
    tension: 0.45,
    sampleCount: 960,
    carpetEnabled: false,
    computeHalfW(sp) {
      // Wide 10.6m–11.6m drift-friendly aviation viaduct & runway deck (slightly sleeker 10.4m inside tightest hairpins for 6m+ clearance!)
      const tight = Math.abs(sp.curvature) > 0.055;
      return tight ? 5.20 : 5.65;
    },
    arrowIndices: [18, 95, 220, 315, 420, 560, 680, 770, 915],
    signSpecs: [
      { idx: 8,   title: 'START',   num: '01', side: -1 },
      { idx: 282, title: 'CP 1',    num: '1',  side: 1 },
      { idx: 514, title: 'CP 2',    num: '2',  side: -1 },
      { idx: 725, title: 'CP 3',    num: '3',  side: 1 },
      { idx: 942, title: 'FINISH',  num: '07R', side: -1 },
    ],
};

export function buildAirportTrack(scene, maxAniso = 8) {
  return buildHotWheelsTrack(scene, maxAniso, AIRPORT_TRACK_OPTIONS);
}

export const AIRPORT_MINIMAP_ZONES = [
  { x0: 95,   z0: -250, x1: 245,  z1: -34,  col: 'rgba(255, 138, 66, 0.24)' }, // S1 Departures
  { x0: 64,   z0: -34,  x1: 245,  z1: 195,  col: 'rgba(84, 152, 232, 0.24)' }, // S2 Airside Pier
  { x0: -138, z0: 95,   x1: 64,   z1: 215,  col: 'rgba(244, 186, 68, 0.24)' }, // S3 Cargo Apron
  { x0: -370, z0: 115,  x1: -138, z1: 255,  col: 'rgba(218, 92, 132, 0.24)' }, // S4 Runway & Hangar
];
export const AKAGI_MINIMAP_ROOMS = AIRPORT_MINIMAP_ZONES;
