import { buildHotWheelsTrack } from './track.js';
import { AIRPORT_WORLD_SCALE } from './vehicle_dimensions.js';

export const PET_SHOP_SCALE = 32;
export const SHOP_TO_TRACK = PET_SHOP_SCALE / AIRPORT_WORLD_SCALE;
const metres = (value) => value * SHOP_TO_TRACK;

// Coordinates in shop metres, with the display window on +Z and the wash wall on -Z.
// The last ramp crosses the lower retail straight on the way to the dispatch counter.
const display = [
  [-6.23, .91, 5.16], [-4.65, .92, 5.14], [-3.12, .93, 5.01], [-2.43, .95, 4.65],
  [-2.25, .99, 4.17], [-2.56, 1.02, 3.76], [-3.25, 1.03, 3.62], [-5.38, 1.01, 3.68],
  [-6.08, 1.00, 3.47], [-6.36, 1.03, 3.00], [-6.10, 1.05, 2.56], [-5.51, 1.06, 2.41],
  [-3.71, 1.05, 2.44], [-2.62, .99, 2.07], [-1.59, .93, 1.36], [-.24, .88, 1.02],
];
const supplies = [
  [1.22, .87, 1.24], [3.09, .89, 1.21], [4.74, .94, 1.31], [5.82, 1.02, 1.85],
  [6.36, 1.08, 2.51], [6.48, 1.14, 3.19], [6.13, 1.19, 3.76], [5.57, 1.22, 3.96],
  [4.93, 1.24, 3.83], [3.78, 1.27, 3.42], [2.68, 1.30, 3.57], [2.20, 1.34, 4.11],
  [2.44, 1.38, 4.70], [3.09, 1.41, 5.12], [4.46, 1.44, 5.16], [5.82, 1.43, 5.16],
  [6.83, 1.41, 4.94], [7.20, 1.38, 4.34], [7.22, 1.34, 3.54], [7.11, 1.27, 1.98],
  [6.93, 1.22, .69], [6.47, 1.19, -.24],
];
const grooming = [
  [5.70, 1.20, -.65], [4.47, 1.25, -1.14], [3.07, 1.28, -1.49], [2.22, 1.26, -1.90],
  [2.02, 1.22, -2.51], [2.43, 1.18, -3.04], [3.16, 1.14, -3.20], [5.06, 1.10, -3.12],
  [6.10, 1.10, -3.57], [6.38, 1.09, -4.20], [6.02, 1.06, -4.82], [5.34, 1.03, -5.03],
  [3.05, .94, -4.89], [1.36, .83, -4.53], [.31, .77, -3.89], [-.72, .76, -3.42],
];
const checkout = [
  [-1.58, .79, -3.65], [-2.57, .85, -4.67], [-3.57, .90, -5.20], [-4.90, .93, -5.22],
  [-5.93, .95, -4.99], [-6.29, .96, -4.44], [-6.11, .97, -3.83], [-5.54, .98, -3.49],
  [-4.36, .99, -3.50], [-3.25, 1.01, -3.13], [-2.79, 1.03, -2.47], [-3.13, 1.06, -1.89],
  [-3.92, 1.09, -1.56], [-5.42, 1.09, -1.63], [-6.20, 1.08, -1.27], [-6.28, 1.08, -.60],
  [-5.78, 1.09, -.07], [-4.83, 1.09, .08], [-3.51, 1.09, -.08], [-2.27, 1.11, -.19],
  [-.84, 1.21, .24], [.79, 1.37, 1.14], [1.92, 1.45, 1.83], [2.88, 1.45, 2.30],
];

const zones = [
  ['shop_display', 'Show Window', 'PICK-UP DISPLAY', '#c09959'],
  ['shop_supplies', 'Pet Supplies', 'TREAT & COLLAR AISLE', '#2b8479'],
  ['shop_grooming', 'Wash & Groom', 'BATHING AND TRIM', '#6095a5'],
  ['shop_checkout', 'Reception', 'THE DISPATCH BRIDGE', '#bd7456'],
];
export const SHOP_MINIMAP_BOUNDS = { minX: metres(-7.7), maxX: metres(7.74), minZ: metres(-5.87), maxZ: metres(5.96) };
export const SHOP_MINIMAP_ZONES = [
  [-7.0, 2.20, -.86, 5.65], [.08, .64, 7.54, 5.65], [.63, -5.55, 7.17, -.48], [-6.85, -5.65, -1.22, .48],
].map(([x0, z0, x1, z1], i) => ({ x0: metres(x0), x1: metres(x1), z0: metres(z0), z1: metres(z1), col: zones[i][3] + '62' }));

export const SHOP_DECK_EXTENSIONS = { approachLength: metres(.85), runoffLength: metres(.90) };

export function buildPetShopTrack(scene, maxAniso) {
  const sections = [display, supplies, grooming, checkout];
  const controlPoints = sections.flat().map(point => point.map(metres));
  // Pick sector gates at the first point of each new area, including stacked lanes.
  const counts = sections.map(section => section.length);
  let cursor = 0;
  const gates = counts.slice(0, -1).map(count => {
    cursor += count;
    return controlPoints[cursor];
  });
  const track = buildHotWheelsTrack(scene, maxAniso, {
    controlPoints,
    style: 'grounded_tarmac',
    roadColour: '#454849',
    open: true,
    deckExtensions: SHOP_DECK_EXTENSIONS,
    tension: .47,
    sampleCount: 1220,
    carpetEnabled: false,
    computeHalfW: (sp) => Math.abs(sp.curvature) > .088 ? 3.54 : 3.99,
    arrowIndices: [],
    signSpecs: [],
  });
  track.road.name = 'Miniature resin road';
  track.checkpoints = gates.map(([x, y, z]) => track.projectCar(x, y, z, 0, true).progress);
  for (const sample of track.samples) {
    const i = track.checkpoints.filter(gate => sample.u >= gate).length;
    const [room, sectorName, landmark] = zones[i];
    sample.zone = { room, sectorName, landmark, sector: i + 1, inWater: false };
  }
  return track;
}
