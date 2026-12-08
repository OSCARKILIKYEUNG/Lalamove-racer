import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RAIL_T } from './track.js';
import { AIRPORT_WORLD_SCALE } from './vehicle_dimensions.js';

const BILLBOARDS = [
  { name: 'LALANEW', artwork: 'lalanew.png', sample: 42, side: -1 },
  { name: 'Lalamove Rewards', artwork: 'rewards.png', sample: 353, side: 1 },
];

const UP = new THREE.Vector3(0, 1, 0);
const WIDTH = 6;
const HEIGHT = 2;
const HOUSING_DEPTH = 0.18;
const SETBACK = 3.35;
const FACE_HEIGHT = 2.27;

function buildBillboard(track, placement, printMaterial, frameMaterial, steelMaterial, castShadow) {
  const { name, sample, side } = placement;
  const sp = track.samples[sample];
  const rail = track.railFrames[side < 0 ? 0 : 1][sample];
  const outward = (rail ?? sp).right.clone().multiplyScalar(side);
  const outerEdge = (rail ?? sp).pos.clone().addScaledVector(outward, RAIL_T + (rail ? 0 : sp.halfW));
  const assembly = new THREE.Group();
  assembly.name = name + ' roadside billboard';
  assembly.position.copy(outerEdge);
  assembly.rotation.y = Math.atan2(outward.x, outward.z);
  assembly.scale.setScalar(1 / AIRPORT_WORLD_SCALE);

  // The printed face points toward approaching drivers while the bracket follows the deck edge.
  const center = new THREE.Vector3(0, FACE_HEIGHT, SETBACK);
  const approach = track.samples[sample - 10].pos.clone()
    .sub(outerEdge)
    .addScaledVector(outward, -SETBACK / AIRPORT_WORLD_SCALE);
  const faceYaw = Math.atan2(approach.x, approach.z) - assembly.rotation.y;
  const faceOffset = new THREE.Vector3(0, 0, HOUSING_DEPTH * 0.5 + 0.003)
    .applyAxisAngle(UP, faceYaw);
  const caseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(WIDTH + 0.16, HEIGHT + 0.16, HOUSING_DEPTH),
    frameMaterial,
  );
  caseMesh.name = 'Aluminium sign casing';
  caseMesh.position.copy(center);
  caseMesh.rotation.y = faceYaw;
  caseMesh.castShadow = castShadow;
  caseMesh.receiveShadow = true;
  assembly.add(caseMesh);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, HEIGHT), printMaterial);
  face.name = name + ' printed face';
  face.position.copy(center).add(faceOffset);
  face.rotation.y = faceYaw;
  face.receiveShadow = true;
  assembly.add(face);

  // The two posts sit on steel cantilevers fastened to the outside of the viaduct slab.
  const parts = [];
  for (const x of [-1.65, 1.65]) {
    const post = new THREE.Vector3(x, 0, -0.17).applyAxisAngle(UP, faceYaw);
    post.add(center).setY(0);
    parts.push(
      new THREE.CylinderGeometry(0.119, 0.138, FACE_HEIGHT + 0.02, 10)
        .translate(post.x, FACE_HEIGHT * 0.5, post.z),
      new THREE.BoxGeometry(0.42, 0.06, 0.42).translate(post.x, -0.04, post.z),
      new THREE.BoxGeometry(0.27, 0.23, post.z + 0.73).translate(post.x, -0.17, (post.z - 0.30) * 0.5),
      new THREE.BoxGeometry(0.50, 0.76, 0.17).translate(post.x, -0.25, 0.07),
    );

    const lower = new THREE.Vector3(post.x, -0.55, 0.15);
    const upper = new THREE.Vector3(post.x, -0.22, post.z - 0.19);
    const brace = upper.clone().sub(lower);
    const rotation = new THREE.Quaternion().setFromUnitVectors(UP, brace.clone().normalize());
    const midpoint = lower.clone().lerp(upper, 0.5);
    const strut = new THREE.BoxGeometry(0.17, brace.length(), 0.19);
    strut.applyQuaternion(rotation).translate(midpoint.x, midpoint.y, midpoint.z);
    parts.push(strut);
  }
  const support = new THREE.Mesh(mergeGeometries(parts), steelMaterial);
  support.name = 'Galvanized steel posts and deck brackets';
  support.castShadow = castShadow;
  support.receiveShadow = true;
  assembly.add(support);
  return assembly;
}

export function addAirportBillboards(scene, track, maxAniso, compactGraphics) {
  const loader = new THREE.TextureLoader();
  const frame = new THREE.MeshStandardMaterial({ color: '#363638', metalness: 0.57, roughness: 0.60 });
  const steel = new THREE.MeshStandardMaterial({ color: '#a0a4a8', metalness: 0.64, roughness: 0.47 });
  return Promise.all(BILLBOARDS.map(async (placement) => {
    try {
      const url = new URL('../assets/textures/airport/billboards/' + placement.artwork, import.meta.url);
      const texture = await loader.loadAsync(url.href);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAniso;
      const print = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.87 });
      scene.add(buildBillboard(track, placement, print, frame, steel, !compactGraphics));
    } catch (error) {
      console.warn('Could not load airport billboard:', placement.name, error);
    }
  }));
}
