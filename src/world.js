/**
 * LALAMOVE: TOY EXPRESS (v7) — 3A Pixar-Density 1:43 5-Room Apartment World
 * Upgrades every room from clean prototypes into a hyper-detailed lived-in miniature apartment at 60 FPS:
 *   - Architectural Trim: Stepped 2-tier white wood baseboards, chair-rail moldings, thick 3D doorway frames
 *     with brushed metal floor thresholds, and 6 giant wall power outlets with draped black TubeGeometry cords!
 *   - Beveled & Layered Furniture: Rounded sofa cushions/pillows/legs/blanket, slatted dining chairs with
 *     rubber foot pads, 3D Shaker recessed panels & chrome pulls on Kitchen Island & cabinets, 3-layer hardcover
 *     Cookbooks with embossed gold-foil spines & deep page bump striations, sculpted plush slippers!
 *   - High-Density 1:43 Clutter (100% InstancedMesh + BufferGeometryUtils.mergeGeometries — zero frame drop!):
 *     wooden toy blocks, hexagonal colored pencils, dual-tone erasers, metal paperclips,
 *     dropped coins, crinkled translucent masking tape strips pinning the track, 110 cereal O-rings + overturned
 *     cereal box, 90 roasted coffee beans, 5 glass spice jars, trailing toilet paper ribbons, squeezed toothpaste
 *     tubes, 36 cotton swabs, 120 glossy bathroom water droplets, kitchen wet puddles & sunlit dust shafts!
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  createCheckeredKitchenTileTextures,
  createOakFloorTextures,
  createBedroomCarpetTextures,
  createBathroomAquaTileTextures,
  createCookbookTextures,
  createCerealBagTexture,
  createBrushedSteelTextures,
  createContactAOTexture,
  createRugTextures,
  createMaskingTapeTextures,
  createWaterRippleBumpTexture,
  createWallPlasterBumpTexture,
  createToiletPaperTexture,
  createToyBlockTexture,
  createSpiceLabelTexture,
} from './textures.js';

function seededRand(seed0) {
  let s = seed0;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function mergeSafe(geos) {
  const norm = geos.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g.clone();
    if (!ng.attributes.normal) ng.computeVertexNormals();
    for (const key of Object.keys(ng.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') ng.deleteAttribute(key);
    }
    if (!ng.attributes.uv) {
      ng.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(ng.attributes.position.count * 2), 2));
    }
    return ng;
  });
  const merged = mergeGeometries(norm, false);
  norm.forEach((g) => g.dispose());
  return merged;
}

export function buildFiveRoomApartment(scene, maxAniso = 8, track = null, isMobile = false) {
  const rand = seededRand(20261207);
  const dummy = new THREE.Object3D();
  const aoDiscs = [];
  const addContactAO = (x, z, sx, sz = sx, y = 0.020) => {
    aoDiscs.push({ x, z, sx, sz, y });
  };
  const colliders = [];
  const addBoxCollider = (cx, cz, w, d, maxY = 12, label = 'furniture') => {
    colliders.push({ type: 'box', cx, cz, hx: w * 0.5, hz: d * 0.5, maxY, label });
  };
  const addCircleCollider = (cx, cz, r, maxY = 12, label = 'prop') => {
    colliders.push({ type: 'circle', cx, cz, r, maxY, label });
  };

  // Track-clearance helper so micro-clutter respects dynamic track width with ZERO poke-through!
  const trackSamples = track?.samples || [];
  const isTrackClear = (x, z, minDist = 3.7) => {
    for (let i = 0; i < trackSamples.length; i += 3) {
      const sp = trackSamples[i];
      const p = sp.pos;
      const eff = Math.max(minDist, (sp.halfW || 2.7) + 1.15);
      const dx = x - p.x, dz = z - p.z;
      if (dx * dx + dz * dz < eff * eff) return false;
    }
    return true;
  };

  // =========================================================================
  // 1. FIVE-ROOM FLOORS (1024px Photorealistic Micro-Imperfection PBR!)
  // =========================================================================
  const oakTex = createOakFloorTextures(maxAniso);
  const oakMat = new THREE.MeshPhysicalMaterial({
    map: oakTex.map, roughnessMap: oakTex.roughnessMap, bumpMap: oakTex.bumpMap,
    bumpScale: 0.045, roughness: 0.64, metalness: 0.02, clearcoat: 0.50, clearcoatRoughness: 0.20, envMapIntensity: 1.05,
  });
  const livFloor = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), oakMat);
  livFloor.rotation.x = -Math.PI / 2; livFloor.position.set(-48, 0, -22); livFloor.receiveShadow = true;
  scene.add(livFloor);

  const dinFloor = new THREE.Mesh(new THREE.PlaneGeometry(50, 48), oakMat);
  dinFloor.rotation.x = -Math.PI / 2; dinFloor.position.set(47, 0, -22); dinFloor.receiveShadow = true;
  scene.add(dinFloor);

  const bedTex = createBedroomCarpetTextures(maxAniso);
  const bedFloorMat = new THREE.MeshPhysicalMaterial({
    map: bedTex.map, bumpMap: bedTex.bumpMap, bumpScale: 0.085,
    roughness: 0.94, metalness: 0.0, sheen: 0.95, sheenRoughness: 0.72, sheenColor: new THREE.Color('#fff4e4'),
  });
  const bedFloor = new THREE.Mesh(new THREE.PlaneGeometry(46, 48), bedFloorMat);
  bedFloor.rotation.x = -Math.PI / 2; bedFloor.position.set(-1, 0, -22); bedFloor.receiveShadow = true;
  scene.add(bedFloor);

  const kitTex = createCheckeredKitchenTileTextures(maxAniso);
  const kitFloorMat = new THREE.MeshPhysicalMaterial({
    map: kitTex.map, roughnessMap: kitTex.roughnessMap, bumpMap: kitTex.bumpMap,
    bumpScale: 0.035, roughness: 0.92, metalness: 0.04, clearcoat: 0.90, clearcoatRoughness: 0.07, envMapIntensity: 1.80,
  });
  const kitFloor = new THREE.Mesh(new THREE.PlaneGeometry(70, 44), kitFloorMat);
  kitFloor.rotation.x = -Math.PI / 2; kitFloor.position.set(37, 0, 24); kitFloor.receiveShadow = true;
  scene.add(kitFloor);

  const bathTex = createBathroomAquaTileTextures(maxAniso);
  const bathFloorMat = new THREE.MeshPhysicalMaterial({
    map: bathTex.map, roughnessMap: bathTex.roughnessMap, bumpMap: bathTex.bumpMap,
    bumpScale: 0.036, roughness: 0.86, metalness: 0.04, clearcoat: 0.95, clearcoatRoughness: 0.06, envMapIntensity: 1.85,
  });
  const bathFloor = new THREE.Mesh(new THREE.PlaneGeometry(74, 44), bathFloorMat);
  bathFloor.rotation.x = -Math.PI / 2; bathFloor.position.set(-35, 0, 24); bathFloor.receiveShadow = true;
  scene.add(bathFloor);

  // =========================================================================
  // 2. ARCHITECTURAL WALLS, STEPPED BASEBOARDS, 3D DOOR FRAMES, THRESHOLDS & OUTLETS
  // =========================================================================
  const plasterBump = createWallPlasterBumpTexture(maxAniso);
  const wallWarmMat = new THREE.MeshStandardMaterial({ color: '#c4b5a0', roughness: 0.88, bumpMap: plasterBump, bumpScale: 0.015 });
  const wallBedMat  = new THREE.MeshStandardMaterial({ color: '#bfb2a6', roughness: 0.88, bumpMap: plasterBump, bumpScale: 0.015 });
  const wallCoolMat = new THREE.MeshStandardMaterial({ color: '#bac2ca', roughness: 0.84, bumpMap: plasterBump, bumpScale: 0.015 });
  const wallBathMat = new THREE.MeshPhysicalMaterial({
    map: bathTex.map, roughnessMap: bathTex.roughnessMap, bumpMap: bathTex.bumpMap,
    bumpScale: 0.03, color: '#8ad8e4', roughness: 0.62, clearcoat: 0.72, clearcoatRoughness: 0.14, envMapIntensity: 0.95,
  });
  const trimMat = new THREE.MeshPhysicalMaterial({ color: '#e2e4e6', roughness: 0.36, clearcoat: 0.25 });
  const trimBeadMat = new THREE.MeshStandardMaterial({ color: '#cfd3d8', roughness: 0.42 });
  const woodWalnut = new THREE.MeshStandardMaterial({ color: '#684024', roughness: 0.44, metalness: 0.04 });
  const woodOak = new THREE.MeshStandardMaterial({ color: '#ad7a48', roughness: 0.48 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d4dce4', metalness: 0.94, roughness: 0.16 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a652', metalness: 0.88, roughness: 0.24 });
  const rubberPadMat = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.88 });

  const baseboardGeos = [];
  const baseBeadGeos = [];
  const addBoxToList = (list, w, h, d, x, y, z) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    list.push(g);
  };

  const addWall = (x, z, w, d, h = 24, mat = wallWarmMat, addSkirt = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, h * 0.5, z); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    if (addSkirt) {
      // 2-tier sculpted architectural baseboard: main plinth + recessed upper bead molding + floor shoe rail!
      addBoxToList(baseboardGeos, w + 0.34, 1.95, d + 0.34, x, 0.975, z);
      addBoxToList(baseBeadGeos,  w + 0.46, 0.24, d + 0.46, x, 1.98,  z);
      addBoxToList(baseBeadGeos,  w + 0.48, 0.26, d + 0.48, x, 0.13,  z);
    }
  };

  // Outer Perimeter Apartment Walls
  addWall(0, -46.8, 146, 1.6, 26, wallWarmMat);
  addWall(0, +46.8, 146, 1.6, 26, wallCoolMat);
  addWall(-72.8, 0, 1.6, 94, 26, wallWarmMat);
  addWall(+72.8, 0, 1.6, 94, 26, wallCoolMat);

  // Subtle horizontal chair-rail molding at y=6.8 along Dining & Living walls (eliminates empty white wall expanse!)
  addBoxToList(baseBeadGeos, 144, 0.36, 0.26, 0, 6.8, -45.92);
  addBoxToList(baseBeadGeos, 0.26, 0.36, 48, 71.92, 6.8, -22);
  addBoxToList(baseBeadGeos, 0.26, 0.36, 48, -71.92, 6.8, -22);
  addBoxToList(baseBeadGeos, 0.26, 0.36, 33, 22.65, 6.8, -29.5);

  // Glazed Turquoise Ceramic Tile Cladding on inside faces of all Bathroom walls
  const addBathTileWall = (x, z, w, h, rotY) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallBathMat);
    p.position.set(x, h * 0.5, z); p.rotation.y = rotY; p.receiveShadow = true; scene.add(p);
  };
  addBathTileWall(-71.85, 24.0, 44.0, 24, Math.PI / 2);
  addBathTileWall(-35.0,  45.85, 74.0, 24, Math.PI);
  addBathTileWall(-26.5,  2.80,  55.0, 24, 0);
  addBathTileWall(+1.25,  34.5,  23.0, 24, -Math.PI / 2);
  addBathTileWall(+1.25,  6.0,   8.0,  24, -Math.PI / 2);

  const bedBackWall = new THREE.Mesh(new THREE.PlaneGeometry(46, 25), wallBedMat);
  bedBackWall.position.set(-1, 12.5, -45.85); bedBackWall.receiveShadow = true; scene.add(bedBackWall);

  // Interior Partition Walls with Clean Wide Track Doorway Cutouts
  addWall(-24, -41.5, 1.2, 9.0, 24, wallWarmMat);
  addWall(-24, -11.5, 1.2, 27.0, 24, wallWarmMat);
  addWall(+22, -29.5, 1.2, 33.0, 24, wallWarmMat);
  addWall(-69.5, +2, 5.0, 1.3, 24, wallWarmMat);
  addWall(+1.0,  +2, 112.0, 1.3, 24, wallWarmMat);
  addWall(+2, +6.0,  1.2, 8.0, 24, wallCoolMat);
  addWall(+2, +34.5, 1.2, 23.0, 24, wallCoolMat);

  // Thick 3D Architectural Doorway Frames, Overhead Headers & Brushed Metal Floor Thresholds!
  const doorFrameGeos = [];
  const thresholdGeos = [];
  const doorwaySpecs = [
    // { x, z, span, wallThick, alongZ }
    { x: -24, z: -31.0, span: 12.0, t: 1.25, alongZ: true },  // Living <-> Bedroom
    { x: +22, z: -6.0,  span: 14.0, t: 1.25, alongZ: true },  // Bedroom <-> Dining
    { x: -61, z: +2.0,  span: 12.0, t: 1.35, alongZ: false }, // Bathroom <-> Living
    { x: +64, z: +2.0,  span: 14.0, t: 1.35, alongZ: false }, // Dining <-> Kitchen
    { x: +2,  z: +16.5, span: 13.0, t: 1.25, alongZ: true },  // Kitchen <-> Bathroom
  ];
  for (const dw of doorwaySpecs) {
    // Wall header above doorway (y = 9.5..24)
    const hw = dw.alongZ ? dw.t : dw.span + 0.4;
    const hd = dw.alongZ ? dw.span + 0.4 : dw.t;
    const hdr = new THREE.Mesh(new THREE.BoxGeometry(hw, 14.5, hd), wallWarmMat);
    hdr.position.set(dw.x, 16.75, dw.z); hdr.receiveShadow = true; scene.add(hdr);

    // 3D Casing Jambs (both sides) + Thick Top Architrave Molding + Floor Transition Threshold!
    const jambW = 0.62;
    const casingD = dw.t + 0.46;
    const hOpen = 9.5;
    if (dw.alongZ) {
      addBoxToList(doorFrameGeos, casingD, hOpen, jambW, dw.x, hOpen * 0.5, dw.z - dw.span * 0.5 + jambW * 0.3);
      addBoxToList(doorFrameGeos, casingD, hOpen, jambW, dw.x, hOpen * 0.5, dw.z + dw.span * 0.5 - jambW * 0.3);
      addBoxToList(doorFrameGeos, casingD + 0.16, 0.85, dw.span + 1.2, dw.x, hOpen + 0.32, dw.z);
      addBoxToList(thresholdGeos, dw.t + 0.55, 0.055, dw.span - 0.4, dw.x, 0.028, dw.z);
      addContactAO(dw.x, dw.z - dw.span * 0.5 + 0.3, 2.2, 1.4);
      addContactAO(dw.x, dw.z + dw.span * 0.5 - 0.3, 2.2, 1.4);
    } else {
      addBoxToList(doorFrameGeos, jambW, hOpen, casingD, dw.x - dw.span * 0.5 + jambW * 0.3, hOpen * 0.5, dw.z);
      addBoxToList(doorFrameGeos, jambW, hOpen, casingD, dw.x + dw.span * 0.5 - jambW * 0.3, hOpen * 0.5, dw.z);
      addBoxToList(doorFrameGeos, dw.span + 1.2, 0.85, casingD + 0.16, dw.x, hOpen + 0.32, dw.z);
      addBoxToList(thresholdGeos, dw.span - 0.4, 0.055, dw.t + 0.55, dw.x, 0.028, dw.z);
      addContactAO(dw.x - dw.span * 0.5 + 0.3, dw.z, 1.4, 2.2);
      addContactAO(dw.x + dw.span * 0.5 - 0.3, dw.z, 1.4, 2.2);
    }
  }

  // Merge all baseboards, door frames & metallic thresholds into 4 ultra-fast meshes!
  const baseboardMesh = new THREE.Mesh(mergeSafe(baseboardGeos), trimMat);
  baseboardMesh.receiveShadow = true; scene.add(baseboardMesh);
  const baseBeadMesh = new THREE.Mesh(mergeSafe(baseBeadGeos), trimBeadMat);
  baseBeadMesh.receiveShadow = true; scene.add(baseBeadMesh);
  const doorFrameMesh = new THREE.Mesh(mergeSafe(doorFrameGeos), trimMat);
  doorFrameMesh.castShadow = true; doorFrameMesh.receiveShadow = true; scene.add(doorFrameMesh);
  const thresholdMesh = new THREE.Mesh(mergeSafe(thresholdGeos), chromeMat);
  thresholdMesh.receiveShadow = true; scene.add(thresholdMesh);

  // Giant 1:43 Wall Power Outlets + Plugs + Draped Curved Black Power Cords (Micro-Scale Anchors!)
  const cordMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.48, metalness: 0.08 });
  const outletPlateMat = new THREE.MeshPhysicalMaterial({ color: '#eef0f2', roughness: 0.25, clearcoat: 0.4 });
  const addPowerOutletWithCord = (x, z, rotY, cordTargets = null) => {
    const og = new THREE.Group();
    og.position.set(x, 3.2, z);
    og.rotation.y = rotY;
    // Beveled wall plate + twin socket recesses + 3-prong slots
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.35, 0.18), outletPlateMat);
    plate.castShadow = true; og.add(plate);
    for (const sy of [-0.52, 0.52]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.22), trimBeadMat);
      sock.position.set(0, sy, 0.02); og.add(sock);
      for (const sx of [-0.22, 0.22]) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.25), cordMat);
        slot.position.set(sx, sy + 0.08, 0.03); og.add(slot);
      }
      const gnd = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.25, 8), cordMat);
      gnd.rotation.x = Math.PI / 2; gnd.position.set(0, sy - 0.18, 0.03); og.add(gnd);
    }
    if (cordTargets && cordTargets.length >= 2) {
      // Plugged-in black molded AC plug head
      const plug = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.55), cordMat);
      plug.position.set(0, -0.52, 0.34); og.add(plug);
      // Curved black TubeGeometry power cord cascading down to the floor & snaking along baseboard!
      const pts = cordTargets.map(([cx, cy, cz]) => new THREE.Vector3(cx, cy, cz));
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.11, 8, false), cordMat);
      tube.castShadow = true; scene.add(tube);
    }
    scene.add(og);
  };
  // 6 Giant Outlets placed along visible walls across Living, Bedroom, Dining & Kitchen
  addPowerOutletWithCord(-34.5, -45.88, 0, [[-34.5, 2.65, -45.3], [-34.8, 0.45, -44.6], [-37.0, 0.14, -43.8], [-41.0, 0.14, -43.2]]);
  addPowerOutletWithCord(-71.88, -8.5, Math.PI / 2, [[-71.3, 2.65, -8.5], [-70.5, 0.45, -7.8], [-69.4, 0.14, -5.2], [-68.6, 0.14, -2.0]]);
  addPowerOutletWithCord(14.0, -45.88, 0, [[14.0, 2.65, -45.3], [14.8, 0.45, -44.5], [16.5, 0.14, -42.5], [17.4, 0.14, -40.2]]);
  addPowerOutletWithCord(22.72, -16.5, Math.PI / 2, [[23.2, 2.65, -16.5], [23.8, 0.45, -17.6], [24.2, 0.14, -19.4], [24.6, 0.14, -21.5]]);
  addPowerOutletWithCord(71.88, -14.0, -Math.PI / 2, null);
  addPowerOutletWithCord(58.0, 2.78, 0, [[58.0, 2.65, 3.3], [57.2, 0.45, 4.1], [55.2, 0.14, 5.2], [53.2, 0.14, 5.5]]);

  // Natural Sunlit Daylight Apartment Windows + Soft Volumetric Sunbeam Shafts!
  const winMat = new THREE.MeshStandardMaterial({ color: '#eef5fc', emissive: '#ddeafa', emissiveIntensity: 1.12, roughness: 0.12 });
  const sunShaftMat = new THREE.MeshBasicMaterial({
    color: '#fff6e0', transparent: true, opacity: 0.048, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const addWindow = (x, y, z, w, h, rotY, shaftDir = null) => {
    const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = rotY;
    wg.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMat));
    // Sculpted window sill + mullion crossbars so windows read as real sash windows!
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.72, 0.85), trimMat);
    sill.position.set(0, -h * 0.5, 0.25); wg.add(sill);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.55, 0.5), trimMat);
    topBar.position.set(0, h * 0.5, 0.1); wg.add(topBar);
    const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.28), trimMat);
    mullV.position.set(0, 0, 0.1); wg.add(mullV);
    const mullH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.32, 0.28), trimMat);
    mullH.position.set(0, 0.4, 0.1); wg.add(mullH);
    scene.add(wg);

    if (shaftDir) {
      const shGeo = new THREE.PlaneGeometry(w * 0.95, 22);
      const sh = new THREE.Mesh(shGeo, sunShaftMat);
      sh.position.set(x + shaftDir[0] * 8.5, y - 5.2, z + shaftDir[2] * 8.5);
      sh.rotation.y = rotY;
      sh.rotation.x = -0.52;
      scene.add(sh);
    }
  };
  addWindow(-71.9, 13.5, -20, 14, 15, Math.PI / 2, [1, 0, 0]);
  addWindow(+71.9, 13.5, +24, 14, 15, -Math.PI / 2, [-1, 0, 0]);
  addWindow(+48.0, 14.0, +45.9, 14, 13, Math.PI, [0, 0, -1]);
  addWindow(+46.0, 14.0, -45.9, 16, 14, 0, [0, 0, 1]);

  // Framed Architectural Wall Art
  const addWallFrame = (x, y, z, w, h, rotY, artHex) => {
    const fg = new THREE.Group(); fg.position.set(x, y, z); fg.rotation.y = rotY;
    fg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, h + 0.7, 0.28), woodWalnut));
    fg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.15, h + 0.15, 0.31), trimMat));
    fg.add(new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, h - 0.5, 0.33), new THREE.MeshStandardMaterial({ color: artHex, roughness: 0.65 })));
    scene.add(fg);
  };
  addWallFrame(-6.0, 12.5, -45.7, 8.5, 6.2, 0, '#5a8298');
  addWallFrame(-23.2, 12.5, -14.0, 6.5, 5.2, Math.PI / 2, '#c87e52');
  addWallFrame(22.8, 12.5, -24.0, 8.0, 6.0, Math.PI / 2, '#7c8e64');
  addWallFrame(71.8, 12.5, -22.0, 8.0, 6.0, -Math.PI / 2, '#a86e4c');

  // Potted Monstera Plants with ceramic saucer & soil rim
  const leafMat = new THREE.MeshStandardMaterial({ color: '#38763b', roughness: 0.44, side: THREE.DoubleSide });
  const potMat = new THREE.MeshStandardMaterial({ color: '#b45e38', roughness: 0.72 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#3b281c', roughness: 0.95 });
  const addPlant = (x, z, sc = 1.0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc);
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.9, 0.32, 18), potMat);
    saucer.position.y = 0.16; g.add(saucer);
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.6, 3.5, 18), potMat);
    pt.position.y = 1.95; pt.castShadow = true; pt.receiveShadow = true; g.add(pt);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.16, 8, 20), potMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 3.65; g.add(rim);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(2.02, 2.02, 0.15, 16), soilMat);
    soil.position.y = 3.55; g.add(soil);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const lf = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), leafMat);
      lf.scale.set(1.15, 0.14, 0.72);
      lf.position.set(Math.cos(a) * 2.25, 4.7 + (i % 3) * 1.15, Math.sin(a) * 2.25);
      lf.rotation.set(0.32 * Math.sin(a), -a, -0.32 * Math.cos(a));
      lf.castShadow = true; g.add(lf);
    }
    scene.add(g);
    addContactAO(x, z, 4.8 * sc, 4.8 * sc);
  };

  // =========================================================================
  // 3. ROOM 1 — LIVING ROOM (Rounded Sofa w/ Legs & Blanket, Detailed TV Console, Coffee Table)
  // =========================================================================
  addPlant(-66, -41, 1.05);
  addPlant(-29, -41, 1.0);
  addPlant(-51, -2.5, 0.9);

  // TV Console with drawer seams, brass handles, wood legs & TV stand pedestal
  const tvGrp = new THREE.Group(); tvGrp.position.set(-45, 0, -42.5);
  const tvCab = new THREE.Mesh(new THREE.BoxGeometry(15, 3.2, 3.6), woodWalnut);
  tvCab.position.y = 2.4; tvCab.castShadow = true; tvCab.receiveShadow = true; tvGrp.add(tvCab);
  for (const lx of [-6.6, 6.6]) {
    for (const lz of [-1.3, 1.3]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.85, 10), woodOak);
      leg.position.set(lx, 0.42, lz); tvGrp.add(leg);
    }
  }
  for (const dx of [-4.6, 0, 4.6]) {
    const drw = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.4, 0.14), woodOak);
    drw.position.set(dx, 2.4, 1.82); tvGrp.add(drw);
    const hnd = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.22), brassMat);
    hnd.position.set(dx, 2.6, 1.94); tvGrp.add(hnd);
  }
  const tvPed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.4, 1.6), chromeMat);
  tvPed.position.set(0, 4.2, 0); tvGrp.add(tvPed);
  const tvScr = new THREE.Mesh(new THREE.BoxGeometry(12.0, 6.8, 0.42), new THREE.MeshPhysicalMaterial({ color: '#14181e', roughness: 0.08, clearcoat: 1.0 }));
  tvScr.position.set(0, 7.8, 0); tvScr.castShadow = true; tvGrp.add(tvScr);
  scene.add(tvGrp);
  addContactAO(-45, -42.5, 16.8, 5.2);
  addBoxCollider(-45, -42.5, 15.2, 3.8, 12, 'tv_console');

  // Living Room South Bookshelf with recessed shelves & colorful miniature books
  const livShelf = new THREE.Mesh(new THREE.BoxGeometry(13.5, 4.4, 3.0), woodWalnut);
  livShelf.position.set(-39, 2.2, -1.2); livShelf.castShadow = true; livShelf.receiveShadow = true; scene.add(livShelf);
  const livTop = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.36, 3.4), woodOak);
  livTop.position.set(-39, 4.48, -1.2); scene.add(livTop);
  addContactAO(-39, -1.2, 14.8, 4.2);
  addBoxCollider(-39, -1.2, 13.8, 3.2, 6, 'living_bookshelf');

  // Living Room Woven Rug + Plush Rounded 3-Seater Sofa with Tapered Wooden Legs, Cushions & Blanket!
  const livRugTex = createRugTextures(maxAniso);
  const livRug = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.10, 16),
    new THREE.MeshPhysicalMaterial({ map: livRugTex.map, bumpMap: livRugTex.bumpMap, bumpScale: 0.06, roughness: 0.92, sheen: 0.85 })
  );
  livRug.position.set(-44, 0.05, -18); livRug.receiveShadow = true; scene.add(livRug);

  const sofaMat = new THREE.MeshPhysicalMaterial({ color: '#dec092', roughness: 0.88, sheen: 0.88, sheenColor: new THREE.Color('#fff2de') });
  const sofaDarkMat = new THREE.MeshPhysicalMaterial({ color: '#caa876', roughness: 0.90, sheen: 0.7 });
  const sofaGrp = new THREE.Group(); sofaGrp.position.set(-44, 0, -14);
  // 4 Tapered walnut wood feet with rubber anti-slip pads!
  for (const [fx, fz] of [[-7.2, -2.5], [7.2, -2.5], [-7.2, 2.5], [7.2, 2.5]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 1.05, 12), woodWalnut);
    foot.position.set(fx, 0.52, fz); foot.castShadow = true; sofaGrp.add(foot);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.10, 12), rubberPadMat);
    pad.position.set(fx, 0.05, fz); sofaGrp.add(pad);
  }
  const sFrame = new THREE.Mesh(new THREE.BoxGeometry(15.8, 1.5, 6.4), sofaDarkMat);
  sFrame.position.y = 1.65; sFrame.castShadow = true; sFrame.receiveShadow = true; sofaGrp.add(sFrame);
  // 3 Distinct Rounded Seat Cushions + 3 Rounded Backrest Cushions
  for (const cx of [-4.45, 0, 4.45]) {
    const seatC = new THREE.Mesh(new THREE.BoxGeometry(4.25, 1.35, 5.4), sofaMat);
    seatC.position.set(cx, 3.05, -0.35); seatC.castShadow = true; seatC.receiveShadow = true; sofaGrp.add(seatC);
    const seatFront = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 4.25, 12), sofaMat);
    seatFront.rotation.z = Math.PI / 2; seatFront.position.set(cx, 3.05, -3.05); sofaGrp.add(seatFront);
    const backC = new THREE.Mesh(new THREE.BoxGeometry(4.25, 3.6, 1.45), sofaMat);
    backC.position.set(cx, 5.2, 2.15); backC.rotation.x = -0.10; backC.castShadow = true; sofaGrp.add(backC);
    const backTop = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 4.25, 12), sofaMat);
    backTop.rotation.z = Math.PI / 2; backTop.position.set(cx, 7.0, 2.30); sofaGrp.add(backTop);
  }
  // Rolled rounded armrests
  for (const ax of [-7.35, 7.35]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.8, 6.4), sofaMat);
    arm.position.set(ax, 3.4, 0); arm.castShadow = true; sofaGrp.add(arm);
    const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 6.5, 14), sofaMat);
    armRoll.rotation.x = Math.PI / 2; armRoll.position.set(ax, 4.85, 0); armRoll.castShadow = true; sofaGrp.add(armRoll);
  }
  // Plump rounded throw pillows (squashed spheres, zero boxy rectangles!)
  const makePillow = (x, y, z, ry, rz, col) => {
    const pil = new THREE.Mesh(new THREE.SphereGeometry(1.45, 14, 12), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.88, sheen: 0.85 }));
    pil.scale.set(1.05, 0.92, 0.42);
    pil.position.set(x, y, z); pil.rotation.set(-0.18, ry, rz); pil.castShadow = true;
    sofaGrp.add(pil);
  };
  makePillow(-5.3, 4.65, 0.9, 0.42, 0.14, '#6e9a52');
  makePillow(5.2, 4.65, 0.9, -0.38, -0.12, '#d8643a');
  makePillow(3.2, 4.50, 1.1, -0.18, 0.10, '#e6b85c');
  // Draped woven blanket over right armrest
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.9, 3.4), new THREE.MeshPhysicalMaterial({ color: '#46728c', roughness: 0.92, sheen: 0.8 }));
  blanket.position.set(7.45, 4.15, -0.4); blanket.rotation.z = -0.06; sofaGrp.add(blanket);
  scene.add(sofaGrp);
  addContactAO(-44, -14, 17.8, 8.2);
  addBoxCollider(-44, -14, 16.2, 6.8, 8, 'sofa');

  // Oak Coffee Table (-44, -22) with lower shelf, beveled edge & rubber foot pads
  const ctTop = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.48, 5.2), woodOak);
  ctTop.position.set(-44, 3.4, -22); ctTop.castShadow = true; ctTop.receiveShadow = true; scene.add(ctTop);
  const ctShelf = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.25, 4.0), woodWalnut);
  ctShelf.position.set(-44, 1.25, -22); scene.add(ctShelf);
  for (const [lx, lz] of [[-4.5, -2.0], [4.5, -2.0], [-4.5, 2.0], [4.5, 2.0]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 3.3, 12), woodWalnut);
    l.position.set(-44 + lx, 1.65, -22 + lz); l.castShadow = true; scene.add(l);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.10, 10), rubberPadMat);
    pad.position.set(-44 + lx, 0.05, -22 + lz); scene.add(pad);
  }
  addContactAO(-44, -22, 11.8, 6.4);
  addBoxCollider(-44, -22, 10.6, 5.3, 4.5, 'coffee_table');

  // =========================================================================
  // 4. ROOM 2 — BEDROOM (Double Bed, Nightstands, Sculpted Plush Slippers & Toy Box)
  // =========================================================================
  const toyBox = new THREE.Group(); toyBox.position.set(-18, 0, -40.5); toyBox.rotation.y = 0.25;
  const tbBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.1, 4.2), woodOak);
  tbBody.position.y = 1.55; tbBody.castShadow = true; tbBody.receiveShadow = true; toyBox.add(tbBody);
  const tbLid = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.42, 4.5), woodWalnut);
  tbLid.position.set(0, 3.25, -0.15); tbLid.rotation.x = -0.12; toyBox.add(tbLid);
  scene.add(toyBox);
  addContactAO(-18, -40.5, 6.8, 5.4);
  addBoxCollider(-18, -40.5, 5.8, 4.4, 4.5, 'toy_box');

  // Cozy Wooden Double Bed (+7, -28) with rounded pillows & headboard slats
  const bedGrp = new THREE.Group(); bedGrp.position.set(7, 0, -28);
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.6, 13.5), woodWalnut);
  bFrame.position.y = 1.6; bFrame.castShadow = true; bFrame.receiveShadow = true; bedGrp.add(bFrame);
  const bHead = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8.6, 14.0), woodWalnut);
  bHead.position.set(8.0, 4.5, 0); bHead.castShadow = true; bedGrp.add(bHead);
  const bHeadCap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 14.4), woodOak);
  bHeadCap.position.set(8.0, 8.95, 0); bedGrp.add(bHeadCap);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.2, 12.6), new THREE.MeshStandardMaterial({ color: '#e6dfd2', roughness: 0.9 }));
  mattress.position.y = 3.8; mattress.castShadow = true; bedGrp.add(mattress);
  const q1 = new THREE.Mesh(new THREE.BoxGeometry(10.4, 2.4, 12.8), new THREE.MeshPhysicalMaterial({ color: '#42a4b6', roughness: 0.88, sheen: 0.7 }));
  q1.position.set(-2.4, 3.9, 0); q1.castShadow = true; bedGrp.add(q1);
  const q2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.45, 7.2), new THREE.MeshPhysicalMaterial({ color: '#e46070', roughness: 0.88, sheen: 0.7 }));
  q2.position.set(-3.8, 4.0, 2.8); bedGrp.add(q2);
  const q3 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.42, 6.4), new THREE.MeshPhysicalMaterial({ color: '#82be44', roughness: 0.88, sheen: 0.7 }));
  q3.position.set(-1.5, 3.95, 3.2); bedGrp.add(q3);
  for (const pz of [-3.2, 3.2]) {
    const pil = new THREE.Mesh(new THREE.SphereGeometry(2.3, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#ede7dc', roughness: 0.9, sheen: 0.7 }));
    pil.scale.set(0.75, 0.36, 1.15); pil.position.set(5.4, 5.2, pz); pil.castShadow = true; bedGrp.add(pil);
  }
  scene.add(bedGrp);
  addContactAO(7, -28, 18.2, 15.2);
  addBoxCollider(7, -28, 16.8, 13.8, 9, 'bed');

  // Nightstands with legs, recessed drawer grooves & brass knobs
  for (const nz of [-39, -17]) {
    const ns = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.1, 5.4), woodWalnut);
    ns.position.set(17.5, 2.55, nz); ns.castShadow = true; ns.receiveShadow = true; scene.add(ns);
    for (const [fx, fz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.55, 8), woodWalnut);
      f.position.set(17.5 + fx, 0.28, nz + fz); scene.add(f);
    }
    const nsTop = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.36, 5.85), woodOak);
    nsTop.position.set(17.5, 4.78, nz); scene.add(nsTop);
    for (const dy of [1.55, 3.35]) {
      const drw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 4.55), woodOak);
      drw.position.set(14.77, dy, nz); scene.add(drw);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), brassMat);
      knob.position.set(14.58, dy, nz); scene.add(knob);
    }
    addContactAO(17.5, nz, 6.6, 6.6);
    addBoxCollider(17.5, nz, 5.8, 5.8, 6, 'nightstand');
  }
  const bedLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 1.1, 14), brassMat);
  bedLampBase.position.set(17.5, 5.5, -39); scene.add(bedLampBase);
  const bedLampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.7, 2.2, 18),
    new THREE.MeshStandardMaterial({ color: '#f7e6c4', emissive: '#ffbe68', emissiveIntensity: 1.0 })
  );
  bedLampShade.position.set(17.5, 6.8, -39); scene.add(bedLampShade);
  const bedLight = new THREE.PointLight('#ffd294', 10, 32, 1.5);
  bedLight.position.set(15, 9.5, -37); scene.add(bedLight);

  // Sculpted Plush House Slippers (curved rounded sole, cushioned footbed, ribbed quilted hood & fluffy collar!)
  const slipColors = ['#f09e3e', '#f09e3e', '#9c62c4', '#9c62c4', '#4da6e8', '#4da6e8'];
  const slipCoords = [[-4.5, -24, 0.6], [-5.4, -20.8, 0.15], [2.4, -18.2, -0.45], [5.2, -17.5, 0.3], [9.5, -15.5, -0.75], [11.8, -14.2, -0.2]];
  const soleMat = new THREE.MeshStandardMaterial({ color: '#dcd4c8', roughness: 0.88 });
  const fleeceMat = new THREE.MeshPhysicalMaterial({ color: '#f7f1e6', roughness: 0.94, sheen: 0.95 });
  slipCoords.forEach(([sx, sz, ry], idx) => {
    if (!isTrackClear(sx, sz, 3.6)) return;
    const sg = new THREE.Group(); sg.position.set(sx, 0, sz); sg.rotation.y = ry;
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.78, 0.28, 16), soleMat);
    sole.scale.set(1.0, 1.0, 2.05); sole.position.y = 0.14; sole.castShadow = true; sole.receiveShadow = true; sg.add(sole);
    const footbed = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.14, 14), fleeceMat);
    footbed.scale.set(1.0, 1.0, 1.92); footbed.position.y = 0.30; sg.add(footbed);
    const upperMat = new THREE.MeshPhysicalMaterial({ color: slipColors[idx], roughness: 0.90, sheen: 0.92, sheenColor: new THREE.Color('#ffffff') });
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), upperMat);
    hood.scale.set(0.96, 0.88, 1.48); hood.position.set(0, 0.28, 0.42); hood.castShadow = true; sg.add(hood);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.16, 8, 16, Math.PI), fleeceMat);
    collar.position.set(0, 0.34, -0.32); collar.rotation.x = -0.18; sg.add(collar);
    scene.add(sg);
    addContactAO(sx, sz, 2.4, 3.8);
  });

  // =========================================================================
  // 5. ROOM 3 — DINING ROOM (Beveled Round Table, Slatted Chairs w/ Foot Pads, Credenzas)
  // =========================================================================
  addPlant(27, -41, 0.95);
  addPlant(67, -41, 0.95);

  const dinRug = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 11.5, 0.09, 44),
    new THREE.MeshPhysicalMaterial({ color: '#d8b464', roughness: 0.92, sheen: 0.85, bumpMap: bedTex.bumpMap, bumpScale: 0.04 })
  );
  dinRug.position.set(49, 0.045, -21); dinRug.receiveShadow = true; scene.add(dinRug);

  // Giant Round Wooden Dining Table with molded edge rim & splayed pedestal base
  const dTop = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.45, 0.68, 40), woodOak);
  dTop.position.set(49, 8.4, -21); dTop.castShadow = true; dTop.receiveShadow = true; scene.add(dTop);
  const dRim = new THREE.Mesh(new THREE.TorusGeometry(7.52, 0.26, 10, 40), woodWalnut);
  dRim.rotation.x = Math.PI / 2; dRim.position.set(49, 8.4, -21); scene.add(dRim);
  const dPed = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.1, 7.6, 20), woodWalnut);
  dPed.position.set(49, 4.4, -21); dPed.castShadow = true; scene.add(dPed);
  const dBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 0.65, 24), woodWalnut);
  dBase.position.set(49, 0.36, -21); dBase.castShadow = true; scene.add(dBase);
  addContactAO(49, -21, 7.6, 7.6);

  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 2.6, 18), new THREE.MeshPhysicalMaterial({ color: '#e6eef2', roughness: 0.15, clearcoat: 1.0 }));
  vase.position.set(49, 10.0, -21); scene.add(vase);
  const blooms = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8, 1), new THREE.MeshStandardMaterial({ color: '#b87cd4', roughness: 0.7 }));
  blooms.position.set(49, 12.0, -21); scene.add(blooms);

  // 4 Detailed Slatted Dining Chairs (vertical backrest stiles + 3 horizontal rails + rubber anti-slip leg pads!)
  const chairSeatMat = new THREE.MeshPhysicalMaterial({ color: '#c48e56', roughness: 0.45, clearcoat: 0.2 });
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const cx = 49 + Math.cos(a) * 8.6, cz = -21 + Math.sin(a) * 8.6;
    const cg = new THREE.Group(); cg.position.set(cx, 0, cz); cg.rotation.y = -a + Math.PI / 2;
    // Beveled seat + soft seat cushion + under-seat apron
    const seat = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.40, 4.2), chairSeatMat);
    seat.position.y = 5.0; seat.castShadow = true; seat.receiveShadow = true; cg.add(seat);
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.34, 3.75), new THREE.MeshPhysicalMaterial({ color: '#e6d8be', roughness: 0.88, sheen: 0.75 }));
    cushion.position.y = 5.34; cg.add(cushion);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 3.6), woodWalnut);
    apron.position.y = 4.62; cg.add(apron);
    // Open-slat backrest: 2 sturdy side stiles + 3 horizontal backrest bars (eliminates flat wooden slab!)
    for (const sx of [-1.85, 1.85]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.4, 0.40), woodWalnut);
      stile.position.set(sx, 7.8, 1.9); stile.castShadow = true; cg.add(stile);
    }
    for (const sy of [6.4, 8.0, 9.75]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(3.6, sy > 9 ? 0.95 : 0.65, 0.28), chairSeatMat);
      slat.position.set(0, sy, 1.9); slat.castShadow = true; cg.add(slat);
    }
    // 4 tapered legs + cross stretchers + black rubber anti-slip foot pads!
    for (const [lx, lz] of [[-1.65, -1.65], [1.65, -1.65], [-1.65, 1.65], [1.65, 1.65]]) {
      const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 4.85, 10), woodWalnut);
      cl.position.set(lx, 2.52, lz); cl.castShadow = true; cg.add(cl);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.21, 0.16, 10), rubberPadMat);
      pad.position.set(lx, 0.08, lz); cg.add(pad);
      addContactAO(cx + lx * Math.cos(cg.rotation.y) + lz * Math.sin(cg.rotation.y), cz - lx * Math.sin(cg.rotation.y) + lz * Math.cos(cg.rotation.y), 0.85, 0.85);
    }
    scene.add(cg);
    addContactAO(cx, cz, 4.8, 4.8);
    addBoxCollider(cx, cz, 4.0, 4.0, 9, 'dining_chair');
  }
  addCircleCollider(49, -21, 3.2, 10, 'dining_table_base');

  // Dining Room Credenzas with cabinet doors & brass bar pulls
  const addCredenza = (x, z, w, d, faceAxis) => {
    const cg = new THREE.Group(); cg.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 4.6, d), woodWalnut);
    body.position.y = 2.8; body.castShadow = true; body.receiveShadow = true; cg.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.35, d + 0.35), woodOak);
    top.position.y = 5.25; cg.add(top);
    const nDoors = 3;
    for (let i = 0; i < nDoors; i++) {
      const off = ((i + 0.5) / nDoors - 0.5) * (faceAxis === 'x' ? d - 0.8 : w - 0.8);
      if (faceAxis === 'x') {
        const dr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.8, (d - 1.2) / nDoors - 0.25), woodOak);
        dr.position.set(w * 0.5 + 0.04, 2.8, off); cg.add(dr);
        const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 8), brassMat);
        hnd.position.set(w * 0.5 + 0.20, 3.1, off + 0.55); cg.add(hnd);
      } else {
        const dr = new THREE.Mesh(new THREE.BoxGeometry((w - 1.2) / nDoors - 0.25, 3.8, 0.14), woodOak);
        dr.position.set(off, 2.8, -d * 0.5 - 0.04); cg.add(dr);
        const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 8), brassMat);
        hnd.position.set(off + 0.55, 3.1, -d * 0.5 - 0.20); cg.add(hnd);
      }
    }
    scene.add(cg);
    addContactAO(x, z, w + 1.4, d + 1.4);
    addBoxCollider(x, z, w + 0.3, d + 0.3, 6, 'dining_credenza');
  };
  addCredenza(24.5, -24.0, 3.2, 12.0, 'x');
  addCredenza(48.0, -1.2, 14.0, 3.2, 'z');

  // =========================================================================
  // 6. ROOM 4 — KITCHEN (3-Layer Hardcover Cookbooks, 3D Shaker Island & Cabinets, Cereal Box + 110 O-Rings, Spice Jars!)
  // =========================================================================
  const steelTex = createBrushedSteelTextures(maxAniso);
  const steelMat = new THREE.MeshPhysicalMaterial({
    color: '#b8c3ce', metalness: 0.92, roughness: 0.26,
    roughnessMap: steelTex.roughnessMap, bumpMap: steelTex.bumpMap, bumpScale: 0.020,
    clearcoat: 0.35, envMapIntensity: 1.48,
  });
  const shakerCabMat = new THREE.MeshPhysicalMaterial({ color: '#ccd2d8', roughness: 0.36, clearcoat: 0.28 });
  const shakerRecessMat = new THREE.MeshPhysicalMaterial({ color: '#aeb6bf', roughness: 0.42, clearcoat: 0.22 });
  const shakerGrooveMat = new THREE.MeshStandardMaterial({ color: '#616872', roughness: 0.68 });
  const islandSideMat = new THREE.MeshPhysicalMaterial({ color: '#a5adb6', roughness: 0.32, metalness: 0.10, clearcoat: 0.40 });
  const islandRecessMat = new THREE.MeshPhysicalMaterial({ color: '#8b949e', roughness: 0.38, metalness: 0.10, clearcoat: 0.30 });
  const graniteMat = new THREE.MeshPhysicalMaterial({ color: '#1e2228', roughness: 0.16, clearcoat: 0.88 });

  // HERO PROP 1: 3-LAYER HARDCOVER COOKBOOKS (positioned cleanly under Upper Ramp z=38, 2m+ clear of lower underpass!)
  const bookSpecs = [
    { title: 'BAKING',   bg: '#523432', sp: '#3e2422', x: 29.8, z: 39.4, y: 0.36, w: 10.8, h: 0.72, d: 6.4, ry: 0.08 },
    { title: 'KITCHEN',  bg: '#344c62', sp: '#25394c', x: 29.5, z: 39.2, y: 1.06, w: 10.2, h: 0.68, d: 6.1, ry: -0.05 },
    { title: 'COOKBOOK', bg: '#6b6d4e', sp: '#54563b', x: 29.0, z: 39.0, y: 1.73, w: 9.8,  h: 0.66, d: 6.0, ry: 0.04 },
    { title: 'RECIPES',  bg: '#5c4234', sp: '#463024', x: 36.2, z: 39.6, y: 0.36, w: 6.8,  h: 0.72, d: 5.8, ry: -0.06 },
  ];
  for (const bs of bookSpecs) {
    const bt = createCookbookTextures(bs.title, bs.bg, bs.sp, maxAniso);
    const covM = new THREE.MeshStandardMaterial({ map: bt.coverMap, roughness: 0.68 });
    const pagM = new THREE.MeshStandardMaterial({ map: bt.pageMap, bumpMap: bt.pageBumpMap, bumpScale: 0.06, roughness: 0.86 });
    const spnM = new THREE.MeshStandardMaterial({ map: bt.spineMap, roughness: 0.56, metalness: 0.15 });
    const bg = new THREE.Group();
    bg.position.set(bs.x, bs.y, bs.z);
    bg.rotation.y = bs.ry;
    const coverT = 0.085;
    // Top & bottom overhanging hardcover boards
    const topB = new THREE.Mesh(new THREE.BoxGeometry(bs.w, coverT, bs.d), covM);
    topB.position.y = bs.h * 0.5 - coverT * 0.5; topB.castShadow = true; topB.receiveShadow = true; bg.add(topB);
    const botB = new THREE.Mesh(new THREE.BoxGeometry(bs.w, coverT, bs.d), covM);
    botB.position.y = -bs.h * 0.5 + coverT * 0.5; botB.castShadow = true; botB.receiveShadow = true; bg.add(botB);
    // Slightly inset striated page block so cover boards visibly overhang like a real hardcover!
    const pages = new THREE.Mesh(new THREE.BoxGeometry(bs.w - 0.34, bs.h - coverT * 1.9, bs.d - 0.34), pagM);
    pages.position.x = 0.10; pages.castShadow = true; pages.receiveShadow = true; bg.add(pages);
    // Rounded spine rib on -X edge with gold-foil title!
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.24, bs.h, bs.d), spnM);
    spine.position.x = -bs.w * 0.5 + 0.11; spine.castShadow = true; bg.add(spine);
    scene.add(bg);
  }
  addContactAO(29.4, 39.3, 11.4, 7.0);
  addContactAO(36.2, 39.6, 7.4, 6.4);

  // HERO PROP 2: 3D SHAKER-PANELED KITCHEN ISLAND CABINET COLUMN (Compact 7.0x7.0 footprint for wide spiral clearance + SOLID COLLIDER!)
  const islGrp = new THREE.Group(); islGrp.position.set(23.2, 0, 22.0); islGrp.scale.set(0.80, 1.0, 0.80);
  const islKick = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.95, 8.1), steelMat);
  islKick.position.y = 0.475; islGrp.add(islKick);
  const islBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 11.1, 8.5), islandRecessMat);
  islBody.position.y = 6.5; islBody.castShadow = true; islBody.receiveShadow = true; islGrp.add(islBody);
  // 3D Raised Shaker Cabinet Frames + Brushed Chrome Drawer Handles on all 4 sides!
  const shakerFrameGeos = [];
  const shakerHandleGeos = [];
  const addShakerPanelFace = (rotY) => {
    const m = new THREE.Matrix4().makeRotationY(rotY);
    const pushBox = (w, h, d, lx, ly, lz, target) => {
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(lx, ly, lz);
      g.applyMatrix4(m);
      target.push(g);
    };
    const zFace = 4.30;
    // Outer vertical stiles & 4 horizontal drawer divider rails
    pushBox(0.55, 11.1, 0.16, -3.98, 6.5, zFace, shakerFrameGeos);
    pushBox(0.55, 11.1, 0.16,  3.98, 6.5, zFace, shakerFrameGeos);
    pushBox(0.24, 11.1, 0.16,  0.0,  6.5, zFace, shakerFrameGeos);
    for (const ry of [1.22, 4.2, 7.2, 10.1, 11.82]) {
      pushBox(8.52, 0.42, 0.16, 0, ry, zFace, shakerFrameGeos);
    }
    // Chrome D-pull handles on every drawer & cabinet door!
    for (const hy of [2.7, 5.7, 8.65, 10.95]) {
      for (const hx of [-2.0, 2.0]) {
        pushBox(1.55, 0.14, 0.14, hx, hy, zFace + 0.24, shakerHandleGeos);
        pushBox(0.14, 0.14, 0.26, hx - 0.65, hy, zFace + 0.12, shakerHandleGeos);
        pushBox(0.14, 0.14, 0.26, hx + 0.65, hy, zFace + 0.12, shakerHandleGeos);
      }
    }
  };
  for (let s = 0; s < 4; s++) addShakerPanelFace(s * Math.PI * 0.5);
  const islShakerMesh = new THREE.Mesh(mergeSafe(shakerFrameGeos), islandSideMat);
  islShakerMesh.castShadow = true; islShakerMesh.receiveShadow = true; islGrp.add(islShakerMesh);
  const islHandlesMesh = new THREE.Mesh(mergeSafe(shakerHandleGeos), chromeMat);
  islGrp.add(islHandlesMesh);

  // Beveled dark granite countertop overhang
  const islTop = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.72, 9.4), graniteMat);
  islTop.position.y = 12.42; islTop.castShadow = true; islGrp.add(islTop);
  const islTopLip = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.18, 9.1), steelMat);
  islTopLip.position.y = 12.0; islGrp.add(islTopLip);
  const cutBoard = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 2.2), woodOak);
  cutBoard.position.set(-1.5, 12.92, 0.8); islGrp.add(cutBoard);
  const greenBowl = new THREE.Mesh(new THREE.SphereGeometry(1.2, 18, 12, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.6), new THREE.MeshPhysicalMaterial({ color: '#4ca23a', roughness: 0.22, clearcoat: 0.85 }));
  greenBowl.position.set(1.8, 13.35, -0.8); islGrp.add(greenBowl);
  scene.add(islGrp);
  addContactAO(23.2, 22.0, 9.0, 9.0);
  addBoxCollider(23.2, 22.0, 6.4, 6.4, 14, 'kitchen_island_cabinet');

  // HERO PROP 3: CRINKLED CEREAL BAG + OVERTURNED CEREAL BOX + 110 GOLDEN O-RINGS!
  const bagGeo = new THREE.BoxGeometry(5.2, 1.75, 3.7, 10, 4, 8);
  const bPos = bagGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const px = bPos.getX(i), py = bPos.getY(i), pz = bPos.getZ(i);
    const puff = Math.cos((px / 2.6) * 1.1) * Math.cos((pz / 1.85) * 1.1);
    const crinkle = Math.sin(px * 2.5 + pz * 3.2) * 0.11;
    bPos.setY(i, py * (0.65 + 0.55 * puff) + crinkle);
  }
  bagGeo.computeVertexNormals();
  const bagTex = createCerealBagTexture(maxAniso);
  const bagMat = new THREE.MeshPhysicalMaterial({ map: bagTex, roughness: 0.36, clearcoat: 0.42, metalness: 0.08 });
  const bagMesh = new THREE.Mesh(bagGeo, bagMat);
  bagMesh.position.set(21.4, 0.88, 39.2); bagMesh.rotation.set(0.06, -0.38, -0.05);
  bagMesh.castShadow = true; bagMesh.receiveShadow = true; scene.add(bagMesh);
  addContactAO(21.4, 39.2, 6.8, 5.2);

  // Overturned cardboard Cereal Box resting beside the bag
  const cerealBox = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.5, 6.2), new THREE.MeshStandardMaterial({ map: bagTex, roughness: 0.65 }));
  cerealBox.position.set(16.6, 0.75, 42.0); cerealBox.rotation.y = 0.42;
  cerealBox.castShadow = true; cerealBox.receiveShadow = true; scene.add(cerealBox);
  addContactAO(16.6, 42.0, 5.8, 7.2);

  // 110 Spilled Golden Toasted Cereal O-Rings (1 InstancedMesh!)
  const oGeo = new THREE.TorusGeometry(0.28, 0.11, 10, 16);
  oGeo.rotateX(Math.PI / 2);
  const oMat = new THREE.MeshStandardMaterial({ color: '#d8a14c', roughness: 0.76 });
  const oInst = new THREE.InstancedMesh(oGeo, oMat, 110);
  oInst.receiveShadow = true;
  for (let i = 0; i < 110; i++) {
    const a = (i * 2.399) % 6.28;
    const rad = 0.6 + (i % 14) * 0.46;
    let ox = 24.4 + Math.cos(a) * rad + (i % 5 === 0 ? -3.2 : 0);
    let oz = 39.6 + Math.sin(a) * rad * 0.72;
    if (!isTrackClear(ox, oz, 3.3)) { ox = 20.8 + (rand() - 0.5) * 6.5; oz = 42.2 + (rand() - 0.5) * 3.0; }
    dummy.position.set(ox, 0.12, oz);
    dummy.rotation.set((i % 3) * 0.14, a, (i % 4) * 0.08);
    dummy.scale.setScalar(0.80 + (i % 4) * 0.09);
    dummy.updateMatrix();
    oInst.setMatrixAt(i, dummy.matrix);
  }
  oInst.instanceMatrix.needsUpdate = true;
  scene.add(oInst);

  // HERO PROP 4: BRUSHED STAINLESS FRIDGE + TRASH CAN + 3D SHAKER CABINETS (Screenshot 3 background!)
  const trash = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.95, 7.8, 24), steelMat);
  trash.position.set(5.0, 3.9, 9.2); trash.castShadow = true; trash.receiveShadow = true; scene.add(trash);
  const trashLid = new THREE.Mesh(new THREE.CylinderGeometry(2.18, 2.18, 0.48, 24), graniteMat);
  trashLid.position.set(5.0, 8.0, 9.2); scene.add(trashLid);
  const trashPedal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.55), graniteMat);
  trashPedal.position.set(5.0, 0.22, 11.2); scene.add(trashPedal);
  addContactAO(5.0, 9.2, 5.4, 5.4);
  addCircleCollider(5.0, 9.2, 2.2, 9, 'trash_can');

  const fridge = new THREE.Mesh(new THREE.BoxGeometry(8.8, 21.0, 6.8), steelMat);
  fridge.position.set(10.6, 10.5, 6.4); fridge.castShadow = true; fridge.receiveShadow = true; scene.add(fridge);
  const frSeamV = new THREE.Mesh(new THREE.BoxGeometry(0.10, 14.5, 0.12), graniteMat);
  frSeamV.position.set(10.6, 13.5, 9.82); scene.add(frSeamV);
  const frSeamH = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.14, 0.12), graniteMat);
  frSeamH.position.set(10.6, 6.5, 9.82); scene.add(frSeamH);
  const frDisp = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.2, 0.18), graniteMat);
  frDisp.position.set(8.4, 13.6, 9.80); scene.add(frDisp);
  for (const hx of [9.8, 11.4]) {
    const fh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 6.2, 12), chromeMat);
    fh.position.set(hx, 13.2, 10.14); scene.add(fh);
  }
  const frBotH = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.2, 12), chromeMat);
  frBotH.rotation.z = Math.PI / 2; frBotH.position.set(10.6, 5.6, 10.14); scene.add(frBotH);
  addContactAO(10.6, 6.4, 10.6, 8.4);
  addBoxCollider(10.6, 6.4, 9.0, 7.0, 22, 'fridge');

  // 3D Framed Shaker Base + Upper Wall Cabinets with Recessed Panels, Drawer Seams & Chrome Bar Pulls!
  const kKick = new THREE.Mesh(new THREE.BoxGeometry(29.6, 0.9, 4.8), graniteMat);
  kKick.position.set(39.0, 0.45, 5.4); scene.add(kKick);
  const kCab = new THREE.Mesh(new THREE.BoxGeometry(30.0, 8.7, 5.2), shakerRecessMat);
  kCab.position.set(39.0, 5.25, 5.6); kCab.castShadow = true; kCab.receiveShadow = true; scene.add(kCab);
  const kCtr = new THREE.Mesh(new THREE.BoxGeometry(30.6, 0.65, 5.8), graniteMat);
  kCtr.position.set(39.0, 9.85, 5.65); kCtr.castShadow = true; scene.add(kCtr);
  const kUpper = new THREE.Mesh(new THREE.BoxGeometry(30.0, 7.6, 3.8), shakerRecessMat);
  kUpper.position.set(39.0, 19.2, 4.9); kUpper.castShadow = true; scene.add(kUpper);

  const cabTrimGeos = [];
  const cabPullGeos = [];
  for (let i = 0; i < 6; i++) {
    const cx = 26.5 + i * 5.0;
    // Top drawer frame + lower recessed Shaker door frame (4 rails around recessed center!)
    addBoxToList(cabTrimGeos, 4.65, 1.85, 0.16, cx, 8.35, 8.26);
    addBoxToList(cabTrimGeos, 4.65, 0.48, 0.16, cx, 7.05, 8.26);
    addBoxToList(cabTrimGeos, 4.65, 0.48, 0.16, cx, 1.35, 8.26);
    addBoxToList(cabTrimGeos, 0.48, 6.18, 0.16, cx - 2.08, 4.20, 8.26);
    addBoxToList(cabTrimGeos, 0.48, 6.18, 0.16, cx + 2.08, 4.20, 8.26);
    // Horizontal chrome drawer pull + vertical door pull
    addBoxToList(cabPullGeos, 1.65, 0.14, 0.24, cx, 8.35, 8.46);
    addBoxToList(cabPullGeos, 0.14, 1.95, 0.24, cx + 1.55, 5.65, 8.46);
    // Upper cabinet Shaker frame + pull
    addBoxToList(cabTrimGeos, 4.65, 0.45, 0.16, cx, 22.65, 6.86);
    addBoxToList(cabTrimGeos, 4.65, 0.45, 0.16, cx, 15.75, 6.86);
    addBoxToList(cabTrimGeos, 0.45, 7.35, 0.16, cx - 2.08, 19.20, 6.86);
    addBoxToList(cabTrimGeos, 0.45, 7.35, 0.16, cx + 2.08, 19.20, 6.86);
    addBoxToList(cabPullGeos, 0.14, 1.65, 0.22, cx + 1.55, 16.95, 7.04);
  }
  const cabTrimMesh = new THREE.Mesh(mergeSafe(cabTrimGeos), shakerCabMat);
  cabTrimMesh.receiveShadow = true; scene.add(cabTrimMesh);
  scene.add(new THREE.Mesh(mergeSafe(cabPullGeos), chromeMat));

  const ledMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffefd2', emissiveIntensity: 1.55 });
  const kLed = new THREE.Mesh(new THREE.BoxGeometry(28.5, 0.22, 0.22), ledMat);
  kLed.position.set(39.0, 15.3, 6.2); scene.add(kLed);
  addContactAO(39.0, 5.6, 31.6, 7.0);
  addBoxCollider(39.0, 4.6, 30.2, 4.4, 12, 'kitchen_cabinets');

  // Breakfast Bar Table Leg + Floor Flange Ring
  const barLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 11.2, 20), steelMat);
  barLeg.position.set(12.2, 5.6, 37.2); barLeg.castShadow = true; scene.add(barLeg);
  const barFlange = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 0.28, 20), steelMat);
  barFlange.position.set(12.2, 0.14, 37.2); scene.add(barFlange);
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.85, 6.8), woodOak);
  barTop.position.set(10.5, 11.6, 37.2); barTop.castShadow = true; scene.add(barTop);
  addContactAO(12.2, 37.2, 3.6, 3.6);
  addCircleCollider(12.2, 37.2, 1.35, 12, 'bar_leg');

  // 5 Giant Glass Spice Jars in Kitchen & Dining Corners (zero transmission -> crisp gloss + 2x mobile FPS!)
  const jarGlassMat = new THREE.MeshPhysicalMaterial({ color: '#f2f8ff', roughness: 0.05, transparent: true, opacity: 0.44, clearcoat: 1.0, envMapIntensity: 2.1 });
  const spiceSpecs = [
    { x: 48.0, z: 24.5, title: 'PAPRIKA',  fill: '#b8321c', band: '#a22a16' },
    { x: 45.2, z: 26.8, title: 'SEA SALT', fill: '#eef2f5', band: '#2c6896' },
    { x: 50.6, z: 26.2, title: 'PEPPER',   fill: '#2b2420', band: '#2e2926' },
    { x: 35.5, z: 43.2, title: 'OREGANO',  fill: '#4c6e34', band: '#3c5c28' },
    { x: 42.5, z: -3.2, title: 'CURRY',    fill: '#d4901c', band: '#b87612' },
  ];
  for (const sp of spiceSpecs) {
    if (!isTrackClear(sp.x, sp.z, 3.8)) continue;
    const jg = new THREE.Group(); jg.position.set(sp.x, 0, sp.z); jg.rotation.y = rand() * 6.28;
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 2.35, 16), new THREE.MeshStandardMaterial({ color: sp.fill, roughness: 0.85 }));
    fill.position.y = 1.25; jg.add(fill);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 3.25, 18), jarGlassMat);
    glass.position.y = 1.65; glass.castShadow = true; jg.add(glass);
    const lbl = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.08, 1.55, 18, 1, true),
      new THREE.MeshStandardMaterial({ map: createSpiceLabelTexture(sp.title, sp.band, maxAniso), roughness: 0.55 })
    );
    lbl.position.y = 1.65; jg.add(lbl);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.65, 18), steelMat);
    cap.position.y = 3.55; cap.castShadow = true; jg.add(cap);
    scene.add(jg);
    addContactAO(sp.x, sp.z, 2.8, 2.8);
    addCircleCollider(sp.x, sp.z, 1.15, 5, 'spice_jar');
  }

  // Kitchen Dry/Wet Roughness Contrast Puddles (mirror-wet spilled water patches near Fridge & Island!)
  const waterRippleBump = createWaterRippleBumpTexture(maxAniso);
  const kitchenWetMat = new THREE.MeshPhysicalMaterial({
    color: '#d8f0ff', roughness: 0.02, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.02,
    bumpMap: waterRippleBump, bumpScale: 0.015, transparent: true, opacity: 0.34, envMapIntensity: 2.2,
  });
  for (const [px, pz, sx, sz, ry] of [
    [13.5, 12.2, 4.6, 3.4, 0.3],
    [32.5, 10.5, 5.2, 3.2, -0.5],
    [40.0, 29.0, 4.8, 4.2, 0.8],
  ]) {
    const pMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 20), kitchenWetMat);
    pMesh.rotation.set(-Math.PI / 2, 0, ry);
    pMesh.scale.set(sx, sz, 1);
    pMesh.position.set(px, 0.024, pz);
    scene.add(pMesh);
  }

  // =========================================================================
  // 7. ROOM 5 — BATHROOM (Rippled Reflective Flood, Trailing TP Rolls, Toothpaste Tubes, Cotton Swabs & Droplets!)
  // =========================================================================
  const wShape = new THREE.Shape();
  const wPts = [
    [-58, 16], [-52, 11], [-38, 12], [-26, 17], [-12, 9], [-2, 14],
    [-2, 24], [-14, 29], [-27, 32], [-41, 27], [-50, 36], [-58, 32],
  ];
  wShape.moveTo(wPts[0][0], -wPts[0][1]);
  for (let i = 1; i < wPts.length; i++) {
    const p = wPts[i], prev = wPts[i - 1];
    wShape.quadraticCurveTo((prev[0] + p[0]) * 0.5, -(prev[1] + p[1]) * 0.5, p[0], -p[1]);
  }
  wShape.closePath();
  const waterGeo = new THREE.ShapeGeometry(wShape, 28);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#1896d6', roughness: 0.02, metalness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.02,
    bumpMap: waterRippleBump, bumpScale: 0.024, transparent: true, opacity: 0.80, ior: 1.33, envMapIntensity: 2.15,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0.038; waterMesh.receiveShadow = true; scene.add(waterMesh);

  const porcMat = new THREE.MeshPhysicalMaterial({ color: '#c8d6de', roughness: 0.15, clearcoat: 0.88, clearcoatRoughness: 0.07, envMapIntensity: 1.08 });
  const porcTrimMat = new THREE.MeshStandardMaterial({ color: '#9eb2be', roughness: 0.35 });
  const tub = new THREE.Mesh(new THREE.BoxGeometry(16.0, 5.2, 7.6), porcMat);
  tub.position.set(-31, 2.6, 40.5); tub.castShadow = true; tub.receiveShadow = true; scene.add(tub);
  const tubRim = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.55, 8.1), porcMat);
  tubRim.position.set(-31, 5.35, 40.5); tubRim.castShadow = true; scene.add(tubRim);
  const tubPanel = new THREE.Mesh(new THREE.BoxGeometry(13.8, 3.0, 0.18), porcTrimMat);
  tubPanel.position.set(-31, 2.6, 36.68); scene.add(tubPanel);
  const tubInner = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.5, 5.4), new THREE.MeshPhysicalMaterial({ color: '#38b2da', roughness: 0.04, clearcoat: 1.0, bumpMap: waterRippleBump, bumpScale: 0.015 }));
  tubInner.position.set(-31, 5.45, 40.5); scene.add(tubInner);
  const tubTap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.8, 12), chromeMat);
  tubTap.position.set(-38.0, 6.4, 40.5); scene.add(tubTap);
  addContactAO(-31, 40.5, 17.6, 9.2);
  addBoxCollider(-31, 40.5, 16.4, 8.0, 7, 'bathtub');

  const sink = new THREE.Mesh(new THREE.BoxGeometry(6.2, 6.2, 5.2), porcMat);
  sink.position.set(-16, 3.1, 41.5); sink.castShadow = true; sink.receiveShadow = true; scene.add(sink);
  const sinkBasin = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.5, 0.4, 20), new THREE.MeshStandardMaterial({ color: '#9ab4c0', roughness: 0.25 }));
  sinkBasin.position.set(-16, 6.1, 41.5); scene.add(sinkBasin);
  const sinkTap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.6, 12), chromeMat);
  sinkTap.position.set(-16, 6.8, 43.2); scene.add(sinkTap);
  const toiletTank = new THREE.Mesh(new THREE.BoxGeometry(4.4, 7.2, 2.4), porcMat);
  toiletTank.position.set(-6, 3.6, 43.2); toiletTank.castShadow = true; toiletTank.receiveShadow = true; scene.add(toiletTank);
  const toiletBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.6, 4.0, 20), porcMat);
  toiletBowl.position.set(-6, 2.0, 39.8); toiletBowl.castShadow = true; toiletBowl.receiveShadow = true; scene.add(toiletBowl);
  addContactAO(-16, 41.5, 7.4, 6.4);
  addContactAO(-6, 41.0, 6.0, 7.4);
  addBoxCollider(-16, 41.5, 6.4, 5.4, 8, 'bathroom_sink');
  addBoxCollider(-6, 41.0, 4.6, 6.6, 8, 'toilet');

  const shower = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.4, 7.8), porcMat);
  shower.position.set(-51, 0.7, 7.2); shower.receiveShadow = true; scene.add(shower);

  // 3x-Tall Quilted Embossed Toilet Paper Rolls with Draped Unrolling Paper Tail!
  const tpBump = createToiletPaperTexture(maxAniso);
  const tpPaperMat = new THREE.MeshPhysicalMaterial({ color: '#ece6dc', roughness: 0.86, sheen: 0.65, bumpMap: tpBump, bumpScale: 0.04, side: THREE.DoubleSide });
  const tpCoreMat = new THREE.MeshStandardMaterial({ color: '#8a6442', roughness: 0.9 });
  const addTP = (tx, tz, h = 4.6, r = 1.8, tailDir = 0) => {
    const g = new THREE.Group(); g.position.set(tx, 0, tz); g.rotation.y = tailDir;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), tpPaperMat);
    c.position.y = h * 0.5; c.castShadow = true; c.receiveShadow = true; g.add(c);
    const k = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.34, r * 0.34, h + 0.06, 16), tpCoreMat);
    k.position.y = h * 0.5; g.add(k);
    // Draped unrolled tissue paper sheet trailing naturally onto the floor!
    const shGeo = new THREE.PlaneGeometry(h * 0.94, 4.8, 2, 16);
    const sp = shGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const u = Math.max(0, Math.min(1, (sp.getY(i) + 2.4) / 4.8)); // 0 = attached on roll, 1 = flat on tile floor
      const zOut = r + u * 4.4;
      const yDrape = Math.max(0.05, (1 - Math.pow(u, 0.55)) * h * 0.65 + Math.sin(u * 11) * 0.08 * u);
      sp.setY(i, yDrape);
      sp.setZ(i, zOut);
    }
    shGeo.computeVertexNormals();
    const tail = new THREE.Mesh(shGeo, tpPaperMat);
    tail.receiveShadow = true; g.add(tail);
    scene.add(g);
    addContactAO(tx, tz, r * 2.5, r * 2.5);
    addCircleCollider(tx, tz, r + 0.1, h + 1, 'toilet_paper');
  };
  addTP(-43, 6.2, 4.8, 1.85, 0.25);
  addTP(-38.8, 6.8, 4.3, 1.72, -0.45);
  addTP(-1.4, 39.8, 4.8, 1.75, -1.85);
  addPlant(-4.5, 7.0, 1.0);

  // 2 Giant Squeezed Toothpaste Tubes (flattened crimped tail + striped glossy body + ribbed white cap!)
  const addToothpasteTube = (tx, tz, ry) => {
    const tg = new THREE.Group(); tg.position.set(tx, 0, tz); tg.rotation.y = ry;
    const tubeGeo = new THREE.CylinderGeometry(0.68, 0.92, 5.2, 16, 10);
    const tp = tubeGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const y = tp.getY(i); // -2.6 (tail) to +2.6 (neck)
      const f = (y + 2.6) / 5.2;
      const squeeze = 0.16 + 0.84 * Math.pow(f, 0.65);
      tp.setZ(i, tp.getZ(i) * squeeze);
      tp.setX(i, tp.getX(i) * (1.28 - 0.34 * f));
    }
    tubeGeo.computeVertexNormals();
    tubeGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(tubeGeo, new THREE.MeshPhysicalMaterial({ color: '#e8f4fc', roughness: 0.22, clearcoat: 0.78 }));
    body.position.y = 0.52; body.castShadow = true; tg.add(body);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.78, 2.2), new THREE.MeshPhysicalMaterial({ color: '#1b78d6', roughness: 0.25, clearcoat: 0.7 }));
    stripe.position.set(0, 0.56, 0.3); tg.add(stripe);
    const redStripe = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.22, 2.2), new THREE.MeshStandardMaterial({ color: '#e2362a', roughness: 0.3 }));
    redStripe.position.set(0, 0.82, 0.3); tg.add(redStripe);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.85, 14), trimMat);
    cap.rotation.x = Math.PI / 2; cap.position.set(0, 0.52, 3.0); cap.castShadow = true; tg.add(cap);
    scene.add(tg);
    addContactAO(tx, tz, 2.8, 6.4);
  };
  addToothpasteTube(-26.5, 34.0, 0.65);
  addToothpasteTube(-14.5, 34.8, -0.82);

  // =========================================================================
  // 8. HIGH-DENSITY 1:43 LIVED-IN MICRO CLUTTER (100% InstancedMesh — 60 FPS!)
  // =========================================================================

  // 8A. Crinkled Translucent Masking Tape Strips pinning Hot Wheels track edges across Living, Bedroom & Dining!
  if (trackSamples.length > 0) {
    const tapeTex = createMaskingTapeTextures(maxAniso);
    const tapeMat = new THREE.MeshStandardMaterial({
      map: tapeTex.map, bumpMap: tapeTex.bumpMap, bumpScale: 0.04,
      transparent: true, opacity: 0.78, roughness: 0.82, depthWrite: false,
    });
    const tapeGeo = new THREE.PlaneGeometry(2.6, 0.72);
    tapeGeo.rotateX(-Math.PI / 2);
    const tapePositions = [];
    for (let i = 4; i < trackSamples.length; i += 10) {
      const sp = trackSamples[i];
      if (sp.pos.y > 0.35 || sp.zone.room === 'bathroom' || sp.zone.room === 'kitchen') continue;
      const side = (i % 20 === 4) ? 1 : -1;
      const edgeOff = (sp.halfW || 2.7) + 0.55;
      const tx = sp.pos.x + sp.right.x * side * edgeOff;
      const tz = sp.pos.z + sp.right.z * side * edgeOff;
      const yaw = Math.atan2(sp.tangent.x, sp.tangent.z) + (rand() - 0.5) * 0.28;
      tapePositions.push({ x: tx, z: tz, yaw });
    }
    const tapeInst = new THREE.InstancedMesh(tapeGeo, tapeMat, tapePositions.length);
    tapeInst.receiveShadow = true;
    tapePositions.forEach((tp, idx) => {
      dummy.position.set(tp.x, 0.028, tp.z);
      dummy.rotation.set(0, tp.yaw, 0);
      dummy.scale.set(0.85 + rand() * 0.35, 1, 0.9 + rand() * 0.25);
      dummy.updateMatrix();
      tapeInst.setMatrixAt(idx, dummy.matrix);
    });
    tapeInst.instanceMatrix.needsUpdate = true;
    scene.add(tapeInst);
  }

  // Helper to sample track-safe coordinates in a bounding box [x0,x1] x [z0,z1]
  const pickClearSpot = (x0, x1, z0, z1, margin = 3.7, tries = 18) => {
    for (let t = 0; t < tries; t++) {
      const x = x0 + rand() * (x1 - x0);
      const z = z0 + rand() * (z1 - z0);
      if (isTrackClear(x, z, margin)) return [x, z];
    }
    return null;
  };

  // 8B. 56 Colorful Wooden Toy Blocks (Living & Bedroom) — 1 InstancedMesh + Contact AO!
  const blockGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
  const blockMat = new THREE.MeshStandardMaterial({ map: createToyBlockTexture(maxAniso), roughness: 0.62 });
  const blockPalette = ['#e65540', '#f2b830', '#3d8ee0', '#4eb862', '#a864d4', '#f27c38'].map((h) => new THREE.Color(h));
  const blockSpots = [];
  for (let i = 0; i < 56; i++) {
    const inLiving = i < 28;
    const pt = inLiving ? pickClearSpot(-69, -27, -43, -3, 3.8) : pickClearSpot(-21, 19, -43, -2, 3.8);
    if (pt) blockSpots.push(pt);
  }
  const blockInst = new THREE.InstancedMesh(blockGeo, blockMat, blockSpots.length);
  blockInst.castShadow = !isMobile; blockInst.receiveShadow = true;
  blockSpots.forEach(([x, z], idx) => {
    const sc = 0.72 + rand() * 0.55;
    dummy.position.set(x, 0.575 * sc, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    blockInst.setMatrixAt(idx, dummy.matrix);
    blockInst.setColorAt(idx, blockPalette[idx % blockPalette.length]);
    addContactAO(x, z, 1.75 * sc, 1.75 * sc);
  });
  blockInst.instanceMatrix.needsUpdate = true;
  if (blockInst.instanceColor) blockInst.instanceColor.needsUpdate = true;
  scene.add(blockInst);

  // 8D. 16 Giant Hexagonal Colored Pencils (body + sharpened tip + ferrule + eraser — 1 merged InstancedMesh!)
  const pBody = new THREE.CylinderGeometry(0.22, 0.22, 5.4, 6); pBody.rotateZ(Math.PI / 2);
  const pCone = new THREE.ConeGeometry(0.22, 0.95, 6); pCone.rotateZ(-Math.PI / 2); pCone.translate(3.175, 0, 0);
  const pEnd  = new THREE.CylinderGeometry(0.23, 0.23, 0.62, 10); pEnd.rotateZ(Math.PI / 2); pEnd.translate(-3.0, 0, 0);
  const pencilGeo = mergeSafe([pBody, pCone, pEnd]);
  const pencilMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 });
  const pencilColors = ['#f4c026', '#e2463a', '#3086d8', '#38a85c', '#9858c8', '#f27828'].map((h) => new THREE.Color(h));
  const pencilSpots = [];
  for (let i = 0; i < 16; i++) {
    const pt = i < 9 ? pickClearSpot(-68, -26, -42, -3, 4.2) : pickClearSpot(-21, 19, -42, -3, 4.2);
    if (pt) pencilSpots.push(pt);
  }
  const pencilInst = new THREE.InstancedMesh(pencilGeo, pencilMat, pencilSpots.length);
  pencilInst.castShadow = !isMobile; pencilInst.receiveShadow = true;
  pencilSpots.forEach(([x, z], idx) => {
    const ry = rand() * Math.PI * 2;
    dummy.position.set(x, 0.22, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.setScalar(0.95 + rand() * 0.28);
    dummy.updateMatrix();
    pencilInst.setMatrixAt(idx, dummy.matrix);
    pencilInst.setColorAt(idx, pencilColors[idx % pencilColors.length]);
    addContactAO(x, z, 6.2, 1.1);
  });
  pencilInst.instanceMatrix.needsUpdate = true;
  if (pencilInst.instanceColor) pencilInst.instanceColor.needsUpdate = true;
  scene.add(pencilInst);

  // 8E. 20 Dual-Tone Rubber Erasers + 36 Brushed Silver Metal Paperclips + 44 Gold/Silver Coins (3 InstancedMeshes!)
  const eraserGeo = new THREE.BoxGeometry(1.55, 0.42, 0.78);
  const eraserMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
  const eraserColors = [new THREE.Color('#e86878'), new THREE.Color('#4c88cc'), new THREE.Color('#f2ece4')];
  const eraserSpots = [];
  for (let i = 0; i < 20; i++) {
    const pt = pickClearSpot(-68, 66, -42, -2, 3.5);
    if (pt) eraserSpots.push(pt);
  }
  const eraserInst = new THREE.InstancedMesh(eraserGeo, eraserMat, eraserSpots.length);
  eraserInst.receiveShadow = true;
  eraserSpots.forEach(([x, z], idx) => {
    dummy.position.set(x, 0.21, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.setScalar(0.85 + rand() * 0.35);
    dummy.updateMatrix();
    eraserInst.setMatrixAt(idx, dummy.matrix);
    eraserInst.setColorAt(idx, eraserColors[idx % eraserColors.length]);
    addContactAO(x, z, 2.0, 1.2);
  });
  eraserInst.instanceMatrix.needsUpdate = true;
  if (eraserInst.instanceColor) eraserInst.instanceColor.needsUpdate = true;
  scene.add(eraserInst);

  // Bent metal paperclip curve (TubeGeometry -> 1 InstancedMesh!)
  const clipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.48, 0.04, -0.10), new THREE.Vector3(0.42, 0.04, -0.10),
    new THREE.Vector3(0.56, 0.04, 0.06),   new THREE.Vector3(0.42, 0.04, 0.22),
    new THREE.Vector3(-0.56, 0.04, 0.22),  new THREE.Vector3(-0.68, 0.04, 0.02),
    new THREE.Vector3(-0.56, 0.04, -0.18), new THREE.Vector3(0.28, 0.04, -0.18),
  ]);
  const clipGeo = new THREE.TubeGeometry(clipCurve, 22, 0.036, 6, false);
  const clipSpots = [];
  for (let i = 0; i < 36; i++) {
    const pt = pickClearSpot(-68, 68, -43, -2, 3.3);
    if (pt) clipSpots.push(pt);
  }
  const clipInst = new THREE.InstancedMesh(clipGeo, chromeMat, clipSpots.length);
  clipSpots.forEach(([x, z], idx) => {
    dummy.position.set(x, 0.03, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.setScalar(0.95 + rand() * 0.30);
    dummy.updateMatrix();
    clipInst.setMatrixAt(idx, dummy.matrix);
  });
  clipInst.instanceMatrix.needsUpdate = true;
  scene.add(clipInst);

  // 44 Lost Metallic Gold & Silver Coins (1 InstancedMesh!)
  const coinGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.09, 16);
  const coinMat = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.92, roughness: 0.20 });
  const coinColors = [new THREE.Color('#e2b64c'), new THREE.Color('#d2dae2'), new THREE.Color('#c88246')];
  const coinSpots = [];
  for (let i = 0; i < 44; i++) {
    const pt = pickClearSpot(-68, 68, -43, 42, 3.3);
    if (pt) coinSpots.push(pt);
  }
  const coinInst = new THREE.InstancedMesh(coinGeo, coinMat, coinSpots.length);
  coinSpots.forEach(([x, z], idx) => {
    dummy.position.set(x, 0.055, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.setScalar(0.75 + rand() * 0.45);
    dummy.updateMatrix();
    coinInst.setMatrixAt(idx, dummy.matrix);
    coinInst.setColorAt(idx, coinColors[idx % coinColors.length]);
  });
  coinInst.instanceMatrix.needsUpdate = true;
  if (coinInst.instanceColor) coinInst.instanceColor.needsUpdate = true;
  scene.add(coinInst);

  // 8F. 90 Roasted Coffee Beans in Dining & Kitchen (1 InstancedMesh!)
  const beanGeo = new THREE.SphereGeometry(0.24, 8, 6);
  beanGeo.scale(1.35, 0.65, 0.92);
  const beanMat = new THREE.MeshPhysicalMaterial({ color: '#3b2012', roughness: 0.34, clearcoat: 0.45 });
  const beanSpots = [];
  for (let i = 0; i < 90; i++) {
    const pt = i < 45 ? pickClearSpot(26, 68, -42, -3, 3.3) : pickClearSpot(6, 68, 8, 43, 3.3);
    if (pt) beanSpots.push(pt);
  }
  const beanInst = new THREE.InstancedMesh(beanGeo, beanMat, beanSpots.length);
  beanSpots.forEach(([x, z], idx) => {
    dummy.position.set(x, 0.14, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, (rand() - 0.5) * 0.2);
    dummy.scale.setScalar(0.82 + rand() * 0.42);
    dummy.updateMatrix();
    beanInst.setMatrixAt(idx, dummy.matrix);
  });
  beanInst.instanceMatrix.needsUpdate = true;
  scene.add(beanInst);

  // 8G. 36 Bathroom Cotton Swabs (merged stem + twin cotton tips -> 1 InstancedMesh!)
  const swabStem = new THREE.CylinderGeometry(0.045, 0.045, 2.2, 6); swabStem.rotateZ(Math.PI / 2);
  const swabTipL = new THREE.SphereGeometry(0.14, 8, 6); swabTipL.scale(1.45, 0.9, 0.9); swabTipL.translate(-1.12, 0, 0);
  const swabTipR = new THREE.SphereGeometry(0.14, 8, 6); swabTipR.scale(1.45, 0.9, 0.9); swabTipR.translate(1.12, 0, 0);
  const swabGeo = mergeSafe([swabStem, swabTipL, swabTipR]);
  const swabMat = new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.84 });
  const swabSpots = [];
  for (let i = 0; i < 36; i++) {
    const pt = pickClearSpot(-68, -2, 6, 37, 3.4);
    if (pt) swabSpots.push(pt);
  }
  const swabInst = new THREE.InstancedMesh(swabGeo, swabMat, swabSpots.length);
  swabSpots.forEach(([x, z], idx) => {
    dummy.position.set(x, 0.12, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.setScalar(0.85 + rand() * 0.35);
    dummy.updateMatrix();
    swabInst.setMatrixAt(idx, dummy.matrix);
  });
  swabInst.instanceMatrix.needsUpdate = true;
  scene.add(swabInst);

  // 8H. 120 High-Gloss Individual Bathroom Water Droplets (mirror clearcoat domes on tiles — 1 InstancedMesh!)
  const dropGeo = new THREE.SphereGeometry(0.32, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
  dropGeo.scale(1.0, 0.28, 1.0);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: '#7ce2ff', roughness: 0.02, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.01,
    transparent: true, opacity: 0.72, ior: 1.33, envMapIntensity: 2.35,
  });
  const dropSpots = [];
  for (let i = 0; i < 120; i++) {
    const pt = pickClearSpot(-69, 0, 5, 42, 3.1);
    if (pt) dropSpots.push(pt);
  }
  const dropInst = new THREE.InstancedMesh(dropGeo, dropMat, dropSpots.length);
  dropSpots.forEach(([x, z], idx) => {
    const sc = 0.45 + rand() * 1.45;
    dummy.position.set(x, 0.022, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(sc * (0.85 + rand() * 0.4), sc, sc * (0.85 + rand() * 0.4));
    dummy.updateMatrix();
    dropInst.setMatrixAt(idx, dummy.matrix);
  });
  dropInst.instanceMatrix.needsUpdate = true;
  scene.add(dropInst);

  // =========================================================================
  // 8b. HIGH-PRECISION ARCHITECTURAL STORYTELLING PROPS (Wall Art, Kitchen Appliances, Bathroom Mirror & Towel Rail!)
  // =========================================================================
  const addFramedArt = (x, y, z, w, h, ry, pal) => {
    const fg = new THREE.Group(); fg.position.set(x, y, z); fg.rotation.y = ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h + 0.5, 0.24), woodOak);
    fg.add(frame);
    const ac = document.createElement('canvas'); ac.width = 256; ac.height = 192;
    const actx = ac.getContext('2d');
    actx.fillStyle = pal[0]; actx.fillRect(0, 0, 256, 192);
    actx.fillStyle = pal[1]; actx.beginPath(); actx.arc(92, 86, 54, 0, Math.PI * 2); actx.fill();
    actx.fillStyle = pal[2]; actx.beginPath(); actx.moveTo(0, 192); actx.lineTo(132, 92); actx.lineTo(256, 192); actx.closePath(); actx.fill();
    actx.fillStyle = pal[3]; actx.fillRect(156, 36, 62, 18);
    const artTex = new THREE.CanvasTexture(ac); artTex.colorSpace = THREE.SRGBColorSpace;
    const canvas = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.62 }));
    canvas.position.z = 0.13; fg.add(canvas);
    scene.add(fg);
  };
  addFramedArt(-70.8, 12.2, -16, 7.2, 5.2, Math.PI / 2, ['#f6efe4', '#f16622', '#2f5d62', '#ffd166']);
  addFramedArt(-4, 13.0, -44.8, 7.6, 5.4, 0, ['#eef2f5', '#42a4b6', '#e07a5f', '#3d405b']);
  addFramedArt(49, 13.2, -44.8, 8.2, 5.4, 0, ['#faf3e0', '#d89b44', '#5c7c54', '#b84a39']);
  addFramedArt(70.8, 12.6, -22, 6.8, 5.0, -Math.PI / 2, ['#f4ece6', '#c85a32', '#355070', '#eaac8b']);

  // Kitchen Countertop Appliances: Brushed-Steel Espresso Machine + 2-Slice Toaster (atop Shaker counter y=10.2!)
  const espGrp = new THREE.Group(); espGrp.position.set(31.5, 10.18, 5.8);
  const espBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 2.2), steelMat);
  espBody.position.y = 1.55; espGrp.add(espBody);
  const espTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.28, 2.3), chromeMat);
  espTop.position.y = 3.18; espGrp.add(espTop);
  const espHead = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.40, 0.55, 14), chromeMat);
  espHead.position.set(0, 2.0, 1.15); espGrp.add(espHead);
  const espMug = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.55, 12), new THREE.MeshStandardMaterial({ color: '#f16622', roughness: 0.25 }));
  espMug.position.set(0, 0.52, 1.15); espGrp.add(espMug);
  scene.add(espGrp);

  const toastGrp = new THREE.Group(); toastGrp.position.set(44.5, 10.18, 5.8);
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.55, 1.45), chromeMat);
  tBody.position.y = 0.78; toastGrp.add(tBody);
  for (const tz of [-0.28, 0.28]) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.22), graniteMat);
    slot.position.set(0, 1.56, tz); toastGrp.add(slot);
  }
  scene.add(toastGrp);

  // Bathroom Framed Vanity Mirror + Chrome Towel Bar w/ Folded Pastel Towel above Sink!
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 7.6, 0.26), chromeMat);
  mirrorFrame.position.set(-16, 12.2, 44.8); scene.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 7.0),
    new THREE.MeshPhysicalMaterial({ color: '#d8eef8', metalness: 0.96, roughness: 0.04, clearcoat: 1.0 })
  );
  mirrorGlass.position.set(-16, 12.2, 44.64); mirrorGlass.rotation.y = Math.PI; scene.add(mirrorGlass);
  const towelBar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 4.6, 10), chromeMat);
  towelBar.rotation.z = Math.PI / 2; towelBar.position.set(-24.2, 9.2, 44.5); scene.add(towelBar);
  const towelFold = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.8, 0.45), new THREE.MeshStandardMaterial({ color: '#f4a8b8', roughness: 0.92 }));
  towelFold.position.set(-24.2, 7.5, 44.45); scene.add(towelFold);

  // =========================================================================
  // 9. GROUNDED CONTACT AO SHADOW DISCS (1 SINGLE INSTANCEDMESH!) + SUNLIT DUST MOTES
  // =========================================================================
  const aoGeo = new THREE.PlaneGeometry(1, 1); aoGeo.rotateX(-Math.PI / 2);
  const aoInst = new THREE.InstancedMesh(
    aoGeo,
    new THREE.MeshBasicMaterial({ map: createContactAOTexture(), transparent: true, depthWrite: false, opacity: 0.88 }),
    aoDiscs.length
  );
  aoDiscs.forEach((d, idx) => {
    dummy.position.set(d.x, d.y, d.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(d.sx, 1, d.sz);
    dummy.updateMatrix(); aoInst.setMatrixAt(idx, dummy.matrix);
  });
  aoInst.instanceMatrix.needsUpdate = true;
  scene.add(aoInst);

  // Layered glowing sunlit floating micro dust motes across the apartment
  const moteCount = isMobile ? 260 : 520;
  const motePos = new Float32Array(moteCount * 3);
  const motePh = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3 + 0] = (rand() - 0.5) * 138;
    motePos[i * 3 + 1] = 0.6 + rand() * 13.5;
    motePos[i * 3 + 2] = (rand() - 0.5) * 86;
    motePh[i] = rand() * 6.28;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const mCan = document.createElement('canvas'); mCan.width = mCan.height = 64;
  const mCtx = mCan.getContext('2d');
  const mg = mCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  mg.addColorStop(0, 'rgba(255,252,238,0.92)');
  mg.addColorStop(0.45, 'rgba(255,244,212,0.42)');
  mg.addColorStop(1, 'rgba(255,240,200,0)');
  mCtx.fillStyle = mg; mCtx.fillRect(0, 0, 64, 64);
  const dustMotes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ map: new THREE.CanvasTexture(mCan), size: 0.30, transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  scene.add(dustMotes);

  return {
    colliders,
    updateWorld(dt, timeSec) {
      const pa = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        pa[i * 3 + 0] += Math.sin(timeSec * 0.35 + motePh[i]) * dt * 0.14;
        pa[i * 3 + 1] += Math.cos(timeSec * 0.28 + motePh[i] * 1.3) * dt * 0.07;
      }
      moteGeo.attributes.position.needsUpdate = true;
      // Subtle living shimmer on bathroom & kitchen water ripples
      waterRippleBump.offset.x = (timeSec * 0.015) % 1;
      waterRippleBump.offset.y = (timeSec * 0.010) % 1;
    },
  };
}
