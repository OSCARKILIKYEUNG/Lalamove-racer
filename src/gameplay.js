/**
 * LALAMOVE: TOY EXPRESS (v5) — Sculpted Trackside Toy Spectators & Photorealistic Micro Particles
 * Loads independently sculpted `.glb` toy characters as animated cheering spectators across all 5 rooms,
 * and powers instanced drift effects, fading tire marks, water splashes and confetti.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const SPECTATOR_SPECS = [
  { key: 'soldiers', url: './assets/models/toy_soldier_squad.glb', pos: [-47.0, 0.0, -25.4], yaw: Math.PI,          scale: 1.05, r: 1.85 },
  { key: 'teddy',    url: './assets/models/teddy_bear.glb',        pos: [-2.2,  0.0, -16.8], yaw: -0.95,            scale: 1.08, r: 1.55 },
  { key: 'robot',    url: './assets/models/tin_robot.glb',         pos: [41.0,  0.0, +19.5], yaw: -Math.PI * 0.65,  scale: 0.98, r: 1.45 },
  { key: 'duck',     url: './assets/models/rubber_duck.glb',       pos: [-21.5, 0.06, +12.2], yaw: 0.55,            scale: 1.08, r: 1.50 },
];

export async function spawnTracksideToySpectators(scene, track = null) {
  const loader = new GLTFLoader();
  const actors = [];
  const colliders = [];
  const samples = track?.samples || [];

  await Promise.all(
    SPECTATOR_SPECS.map(async (sp) => {
      const gltf = await loader.loadAsync(sp.url);
      const model = gltf.scene;
      model.scale.setScalar(sp.scale);

      // Guarantee spectator stands cleanly outside the widened track rail so it never clips into the lane!
      let sx = sp.pos[0], sy = sp.pos[1], sz = sp.pos[2];
      if (samples.length > 0) {
        let best = null, bestD2 = Infinity;
        for (let i = 0; i < samples.length; i += 2) {
          const p = samples[i].pos;
          const d2 = (sx - p.x) ** 2 + (sz - p.z) ** 2;
          if (d2 < bestD2) { bestD2 = d2; best = samples[i]; }
        }
        if (best) {
          const minClear = (best.halfW || 3.4) + sp.r + 0.95;
          const dist = Math.sqrt(bestD2);
          if (dist < minClear) {
            const nx = dist > 0.01 ? (sx - best.pos.x) / dist : best.right.x;
            const nz = dist > 0.01 ? (sz - best.pos.z) / dist : best.right.z;
            sx = best.pos.x + nx * minClear;
            sz = best.pos.z + nz * minClear;
          }
        }
      }

      model.position.set(sx, sy, sz);
      model.rotation.y = sp.yaw;
      model.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (sp.key === 'teddy' && obj.material?.name?.includes('Plush')) {
          const old = obj.material;
          obj.material = new THREE.MeshPhysicalMaterial({
            map: old.map, color: old.color, roughness: 0.92, metalness: 0.0,
            sheen: 0.95, sheenRoughness: 0.72, sheenColor: new THREE.Color('#ffe8cf'),
          });
        }
      });
      scene.add(model);
      actors.push({ model, baseY: sy, phase: Math.random() * 6.28, isDuck: sp.key === 'duck' });
      colliders.push({ type: 'circle', cx: sx, cz: sz, r: sp.r, maxY: 4.8, label: sp.key });
    })
  );

  return {
    colliders,
    update(timeSec, vanPos) {
      for (const a of actors) {
        const dist = Math.hypot(a.model.position.x - vanPos.x, a.model.position.z - vanPos.z);
        const excited = dist < 14.0;
        const amp = a.isDuck ? 0.09 : (excited ? 0.42 : 0.12);
        const freq = excited ? 11.5 : 3.6;
        a.model.position.y = a.baseY + Math.abs(Math.sin(timeSec * freq + a.phase)) * amp;
      }
    },
  };
}

/**
 * 60 FPS Next-Gen Micro Particle & Fading Tire Skid Mark Pool Manager
 */
