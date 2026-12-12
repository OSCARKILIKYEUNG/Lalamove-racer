import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { buildAirportDeckExtensions, DECK_T } from './track.js';
import { SHOP_TO_TRACK, SHOP_DECK_EXTENSIONS } from './track_pet_shop.js';

const measures = (value) => value * SHOP_TO_TRACK;

function mountDeck(scene, track) {
  const { approach, runoff } = buildAirportDeckExtensions(track.samples, SHOP_DECK_EXTENSIONS);
  const deck = [...approach, ...track.samples, ...runoff];
  const candidates = deck.filter((_, i) => i % 15 === 3);
  const frameMat = new THREE.MeshStandardMaterial({ color: '#37423c', roughness: .53, metalness: .40 });
  const capMat = new THREE.MeshStandardMaterial({ color: '#5e412b', roughness: .69, metalness: .10 });
  const frame = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), frameMat, candidates.length * 3);
  const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), capMat, candidates.length);
  frame.name = 'Miniature road trestle frames';
  caps.name = 'Road deck crossmembers';
  const dummy = new THREE.Object3D();
  let frameIndex = 0, capIndex = 0;
  function instance(target, i, x, y, z, sx, sy, sz, yaw) {
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.y = yaw;
    dummy.updateMatrix();
    target.setMatrixAt(i, dummy.matrix);
  }
  for (const sp of candidates) {
    const { x, y, z } = sp.pos;
    // Leave a free span over the crossing and use the counter as a real support bed in the window.
    if (deck.some(other => Math.abs(other.s - sp.s) > measures(.70) && other.pos.y < y - measures(.24)
      && Math.hypot(x - other.pos.x, z - other.pos.z) < measures(.34))) continue;
    const onWindowTable = x > measures(-7.31) && x < measures(-1.57) && z > measures(2.10) && z < measures(5.56);
    const base = onWindowTable ? measures(.812) : 0;
    const top = y - DECK_T;
    const h = top - base;
    if (h < .21) continue;
    const yaw = Math.atan2(sp.tangent.x, sp.tangent.z);
    for (const side of [-1, 1]) {
      const p = sp.pos.clone().addScaledVector(sp.right, sp.halfW * side * .68);
      instance(frame, frameIndex++, p.x, base + h * .5, p.z, .43, h, .48, yaw);
    }
    instance(frame, frameIndex++, x, base + h * .28, z, sp.halfW * 1.55, .23, .26, yaw);
    instance(caps, capIndex++, x, top - .19, z, sp.halfW * 2.07, .38, .75, yaw);
  }
  frame.count = frameIndex;
  caps.count = capIndex;
  frame.receiveShadow = caps.receiveShadow = true;
  scene.add(frame, caps);
}

