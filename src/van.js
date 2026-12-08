/**
 * LALAMOVE: TOY EXPRESS — Toyota HiAce H200 player vehicle loader.
 * Loads the 75,650-Tri CAD-grade `./assets/models/hiace_cargo_van.glb` with full Gran Turismo 7 PBR maps:
 * - 4K Lalamove Orange HiAce livery (`./assets/textures/lalamove_orange_4k.png`) + clearcoat orange-peel normal
 * - Realistic dark tinted glass (ior: 1.5, showing real 3D CAD cabin seats, dash & steering wheel)
 * - Brushed CNC metal rims (metalness: 0.92), vulcanized tread rubber tires, steel rotors & Lalamove calipers
 * - Automatically re-pivots all 4 CAD wheel nodes (`Wheel_FL/FR/RL/RR`) around their exact tire axle centers
 *   so front wheels genuinely steer (calipers stay non-spinning!) and all 4 wheels smoothly roll!
 * - Mounts LED headlamp projector emitters, real SpotLight + volumetric beams (auto-on in sofa tunnel),
 *   roof luggage rack with bouncy 3D cargo props, ground contact shadow & glowing 3D orange nav arrow!
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  AIRPORT_PLAYER_MODEL, HIACE_BODY_LENGTH, HIACE_WHEEL_RADIUS, VAN_SCALE, VAN_SIZE_MULT,
} from './vehicle_dimensions.js';

export { VAN_SCALE, VAN_SIZE_MULT };
export const WHEEL_RADIUS = HIACE_WHEEL_RADIUS * VAN_SCALE * VAN_SIZE_MULT;

/**
 * Create procedural 3D Toy Cargo Props that drop onto the van's roof luggage rack.
 */
export function createCargoPropMesh(cargoType) {
  const g = new THREE.Group();
  const matMetal = new THREE.MeshStandardMaterial({ color: '#dde3ec', metalness: 0.9, roughness: 0.16 });

  if (cargoType === 'aa_batteries') {
    const matCopper = new THREE.MeshStandardMaterial({ color: '#de7c30', metalness: 0.85, roughness: 0.22 });
    const matBlk = new THREE.MeshStandardMaterial({ color: '#1b1f26', metalness: 0.2, roughness: 0.35 });
    for (const ox of [-0.20, 0.20]) {
      const b = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.60, 20), matBlk);
      body.rotation.x = Math.PI / 2;
      body.castShadow = true;
      b.add(body);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.22, 20), matCopper);
      top.rotation.x = Math.PI / 2;
      top.position.z = 0.23;
      b.add(top);
      const nub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.07, 14), matMetal);
      nub.rotation.x = Math.PI / 2;
      nub.position.z = 0.37;
      b.add(nub);
      b.position.set(ox, 0.16, 0);
      g.add(b);
    }
  } else if (cargoType === 'cupcake') {
    const wrapper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30, 0.22, 0.26, 18),
      new THREE.MeshStandardMaterial({ color: '#f7d86c', roughness: 0.5 })
    );
    wrapper.position.y = 0.13;
    wrapper.castShadow = true;
    g.add(wrapper);
    const frostMat = new THREE.MeshPhysicalMaterial({ color: '#ff7eb3', roughness: 0.25, clearcoat: 0.9 });
    const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 14), frostMat);
    f1.scale.set(1, 0.65, 1); f1.position.y = 0.30; g.add(f1);
    const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 12), frostMat);
    f2.scale.set(1, 0.72, 1); f2.position.y = 0.45; g.add(f2);
    const cherry = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 14, 12),
      new THREE.MeshPhysicalMaterial({ color: '#e61c24', roughness: 0.1, clearcoat: 1.0 })
    );
    cherry.position.y = 0.59; g.add(cherry);
  } else if (cargoType === 'energy_core') {
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.20, 0.54, 18),
      new THREE.MeshStandardMaterial({ color: '#2ef2ff', emissive: '#00d4ff', emissiveIntensity: 1.6, roughness: 0.15 })
    );
    core.position.y = 0.27; g.add(core);
    for (const cy of [0.06, 0.50]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.09, 18), matMetal);
      cap.position.y = cy; cap.castShadow = true; g.add(cap);
    }
  } else if (cargoType === 'milk_carton') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.40, 0.50, 0.40),
      new THREE.MeshPhysicalMaterial({ color: '#f4f8ff', roughness: 0.24, clearcoat: 0.7 })
    );
    box.position.y = 0.25; box.castShadow = true; g.add(box);
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.41, 0.17, 0.41),
      new THREE.MeshStandardMaterial({ color: '#2b88e8', roughness: 0.35 })
    );
    band.position.y = 0.25; g.add(band);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.22, 4),
      new THREE.MeshStandardMaterial({ color: '#2b88e8', roughness: 0.35 })
    );
    roof.rotation.y = Math.PI / 4; roof.position.y = 0.59; g.add(roof);
  } else {
    const matGold = new THREE.MeshStandardMaterial({ color: '#ffc82e', metalness: 0.92, roughness: 0.14, emissive: '#663c00', emissiveIntensity: 0.2 });
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.13, 16), new THREE.MeshStandardMaterial({ color: '#2a1d15', roughness: 0.4 }));
    ped.position.y = 0.065; g.add(ped);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 0.22, 14), matGold);
    stem.position.y = 0.22; g.add(stem);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.10, 0.32, 18), matGold);
    cup.position.y = 0.47; cup.castShadow = true; g.add(cup);
  }
  return g;
}

function createContactShadowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(8, 6, 4, 0.86)');
  g.addColorStop(0.45, 'rgba(12, 8, 5, 0.56)');
  g.addColorStop(0.76, 'rgba(14, 10, 6, 0.22)');
  g.addColorStop(1, 'rgba(18, 10, 4, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createTaillightReflectorTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9a0810'; ctx.fillRect(0, 0, 128, 256);
  // Horizontal Fresnel prism reflector ribs + bright red brake cluster + crystal white reverse bar
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(255,95,85,0.45)' : 'rgba(65,0,4,0.45)';
    ctx.fillRect(0, y, 128, 3);
  }
  for (let x = 0; x < 128; x += 12) {
    ctx.fillStyle = 'rgba(255,210,195,0.16)';
    ctx.fillRect(x, 0, 2, 256);
  }
  // White crystal reverse lamp band + amber turn indicator band in lower chamber
  ctx.fillStyle = '#f2f7ff'; ctx.fillRect(10, 148, 108, 36);
  ctx.fillStyle = '#ff9818'; ctx.fillRect(10, 186, 108, 26);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLicensePlateTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f4f6f8'; ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#1b1f26'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#F16622'; ctx.fillRect(8, 8, 240, 16);
  ctx.fillStyle = '#14171c';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('LALA 143', 128, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Load the HiAce body and attach the wheels to the steering and spin pivots.
 */
export async function createLalamoveVan(maxAniso = 8, { fullScale = false, unitsPerMetre = 1 } = {}) {
  const root = new THREE.Group();
  root.name = 'Lalamove_CAD_HiAce_Van';

  // Soft Ground Contact Shadow beneath the van
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 4.95),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTex(),
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.022;
  root.add(contactShadow);

  // Chassis group (tilts, pitches & bounces independently of wheels!)
  const chassis = new THREE.Group();
  root.add(chassis);
  root.scale.setScalar(fullScale ? 1 : VAN_SIZE_MULT);

  // --- LOAD AUTOMOTIVE 4K PBR TEXTURES (From `./assets/textures/`) ---
  const texLoader = new THREE.TextureLoader();
  const loadTex = (url, { srgb = false, repeat = null, flipY = true } = {}) => {
    if (fullScale) return null;
    const t = texLoader.load(url);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = flipY;
    t.anisotropy = maxAniso;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
  };

  const liveryOrangeTex = loadTex('./assets/textures/lalamove_orange_4k.png', { srgb: true, flipY: false });
  const paintWearTex = loadTex('./assets/textures/paint_wear_roughness_2k.webp', { flipY: false });
  const orangePeelTex = loadTex('./assets/textures/paint_orangepeel_normal_1k.webp', { repeat: [18, 18] });

  const tireAlbTex = loadTex('./assets/textures/tire_albedo_2k.webp', { srgb: true });
  const tireNormTex = loadTex('./assets/textures/tire_normal_2k.webp');
  const tireBumpTex = loadTex('./assets/textures/tire_bump_2k.webp');
  const tireRghTex = loadTex('./assets/textures/tire_roughness_2k.webp');

  const rimBrushNorm = loadTex('./assets/textures/rim_brushed_normal_1k.webp');
  const rimBrushRgh = loadTex('./assets/textures/rim_brushed_roughness_1k.webp');
  const absBumpTex = loadTex('./assets/textures/abs_plastic_bump_1k.webp', { repeat: [10, 10] });

  // --- DEDICATED GRAN TURISMO 7 AUTOMOTIVE PBR MATERIALS (60 FPS Single-Pass Tuned!) ---
  const matBodyPaint = new THREE.MeshPhysicalMaterial({
    name: 'Car_Body_Paint',
    map: liveryOrangeTex,
    color: '#ffffff',
    metalness: 0.12,
    roughness: 0.17,
    roughnessMap: paintWearTex,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    clearcoatNormalMap: orangePeelTex,
    clearcoatNormalScale: new THREE.Vector2(0.025, 0.025),
    ior: 1.5,
    envMapIntensity: 1.45,
  });

  // High-gloss translucent dark tinted glass (single-pass alpha so 60 FPS stays locked while showing real CAD interior!)
  const matWindowGlass = new THREE.MeshPhysicalMaterial({
    name: 'Window_Glass',
    color: '#182632',
    metalness: 0.08,
    roughness: 0.035,
    transparent: true,
    opacity: 0.58,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    ior: 1.5,
    envMapIntensity: 1.85,
    side: THREE.DoubleSide,
  });

  const matBlackPlastic = new THREE.MeshStandardMaterial({
    name: 'Black_Plastic_Bumper',
    color: '#181c22',
    metalness: 0.05,
    roughness: 0.60,
    bumpMap: absBumpTex,
    bumpScale: 0.004,
    envMapIntensity: 0.90,
  });

  const matInteriorFabric = new THREE.MeshStandardMaterial({
    name: 'Interior_Cabin_Upholstery',
    color: '#343c48',
    metalness: 0.0,
    roughness: 0.88,
    envMapIntensity: 0.75,
  });

  const matBrushedRim = new THREE.MeshPhysicalMaterial({
    name: 'Chrome_Metal_Rim_Brushed',
    color: '#dfe5ee',
    metalness: 0.92,
    roughness: 0.24,
    roughnessMap: rimBrushRgh,
    normalMap: rimBrushNorm,
    normalScale: new THREE.Vector2(0.20, 0.20),
    clearcoat: 0.45,
    envMapIntensity: 1.55,
  });

  const matMirrorChrome = new THREE.MeshPhysicalMaterial({
    name: 'Chrome_Metal_Polished',
    color: '#eef3f9',
    metalness: 0.98,
    roughness: 0.06,
    envMapIntensity: 1.7,
  });

  const matRubberTire = new THREE.MeshPhysicalMaterial({
    name: 'Rubber_Tire',
    map: tireAlbTex,
    normalMap: tireNormTex,
    normalScale: new THREE.Vector2(1.2, 1.2),
    bumpMap: tireBumpTex,
    bumpScale: 0.008,
    roughnessMap: tireRghTex,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.65,
  });

  const matHeadlightGlass = new THREE.MeshPhysicalMaterial({
    name: 'Lamp_Lens_Clear',
    color: '#f2f8ff',
    metalness: 0.05,
    roughness: 0.05,
    transparent: true,
    opacity: 0.52,
    clearcoat: 1.0,
    emissive: '#fff2cc',
    emissiveIntensity: 0.25,
    envMapIntensity: 2.0,
    side: THREE.DoubleSide,
  });

  const tailReflectorTex = createTaillightReflectorTex();
  const matTaillightRed = new THREE.MeshPhysicalMaterial({
    name: 'Lamp_Lens_Red',
    map: tailReflectorTex,
    bumpMap: tailReflectorTex,
    bumpScale: 0.015,
    color: '#e81622',
    metalness: 0.06,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    emissive: '#ff1822',
    emissiveIntensity: 0.85,
    envMapIntensity: 1.9,
    side: THREE.DoubleSide,
  });

  const matBrakeRotor = new THREE.MeshStandardMaterial({
    name: 'Brake_Rotor_Steel',
    color: '#a4acb6',
    metalness: 0.90,
    roughness: 0.30,
    normalMap: rimBrushNorm,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: 1.35,
  });

  const matBrakeCaliper = new THREE.MeshPhysicalMaterial({
    name: 'Brake_Caliper_Metal',
    color: '#F16622',
    metalness: 0.68,
    roughness: 0.24,
    clearcoat: 0.95,
    envMapIntensity: 1.45,
  });

  // Load the branded model before separating wheels from the sprung chassis.
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(fullScale
    ? './assets/models/' + AIRPORT_PLAYER_MODEL
    : './assets/models/hiace_cargo_van.glb');
  const vanModel = gltf.scene;
  // The ghost keeps the original hierarchy and the full set of wheels.
  const ghostTemplate = vanModel.clone(true);
  const rearLenses = new Set();

  // Apply exact automotive PBR materials across all 9 material slots!
  vanModel.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    if (fullScale) {
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      obj.castShadow = materials.some(material => !material.transparent);
      for (const material of materials) {
        if (material.name === 'Tail lamp red prismatic acrylic') {
          material.emissive.set('#ff2430');
          material.emissiveIntensity = 0.06;
          rearLenses.add(material);
        }
        for (const texture of [material.map, material.normalMap, material.roughnessMap, material.clearcoatNormalMap]) {
          if (texture) texture.anisotropy = maxAniso;
        }
      }
      return;
    }
    const mName = obj.material?.name || '';
    const parentName = obj.parent?.name || obj.name || '';

    if (mName === 'Car_Body_Paint') obj.material = matBodyPaint;
    else if (mName === 'Window_Glass') obj.material = matWindowGlass;
    else if (mName === 'Black_Plastic_Bumper') {
      obj.material = parentName.includes('Interior') ? matInteriorFabric : matBlackPlastic;
    } else if (mName === 'Chrome_Metal_Rim') {
      obj.material = parentName.includes('Wheel') ? matBrushedRim : matMirrorChrome;
    } else if (mName === 'Rubber_Tire') obj.material = matRubberTire;
    else if (mName === 'Lamp_Lens_Clear') obj.material = matHeadlightGlass;
    else if (mName === 'Lamp_Lens_Red') obj.material = matTaillightRed;
    else if (mName === 'Brake_Rotor_Steel') obj.material = matBrakeRotor;
    else if (mName === 'Brake_Caliper_Metal') obj.material = matBrakeCaliper;
  });

  // --- DETACH & RE-PIVOT ALL 4 REALISTIC CAD WHEELS FOR TRUE STEERING & SPINNING! ---
  const steerPivots = [];
  const spinMeshes = [];
  const wheelDefs = [
    { name: 'Wheel_FL', steer: true },
    { name: 'Wheel_FR', steer: true },
    { name: 'Wheel_RL', steer: false },
    { name: 'Wheel_RR', steer: false },
  ];

  vanModel.updateMatrixWorld(true);
  for (const wd of wheelDefs) {
    const wNode = vanModel.getObjectByName(wd.name);
    if (!wNode) continue;

    if (fullScale) {
      const steerPivot = new THREE.Group();
      steerPivot.name = `${wd.name}_SteerPivot`;
      wNode.getWorldPosition(steerPivot.position);
      root.add(steerPivot);
      const spinGroup = new THREE.Group();
      spinGroup.name = `${wd.name}_SpinGroup`;
      steerPivot.add(spinGroup);
      spinGroup.attach(wNode);
      if (wd.steer) steerPivots.push(steerPivot);
      spinMeshes.push(spinGroup);
      continue;
    }

    // Find true circular axle center from the Rubber_Tire primitive so caliper asymmetry never causes wobble!
    const box = new THREE.Box3();
    let foundTire = false;
    wNode.traverse((child) => {
      if (child.isMesh && child.material === matRubberTire) {
        child.geometry.computeBoundingBox();
        box.union(child.geometry.boundingBox);
        foundTire = true;
      }
    });
    if (!foundTire) box.setFromObject(wNode);
    const ctr = new THREE.Vector3();
    box.getCenter(ctr);

    // Detach wheel from chassis body so wheels track ground while body pitches & rolls!
    wNode.parent?.remove(wNode);

    const steerPivot = new THREE.Group();
    steerPivot.name = `${wd.name}_SteerPivot`;
    steerPivot.position.set(ctr.x * VAN_SCALE, ctr.y * VAN_SCALE, ctr.z * VAN_SCALE);

    const spinGroup = new THREE.Group();
    spinGroup.name = `${wd.name}_SpinGroup`;
    spinGroup.scale.setScalar(VAN_SCALE);

    const caliperGroup = new THREE.Group();
    caliperGroup.name = `${wd.name}_CaliperGroup`;
    caliperGroup.scale.setScalar(VAN_SCALE);

    // Move children (shifting each mesh by -ctr so axle is at local 0,0,0!)
    const children = wNode.isMesh ? [wNode] : [...wNode.children];
    for (const ch of children) {
      ch.position.sub(ctr);
      if (ch.material === matBrakeCaliper) {
        caliperGroup.add(ch);
      } else {
        spinGroup.add(ch);
      }
    }

    steerPivot.add(caliperGroup);
    steerPivot.add(spinGroup);
    root.add(steerPivot);

    if (wd.steer) steerPivots.push(steerPivot);
    spinMeshes.push(spinGroup);
  }

  // Mount remaining CAD chassis shell into scaled chassis group
  vanModel.scale.setScalar(fullScale ? 1 : VAN_SCALE);
  chassis.add(vanModel);

  // --- REAL AUTOMOTIVE LED PROJECTOR HEADLAMPS + DRL STRIPS (Scaled into CAD Headlight Housings!) ---
  const headEmissiveMeshes = [];
  const drlMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#e8f4ff',
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });
  const fogMat = new THREE.MeshStandardMaterial({
    color: '#fff4de',
    emissive: '#ffdfaa',
    emissiveIntensity: 1.2,
    roughness: 0.1,
  });
  const ledGrp = new THREE.Group();
  ledGrp.scale.setScalar(VAN_SCALE);
  for (const sgn of [-1, 1]) {
    const mainBulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), drlMat);
    mainBulb.position.set(0.590 * sgn, 0.672, 2.205);
    ledGrp.add(mainBulb);
    headEmissiveMeshes.push(mainBulb);

    const drlBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.012), drlMat);
    drlBar.position.set(0.565 * sgn, 0.745, 2.228);
    drlBar.rotation.y = -0.15 * sgn;
    ledGrp.add(drlBar);

    const fogBulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), fogMat);
    fogBulb.position.set(0.635 * sgn, 0.345, 2.240);
    ledGrp.add(fogBulb);
  }

  // --- MACRO CLOSE-UP REAR, SIDE & CABIN DETAILS (100% camera focus area!) ---
  const highBrakeMat = new THREE.MeshStandardMaterial({
    color: '#c20810', emissive: '#ff141a', emissiveIntensity: 0.9, roughness: 0.12,
  });
  const reverseLensMat = new THREE.MeshPhysicalMaterial({
    color: '#eef6ff', emissive: '#d8ecff', emissiveIntensity: 0.35, roughness: 0.06, clearcoat: 1.0,
  });
  // High-mount 3rd LED brake strip above rear window
  const highBrake = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.042, 0.035), highBrakeMat);
  highBrake.position.set(0, 1.76, -2.235);
  ledGrp.add(highBrake);
  // Crisp bi-color white reverse strips flush inside vertical rear taillights
  for (const sgn of [-1, 1]) {
    const revStrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.045), reverseLensMat);
    revStrip.position.set(0.755 * sgn, 0.67, -2.248);
    revStrip.rotation.y = 0.22 * sgn;
    ledGrp.add(revStrip);
  }
  // Sculpted slanted stainless steel exhaust tailpipe + soot-dark inner bore under rear-right bumper
  const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.28, 16), matMirrorChrome);
  exhPipe.rotation.x = Math.PI / 2 + 0.06;
  exhPipe.position.set(0.46, 0.235, -2.27);
  ledGrp.add(exhPipe);
  const exhBore = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 14), matBlackPlastic);
  exhBore.rotation.x = Math.PI / 2 + 0.06;
  exhBore.position.set(0.46, 0.232, -2.39);
  ledGrp.add(exhBore);

  // 3D Chrome License Plate Frame + Crisp `LALA 143` Plate (Rear + Front!)
  const plateTex = createLicensePlateTex();
  const plateMat = new THREE.MeshPhysicalMaterial({ map: plateTex, roughness: 0.26, clearcoat: 0.65 });
  const rearFrame = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.025), matMirrorChrome);
  rearFrame.position.set(0, 0.625, -2.262); ledGrp.add(rearFrame);
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.135, 0.030), plateMat);
  rearPlate.position.set(0, 0.625, -2.266); ledGrp.add(rearPlate);

  const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.022), matMirrorChrome);
  frontFrame.position.set(0, 0.34, 2.342); ledGrp.add(frontFrame);
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.118, 0.028), plateMat);
  frontPlate.position.set(0, 0.34, 2.346); ledGrp.add(frontPlate);

  // Crisp dark sliding-door rail channel + tailgate shutline shadow trim
  for (const sgn of [-1, 1]) {
    const slideRail = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.026, 1.48), matBlackPlastic);
    slideRail.position.set(0.848 * sgn, 0.99, -0.95);
    ledGrp.add(slideRail);
  }
  // Visible Cabin Interior Silhouette through tinted glass: 3-spoke steering wheel, dash pod & gear stick!
  const steerRim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.022, 8, 18), matBlackPlastic);
  steerRim.position.set(-0.38, 1.15, 1.14); steerRim.rotation.x = 0.42; ledGrp.add(steerRim);
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.32, 10), matBlackPlastic);
  steerCol.position.set(-0.38, 1.08, 1.28); steerCol.rotation.x = 1.05; ledGrp.add(steerCol);
  const gearStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 8), matMirrorChrome);
  gearStick.position.set(-0.04, 0.98, 1.24); gearStick.rotation.x = -0.22; ledGrp.add(gearStick);
  const gearKnob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), matBlackPlastic);
  gearKnob.position.set(-0.04, 1.10, 1.21); ledGrp.add(gearKnob);

  // Subtle crimson rear brake light spill onto track deck & wet puddles (positioned low so license plate stays crisp!)
  const brakeGlow = new THREE.PointLight('#ff181c', 0.25, 4.6, 2.0);
  brakeGlow.position.set(0, 0.34, -2.62);
  ledGrp.add(brakeGlow);

  if (!fullScale) chassis.add(ledGrp);

  // --- SLEEK ROOF CARGO RACK & DYNAMIC VISUAL CARGO SLOT (Flush atop CAD Roof y = 1.919 * 0.88 = 1.688!) ---
  const roofY = fullScale ? new THREE.Box3().setFromObject(vanModel).max.y : 1.69;
  const rackGrp = new THREE.Group();
  rackGrp.position.set(0, roofY, -0.35);
  const railMat = new THREE.MeshStandardMaterial({ color: '#1f242c', metalness: 0.82, roughness: 0.28 });
  for (const rx of [-0.52, 0.52]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 1.45, 10), railMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(rx, 0.055, 0);
    rackGrp.add(bar);
  }
  for (const rz of [-0.62, 0.62]) {
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.06, 10), railMat);
    cross.rotation.z = Math.PI / 2;
    cross.position.set(0, 0.050, rz);
    rackGrp.add(cross);
  }
  if (!fullScale) chassis.add(rackGrp);

  const cargoSlot = new THREE.Group();
  cargoSlot.position.set(0, roofY + 0.06, -0.35);
  chassis.add(cargoSlot);

  // --- REAL SPOTLIGHT HEADLIGHTS & VOLUMETRIC LIGHT CONES (Auto-On in Dark Under-Sofa Tunnel!) ---
  const headSpot = new THREE.SpotLight('#fff3d4', 0.0, 34, Math.PI * 0.30, 0.52, 1.15);
  headSpot.position.set(0, 0.65, 2.02);
  const headTarget = new THREE.Object3D();
  headTarget.position.set(0, 0.0, 11.0);
  chassis.add(headSpot);
  chassis.add(headTarget);
  headSpot.target = headTarget;

  const beamMat = new THREE.MeshBasicMaterial({
    color: '#fff1c4',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(1.12, 5.4, 18, 1, true);
  beamGeo.translate(0, -2.7, 0);
  beamGeo.rotateX(-Math.PI / 2);
  for (const sgn of [-1, 1]) {
    const bm = new THREE.Mesh(beamGeo, beamMat);
    bm.position.set(sgn * 0.52, 0.60, 2.00);
    bm.rotation.x = 0.07;
    chassis.add(bm);
  }

  // --- FLOATING 3D GLOWING LALAMOVE ORANGE NAVIGATION ARROW ---
  const navPivot = new THREE.Group();
  navPivot.position.set(0, 2.90, 0);
  const navMat = new THREE.MeshStandardMaterial({
    color: '#ff6d1f',
    emissive: '#ff5e08',
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.2,
  });
  const navArrow = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.52), navMat);
  shaft.position.z = -0.18;
  navArrow.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.48, 4), navMat);
  tip.rotation.x = Math.PI / 2;
  tip.rotation.y = Math.PI / 4;
  tip.scale.set(1, 1, 0.5);
  tip.position.z = 0.28;
  navArrow.add(tip);
  navPivot.add(navArrow);
  root.add(navPivot);

  let activeCargoMesh = null;
  let cargoDropAnim = 0;

  if (fullScale) root.scale.setScalar(unitsPerMetre);
  return {
    root,
    chassis,
    ghostTemplate,
    bodyLength: HIACE_BODY_LENGTH,
    // The full-size asset is grounded at y=0 and has axle-centred wheel pivots.
    wheelRadius: fullScale ? (steerPivots[0]?.position.y ?? HIACE_WHEEL_RADIUS) * unitsPerMetre : WHEEL_RADIUS,
    steerPivots,
    spinMeshes,
    navPivot,
    navArrow,
    cargoSlot,
    headSpot,
    beamMat,
    matHeadlightGlass,
    matTaillightRed,
    headEmissiveMeshes,

    setCargo(cargoType) {
      if (activeCargoMesh) {
        cargoSlot.remove(activeCargoMesh);
        activeCargoMesh = null;
      }
      if (cargoType) {
        activeCargoMesh = createCargoPropMesh(cargoType);
        cargoSlot.add(activeCargoMesh);
        cargoDropAnim = 1.0;
      }
    },

    updateCargoAnimation(dt, lateralG, timeSec) {
      if (!activeCargoMesh) return;
      if (cargoDropAnim > 0) {
        cargoDropAnim = Math.max(0, cargoDropAnim - dt * 3.6);
        const t = 1 - cargoDropAnim;
        const yDrop = (1 - t) * (1 - t) * 1.1;
        const bounce = Math.sin(t * Math.PI * 2.5) * Math.exp(-t * 3.8) * 0.22;
        activeCargoMesh.position.y = yDrop;
        activeCargoMesh.scale.set(1 + bounce * 0.45, 1 - bounce * 0.45, 1 + bounce * 0.45);
      } else {
        activeCargoMesh.position.y = Math.sin(timeSec * 8) * 0.012;
        activeCargoMesh.scale.set(1, 1, 1);
      }
      activeCargoMesh.rotation.z = THREE.MathUtils.lerp(activeCargoMesh.rotation.z, -lateralG * 0.22, Math.min(1, dt * 10));
    },

    setLightingState(tunnelFactor, isBraking) {
      const hl = THREE.MathUtils.clamp(tunnelFactor, 0, 1);
      headSpot.intensity = hl * 62.0;
      beamMat.opacity = hl * 0.22;
      matHeadlightGlass.emissiveIntensity = 0.22 + hl * 1.55;
      drlMat.emissiveIntensity = 1.4 + hl * 3.0;
      fogMat.emissiveIntensity = 1.1 + hl * 2.4;
      matTaillightRed.emissiveIntensity = isBraking ? 3.4 : 0.85 + hl * 1.25;
      highBrakeMat.emissiveIntensity = isBraking ? 3.8 : 0.75;
      brakeGlow.intensity = isBraking ? 1.45 : 0.22;
      for (const lens of rearLenses) lens.emissiveIntensity = isBraking ? 1.85 : 0.06 + hl * 0.20;
    },
  };
}

