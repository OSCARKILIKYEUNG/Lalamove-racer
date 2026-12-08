/**
 * LALAMOVE: TOY EXPRESS (v9) — Real-World 1:43 Household Track Gimmicks & Interactive Setpieces
 * Five deterministic, competition-fair household physics zones (1 signature setpiece per room):
 *   S1 LIVING ROOM : 65W GaN Charger + Braided USB-C Cable with Glowing Cyan Overcharge Strip (+Boost!)
 *   S2 BEDROOM     : Realistic Ribbed Athletic Crew Socks draped across corner edge (Bumpy Slowdown!)
 *   S3 DINING ROOM : 30cm Precision Graduated Ruler propped on Dual-Tone Eraser (Air Jump + Clean-Landing Boost!)
 *   S4 KITCHEN     : Overturned Hexagonal Glass Honey Jar + Wooden Honey Dipper + Amber Syrup Pool (Sticky Slowdown!)
 *   S5 BATHROOM    : Sculpted Pink Bar Soap + Iridescent Floating Bubbles (Soapy Drift) &
 *                    1:43 Modern Hairdryer Blowing Animated Tailwind Stream (Top-Speed Wind Boost!)
 */
import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function finalizeTex(c, { srgb = true, repeat = null, aniso = 4 } = {}) {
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

// --- PROCEDURAL REAL-WORLD OBJECT TEXTURES ---

function createBraidedCableTex(aniso) {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  ctx.fillStyle = '#20242c'; ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#3a4250'; ctx.lineWidth = 4;
  for (let i = -128; i < 256; i += 14) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i + 128, 0); ctx.lineTo(i, 128); ctx.stroke();
  }
  // Subtle cyan power fiber weave highlight
  ctx.strokeStyle = '#35d6ff'; ctx.lineWidth = 2;
  for (let i = -128; i < 256; i += 28) {
    ctx.beginPath(); ctx.moveTo(i + 4, 0); ctx.lineTo(i + 132, 128); ctx.stroke();
  }
  return finalizeTex(c, { repeat: [1, 18], aniso });
}

function createRibbedSockTex(aniso) {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#ece6db'; ctx.fillRect(0, 0, 256, 256);
  // Fine vertical knitted rib grooves
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(130,118,104,0.22)' : 'rgba(255,255,255,0.28)';
    ctx.fillRect(x, 0, 3, 256);
  }
  // Classic twin athletic cuff stripes (navy & varsity red)
  ctx.fillStyle = '#24467c'; ctx.fillRect(0, 34, 256, 18);
  ctx.fillStyle = '#d43638'; ctx.fillRect(0, 62, 256, 18);
  ctx.fillStyle = '#24467c'; ctx.fillRect(0, 90, 256, 14);
  // Grey heel/toe reinforcement zone
  ctx.fillStyle = '#9aa0a8'; ctx.fillRect(0, 206, 256, 50);
  return finalizeTex(c, { aniso });
}

function createRuler30cmTex(aniso) {
  const W = 1024, H = 192;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  // Warm varnished maple wood / brushed ruler face
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#e8c488');
  g.addColorStop(0.5, '#dfba7c');
  g.addColorStop(1, '#c89e5c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Subtle wood fiber grain
  for (let y = 0; y < H; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(120,76,32,0.08)' : 'rgba(255,244,216,0.08)';
    ctx.fillRect(0, y, W, 2);
  }
  // Metric 0..30 cm graduation marks (mm, 5mm, cm) along top edge & inches along bottom!
  ctx.fillStyle = '#1b1814';
  const padL = 42, usable = W - 84;
  for (let mm = 0; mm <= 300; mm++) {
    const x = padL + (mm / 300) * usable;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0;
    const len = isCm ? 46 : (isHalf ? 32 : 19);
    ctx.fillRect(x - (isCm ? 1.5 : 0.8), 0, isCm ? 3 : 1.5, len);
    if (isCm && mm % 20 === 0) {
      ctx.font = '800 22px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(mm / 10), x, 72);
    }
  }
  // Bottom edge imperial marks + classic branding
  for (let q = 0; q <= 48; q++) {
    const x = padL + (q / 48) * usable;
    const isIn = q % 4 === 0;
    const len = isIn ? 36 : 18;
    ctx.fillRect(x - 1, H - len, isIn ? 2.5 : 1.4, len);
  }
  ctx.fillStyle = 'rgba(42,26,12,0.75)';
  ctx.font = '800 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PRECISION 30 cm · METRIC RULER', W / 2, 122);
  return finalizeTex(c, { aniso });
}

function createEraserSleeveTex(aniso) {
  const c = makeCanvas(256, 128), ctx = c.getContext('2d');
  ctx.fillStyle = '#f8f6f0'; ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#1f56a8'; ctx.fillRect(0, 0, 256, 36);
  ctx.fillStyle = '#d83a34'; ctx.fillRect(0, 96, 256, 32);
  ctx.fillStyle = '#161a20';
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('ERASER', 128, 66);
  return finalizeTex(c, { aniso });
}