function signMap(label, direction) {
  const canvas = document.createElement('canvas');
  canvas.width = direction ? 128 : 512;
  canvas.height = direction ? 128 : 125;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = direction ? '#3b2c25' : '#233c37';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d4a968';
  ctx.lineWidth = direction ? 5 : 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#fae6bf';
  if (direction) {
    ctx.translate(w / 2, h / 2);
    ctx.scale(direction, 1);
    ctx.beginPath();
    ctx.moveTo(-36, -10); ctx.lineTo(5, -10); ctx.lineTo(5, -30); ctx.lineTo(37, 0);
    ctx.lineTo(5, 30); ctx.lineTo(5, 10); ctx.lineTo(-36, 10); ctx.closePath();
    ctx.fill();
  } else {
    ctx.font = 'bold 43px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2, w - 55);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function buildSigns(scene, track) {
  const dark = new THREE.MeshStandardMaterial({ color: '#31463e', metalness: .38, roughness: .53 });
  const brass = new THREE.MeshStandardMaterial({ color: '#be9752', metalness: .72, roughness: .36 });
  const cube = new THREE.BoxGeometry(1, 1, 1);
  function box(group, mat, x, y, z, sx, sy, sz) {
    const mesh = new THREE.Mesh(cube, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    group.add(mesh);
    return mesh;
  }
  for (const [sp, label] of [[track.samples[0], 'PET PICK-UP'], [track.samples.at(-1), 'GROOMING COMPLETE']]) {
    const gate = new THREE.Group();
    gate.name = label;
    gate.position.copy(sp.pos);
    gate.rotation.y = Math.atan2(-sp.tangent.x, -sp.tangent.z);
    const half = sp.halfW + .52;
    for (const side of [-1, 1]) {
      box(gate, dark, side * half, 2.33, 0, .33, 4.66, .32);
      box(gate, brass, side * half, .18, 0, .46, .36, .46);
    }
    box(gate, brass, 0, 4.78, 0, half * 2 + .44, .20, .26);
    box(gate, new THREE.MeshStandardMaterial({ map: signMap(label), roughness: .58 }), 0, 4.54, .17, half * 2 - .37, .98, .09);
    scene.add(gate);
  }

  const markers = new Map([-1, 1].map(side => [side, new THREE.MeshStandardMaterial({ map: signMap('', side), roughness: .64 })]));
  let last = 0;
  for (const sp of track.samples) {
    const curvature = Math.abs(sp.curvature);
    if (curvature < .064 || sp.s - last < 25 || sp.i < 13 || sp.i > track.N - 16) continue;
    if (track.samples.slice(sp.i - 4, sp.i + 5).some(other => Math.abs(other.curvature) > curvature)) continue;
    const side = Math.sign(sp.curvature);
    const post = new THREE.Group();
    const inner = track.samples[sp.i - 12];
    post.name = side > 0 ? 'Right bend sign' : 'Left bend sign';
    post.position.copy(sp.pos).addScaledVector(sp.right, -side * (sp.halfW + .52));
    if (track.samples.some(other => Math.abs(other.s - sp.s) > 16 && Math.abs(other.pos.y - post.position.y) < 2.5
      && Math.hypot(other.pos.x - post.position.x, other.pos.z - post.position.z) < other.halfW + .72)) continue;
    post.rotation.y = Math.atan2(-inner.tangent.x, -inner.tangent.z);
    box(post, brass, 0, .63, 0, .10, 1.25, .12);
    box(post, markers.get(side), 0, 1.35, 0, 1.06, .76, .14);
    scene.add(post);
    last = sp.s;
  }
}

export function buildPetShopWorld(scene, track, compact) {
  const shop = new THREE.Group();
  shop.name = 'Paw & Polish Grooming Salon';
  shop.scale.setScalar(SHOP_TO_TRACK);
  scene.add(shop);
  mountDeck(scene, track);
  buildSigns(scene, track);

  const decoder = new DRACOLoader().setDecoderPath(new URL('../assets/draco/', import.meta.url).href).setWorkerLimit(compact ? 2 : 3);
  const loader = new GLTFLoader().setDRACOLoader(decoder);
  const path = (asset) => new URL(`../assets/models/pet-shop/${asset}`, import.meta.url).href;
  let castMixer;
  const salonReady = loader.loadAsync(path('salon.glb')).then(salon => {
    for (const zone of salon.scene.children) {
      const zoneName = zone.name.replace(/[^a-z]/gi, '');
      zone.traverse(mesh => {
        if (!mesh.isMesh) return;
        mesh.receiveShadow = true;
        mesh.castShadow = !/ShopArchitecture|OpalPendants/.test(zoneName)
          && !mesh.material.transparent && (!compact || /Bathing|ShowWindow/.test(zoneName));
      });
    }
    shop.add(salon.scene);
  });
  const castReady = loader.loadAsync(path('actors.glb')).then(cast => {
    cast.scene.name = 'Animated salon cast';
    cast.scene.traverse(mesh => {
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mesh.castShadow = !compact && materials.every(material => !material.transparent);
      mesh.receiveShadow = true;
    });
    shop.add(cast.scene);
    castMixer = new THREE.AnimationMixer(cast.scene);
    castMixer.clipAction(cast.animations[0]).play();
    castMixer.update(0);
  });
  const readyPromise = Promise.all([salonReady, castReady]).finally(() => decoder.dispose());

  // The units are enlarged with the furniture, so the light intensities are scaled by area.
  const pools = [[-4.43, 2.33, 3.98], [4.46, 2.33, 3.84], [4.32, 2.33, -2.88], [-4.55, 2.33, -3.93], [0, 2.33, .41]];
  const lampCanvas = document.createElement('canvas');
  lampCanvas.width = lampCanvas.height = 64;
  const lampContext = lampCanvas.getContext('2d');
  const spill = lampContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  spill.addColorStop(0, 'rgba(255,209,150,0.82)');
  spill.addColorStop(.29, 'rgba(255,199,139,0.33)');
  spill.addColorStop(1, 'rgba(255,187,108,0)');
  lampContext.fillStyle = spill;
  lampContext.fillRect(0, 0, 64, 64);
  const bloomMap = new THREE.CanvasTexture(lampCanvas);
  bloomMap.colorSpace = THREE.SRGBColorSpace;
  const lampGlow = new THREE.SpriteMaterial({ map: bloomMap, blending: THREE.AdditiveBlending,
    transparent: true, opacity: .43, depthWrite: false, toneMapped: false });
  for (const [x, y, z] of pools) {
    const light = new THREE.PointLight('#ffd7a4', 3.05 * 32 ** 2, measures(4.7), 2);
    light.position.set(measures(x), measures(y), measures(z));
    scene.add(light);
    const halo = new THREE.Sprite(lampGlow);
    halo.position.set(measures(x), measures(y - .022), measures(z));
    halo.scale.set(measures(.49), measures(.36), 1);
    scene.add(halo);
  }
  const windowLight = new THREE.DirectionalLight('#bfdbef', .54);
  windowLight.position.set(measures(-3), measures(3.0), measures(6.1));
  windowLight.target.position.set(0, measures(.8), measures(1));
  scene.add(windowLight, windowLight.target);
  const noEffects = { boostAccel: 0 };
  return {
    readyPromise,
    gimmicks: { reset() {}, update: () => noEffects },
    updateWorld(dt) { castMixer?.update(dt); },
  };
}