/**
 * True Real-Model Translucent Holographic Cyan CAD Toyota HiAce Ghost Van for Challenge Mode!
 * Clones the intact 75,650-Tri CAD HiAce GLB (zero extra download!) with luminous holographic glass,
 * glowing wheels, neon taillights, hologram floor ring & floating challenger nameplate.
 */
export function createGhostVanMesh(initialName = 'GHOST', cadTemplate = null, { fullScale = false, unitsPerMetre = 1 } = {}) {
  const root = new THREE.Group();
  root.name = 'Challenge_Ghost_Van';
  root.scale.setScalar(fullScale ? unitsPerMetre : VAN_SIZE_MULT);
  root.visible = false;

  const holoBodyMat = new THREE.MeshPhysicalMaterial({
    color: '#2cecff',
    emissive: '#00a8ff',
    emissiveIntensity: 0.95,
    transparent: true,
    opacity: 0.44,
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const holoGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#06324d',
    emissive: '#0068a8',
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.56,
    roughness: 0.08,
    depthWrite: false,
  });
  const holoWheelMat = new THREE.MeshBasicMaterial({
    color: '#46f2ff',
    transparent: true,
    opacity: 0.50,
    depthWrite: false,
  });
  const holoTailMat = new THREE.MeshBasicMaterial({
    color: '#ff3cd2',
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const holoHeadMat = new THREE.MeshBasicMaterial({
    color: '#e8ffff',
    transparent: true,
    opacity: 0.90,
    depthWrite: false,
  });

  if (cadTemplate) {
    const ghostModel = cadTemplate.clone(true);
    ghostModel.scale.setScalar(fullScale ? 1 : VAN_SCALE);
    ghostModel.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = false;
      obj.receiveShadow = false;
      const mName = obj.material?.name || '';
      if (fullScale && mName === 'Lalamove window lettering') {
        obj.visible = false;
        return;
      }
      if (fullScale && /windscreen|glass/i.test(mName)) {
        obj.material = holoGlassMat;
        return;
      }
      if (mName === 'Window_Glass') obj.material = holoGlassMat;
      else if (mName === 'Lamp_Lens_Red') obj.material = holoTailMat;
      else if (mName === 'Lamp_Lens_Clear') obj.material = holoHeadMat;
      else if (mName === 'Rubber_Tire' || mName === 'Chrome_Metal_Rim') obj.material = holoWheelMat;
      else obj.material = holoBodyMat;
    });
    root.add(ghostModel);
  } else {
    const fallback = new THREE.Mesh(new THREE.BoxGeometry(1.66 * VAN_SCALE, 1.48 * VAN_SCALE, 4.45 * VAN_SCALE), holoBodyMat);
    fallback.position.set(0, 1.04 * VAN_SCALE, 0);
    root.add(fallback);
  }

  // Glowing cyan hologram base ring right under the real Ghost Van!
  const ringGeo = new THREE.RingGeometry(1.32 * VAN_SCALE, 1.56 * VAN_SCALE, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const glowRing = new THREE.Mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({ color: '#3cf4ff', transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })
  );
  glowRing.position.y = 0.055;
  root.add(glowRing);

  // Floating challenger nameplate sprite above roof
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 384;
  labelCanvas.height = 96;
  const labelCtx = labelCanvas.getContext('2d');
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;

  const spriteMat = new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthTest: false });
  const labelSprite = new THREE.Sprite(spriteMat);
  labelSprite.position.set(0, 2.38 * VAN_SCALE, 0);
  labelSprite.scale.set(2.1, 0.52, 1);
  root.add(labelSprite);

  function setLabel(name) {
    const clean = String(name || 'GHOST').toUpperCase().slice(0, 16);
    labelCtx.clearRect(0, 0, 384, 96);
    labelCtx.fillStyle = 'rgba(10, 24, 38, 0.84)';
    labelCtx.strokeStyle = '#4ee8ff';
    labelCtx.lineWidth = 4;
    labelCtx.beginPath();
    labelCtx.roundRect(14, 14, 356, 68, 34);
    labelCtx.fill();
    labelCtx.stroke();
    labelCtx.fillStyle = '#ffffff';
    labelCtx.font = '800 32px "Segoe UI", system-ui, sans-serif';
    labelCtx.textAlign = 'center';
    labelCtx.textBaseline = 'middle';
    labelCtx.fillText(`👻 ${clean}`, 192, 50);
    labelTex.needsUpdate = true;
  }

  setLabel(initialName);

  return {
    root,
    setLabel,
    setVisible(v) { root.visible = Boolean(v); },
  };
}