export function createGameJuiceParticles(scene) {
  const dummy = new THREE.Object3D();
  const lookVec = new THREE.Vector3();

  // --- A. Gravity-Bouncing HDR Drift Sparks & Hot Wheels Exhaust Flames (Image 2 glowing rear plumes!) ---
  const MAX_SPARKS = 180;
  const sparkGeo = new THREE.BoxGeometry(0.026, 0.026, 0.58);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const sparkInst = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
  sparkInst.frustumCulled = false;
  scene.add(sparkInst);

  const hdrBlue   = new THREE.Color().setRGB(0.28, 2.35, 3.80); // Stage 1 Electric Cyan-Blue
  const hdrOrange = new THREE.Color().setRGB(4.10, 1.45, 0.16); // Stage 2 Explosive Lalamove Orange
  const hdrPurple = new THREE.Color().setRGB(3.60, 0.48, 4.80); // Stage 3 Ultra-Mini-Turbo Electric Purple!

  const sparks = [];
  for (let i = 0; i < MAX_SPARKS; i++) {
    sparks.push({ active: false, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, floorY: 0.14, life: 0, maxLife: 0.45 });
    dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
    sparkInst.setMatrixAt(i, dummy.matrix);
    sparkInst.setColorAt(i, hdrOrange);
  }
  sparkInst.instanceMatrix.needsUpdate = true;
  if (sparkInst.instanceColor) sparkInst.instanceColor.needsUpdate = true;
  let sparkCursor = 0;

  function spawnSpark(x, y, z, vx, vy, vz, maxLife, floorY, colorHDR) {
    const s = sparks[sparkCursor];
    const idx = sparkCursor;
    sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
    s.active = true;
    s.x = x; s.y = y; s.z = z;
    s.vx = vx; s.vy = vy; s.vz = vz;
    s.floorY = floorY + 0.04;
    s.life = 0; s.maxLife = maxLife;
    sparkInst.setColorAt(idx, colorHDR);
    if (sparkInst.instanceColor) sparkInst.instanceColor.needsUpdate = true;
  }

  // --- B. Airy Translucent Drift Mist, Water Spray & Bathroom Splash Mist ---
  const MAX_PUFFS = 140;
  const puffGeo = new THREE.IcosahedronGeometry(0.24, 1);
  const puffMat = new THREE.MeshBasicMaterial({
    color: '#ffffff', transparent: true, opacity: 0.14, depthWrite: false,
  });
  const puffInst = new THREE.InstancedMesh(puffGeo, puffMat, MAX_PUFFS);
  puffInst.frustumCulled = false;
  scene.add(puffInst);

  const puffs = [];
  const cWhite = new THREE.Color('#fff9f2');
  const cWater = new THREE.Color('#92ebff');
  const cMist  = new THREE.Color('#d4f6ff');
  for (let i = 0; i < MAX_PUFFS; i++) {
    puffs.push({ active: false, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, s0: 0.3, s1: 1.0, grav: 0 });
    dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
    puffInst.setMatrixAt(i, dummy.matrix);
    puffInst.setColorAt(i, cWhite);
  }
  puffInst.instanceMatrix.needsUpdate = true;
  let puffCursor = 0;

  function spawnPuff(x, y, z, vx, vy, vz, maxLife, s0, s1, grav, colorObj) {
    const p = puffs[puffCursor];
    const idx = puffCursor;
    puffCursor = (puffCursor + 1) % MAX_PUFFS;
    p.active = true;
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.life = 0; p.maxLife = maxLife;
    p.s0 = s0; p.s1 = s1; p.grav = grav;
    puffInst.setColorAt(idx, colorObj);
    if (puffInst.instanceColor) puffInst.instanceColor.needsUpdate = true;
  }

  // --- C. Time-Fading Feathered Rubber Tire Skid Marks (Twin Tread Ribs + Soft Tapered Ends!) ---
  const MAX_SKIDS = 240;
  const skCanvas = document.createElement('canvas');
  skCanvas.width = 64; skCanvas.height = 128;
  const skCtx = skCanvas.getContext('2d');
  const skGrad = skCtx.createLinearGradient(0, 0, 0, 128);
  skGrad.addColorStop(0.0, 'rgba(18, 14, 12, 0.0)');
  skGrad.addColorStop(0.22, 'rgba(18, 14, 12, 0.72)');
  skGrad.addColorStop(0.78, 'rgba(18, 14, 12, 0.72)');
  skGrad.addColorStop(1.0, 'rgba(18, 14, 12, 0.0)');
  skCtx.fillStyle = skGrad;
  skCtx.fillRect(6, 0, 14, 128);
  skCtx.fillRect(25, 0, 14, 128);
  skCtx.fillRect(44, 0, 14, 128);
  const skidTex = new THREE.CanvasTexture(skCanvas);

  const skidGeo = new THREE.PlaneGeometry(0.26, 0.92);
  skidGeo.rotateX(-Math.PI / 2);
  const skidMat = new THREE.MeshBasicMaterial({ map: skidTex, transparent: true, opacity: 0.42, depthWrite: false });
  const skidInst = new THREE.InstancedMesh(skidGeo, skidMat, MAX_SKIDS);
  skidInst.frustumCulled = false;
  scene.add(skidInst);
  const skids = [];
  for (let i = 0; i < MAX_SKIDS; i++) {
    skids.push({ active: false, x: 0, y: -99, z: 0, yaw: 0, life: 0, maxLife: 6.5 });
    dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
    skidInst.setMatrixAt(i, dummy.matrix);
  }
  skidInst.instanceMatrix.needsUpdate = true;
  let skidCursor = 0;

  // --- D. Celebratory Lap-Complete Confetti Pool ---
  const MAX_CONFETTI = 90;
  const confGeo = new THREE.PlaneGeometry(0.26, 0.16);
  const confMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, side: THREE.DoubleSide });
  const confInst = new THREE.InstancedMesh(confGeo, confMat, MAX_CONFETTI);
  confInst.frustumCulled = false;
  scene.add(confInst);
  const confColors = ['#ff5e14', '#ffd026', '#2ad882', '#3498ff', '#ff5da2', '#ffffff'].map((h) => new THREE.Color(h));
  const confetti = [];
  for (let i = 0; i < MAX_CONFETTI; i++) {
    confetti.push({ active: false, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, avx: 0, avy: 0, avz: 0, life: 0, maxLife: 2.2 });
    dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
    confInst.setMatrixAt(i, dummy.matrix);
    confInst.setColorAt(i, confColors[i % confColors.length]);
  }
  confInst.instanceMatrix.needsUpdate = true;
  if (confInst.instanceColor) confInst.instanceColor.needsUpdate = true;

  return {
    spawnDriftSpark(x, y, z, vx, vz, stage = 1, floorY = 0.14) {
      const col = stage >= 3 ? hdrPurple : (stage >= 2 ? hdrOrange : hdrBlue);
      const spread = stage >= 3 ? 5.2 : (stage >= 2 ? 4.4 : 3.2);
      spawnSpark(
        x, y + 0.14, z,
        vx + (Math.random() - 0.5) * spread,
        2.4 + Math.random() * (stage >= 3 ? 3.8 : (stage >= 2 ? 3.2 : 2.0)),
        vz + (Math.random() - 0.5) * spread,
        0.38 + Math.random() * 0.24,
        floorY,
        col
      );
    },
    spawnDriftSmoke(x, y, z, vx, vz) {
      spawnPuff(x, y + 0.15, z, vx + (Math.random() - 0.5) * 1.0, 0.7 + Math.random() * 0.5, vz + (Math.random() - 0.5) * 1.0, 0.45, 0.24, 0.80, -0.35, cWhite);
    },
    spawnWaterSplash(x, y, z, vx, vz) {
      spawnPuff(x, y + 0.15, z, vx + (Math.random() - 0.5) * 4.2, 2.8 + Math.random() * 2.2, vz + (Math.random() - 0.5) * 4.2, 0.42, 0.14, 0.28, 14.0, cWater);
      spawnPuff(x, y + 0.22, z, vx * 0.4 + (Math.random() - 0.5) * 1.8, 1.1 + Math.random() * 0.8, vz * 0.4 + (Math.random() - 0.5) * 1.8, 0.56, 0.32, 0.96, -0.2, cMist);
    },
    addSkidMark(x, y, z, yaw) {
      const sk = skids[skidCursor];
      skidCursor = (skidCursor + 1) % MAX_SKIDS;
      sk.active = true; sk.x = x; sk.y = y + 0.032; sk.z = z; sk.yaw = yaw; sk.life = 0; sk.maxLife = 6.5;
    },
    burstConfetti(cx, cy, cz) {
      for (let i = 0; i < MAX_CONFETTI; i++) {
        const c = confetti[i];
        const ang = Math.random() * Math.PI * 2, spd = 2.5 + Math.random() * 6.5;
        c.active = true;
        c.x = cx + (Math.random() - 0.5) * 0.8; c.y = cy + 0.8 + Math.random() * 0.6; c.z = cz + (Math.random() - 0.5) * 0.8;
        c.vx = Math.cos(ang) * spd; c.vy = 5.5 + Math.random() * 6.8; c.vz = Math.sin(ang) * spd;
        c.rx = Math.random() * 6; c.ry = Math.random() * 6; c.rz = Math.random() * 6;
        c.avx = (Math.random() - 0.5) * 14; c.avy = (Math.random() - 0.5) * 14; c.avz = (Math.random() - 0.5) * 14;
        c.life = 0; c.maxLife = 1.9 + Math.random() * 1.1;
      }
    },
    update(dt) {
      let sparkDirty = false;
      for (let i = 0; i < MAX_SPARKS; i++) {
        const s = sparks[i];
        if (!s.active) continue;
        sparkDirty = true; s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false; dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
          sparkInst.setMatrixAt(i, dummy.matrix); continue;
        }
        s.vy -= 22.0 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        if (s.y < s.floorY) { s.y = s.floorY; s.vy = Math.abs(s.vy) * 0.50; s.vx *= 0.82; s.vz *= 0.82; }
        const fade = 1.0 - s.life / s.maxLife;
        dummy.position.set(s.x, s.y, s.z);
        lookVec.set(s.x + s.vx, s.y + s.vy, s.z + s.vz);
        dummy.lookAt(lookVec);
        dummy.scale.set(fade, fade, 0.5 + fade * 1.25);
        dummy.updateMatrix();
        sparkInst.setMatrixAt(i, dummy.matrix);
      }
      if (sparkDirty) sparkInst.instanceMatrix.needsUpdate = true;

      let puffDirty = false;
      for (let i = 0; i < MAX_PUFFS; i++) {
        const p = puffs[i];
        if (!p.active) continue;
        puffDirty = true; p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false; dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
          puffInst.setMatrixAt(i, dummy.matrix); continue;
        }
        const t = p.life / p.maxLife;
        p.vy -= p.grav * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        const sc = THREE.MathUtils.lerp(p.s0, p.s1, t) * (1 - t * 0.72);
        dummy.position.set(p.x, Math.max(0.06, p.y), p.z);
        dummy.rotation.set(t * 2, t * 3, 0); dummy.scale.setScalar(Math.max(0.01, sc)); dummy.updateMatrix();
        puffInst.setMatrixAt(i, dummy.matrix);
      }
      if (puffDirty) puffInst.instanceMatrix.needsUpdate = true;

      let skidDirty = false;
      for (let i = 0; i < MAX_SKIDS; i++) {
        const sk = skids[i];
        if (!sk.active) continue;
        skidDirty = true; sk.life += dt;
        if (sk.life >= sk.maxLife) {
          sk.active = false; dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
          skidInst.setMatrixAt(i, dummy.matrix); continue;
        }
        const t = sk.life / sk.maxLife;
        const fadeW = t > 0.65 ? Math.max(0.01, 1.0 - (t - 0.65) / 0.35) : 1.0;
        dummy.position.set(sk.x, sk.y, sk.z); dummy.rotation.set(0, sk.yaw, 0); dummy.scale.set(fadeW, 1, 1); dummy.updateMatrix();
        skidInst.setMatrixAt(i, dummy.matrix);
      }
      if (skidDirty) skidInst.instanceMatrix.needsUpdate = true;

      let confDirty = false;
      for (let i = 0; i < MAX_CONFETTI; i++) {
        const c = confetti[i];
        if (!c.active) continue;
        confDirty = true; c.life += dt;
        if (c.life >= c.maxLife) {
          c.active = false; dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix();
          confInst.setMatrixAt(i, dummy.matrix); continue;
        }
        const t = c.life / c.maxLife;
        c.vy -= 10.5 * dt; c.vx *= Math.pow(0.45, dt); c.vz *= Math.pow(0.45, dt);
        c.x += c.vx * dt; c.y = Math.max(0.06, c.y + c.vy * dt); c.z += c.vz * dt;
        c.rx += c.avx * dt; c.ry += c.avy * dt; c.rz += c.avz * dt;
        const sc = t > 0.78 ? (1 - (t - 0.78) / 0.22) : 1.0;
        dummy.position.set(c.x, c.y, c.z); dummy.rotation.set(c.rx, c.ry, c.rz); dummy.scale.setScalar(Math.max(0.01, sc * 1.25)); dummy.updateMatrix();
        confInst.setMatrixAt(i, dummy.matrix);
      }
      if (confDirty) confInst.instanceMatrix.needsUpdate = true;
    },
  };
}