function createHoneyLabelTex(aniso) {
  const c = makeCanvas(256, 160), ctx = c.getContext('2d');
  ctx.fillStyle = '#fbf2d8'; ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#c88016'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, 240, 144);
  ctx.fillStyle = '#d98c14'; ctx.fillRect(16, 18, 224, 34);
  ctx.fillStyle = '#fffaf0'; ctx.font = '900 22px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('PURE WILDFLOWER', 128, 42);
  ctx.fillStyle = '#3b2008'; ctx.font = '900 44px Georgia, serif';
  ctx.fillText('HONEY', 128, 102);
  ctx.fillStyle = '#9c5a10'; ctx.font = '700 16px sans-serif';
  ctx.fillText('100% RAW · GOLDEN', 128, 134);
  return finalizeTex(c, { aniso });
}

function createGinghamCapTex(aniso) {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  ctx.fillStyle = '#fffaf4'; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(216, 46, 38, 0.52)';
  for (let i = 0; i < 128; i += 32) {
    ctx.fillRect(i, 0, 16, 128);
    ctx.fillRect(0, i, 128, 16);
  }
  return finalizeTex(c, { repeat: [2, 2], aniso });
}

function createSoapEmbossedTex(aniso) {
  const c = makeCanvas(256, 160), ctx = c.getContext('2d');
  ctx.fillStyle = '#f5b2c2'; ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = 'rgba(182, 86, 112, 0.45)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(128, 80, 96, 52, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(176, 78, 106, 0.58)';
  ctx.font = 'italic 900 42px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SOAP', 128, 82);
  return finalizeTex(c, { aniso });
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

/**
 * Build all 5 detailed real-world household gimmicks and return their animation + physics update hook.
 */
export function buildHouseholdGimmicks(scene, track, maxAniso = 8, isMobile = false) {
  const samples = track.samples;
  const N = track.N;
  const dummy = new THREE.Object3D();

  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d8e0e8', metalness: 0.94, roughness: 0.16 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#2b303a', metalness: 0.78, roughness: 0.28 });

  // =========================================================================
  // 1. S1 LIVING ROOM: 65W GaN CHARGER + HIGH-VISIBILITY GLOWING USB-C BOOST PAD ON TRACK DECK!
  // =========================================================================
  const usbStartIdx = 14, usbEndIdx = 32;
  const usbLat = -1.65; // Braided USB-C cable runs along the left edge of the glowing boost lane!
  const usbPts = [];
  for (let i = usbStartIdx; i <= usbEndIdx; i += 2) {
    const sp = samples[i % N];
    usbPts.push(new THREE.Vector3(sp.pos.x + sp.right.x * usbLat, sp.pos.y + 0.085, sp.pos.z + sp.right.z * usbLat));
  }
  const usbCurve = new THREE.CatmullRomCurve3(usbPts);
  const usbCableMat = new THREE.MeshStandardMaterial({
    map: createBraidedCableTex(maxAniso), roughness: 0.50, metalness: 0.16,
  });
  const usbCable = new THREE.Mesh(new THREE.TubeGeometry(usbCurve, 32, 0.145, 10, false), usbCableMat);
  usbCable.castShadow = true; scene.add(usbCable);

  // Full-visibility 5.6m-wide glowing electric cyan chevron boost pad centered ON the orange track deck!
  const usbPadCan = makeCanvas(256, 512), upCtx = usbPadCan.getContext('2d');
  upCtx.clearRect(0, 0, 256, 512);
  const bgGrad = upCtx.createLinearGradient(0, 0, 256, 0);
  bgGrad.addColorStop(0, 'rgba(6, 52, 82, 0.0)');
  bgGrad.addColorStop(0.10, 'rgba(6, 52, 82, 0.72)');
  bgGrad.addColorStop(0.90, 'rgba(6, 52, 82, 0.72)');
  bgGrad.addColorStop(1, 'rgba(6, 52, 82, 0.0)');
  upCtx.fillStyle = bgGrad; upCtx.fillRect(0, 0, 256, 512);
  // Twin bold glowing cyan side rails
  upCtx.fillStyle = '#48f7ff';
  upCtx.fillRect(16, 0, 14, 512);
  upCtx.fillRect(226, 0, 14, 512);
  for (let cy = 96; cy < 500; cy += 160) {
    upCtx.fillStyle = '#72fcff';
    upCtx.beginPath();
    upCtx.moveTo(128, cy - 54); upCtx.lineTo(222, cy + 28); upCtx.lineTo(190, cy + 52);
    upCtx.lineTo(128, cy + 2); upCtx.lineTo(66, cy + 52); upCtx.lineTo(34, cy + 28);
    upCtx.closePath(); upCtx.fill();
  }
  const usbPadTex = finalizeTex(usbPadCan, { repeat: [1, 2], aniso: maxAniso });
  const usbPadMat = new THREE.MeshBasicMaterial({ map: usbPadTex, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const usbMidSp = samples[Math.floor((usbStartIdx + usbEndIdx) * 0.5) % N];
  const usbPadMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 14.8), usbPadMat);
  usbPadMesh.geometry.rotateX(-Math.PI / 2);
  alignGroupToTrack(usbPadMesh, usbMidSp, 0, 0.046);
  scene.add(usbPadMesh);

  // Glowing cyan electric aura along the braided cable
  const usbGlowMat = new THREE.MeshBasicMaterial({
    color: '#3cf0ff', transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const usbGlowMesh = new THREE.Mesh(new THREE.TubeGeometry(usbCurve, 32, 0.24, 8, false), usbGlowMat);
  scene.add(usbGlowMesh);

  // Detailed Aluminum USB-C Connector Plug (with SR boot, glowing LED ring & steel Type-C tongue) at exit end!
  const usbEndSp = samples[usbEndIdx % N];
  const usbPlug = new THREE.Group();
  alignGroupToTrack(usbPlug, usbEndSp, usbLat, 0.11);
  const plugBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.72), darkMetalMat);
  plugBody.castShadow = true; usbPlug.add(plugBody);
  const plugLedRing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.23, 0.09), new THREE.MeshBasicMaterial({ color: '#42f6ff' }));
  plugLedRing.position.z = 0.20; usbPlug.add(plugLedRing);
  const plugBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.34, 10), new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.7 }));
  plugBoot.rotation.x = Math.PI / 2; plugBoot.position.z = 0.52; usbPlug.add(plugBoot);
  const plugMetalTip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.32), chromeMat);
  plugMetalTip.position.z = -0.50; usbPlug.add(plugMetalTip);
  scene.add(usbPlug);

  // White 65W GaN Wall Charger Brick resting beside the track with lead cord feeding the USB strip!
  const usbStartSp = samples[usbStartIdx % N];
  const chargerPos = new THREE.Vector3(
    usbStartSp.pos.x - usbStartSp.right.x * (usbStartSp.halfW + 1.9),
    0,
    usbStartSp.pos.z - usbStartSp.right.z * (usbStartSp.halfW + 1.9)
  );
  const ganGrp = new THREE.Group();
  ganGrp.position.copy(chargerPos); ganGrp.rotation.y = 0.4;
  const ganBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 2.05), new THREE.MeshPhysicalMaterial({ color: '#f2f4f7', roughness: 0.22, clearcoat: 0.6 }));
  ganBody.position.y = 0.725; ganBody.castShadow = true; ganBody.receiveShadow = true; ganGrp.add(ganBody);
  const ganBand = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 2.08), new THREE.MeshStandardMaterial({ color: '#c8d0d8', roughness: 0.3 }));
  ganBand.position.y = 1.22; ganGrp.add(ganBand);
  const ganLed = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: '#3cf0ff' }));
  ganLed.position.set(0.55, 1.05, 1.04); ganGrp.add(ganLed);
  for (const px of [-0.32, 0.32]) {
    const prong = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.55), chromeMat);
    prong.position.set(px, 0.72, -1.25); ganGrp.add(prong);
  }
  scene.add(ganGrp);
  // Lead cable draped smoothly from GaN brick over the low orange rail lip and flat onto the track boost strip!
  const railEdgePt = new THREE.Vector3(
    usbStartSp.pos.x - usbStartSp.right.x * (usbStartSp.halfW + 0.15),
    usbStartSp.pos.y + 0.42,
    usbStartSp.pos.z - usbStartSp.right.z * (usbStartSp.halfW + 0.15)
  );
  const deckEntryPt = new THREE.Vector3(
    usbStartSp.pos.x - usbStartSp.right.x * (usbStartSp.halfW - 0.55),
    usbStartSp.pos.y + 0.09,
    usbStartSp.pos.z - usbStartSp.right.z * (usbStartSp.halfW - 0.55)
  );
  const leadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(chargerPos.x, 0.34, chargerPos.z),
    railEdgePt,
    deckEntryPt,
    usbPts[0],
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 18, 0.095, 8, false), usbCableMat));

  // =========================================================================
  // 2. S2 BEDROOM: WRINKLED RIBBED ATHLETIC CREW SOCK HAZARD (Inner/Mid Corner!)
  // =========================================================================
  const sockIdx = 96;
  const sockLat = -0.82; // Drapes over left/inner lane of the decreasing-radius corner (clear right lane to dodge!)
  const sockSp = samples[sockIdx % N];
  const sockTex = createRibbedSockTex(maxAniso);
  const sockMat = new THREE.MeshPhysicalMaterial({
    map: sockTex, roughness: 0.94, sheen: 0.95, sheenRoughness: 0.75, sheenColor: new THREE.Color('#fff6ea'),
  });
  const buildRealisticSock = (scale = 1.0) => {
    const g = new THREE.Group();
    g.scale.setScalar(scale);
    // Soft rumpled sock cuff + calf tube (deformed vertices for natural cloth folds!)
    const cuffGeo = new THREE.CylinderGeometry(0.52, 0.58, 2.35, 14, 8);
    const cp = cuffGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const y = cp.getY(i);
      const wave = Math.sin(y * 3.8 + cp.getX(i) * 4.0) * 0.06;
      cp.setZ(i, cp.getZ(i) * 0.36 + wave);
    }
    cuffGeo.computeVertexNormals();
    cuffGeo.rotateX(Math.PI / 2);
    const cuff = new THREE.Mesh(cuffGeo, sockMat);
    cuff.position.set(0, 0.20, 0.35); cuff.castShadow = true; cuff.receiveShadow = true; g.add(cuff);
    // Rounded knit heel & curved foot toe pocket bending slightly aside
    const footGeo = new THREE.SphereGeometry(0.60, 14, 10);
    footGeo.scale(1.05, 0.38, 1.85);
    const foot = new THREE.Mesh(footGeo, sockMat);
    foot.position.set(0.32, 0.17, -1.05); foot.rotation.y = -0.35; foot.castShadow = true; g.add(foot);
    return g;
  };
  const sockOnTrack = buildRealisticSock(1.32);
  alignGroupToTrack(sockOnTrack, sockSp, sockLat, 0.04);
  sockOnTrack.rotateY(0.55);
  scene.add(sockOnTrack);
  // Matching mate sock tumbled onto the bedroom carpet right beside the track!
  const mateSock = buildRealisticSock(1.05);
  mateSock.position.set(sockSp.pos.x - sockSp.right.x * (sockSp.halfW + 2.2), 0.02, sockSp.pos.z - sockSp.right.z * (sockSp.halfW + 2.2));
  mateSock.rotation.y = -1.2;
  scene.add(mateSock);

  // =========================================================================
  // 3. S3 DINING ROOM: 30cm PRECISION RULER LAUNCH RAMP ON DUAL-TONE ERASER!
  // =========================================================================
  const rulerStartIdx = 212, rulerEndIdx = 222;
  const rulerMidSp = samples[217 % N];
  const rulerGrp = new THREE.Group();
  alignGroupToTrack(rulerGrp, rulerMidSp, 0, 0.02);
  // Real 30cm graduated wooden ruler sloped cleanly upward along track tangent (-Z in aligned basis is +tangent!)
  const rulerTex = createRuler30cmTex(maxAniso);
  const rulerMat = new THREE.MeshPhysicalMaterial({ map: rulerTex, roughness: 0.34, clearcoat: 0.55 });
  const rulerEdgeMat = new THREE.MeshStandardMaterial({ color: '#b4884c', roughness: 0.52 });
  const rulerGeo = new THREE.BoxGeometry(3.9, 0.14, 6.8);
  // Rotate so top face carries crisp 0..30cm markings cleanly along the ramp length!
  const rulerBoard = new THREE.Mesh(rulerGeo, [rulerEdgeMat, rulerEdgeMat, rulerMat, rulerEdgeMat, rulerEdgeMat, rulerEdgeMat]);
  rulerBoard.position.set(0, 0.56, 0);
  rulerBoard.rotation.x = 0.165; // Smooth ~9.5 deg launch incline (front entry flush on deck, rear exit lifted ~1.0m!)
  rulerBoard.castShadow = true; rulerBoard.receiveShadow = true;
  rulerGrp.add(rulerBoard);
  // Dual-tone Pink/Blue Rubber Eraser with printed paper sleeve propping up the ruler exit end!
  const erSleeve = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.96, 1.55),
    new THREE.MeshStandardMaterial({ map: createEraserSleeveTex(maxAniso), roughness: 0.65 })
  );
  erSleeve.position.set(0, 0.48, -2.55); erSleeve.castShadow = true; rulerGrp.add(erSleeve);
  const erPink = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.90, 1.48), new THREE.MeshStandardMaterial({ color: '#e86874', roughness: 0.86 }));
  erPink.position.set(-2.0, 0.48, -2.55); rulerGrp.add(erPink);
  const erBlue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.90, 1.48), new THREE.MeshStandardMaterial({ color: '#4284cc', roughness: 0.86 }));
  erBlue.position.set(2.0, 0.48, -2.55); rulerGrp.add(erBlue);
  scene.add(rulerGrp);

  // =========================================================================
  // 4. S4 KITCHEN: OVERTURNED HEXAGONAL GLASS HONEY JAR + DIPPER + STICKY AMBER SYRUP POOL!
  // =========================================================================
  const honeyIdx = 406;
  const honeyLat = 0.72; // Covers right/inner edge of kitchen exit — clear outer line to dodge!
  const honeySp = samples[honeyIdx % N];
  const honeyGrp = new THREE.Group();
  alignGroupToTrack(honeyGrp, honeySp, honeyLat, 0.02);

  // High-contrast thick glossy golden-amber spilled honey puddle ON the orange track deck (bright gold rim + rich dark honey core!)
  const hShape = new THREE.Shape();
  const hPts = [
    [-1.45, -3.4], [-0.25, -4.1], [1.3, -3.1], [1.75, -0.8],
    [1.55, 1.9], [0.7, 3.6], [-0.85, 3.2], [-1.6, 0.8],
  ];
  hShape.moveTo(hPts[0][0], hPts[0][1]);
  for (let i = 1; i < hPts.length; i++) {
    const p = hPts[i], prev = hPts[i - 1];
    hShape.quadraticCurveTo((prev[0] + p[0]) * 0.5, (prev[1] + p[1]) * 0.5, p[0], p[1]);
  }
  hShape.closePath();
  const honeyPoolGeo = new THREE.ExtrudeGeometry(hShape, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.12, bevelSegments: 3 });
  honeyPoolGeo.rotateX(-Math.PI / 2);
  const honeySyrupMat = new THREE.MeshPhysicalMaterial({
    color: '#ffbe0b', emissive: '#6e3b00', emissiveIntensity: 0.28,
    roughness: 0.03, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.02,
    transparent: true, opacity: 0.94, ior: 1.50, envMapIntensity: 2.4,
  });
  const honeyPool = new THREE.Mesh(honeyPoolGeo, honeySyrupMat);
  honeyPool.position.y = 0.028; honeyPool.receiveShadow = true; honeyGrp.add(honeyPool);
  // Dark rich honey center core raised cleanly above the extruded golden rim for unmistakable contrast on orange plastic!
  const honeyCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.18, 20),
    new THREE.MeshPhysicalMaterial({ color: '#783400', emissive: '#3a1600', emissiveIntensity: 0.25, roughness: 0.03, clearcoat: 1.0, transparent: true, opacity: 0.88 })
  );
  honeyCore.rotation.x = -Math.PI / 2; honeyCore.scale.set(1.0, 2.2, 1); honeyCore.position.y = 0.165; honeyGrp.add(honeyCore);
  scene.add(honeyGrp);

  // Overturned Hexagonal Glass Honey Jar + Gingham Cloth Cap + Carved Wooden Honey Dipper cleanly outside the track rail!
  const jarWorldPos = new THREE.Vector3(
    honeySp.pos.x + honeySp.right.x * (honeySp.halfW + 1.85),
    0,
    honeySp.pos.z + honeySp.right.z * (honeySp.halfW + 1.85)
  );
  const jarGrp = new THREE.Group();
  jarGrp.position.set(jarWorldPos.x, 1.05, jarWorldPos.z);
  jarGrp.rotation.set(Math.PI / 2 - 0.08, Math.atan2(-honeySp.right.x, -honeySp.right.z), 0.15);
  const jarGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#fff8ec', roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.48, ior: 1.52,
  });
  const jarBody = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 2.75, 6), jarGlassMat);
  jarBody.castShadow = true; jarGrp.add(jarBody);
  const jarHoneyFill = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 1.65, 6), honeySyrupMat);
  jarHoneyFill.position.y = -0.35; jarGrp.add(jarHoneyFill);
  const jarLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(1.14, 1.14, 1.35, 6, 1, true),
    new THREE.MeshStandardMaterial({ map: createHoneyLabelTex(maxAniso), roughness: 0.55 })
  );
  jarGrp.add(jarLabel);
  const jarNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.45, 16), jarGlassMat);
  jarNeck.position.y = 1.52; jarGrp.add(jarNeck);
  scene.add(jarGrp);

  // Fallen Red-White Gingham Lid & Carved Wooden Honey Dipper positioned cleanly outside right track rail!
  const capMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.88, 0.42, 18),
    new THREE.MeshStandardMaterial({ map: createGinghamCapTex(maxAniso), roughness: 0.65 })
  );
  capMesh.position.set(
    honeySp.pos.x + honeySp.right.x * (honeySp.halfW + 2.2) + honeySp.tangent.x * 2.4,
    0.21,
    honeySp.pos.z + honeySp.right.z * (honeySp.halfW + 2.2) + honeySp.tangent.z * 2.4
  );
  capMesh.castShadow = true; scene.add(capMesh);

  const dipperGrp = new THREE.Group();
  dipperGrp.position.set(
    honeySp.pos.x + honeySp.right.x * (honeySp.halfW + 2.4) - honeySp.tangent.x * 2.3,
    0.24,
    honeySp.pos.z + honeySp.right.z * (honeySp.halfW + 2.4) - honeySp.tangent.z * 2.3
  );
  dipperGrp.rotation.y = 0.7;
  const dipWood = new THREE.MeshStandardMaterial({ color: '#c48f52', roughness: 0.5 });
  const dipStick = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.2, 10), dipWood);
  dipStick.rotation.z = Math.PI / 2; dipperGrp.add(dipStick);
  for (let r = 0; r < 5; r++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22 - Math.abs(r - 2) * 0.03, 0.055, 8, 14), honeySyrupMat);
    ring.rotation.y = Math.PI / 2; ring.position.x = 1.2 + r * 0.14; dipperGrp.add(ring);
  }
  scene.add(dipperGrp);

  // =========================================================================
  // 5A. S5 BATHROOM: SCULPTED PINK BAR SOAP + 24 IRIDESCENT FLOATING BUBBLES (Soapy Slide!)
  // =========================================================================
  const soapIdx = 482;
  const soapSp = samples[soapIdx % N];
  const soapBarGrp = new THREE.Group();
  alignGroupToTrack(soapBarGrp, soapSp, -soapSp.halfW + 0.55, 0.02);
  const soapGeo = new THREE.SphereGeometry(0.88, 18, 12);
  soapGeo.scale(0.82, 0.40, 1.32);
  const soapBar = new THREE.Mesh(
    soapGeo,
    new THREE.MeshPhysicalMaterial({ map: createSoapEmbossedTex(maxAniso), roughness: 0.18, clearcoat: 0.92, clearcoatRoughness: 0.08 })
  );
  soapBar.position.y = 0.30; soapBar.castShadow = true; soapBarGrp.add(soapBar);
  scene.add(soapBarGrp);

  // Bright Frothy White-Pink Soapy Suds Patch directly ON the orange track deck so players see the slippery zone immediately!
  const sudsCan = makeCanvas(256, 256), sCtx = sudsCan.getContext('2d');
  sCtx.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const a = (i * 2.399), rad = Math.sqrt(i / 65) * 98;
    const x = 128 + Math.cos(a) * rad, y = 128 + Math.sin(a) * rad;
    const r = 14 + (i % 5) * 6;
    const g = sCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    g.addColorStop(0.65, 'rgba(232, 248, 255, 0.58)');
    g.addColorStop(1, 'rgba(255, 215, 235, 0.0)');
    sCtx.fillStyle = g; sCtx.beginPath(); sCtx.arc(x, y, r, 0, Math.PI * 2); sCtx.fill();
  }
  const sudsMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 8.2),
    new THREE.MeshBasicMaterial({ map: finalizeTex(sudsCan, { aniso: maxAniso }), transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  sudsMesh.geometry.rotateX(-Math.PI / 2);
  alignGroupToTrack(sudsMesh, soapSp, 0, 0.04);
  scene.add(sudsMesh);

  // 24 Iridescent Floating Soap Bubbles bobbing lazily across the bathroom water S-curve!
  const BUBBLE_COUNT = isMobile ? 16 : 24;
  const bubbleGeo = new THREE.SphereGeometry(0.32, 14, 12);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: '#e8f8ff', roughness: 0.02, metalness: 0.05, clearcoat: 1.0,
    iridescence: 1.0, iridescenceIOR: 1.32, transparent: true, opacity: 0.42, envMapIntensity: 2.2,
  });
  const bubbleInst = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLE_COUNT);
  const bubbles = [];
  for (let i = 0; i < BUBBLE_COUNT; i++) {
    const sIdx = (soapIdx - 6 + Math.floor((i / BUBBLE_COUNT) * 14) + N) % N;
    const sp = samples[sIdx];
    const lat = (((i * 37) % 100) / 100 - 0.5) * (sp.halfW * 1.55);
    const baseY = sp.pos.y + 0.35 + ((i * 53) % 100) / 100 * 1.6;
    bubbles.push({
      x: sp.pos.x + sp.right.x * lat,
      y: baseY,
      z: sp.pos.z + sp.right.z * lat,
      r: 0.55 + ((i * 29) % 100) / 100 * 0.95,
      ph: i * 0.85,
    });
  }
  scene.add(bubbleInst);

  // =========================================================================
  // 5B. S5 BATHROOM -> LIVING STRAIGHT: MODERN 1:43 HAIRDRYER TAILWIND TUNNEL!
  // =========================================================================
  const windStartIdx = 562, windEndIdx = 598;
  const windStartSp = samples[windStartIdx % N];
  const dryerGrp = new THREE.Group();
  // Positioned right behind the northbound straight start, angled slightly downward blowing north (+tangent!)
  alignGroupToTrack(dryerGrp, windStartSp, -windStartSp.halfW - 2.3, 0);
  const dryerMat = new THREE.MeshPhysicalMaterial({ color: '#3b424c', metalness: 0.55, roughness: 0.28, clearcoat: 0.65 });
  const roseGoldMat = new THREE.MeshStandardMaterial({ color: '#d89b82', metalness: 0.88, roughness: 0.22 });
  // Barrel + tapered concentrator nozzle + rear honeycomb intake grille + ergonomic handle + red/blue switches!
  const dBarrel = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 3.6, 22), dryerMat);
  dBarrel.rotation.x = Math.PI / 2; dBarrel.position.set(0, 3.85, 0); dBarrel.castShadow = true; dryerGrp.add(dBarrel);
  const dRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.14, 10, 22), roseGoldMat);
  dRing.position.set(0, 3.85, -1.78); dryerGrp.add(dRing);
  const dNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.96, 1.35, 18), darkMetalMat);
  dNozzle.scale.set(0.62, 1.0, 1.25); dNozzle.rotation.x = Math.PI / 2;
  dNozzle.position.set(0, 3.85, -2.42); dNozzle.castShadow = true; dryerGrp.add(dNozzle);
  const dBackGrille = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.18, 18), roseGoldMat);
  dBackGrille.rotation.x = Math.PI / 2; dBackGrille.position.set(0, 3.85, 1.82); dryerGrp.add(dBackGrille);
  const dHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 3.55, 14), dryerMat);
  dHandle.position.set(0, 1.8, 0.65); dHandle.rotation.x = 0.24; dHandle.castShadow = true; dryerGrp.add(dHandle);
  const dBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.28, 16), darkMetalMat);
  dBase.position.set(0, 0.14, 1.05); dryerGrp.add(dBase);
  const swRed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.22), new THREE.MeshStandardMaterial({ color: '#e23a2e', roughness: 0.35 }));
  swRed.position.set(0, 2.45, 0.08); dryerGrp.add(swRed);
  const swBlue = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.22), new THREE.MeshStandardMaterial({ color: '#2b8ae6', roughness: 0.35 }));
  swBlue.position.set(0, 1.95, 0.18); dryerGrp.add(swBlue);
  // Subtle warm glow inside nozzle showing hot air!
  const nozzleGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 14),
    new THREE.MeshBasicMaterial({ color: '#ff9044', transparent: true, opacity: 0.72 })
  );
  nozzleGlow.position.set(0, 3.85, -3.05); nozzleGlow.rotation.y = Math.PI; dryerGrp.add(nozzleGlow);
  dryerGrp.rotateY(-0.22); // Aimed squarely down the northbound bathroom-to-living straight!
  scene.add(dryerGrp);

  // Animated Bold Glowing White-Cyan Tailwind Airflow Ribbons + Floor Wind Chevrons ON the track!
  const WIND_STREAKS = isMobile ? 22 : 38;
  const streakGeo = new THREE.BoxGeometry(0.14, 0.08, 4.8);
  const streakMat = new THREE.MeshBasicMaterial({
    color: '#d8f8ff', transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const windInst = new THREE.InstancedMesh(streakGeo, streakMat, WIND_STREAKS);
  // Sleek translucent luminous cyan wind chevron pads directly ON the orange track down the hairdryer jet path!
  const windPadCan = makeCanvas(256, 256), wpCtx = windPadCan.getContext('2d');
  wpCtx.clearRect(0, 0, 256, 256);
  for (const cy of [84, 188]) {
    wpCtx.fillStyle = 'rgba(130, 248, 255, 0.88)';
    wpCtx.beginPath();
    wpCtx.moveTo(128, cy - 46); wpCtx.lineTo(222, cy + 22); wpCtx.lineTo(192, cy + 42);
    wpCtx.lineTo(128, cy - 4); wpCtx.lineTo(64, cy + 42); wpCtx.lineTo(34, cy + 22);
    wpCtx.closePath(); wpCtx.fill();
  }
  const windPadTex = finalizeTex(windPadCan, { repeat: [1, 1], aniso: maxAniso });
  const windPadMat = new THREE.MeshBasicMaterial({ map: windPadTex, transparent: true, opacity: 0.90, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
  for (const wIdx of [568, 578, 588]) {
    const wsp = samples[wIdx % N];
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.4), windPadMat);
    wm.geometry.rotateX(-Math.PI / 2);
    alignGroupToTrack(wm, wsp, 0, 0.044);
    scene.add(wm);
  }
  windInst.frustumCulled = false;
  const windSeeds = [];
  for (let i = 0; i < WIND_STREAKS; i++) {
    windSeeds.push({
      phase: i / WIND_STREAKS,
      lat: (((i * 47) % 100) / 100 - 0.5) * 3.8,
      h: 0.55 + (((i * 71) % 100) / 100) * 1.9,
      spd: 0.68 + (((i * 23) % 100) / 100) * 0.38,
    });
  }
  scene.add(windInst);

  // =========================================================================
  // RUNTIME COOLDOWNS & DETERMINISTIC PHYSICS EVALUATION
  // =========================================================================
  let usbBoostTimer = 0;
  let usbCooldown = 0;
  let rulerLandingBoostTimer = 0;
  let rulerJumpCooldown = 0;
  let sockBumpCooldown = 0;
  let inAirFromRuler = false;

  const isIdxInRange = (idx, a, b) => (a <= b ? (idx >= a && idx <= b) : (idx >= a || idx <= b));

  // Solid colliders for 3D gimmick props standing beside the track (zero pass-through!)
  const colliders = [
    { type: 'box', cx: chargerPos.x, cz: chargerPos.z, hx: 1.0, hz: 1.15, maxY: 2.2, label: 'gan_charger' },
    { type: 'circle', cx: jarWorldPos.x, cz: jarWorldPos.z, r: 1.35, maxY: 2.6, label: 'honey_jar' },
    { type: 'circle', cx: dryerGrp.position.x, cz: dryerGrp.position.z, r: 1.35, maxY: 5.5, label: 'hairdryer' },
  ];

  return {
    colliders,
    reset() {
      usbBoostTimer = 0;
      usbCooldown = 0;
      rulerLandingBoostTimer = 0;
      rulerJumpCooldown = 0;
      sockBumpCooldown = 0;
      inAirFromRuler = false;
    },

    update(dt, timeSec, car, proj, audio, particles, racing) {
      // 1. Animate USB cable cyan pulse, scrolling boost & wind chevrons, floating bubbles & airflow streaks!
      usbGlowMat.opacity = 0.48 + Math.sin(timeSec * 6.5) * 0.24;
      usbPadTex.offset.y = -(timeSec * 1.8) % 1;
      windPadTex.offset.y = -(timeSec * 2.2) % 1;

      for (let i = 0; i < BUBBLE_COUNT; i++) {
        const b = bubbles[i];
        dummy.position.set(
          b.x + Math.sin(timeSec * 1.6 + b.ph) * 0.28,
          b.y + Math.sin(timeSec * 2.2 + b.ph * 1.3) * 0.22,
          b.z + Math.cos(timeSec * 1.4 + b.ph) * 0.28
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(b.r);
        dummy.updateMatrix();
        bubbleInst.setMatrixAt(i, dummy.matrix);
      }
      bubbleInst.instanceMatrix.needsUpdate = true;

      const windSpan = windEndIdx - windStartIdx;
      const mRot = new THREE.Matrix4();
      const negTan = new THREE.Vector3();
      for (let i = 0; i < WIND_STREAKS; i++) {
        const ws = windSeeds[i];
        const frac = (ws.phase + timeSec * ws.spd) % 1.0;
        const sIdx = Math.floor(windStartIdx + frac * windSpan) % N;
        const sp = samples[sIdx];
        dummy.position.set(
          sp.pos.x + sp.right.x * ws.lat,
          sp.pos.y + ws.h,
          sp.pos.z + sp.right.z * ws.lat
        );
        negTan.copy(sp.tangent).negate();
        mRot.makeBasis(sp.right, sp.normal, negTan);
        dummy.quaternion.setFromRotationMatrix(mRot);
        const fadeScale = Math.sin(frac * Math.PI);
        dummy.scale.set(1, 1, 0.35 + fadeScale * 1.15);
        dummy.updateMatrix();
        windInst.setMatrixAt(i, dummy.matrix);
      }
      windInst.instanceMatrix.needsUpdate = true;

      // 2. Evaluate deterministic gimmick physics modifiers!
      usbBoostTimer = Math.max(0, usbBoostTimer - dt);
      usbCooldown = Math.max(0, usbCooldown - dt);
      rulerLandingBoostTimer = Math.max(0, rulerLandingBoostTimer - dt);
      rulerJumpCooldown = Math.max(0, rulerJumpCooldown - dt);
      sockBumpCooldown = Math.max(0, sockBumpCooldown - dt);

      const fx = {
        boostAccel: 0,
        boostMaxSpeed: 0,
        slowCapSpeed: 0,
        soapSlip: false,
        tailwind: false,
        launchVy: 0,
        bumpShake: 0,
        hudAlert: '',
        activeKey: '',
      };

      if (!racing || !proj) return fx;
      const idx = proj.idx;
      const lat = proj.lat;

      // GIMMICK 1: S1 USB-C Overcharge Boost Pad (covers central 5.6m glowing cyan chevron strip!)
      if (isIdxInRange(idx, usbStartIdx, usbEndIdx) && Math.abs(lat) < 2.65 && usbCooldown <= 0) {
        usbBoostTimer = 0.85;
        usbCooldown = 2.4;
        audio?.playPickupBoing?.();
        particles?.spawnDriftSpark?.(car.x, car.y, car.z, -car.vx * 0.2, -car.vz * 0.2, 1, car.y);
      }
      if (usbBoostTimer > 0) {
        fx.boostAccel = Math.max(fx.boostAccel, 22.0);
        fx.boostMaxSpeed = Math.max(fx.boostMaxSpeed, 28.6); // ~120 km/h electric burst!
        fx.hudAlert = '⚡ USB OVERCHARGE BOOST!';
        fx.activeKey = 'usb_boost';
      }

      // GIMMICK 2: S2 Bedroom Wrinkled Sock Bumpy Slowdown
      if (isIdxInRange(idx, sockIdx - 3, sockIdx + 3) && Math.abs(lat - sockLat) < 1.45) {
        fx.slowCapSpeed = 11.0; // ~46 km/h soft fabric drag
        fx.hudAlert = '🧦 SOCK BUMP · SLOWDOWN!';
        fx.activeKey = 'sock_hazard';
        if (sockBumpCooldown <= 0) {
          sockBumpCooldown = 0.45;
          fx.bumpShake = 0.20;
          car.bounceVel = Math.max(car.bounceVel, 4.4);
          audio?.playBumpThud?.(0.75);
        }
      }

      // GIMMICK 3: S3 30cm Ruler Launch Ramp + Clean-Landing Reward!
      if (isIdxInRange(idx, rulerStartIdx, rulerEndIdx) && Math.abs(lat) < 1.95) {
        const rampFrac = THREE.MathUtils.clamp((idx - rulerStartIdx) / Math.max(1, rulerEndIdx - rulerStartIdx), 0, 1);
        fx.rampLiftY = rampFrac * 0.96;
        fx.hudAlert = '📏 30cm RULER RAMP!';
        fx.activeKey = 'ruler_ramp';
        if (rampFrac > 0.82 && rulerJumpCooldown <= 0 && Math.hypot(car.vx, car.vz) > 10.0) {
          rulerJumpCooldown = 2.0;
          inAirFromRuler = true;
          fx.launchVy = 5.4;
          audio?.playJumpWhoosh?.();
        }
      }
      // Detect landing from Ruler Jump: straight alignment (<18 deg) awards Clean Landing Boost!
      if (inAirFromRuler && (car.airY || 0) <= 0.02 && (car.airVy || 0) <= 0 && rulerJumpCooldown < 1.75) {
        inAirFromRuler = false;
        const align = Math.sin(car.yaw) * proj.tangent.x + Math.cos(car.yaw) * proj.tangent.z;
        if (align > 0.95) {
          rulerLandingBoostTimer = 0.78;
          audio?.playPickupBoing?.();
        } else {
          fx.bumpShake = 0.16;
          audio?.playBumpThud?.(0.65);
        }
      }
      if (rulerLandingBoostTimer > 0) {
        fx.boostAccel = Math.max(fx.boostAccel, 20.0);
        fx.boostMaxSpeed = Math.max(fx.boostMaxSpeed, 28.2); // ~118 km/h clean-landing surge!
        fx.hudAlert = '📏 CLEAN LANDING BOOST!';
        fx.activeKey = 'ruler_boost';
      }

      // GIMMICK 4: S4 Kitchen Spilled Honey Sticky Slowdown Trap (Inner right edge!)
      if (isIdxInRange(idx, honeyIdx - 5, honeyIdx + 5) && Math.abs(lat - honeyLat) < 1.18) {
        fx.slowCapSpeed = fx.slowCapSpeed > 0 ? Math.min(fx.slowCapSpeed, 9.2) : 9.2; // ~38 km/h thick sticky syrup!
        fx.hudAlert = '🍯 STICKY HONEY SPILL!';
        fx.activeKey = 'honey_trap';
      }

      // GIMMICK 5A: S5 Bathroom Soap & Bubbles Ultra-Slippery Slide Zone
      if (isIdxInRange(idx, soapIdx - 6, soapIdx + 6)) {
        fx.soapSlip = true;
        if (!fx.hudAlert) {
          fx.hudAlert = '🫧 SOAPY BUBBLES · SLIPPERY!';
          fx.activeKey = 'soap_slip';
        }
      }

      // GIMMICK 5B: S5 Bathroom -> Living Hairdryer Tailwind Jet Stream!
      if (isIdxInRange(idx, windStartIdx, windEndIdx)) {
        fx.tailwind = true;
        fx.boostAccel = Math.max(fx.boostAccel, 14.5);
        fx.boostMaxSpeed = Math.max(fx.boostMaxSpeed, 29.8); // ~125 km/h tailwind blast!
        fx.hudAlert = '💨 HAIRDRYER TAILWIND!';
        fx.activeKey = 'hairdryer_wind';
      }

      return fx;
    },
  };
}
