/**
 * LALAMOVE: TOY EXPRESS (v5) — Photorealistic 1024x1024 PBR Texture Suite & 5200K Daylight Apartment HDRI
 * Tuned directly to match Image 2 (Hot Wheels Unleashed / UE5 daylight photorealism) & Image 1 (5-room floorplan):
 * - Clean 5200K Sunlit Apartment HDRI via PMREMGenerator (bright architectural windows, neutral walls, crisp speculars!)
 * - Checkered White & Cool-Gray Polished Porcelain Kitchen Tiles (Image 2 hero floor!)
 * - Honey-Oak Hardwood Planks (Living Room & Dining Room)
 * - Soft Cream Woven Bedroom Carpet
 * - Glossy Turquoise-Aqua Bathroom Square Ceramic Tiles (Image 1 Bathroom!)
 * - Weathered Vintage Hardcover COOKBOOK Covers + Striped Page-Leaf Edges (Image 2 Cookbook Ramp!)
 * - Photorealistic Crinkled Cereal Bag Label + Brushed Stainless Steel + Contact AO Discs
 */
import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTex(canvas, { srgb = false, repeat = null, aniso = 8, flipY = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = flipY;
  tex.anisotropy = aniso;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed0) {
  let s = seed0;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Clean Photorealistic 5200K Sunlit Daylight Apartment Equirectangular HDRI (PMREMGenerator).
 * Produces crisp white window reflections on checkered kitchen tiles, stainless steel fridge & HiAce paint!
 */
export function createLivingRoomEnvironment(renderer) {
  const w = 512, h = 256;
  const data = new Float32Array(w * h * 4);

  const win1 = new THREE.Vector3(-0.74, 0.36, -0.56).normalize(); // Bright daylight window left/back (Image 2!)
  const win2 = new THREE.Vector3(0.72, 0.38, 0.58).normalize();   // Secondary daylight window
  const ceil = new THREE.Vector3(0.08, 0.96, -0.25).normalize();  // Overhead softbox / recessed ceiling light
  const v = new THREE.Vector3();

  for (let y = 0; y < h; y++) {
    const theta = ((y + 0.5) / h) * Math.PI;
    const st = Math.sin(theta), ct = Math.cos(theta);
    for (let x = 0; x < w; x++) {
      const phi = ((x + 0.5) / w - 0.5) * Math.PI * 2;
      v.set(st * Math.sin(phi), ct, st * Math.cos(phi));

      // Clean neutral-daylight apartment interior dome (eliminates muddy brown/yellow cast!)
      let r, g, b;
      if (v.y >= 0) {
        const up = Math.pow(v.y, 0.72);
        r = 0.42 * (1 - up) + 0.48 * up;
        g = 0.43 * (1 - up) + 0.50 * up;
        b = 0.44 * (1 - up) + 0.54 * up;
      } else {
        const dn = Math.pow(-v.y, 0.65);
        r = 0.32 * (1 - dn) + 0.22 * dn;
        g = 0.31 * (1 - dn) + 0.21 * dn;
        b = 0.30 * (1 - dn) + 0.20 * dn;
      }

      // Crisp 5500K Daylight Window Highlights (rectangular softbox bloom feel on glossy surfaces!)
      const d1 = Math.max(0, v.dot(win1));
      if (d1 > 0.68) {
        const k = Math.pow((d1 - 0.68) / 0.32, 2.0) * 8.5;
        r += k * 1.02; g += k * 1.00; b += k * 0.96;
      }
      const d2 = Math.max(0, v.dot(win2));
      if (d2 > 0.74) {
        const k = Math.pow((d2 - 0.74) / 0.26, 2.2) * 5.8;
        r += k * 1.04; g += k * 0.98; b += k * 0.90;
      }
      const d3 = Math.max(0, v.dot(ceil));
      if (d3 > 0.78) {
        const k = Math.pow((d3 - 0.78) / 0.22, 2.4) * 4.5;
        r += k * 0.96; g += k * 0.99; b += k * 1.05;
      }

      const idx = (y * w + x) * 4;
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 1.0;
    }
  }

  const hdrTex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  hdrTex.mapping = THREE.EquirectangularReflectionMapping;
  hdrTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTex = pmrem.fromEquirectangular(hdrTex).texture;
  hdrTex.dispose();
  pmrem.dispose();
  return envTex;
}

/**
 * Rich Open-Air Sunlit Coastal Azure Sky + Golden Sun + Lush Ground HDRI (PMREMGenerator)
 * Matches Ghibli / Pixar sunlit outdoor coastal reflections on car clearcoat, windows & water!
 */
export function createSunlitCoastalEnvironment(renderer) {
  const w = 512, h = 256;
  const data = new Float32Array(w * h * 4);
  const sunDir = new THREE.Vector3(-48, 36, -32).normalize();
  const cloudGlow = new THREE.Vector3(0.55, 0.28, -0.78).normalize();
  const v = new THREE.Vector3();

  for (let y = 0; y < h; y++) {
    const theta = ((y + 0.5) / h) * Math.PI;
    const st = Math.sin(theta), ct = Math.cos(theta);
    for (let x = 0; x < w; x++) {
      const phi = ((x + 0.5) / w - 0.5) * Math.PI * 2;
      v.set(st * Math.sin(phi), ct, st * Math.cos(phi));

      let r, g, b;
      if (v.y >= 0) {
        const up = Math.pow(v.y, 0.58);
        // Deep vivid cerulean zenith -> luminous pale-cyan sunlit horizon
        r = 0.72 * (1 - up) + 0.14 * up;
        g = 0.88 * (1 - up) + 0.44 * up;
        b = 1.05 * (1 - up) + 0.96 * up;
      } else {
        const dn = Math.pow(-v.y, 0.55);
        // Warm sunlit meadow & asphalt bounce
        r = 0.42 * (1 - dn) + 0.22 * dn;
        g = 0.48 * (1 - dn) + 0.28 * dn;
        b = 0.36 * (1 - dn) + 0.20 * dn;
      }

      // Bright golden afternoon sun disc + warm atmospheric Mie halo
      const sd = Math.max(0, v.dot(sunDir));
      if (sd > 0.72) {
        const halo = Math.pow((sd - 0.72) / 0.28, 2.2) * 2.4;
        r += halo * 1.15; g += halo * 0.96; b += halo * 0.72;
      }
      if (sd > 0.985) {
        const disc = Math.pow((sd - 0.985) / 0.015, 1.5) * 14.0;
        r += disc * 1.10; g += disc * 1.02; b += disc * 0.86;
      }
      // Bright cumulus cloud bank reflection bounce opposite the sun
      const cd = Math.max(0, v.dot(cloudGlow));
      if (cd > 0.55 && v.y > 0.04) {
        const ck = Math.pow((cd - 0.55) / 0.45, 1.8) * 1.65;
        r += ck * 0.98; g += ck * 0.99; b += ck * 1.02;
      }

      const idx = (y * w + x) * 4;
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 1.0;
    }
  }

  const hdrTex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  hdrTex.mapping = THREE.EquirectangularReflectionMapping;
  hdrTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTex = pmrem.fromEquirectangular(hdrTex).texture;
  hdrTex.dispose();
  pmrem.dispose();
  return envTex;
}

/**
 * Painterly 2048x1024 Sunlit Azure Sky Dome Texture with Towering Cumulus Clouds & Solar Glow!
 * Directly inspired by Ghibli / coastal summer skies (deep azure zenith, sunlit white-gold cloud crowns, cool lavender bottoms).
 */
export function createSunlitSkyDomeTexture(aniso = 4) {
  const W = 2048, H = 1024;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');

  // 1. Rich summer sky vertical gradient (deep vivid cerulean extends right down to window sightline!)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0.00, '#073c9c'); // Deep rich cobalt zenith
  skyGrad.addColorStop(0.22, '#0f5ac4');
  skyGrad.addColorStop(0.38, '#1e7ae0'); // Vivid azure right behind panoramic windows!
  skyGrad.addColorStop(0.47, '#4aa4f0');
  skyGrad.addColorStop(0.51, '#8ccbf8'); // Crisp luminous sky horizon (never milky white!)
  skyGrad.addColorStop(0.55, '#68a2dc');
  skyGrad.addColorStop(0.68, '#4674a2');
  skyGrad.addColorStop(1.00, '#304452');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Warm solar glow halo near sun azimuth
  const sunX = W * 0.22, sunY = H * 0.34;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 320);
  sunHalo.addColorStop(0.00, 'rgba(255, 250, 224, 0.96)');
  sunHalo.addColorStop(0.12, 'rgba(255, 236, 188, 0.65)');
  sunHalo.addColorStop(0.38, 'rgba(255, 226, 175, 0.18)');
  sunHalo.addColorStop(1.00, 'rgba(255, 226, 175, 0.00)');
  ctx.fillStyle = sunHalo;
  ctx.fillRect(0, 0, W, H * 0.56);

  // 3. Sculpted painterly cumulus cloud banks (positioned right in window sightline y=0.39..0.49!)
  const rand = seededRand(4207);
  const drawCloudCluster = (cx, cy, scaleX, scaleY, puffs) => {
    const pts = [];
    for (let i = 0; i < puffs; i++) {
      const rx = (rand() - 0.5) * 1.75 * scaleX;
      const dome = Math.exp(-(rx * rx) / (scaleX * scaleX * 0.85));
      const ry = (0.18 - dome * 0.82 - rand() * 0.35) * scaleY;
      const rad = (0.28 + dome * 0.42 + rand() * 0.25) * scaleY;
      pts.push({ x: cx + rx, y: cy + ry, r: rad, dome });
    }
    const wraps = [0];
    if (cx < scaleX * 2) wraps.push(W);
    if (cx > W - scaleX * 2) wraps.push(-W);

    for (const wx of wraps) {
      // Pass A: Deep sculpted cool lavender-blue shaded cloud underside (high painterly contrast!)
      for (const p of pts) {
        const g = ctx.createRadialGradient(p.x + wx, p.y + p.r * 0.28, p.r * 0.1, p.x + wx, p.y + p.r * 0.24, p.r * 1.12);
        g.addColorStop(0.0, 'rgba(78, 118, 174, 0.86)');
        g.addColorStop(0.65, 'rgba(104, 146, 198, 0.48)');
        g.addColorStop(1.0, 'rgba(104, 146, 198, 0.00)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x + wx, p.y + p.r * 0.24, p.r * 1.12, 0, Math.PI * 2); ctx.fill();
      }
      // Pass B: Crisp bright ivory-white cloud body
      for (const p of pts) {
        const g = ctx.createRadialGradient(p.x + wx - p.r * 0.15, p.y - p.r * 0.16, p.r * 0.08, p.x + wx, p.y, p.r * 0.94);
        g.addColorStop(0.0, 'rgba(255, 253, 244, 0.98)');
        g.addColorStop(0.55, 'rgba(242, 248, 255, 0.78)');
        g.addColorStop(1.0, 'rgba(226, 240, 255, 0.00)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x + wx, p.y, p.r * 0.94, 0, Math.PI * 2); ctx.fill();
      }
      // Pass C: Warm golden sunlit cumulus peaks!
      for (const p of pts) {
        if (p.dome < 0.32) continue;
        const g = ctx.createRadialGradient(p.x + wx - p.r * 0.18, p.y - p.r * 0.30, p.r * 0.04, p.x + wx - p.r * 0.12, p.y - p.r * 0.22, p.r * 0.62);
        g.addColorStop(0.0, 'rgba(255, 252, 232, 0.95)');
        g.addColorStop(1.0, 'rgba(255, 252, 232, 0.00)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x + wx - p.r * 0.12, p.y - p.r * 0.22, p.r * 0.62, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  // Dramatic towering summer cumulus clouds visible right through all 4 rooms' panoramic windows!
  const cloudBanks = [
    [160,  H * 0.48, 160, 105, 28],
    [470,  H * 0.45, 195, 138, 34],
    [760,  H * 0.48, 150, 92,  24],
    [1040, H * 0.43, 220, 155, 38],
    [1360, H * 0.47, 165, 102, 26],
    [1640, H * 0.44, 205, 142, 34],
    [1910, H * 0.48, 170, 106, 28],
  ];
  for (const [cx, cy, sx, sy, n] of cloudBanks) drawCloudCluster(cx, cy, sx, sy, n);

  // Crisp subtle horizon glow (keeps sky vivid blue right down to skyline!)
  const hBand = ctx.createLinearGradient(0, H * 0.48, 0, H * 0.54);
  hBand.addColorStop(0.0, 'rgba(140, 202, 248, 0.0)');
  hBand.addColorStop(0.5, 'rgba(164, 214, 252, 0.34)');
  hBand.addColorStop(1.0, 'rgba(110, 170, 224, 0.0)');
  ctx.fillStyle = hBand;
  ctx.fillRect(0, H * 0.48, W, H * 0.06);

  return finalizeTex(c, { srgb: true, aniso });
}

/**
 * Dramatic Golden-Hour Sunset Twilight Coastal Airport HDRI (PMREMGenerator)
 * Blazing molten-gold sunset glow on SW horizon + deep twilight indigo-violet sky reflections
 * on aircraft aluminum fuselages, glass terminal curtain walls & Lalamove HiAce clearcoat!
 */
export function createSunsetAirportEnvironment(renderer) {
  const w = 512, h = 256;
  const data = new Float32Array(w * h * 4);
  const sunDir = new THREE.Vector3(-0.76, 0.19, 0.62).normalize(); // Low blazing SW golden sunset!
  const antiGlow = new THREE.Vector3(0.65, 0.25, -0.71).normalize();
  const v = new THREE.Vector3();

  for (let y = 0; y < h; y++) {
    const theta = ((y + 0.5) / h) * Math.PI;
    const st = Math.sin(theta), ct = Math.cos(theta);
    for (let x = 0; x < w; x++) {
      const phi = ((x + 0.5) / w - 0.5) * Math.PI * 2;
      v.set(st * Math.sin(phi), ct, st * Math.cos(phi));

      let r, g, b;
      if (v.y >= 0) {
        const up = Math.pow(v.y, 0.48);
        // Glowing coral-amber horizon -> violet-rose -> deep twilight sapphire zenith
        r = 1.15 * (1 - up) + 0.10 * up;
        g = 0.54 * (1 - up) + 0.14 * up;
        b = 0.42 * (1 - up) + 0.42 * up;
      } else {
        const dn = Math.pow(-v.y, 0.55);
        // Dark tarmac & twilight sea bounce
        r = 0.34 * (1 - dn) + 0.10 * dn;
        g = 0.22 * (1 - dn) + 0.09 * dn;
        b = 0.24 * (1 - dn) + 0.14 * dn;
      }

      // Low blazing golden sunset sun + dramatic Mie scattering halo!
      const sd = Math.max(0, v.dot(sunDir));
      if (sd > 0.55) {
        const halo = Math.pow((sd - 0.55) / 0.45, 2.0) * 3.8;
        r += halo * 1.45; g += halo * 0.78; b += halo * 0.34;
      }
      if (sd > 0.982) {
        const disc = Math.pow((sd - 0.982) / 0.018, 1.4) * 18.0;
        r += disc * 1.35; g += disc * 1.05; b += disc * 0.65;
      }
      // Subtle cool violet-rose twilight sky bounce opposite sun
      const ad = Math.max(0, v.dot(antiGlow));
      if (ad > 0.50 && v.y > 0.02) {
        const ak = Math.pow((ad - 0.50) / 0.50, 1.8) * 0.95;
        r += ak * 0.55; g += ak * 0.48; b += ak * 0.92;
      }

      const idx = (y * w + x) * 4;
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 1.0;
    }
  }

  const hdrTex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  hdrTex.mapping = THREE.EquirectangularReflectionMapping;
  hdrTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTex = pmrem.fromEquirectangular(hdrTex).texture;
  hdrTex.dispose();
  pmrem.dispose();
  return envTex;
}

/**
 * Painterly 2048x1024 Blazing Sunset Twilight Sky Dome (Indigo Zenith -> Rose Magenta -> Molten Gold Horizon + Rim-Lit Cumulus!)
 */
export function createSunsetSkyDomeTexture(aniso = 4) {
  const W = 2048, H = 1024;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');

  // 1. Rich Anime/Pixar Sunset Twilight Vertical Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0.00, '#0d1538'); // Deep twilight indigo zenith
  skyGrad.addColorStop(0.18, '#1e285a');
  skyGrad.addColorStop(0.32, '#5e3468'); // Rich violet-rose mid-sky
  skyGrad.addColorStop(0.41, '#b84a62'); // Crimson sunset band
  skyGrad.addColorStop(0.47, '#f2783e'); // Fiery tangerine glow
  skyGrad.addColorStop(0.505, '#ffd070'); // Molten gold horizon line!
  skyGrad.addColorStop(0.54, '#a45058'); // Sea reflection transition
  skyGrad.addColorStop(0.68, '#2b2844');
  skyGrad.addColorStop(1.00, '#141726');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Blazing Low Sunset Sun Disc + Dramatic Atmospheric Glow (SW Azimuth so you drive right toward the sunset!)
  const sunX = W * 0.68, sunY = H * 0.455;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 460);
  sunGlow.addColorStop(0.00, 'rgba(255, 252, 224, 1.00)');
  sunGlow.addColorStop(0.06, 'rgba(255, 232, 150, 0.92)');
  sunGlow.addColorStop(0.18, 'rgba(255, 146, 68, 0.62)');
  sunGlow.addColorStop(0.45, 'rgba(220, 74, 72, 0.24)');
  sunGlow.addColorStop(1.00, 'rgba(180, 50, 80, 0.00)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, H * 0.14, W, H * 0.54);

  // 3. Crisp layered twilight sunset clouds (horizontal backlit stratus ribbons + sculpted golden-rimmed cumulus!)
  const rand = seededRand(6183);
  const drawSunsetCloud = (cx, cy, sx, sy, puffs) => {
    const pts = [];
    for (let i = 0; i < puffs; i++) {
      const rx = (rand() - 0.5) * 2.1 * sx;
      const dome = Math.exp(-(rx * rx) / (sx * sx * 0.72));
      const ry = (0.12 - dome * 0.62 - rand() * 0.20) * sy;
      const rad = (0.18 + dome * 0.28 + rand() * 0.14) * sy;
      pts.push({ x: cx + rx, y: cy + ry, r: rad, dome });
    }
    const wraps = [0];
    if (cx < sx * 2.2) wraps.push(W);
    if (cx > W - sx * 2.2) wraps.push(-W);

    for (const wx of wraps) {
      // Pass A: Crisp blazing coral-gold sunlit lower rim
      for (const p of pts) {
        ctx.save(); ctx.translate(p.x + wx, p.y + p.r * 0.22); ctx.scale(1.6, 0.58);
        const g = ctx.createRadialGradient(0, 0, p.r * 0.15, 0, 0, p.r);
        g.addColorStop(0.0, 'rgba(255, 198, 102, 0.92)');
        g.addColorStop(0.68, 'rgba(242, 106, 74, 0.62)');
        g.addColorStop(1.0, 'rgba(242, 106, 74, 0.00)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Pass B: Sculpted deep twilight plum-violet cloud body (sharper edges, flatter stratus silhouette!)
      for (const p of pts) {
        ctx.save(); ctx.translate(p.x + wx, p.y - p.r * 0.05); ctx.scale(1.5, 0.55);
        const g = ctx.createRadialGradient(0, 0, p.r * 0.22, 0, 0, p.r * 0.88);
        g.addColorStop(0.0, 'rgba(54, 34, 78, 0.94)');
        g.addColorStop(0.74, 'rgba(98, 48, 86, 0.78)');
        g.addColorStop(1.0, 'rgba(98, 48, 86, 0.00)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.88, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  };

  for (const [cx, cy, sx, sy, n] of [
    [160,  H * 0.41, 145, 58, 22],
    [480,  H * 0.37, 175, 72, 26],
    [820,  H * 0.42, 150, 54, 20],
    [1160, H * 0.36, 195, 78, 30],
    [1490, H * 0.40, 165, 62, 24],
    [1820, H * 0.42, 155, 56, 22],
  ]) drawSunsetCloud(cx, cy, sx, sy, n);

  // Twinkling early-evening stars high in the deep indigo zenith!
  for (let i = 0; i < 120; i++) {
    const sx = rand() * W, sy = rand() * H * 0.24;
    const sr = 0.8 + rand() * 1.4;
    ctx.fillStyle = `rgba(255, 248, 232, ${(0.35 + rand() * 0.60).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }

  return finalizeTex(c, { srgb: true, aniso });
}

/**
 * 1. CHECKERED WHITE & COOL-GRAY POLISHED PORCELAIN KITCHEN TILES (1024x1024 — EXACT IMAGE 2 HERO FLOOR!)
 */
export function createCheckeredKitchenTileTextures(aniso = 8) {
  const S = 1024;
  const cAlb = makeCanvas(S, S), ctxA = cAlb.getContext('2d');
  const cRgh = makeCanvas(S, S), ctxR = cRgh.getContext('2d');
  const cBmp = makeCanvas(S, S), ctxB = cBmp.getContext('2d');

  // Crisp recessed matte grout bed
  ctxA.fillStyle = '#6c737c'; ctxA.fillRect(0, 0, S, S);
  ctxR.fillStyle = '#f0f0f0'; ctxR.fillRect(0, 0, S, S);
  ctxB.fillStyle = '#222222'; ctxB.fillRect(0, 0, S, S);

  const rand = seededRand(8821);
  const grid = 4;
  const cell = S / grid;
  const grout = 10;

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const x = c * cell + grout * 0.5;
      const y = r * cell + grout * 0.5;
      const w = cell - grout;
      const h = cell - grout;
      const isDark = (r + c) % 2 === 1;

      // Photorealistic white & slate-gray porcelain checkerboard (Image 2!)
      const jitter = Math.floor((rand() - 0.5) * 12);
      if (isDark) {
        const v = 132 + jitter;
        ctxA.fillStyle = `rgb(${v - 4}, ${v}, ${v + 8})`;
      } else {
        const v = 230 + jitter;
        ctxA.fillStyle = `rgb(${v - 2}, ${v}, ${v + 4})`;
      }
      ctxA.fillRect(x, y, w, h);

      // Glossy satin-polished tile roughness (0.09..0.17)
      const rv = Math.floor(24 + rand() * 20);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x, y, w, h);

      ctxB.fillStyle = 'rgb(220,220,220)';
      ctxB.fillRect(x, y, w, h);

      // Subtle mineral stone mottling & veins (eliminates CGI flatness!)
      for (let v = 0; v < 7; v++) {
        ctxA.strokeStyle = isDark
          ? `rgba(185, 196, 208, ${(0.06 + rand() * 0.08).toFixed(2)})`
          : `rgba(145, 155, 168, ${(0.06 + rand() * 0.08).toFixed(2)})`;
        ctxA.lineWidth = 2 + rand() * 4;
        ctxA.beginPath();
        ctxA.moveTo(x + rand() * w, y + rand() * h);
        ctxA.quadraticCurveTo(x + rand() * w, y + rand() * h, x + rand() * w, y + rand() * h);
        ctxA.stroke();
      }
      // Subtle floor wear smudges & micro water gloss spots in roughnessMap
      for (let m = 0; m < 4; m++) {
        const mx = x + 20 + rand() * (w - 40);
        const my = y + 20 + rand() * (h - 40);
        const mr = 16 + rand() * 42;
        const gr = ctxR.createRadialGradient(mx, my, 2, mx, my, mr);
        gr.addColorStop(0, rand() > 0.5 ? 'rgba(8,8,8,0.65)' : 'rgba(128,128,128,0.42)');
        gr.addColorStop(1, 'rgba(30,30,30,0)');
        ctxR.fillStyle = gr;
        ctxR.beginPath(); ctxR.arc(mx, my, mr, 0, Math.PI * 2); ctxR.fill();
      }
    }
  }

  return {
    map: finalizeTex(cAlb, { srgb: true, repeat: [7, 4.5], aniso }),
    roughnessMap: finalizeTex(cRgh, { repeat: [7, 4.5], aniso }),
    bumpMap: finalizeTex(cBmp, { repeat: [7, 4.5], aniso }),
  };
}

/**
 * 2. HONEY-OAK HARDWOOD PLANKS (Living Room & Dining Room, 1024x1024 PBR)
 */
export function createOakFloorTextures(aniso = 8) {
  const S = 1024;
  const cAlb = makeCanvas(S, S), ctxA = cAlb.getContext('2d');
  const cRgh = makeCanvas(S, S), ctxR = cRgh.getContext('2d');
  const cBmp = makeCanvas(S, S), ctxB = cBmp.getContext('2d');

  ctxA.fillStyle = '#9c6a3e'; ctxA.fillRect(0, 0, S, S);
  ctxR.fillStyle = '#6c6c6c'; ctxR.fillRect(0, 0, S, S);
  ctxB.fillStyle = '#b4b4b4'; ctxB.fillRect(0, 0, S, S);

  const rand = seededRand(1337);
  const rows = 8;
  const plankH = S / rows;

  for (let row = 0; row < rows; row++) {
    const y0 = row * plankH;
    const xSplit = Math.floor(((row * 0.37 + 0.17) % 1.0) * S);
    for (const seg of [{ x: 0, w: xSplit }, { x: xSplit, w: S - xSplit }]) {
      if (seg.w <= 2) continue;
      const h = 26 + (rand() - 0.5) * 7;
      const sat = 42 + (rand() - 0.5) * 12;
      const lit = 44 + (rand() - 0.5) * 10;
      ctxA.fillStyle = `hsl(${h.toFixed(1)}, ${sat.toFixed(1)}%, ${lit.toFixed(1)}%)`;
      ctxA.fillRect(seg.x, y0, seg.w, plankH);

      const baseRgh = Math.floor(68 + rand() * 54);
      ctxR.fillStyle = `rgb(${baseRgh},${baseRgh},${baseRgh})`;
      ctxR.fillRect(seg.x, y0, seg.w, plankH);

      const grainDir = rand() > 0.5 ? 1 : -1;
      const waveAmp = 1.5 + rand() * 3.4;
      const waveFreq = 0.008 + rand() * 0.012;
      const phase = rand() * 6.28;
      for (let g = 0; g < 32; g++) {
        const gy = y0 + (g / 32) * plankH;
        ctxA.strokeStyle = rand() > 0.42
          ? `rgba(54, 30, 14, ${(0.05 + rand() * 0.13).toFixed(3)})`
          : `rgba(235, 192, 138, ${(0.04 + rand() * 0.08).toFixed(3)})`;
        ctxA.lineWidth = 0.8 + rand() * 2.0;
        ctxA.beginPath();
        for (let px = seg.x; px <= seg.x + seg.w; px += 22) {
          const wy = gy + Math.sin(px * waveFreq * grainDir + phase + g * 0.25) * waveAmp;
          if (px === seg.x) ctxA.moveTo(px, wy); else ctxA.lineTo(px, wy);
        }
        ctxA.stroke();
      }
      for (let sc = 0; sc < 3; sc++) {
        const sx = seg.x + rand() * seg.w, sy = y0 + rand() * plankH, sr = 24 + rand() * 52;
        const grad = ctxR.createRadialGradient(sx, sy, 2, sx, sy, sr);
        grad.addColorStop(0, rand() > 0.45 ? 'rgba(175,175,175,0.38)' : 'rgba(38,38,38,0.35)');
        grad.addColorStop(1, 'rgba(100,100,100,0)');
        ctxR.fillStyle = grad; ctxR.beginPath(); ctxR.arc(sx, sy, sr, 0, Math.PI * 2); ctxR.fill();
      }
    }
    ctxA.fillStyle = 'rgba(28, 16, 8, 0.84)'; ctxA.fillRect(0, y0, S, 4);
    ctxR.fillStyle = 'rgb(245,245,245)'; ctxR.fillRect(0, y0, S, 5);
    ctxB.fillStyle = 'rgb(18,18,18)'; ctxB.fillRect(0, y0, S, 5);
    ctxA.fillStyle = 'rgba(28, 16, 8, 0.78)'; ctxA.fillRect(xSplit - 2, y0, 4, plankH);
    ctxR.fillStyle = 'rgb(245,245,245)'; ctxR.fillRect(xSplit - 2, y0, 4, plankH);
    ctxB.fillStyle = 'rgb(18,18,18)'; ctxB.fillRect(xSplit - 2, y0, 4, plankH);
  }

  return {
    map: finalizeTex(cAlb, { srgb: true, repeat: [7, 6], aniso }),
    roughnessMap: finalizeTex(cRgh, { repeat: [7, 6], aniso }),
    bumpMap: finalizeTex(cBmp, { repeat: [7, 6], aniso }),
  };
}

/**
 * 3. BEDROOM SOFT CREAM WOVEN CARPET (1024x1024 PBR)
 */
export function createBedroomCarpetTextures(aniso = 8) {
  const S = 1024;
  const cAlb = makeCanvas(S, S), ctxA = cAlb.getContext('2d');
  const cBmp = makeCanvas(S, S), ctxB = cBmp.getContext('2d');

  ctxA.fillStyle = '#d4c3aa'; ctxA.fillRect(0, 0, S, S);
  ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, S, S);

  const rand = seededRand(6161);
  for (let i = 0; i < 32000; i++) {
    const x = rand() * S, y = rand() * S;
    const bv = Math.floor(140 + rand() * 115);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, y, 2.5, 2.5);
    if (i % 2 === 0) {
      ctxA.fillStyle = rand() > 0.5 ? 'rgba(255,248,236,0.16)' : 'rgba(116,96,74,0.12)';
      ctxA.fillRect(x, y, 3, 2);
    }
  }
  return {
    map: finalizeTex(cAlb, { srgb: true, repeat: [3, 3], aniso }),
    bumpMap: finalizeTex(cBmp, { repeat: [3, 3], aniso }),
  };
}

/**
 * 4. BATHROOM TURQUOISE-AQUA SQUARE CERAMIC TILES (1024x1024 — EXACT IMAGE 1 BATHROOM!)
 */
export function createBathroomAquaTileTextures(aniso = 8) {
  const S = 1024;
  const cAlb = makeCanvas(S, S), ctxA = cAlb.getContext('2d');
  const cRgh = makeCanvas(S, S), ctxR = cRgh.getContext('2d');
  const cBmp = makeCanvas(S, S), ctxB = cBmp.getContext('2d');

  // Crisp light ceramic grout
  ctxA.fillStyle = '#cfeef2'; ctxA.fillRect(0, 0, S, S);
  ctxR.fillStyle = '#dcdcdc'; ctxR.fillRect(0, 0, S, S);
  ctxB.fillStyle = '#262626'; ctxB.fillRect(0, 0, S, S);

  const rand = seededRand(4242);
  const grid = 12;
  const cell = S / grid;
  const grout = 6;
  const palette = ['#2db8c6', '#3ec6d4', '#26adc0', '#4ad0dd', '#34becb'];

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const x = c * cell + grout * 0.5;
      const y = r * cell + grout * 0.5;
      const w = cell - grout;
      const h = cell - grout;
      ctxA.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctxA.fillRect(x, y, w, h);
      const rv = Math.floor(38 + rand() * 34);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x, y, w, h);
      ctxB.fillStyle = 'rgb(218,218,218)';
      ctxB.fillRect(x, y, w, h);
    }
  }

  return {
    map: finalizeTex(cAlb, { srgb: true, repeat: [6, 3.8], aniso }),
    roughnessMap: finalizeTex(cRgh, { repeat: [6, 3.8], aniso }),
    bumpMap: finalizeTex(cBmp, { repeat: [6, 3.8], aniso }),
  };
}

/**
 * 5. WEATHERED VINTAGE HARDCOVER COOKBOOK TEXTURES (EXACT IMAGE 2 STACKED COOKBOOKS!)
 */
export function createCookbookTextures(title, bgHex, spineHex, aniso = 8) {
  // Cover canvas
  const cCov = makeCanvas(512, 640), ctx = cCov.getContext('2d');
  ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 512, 640);
  // Subtle aged woven linen fabric grain & worn scuff edges
  const rand = seededRand(title.length * 913 + 7);
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,235,0.06)' : 'rgba(28,22,16,0.08)';
    ctx.fillRect(rand() * 512, rand() * 640, 3, 2);
  }
  // Worn distressed cover edge border
  ctx.strokeStyle = 'rgba(235, 220, 185, 0.35)';
  ctx.lineWidth = 14; ctx.strokeRect(18, 18, 476, 604);
  ctx.strokeStyle = 'rgba(245, 224, 168, 0.55)';
  ctx.lineWidth = 3; ctx.strokeRect(36, 36, 440, 568);

  // Embossed vintage serif COOKBOOK title!
  ctx.fillStyle = '#e8dfc4';
  ctx.font = 'bold 56px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 210);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = 'rgba(232, 222, 195, 0.82)';
  ctx.fillText('HOME KITCHEN CLASSICS', 256, 265);
  ctx.fillRect(140, 295, 232, 3);

  // Finely striated book page-leaf edge texture + deep bump map!
  const cPag = makeCanvas(256, 256), ctxP = cPag.getContext('2d');
  const cPagB = makeCanvas(256, 256), ctxPB = cPagB.getContext('2d');
  ctxP.fillStyle = '#e0d5bc'; ctxP.fillRect(0, 0, 256, 256);
  ctxPB.fillStyle = '#b0b0b0'; ctxPB.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const dark = (y % 6 === 0) || (rand() > 0.72);
    ctxP.fillStyle = dark ? 'rgba(98,82,58,0.42)' : 'rgba(255,250,236,0.45)';
    ctxP.fillRect(0, y, 256, 1.5);
    ctxPB.fillStyle = dark ? '#343434' : '#ececec';
    ctxPB.fillRect(0, y, 256, 1.5);
  }
  // Subtle aged thumb-worn yellowing vignette along page edges
  const pgG = ctxP.createLinearGradient(0, 0, 256, 0);
  pgG.addColorStop(0, 'rgba(130,98,56,0.22)');
  pgG.addColorStop(0.5, 'rgba(130,98,56,0.0)');
  pgG.addColorStop(1, 'rgba(130,98,56,0.22)');
  ctxP.fillStyle = pgG; ctxP.fillRect(0, 0, 256, 256);

  // Aged book spine texture with gold-foil embossed lettering & raised ribs
  const cSpn = makeCanvas(256, 512), ctxS = cSpn.getContext('2d');
  ctxS.fillStyle = spineHex; ctxS.fillRect(0, 0, 256, 512);
  for (const ry of [44, 62, 118, 392, 448, 466]) {
    ctxS.fillStyle = 'rgba(24,14,8,0.45)'; ctxS.fillRect(8, ry + 5, 240, 5);
    ctxS.fillStyle = '#e8c468'; ctxS.fillRect(10, ry, 236, 6);
  }
  ctxS.save();
  ctxS.translate(128, 256); ctxS.rotate(-Math.PI / 2);
  ctxS.fillStyle = 'rgba(20,12,4,0.45)';
  ctxS.font = 'bold 46px Georgia, serif'; ctxS.textAlign = 'center'; ctxS.textBaseline = 'middle';
  ctxS.fillText(title, 2, 2);
  const goldG = ctxS.createLinearGradient(-120, -24, 120, 24);
  goldG.addColorStop(0, '#f3d884'); goldG.addColorStop(0.5, '#fff0b8'); goldG.addColorStop(1, '#c99a3e');
  ctxS.fillStyle = goldG;
  ctxS.fillText(title, 0, 0);
  ctxS.restore();

  return {
    coverMap: finalizeTex(cCov, { srgb: true, aniso }),
    pageMap: finalizeTex(cPag, { srgb: true, aniso }),
    pageBumpMap: finalizeTex(cPagB, { aniso }),
    spineMap: finalizeTex(cSpn, { srgb: true, aniso }),
  };
}

/**
 * 6. PHOTOREALISTIC CRINKLED CEREAL BAG LABEL TEXTURE (EXACT IMAGE 2 SPILLED CEREAL BAG!)
 */
export function createCerealBagTexture(aniso = 8) {
  const W = 512, H = 512;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f4ebd4');
  g.addColorStop(0.55, '#eadbc0');
  g.addColorStop(1, '#d8c39d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // Retro navy header banner + gold border
  ctx.fillStyle = '#244272'; ctx.fillRect(0, 0, W, 118);
  ctx.fillStyle = '#f2c444'; ctx.fillRect(0, 116, W, 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 56px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText("TOASTY O's", W / 2, 76);

  // Realistic illustrated bowl of golden toasted oat O-rings
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath(); ctx.ellipse(W / 2, 310, 158, 128, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#365688'; ctx.lineWidth = 10; ctx.stroke();

  const rand = seededRand(2718);
  for (let i = 0; i < 42; i++) {
    const a = rand() * 6.28, rad = rand() * 110;
    const ox = W / 2 + Math.cos(a) * rad, oy = 310 + Math.sin(a) * rad * 0.78;
    ctx.strokeStyle = rand() > 0.4 ? '#c99242' : '#deb062';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(ox, oy, 15, 0, Math.PI * 2); ctx.stroke();
  }
  // Subtle crisp barcode block in lower-left corner (photorealistic detail from Image 2!)
  ctx.fillStyle = '#ffffff'; ctx.fillRect(28, 412, 120, 72);
  ctx.fillStyle = '#1e2024';
  for (let bx = 36; bx < 138; bx += 6) ctx.fillRect(bx, 420, (bx % 12 === 0 ? 3 : 2), 54);

  return finalizeTex(c, { srgb: true, aniso });
}


/**
 * 7. BRUSHED STAINLESS STEEL PBR (Kitchen Fridge & Stainless Trash Can — Image 2!)
 */
export function createBrushedSteelTextures(aniso = 8) {
  const S = 512;
  const cRgh = makeCanvas(S, S), ctxR = cRgh.getContext('2d');
  const cBmp = makeCanvas(S, S), ctxB = cBmp.getContext('2d');
  ctxR.fillStyle = '#404040'; ctxR.fillRect(0, 0, S, S);
  ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, S, S);
  const rand = seededRand(7711);
  for (let y = 0; y < S; y++) {
    const v = Math.floor(42 + rand() * 34);
    ctxR.fillStyle = `rgb(${v},${v},${v})`; ctxR.fillRect(0, y, S, 1);
    const bv = Math.floor(108 + rand() * 40);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`; ctxB.fillRect(0, y, S, 1);
  }
  return {
    roughnessMap: finalizeTex(cRgh, { repeat: [2, 3], aniso }),
    bumpMap: finalizeTex(cBmp, { repeat: [2, 3], aniso }),
  };
}

/**
 * 8. SOFT RADIAL CONTACT AO SHADOW TEXTURE
 */
export function createContactAOTexture() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  g.addColorStop(0, 'rgba(14, 12, 10, 0.68)');
  g.addColorStop(0.55, 'rgba(14, 12, 10, 0.28)');
  g.addColorStop(1, 'rgba(14, 12, 10, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return finalizeTex(c, { aniso: 2 });
}

/**
 * 9. PLUSH WOVEN LIVING ROOM RUG TEXTURE
 */
export function createRugTextures(aniso = 8) {
  const S = 512;
  const cAlb = makeCanvas(S, S), ctxA = cAlb.getContext('2d');
  const cBmp = makeCanvas(S, S), ctxB = cBmp.getContext('2d');
  ctxA.fillStyle = '#cfd4bc'; ctxA.fillRect(0, 0, S, S);
  ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, S, S);
  ctxA.strokeStyle = '#9aa88a'; ctxA.lineWidth = 18; ctxA.strokeRect(24, 24, S - 48, S - 48);
  const rand = seededRand(5555);
  for (let i = 0; i < 12000; i++) {
    const x = rand() * S, y = rand() * S;
    const v = Math.floor(150 + rand() * 105);
    ctxB.fillStyle = `rgb(${v},${v},${v})`; ctxB.fillRect(x, y, 2.5, 2.5);
  }
  return {
    map: finalizeTex(cAlb, { srgb: true, aniso }),
    bumpMap: finalizeTex(cBmp, { aniso }),
  };
}

/**
 * 10. CRINKLED TRANSLUCENT MASKING TAPE TEXTURE (Pins Hot Wheels track edges to floor!)
 */
export function createMaskingTapeTextures(aniso = 4) {
  const W = 256, H = 64;
  const cAlb = makeCanvas(W, H), ctxA = cAlb.getContext('2d');
  const cBmp = makeCanvas(W, H), ctxB = cBmp.getContext('2d');
  const rand = seededRand(9012);

  ctxA.clearRect(0, 0, W, H);
  ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, W, H);

  // Hand-torn jagged left/right ends
  ctxA.beginPath();
  ctxA.moveTo(8, 3);
  ctxA.lineTo(W - 8, 3);
  for (let y = 3; y <= H - 3; y += 6) ctxA.lineTo(W - 4 - rand() * 9, y);
  ctxA.lineTo(8, H - 3);
  for (let y = H - 3; y >= 3; y -= 6) ctxA.lineTo(4 + rand() * 9, y);
  ctxA.closePath();
  ctxA.fillStyle = '#efe5c8';
  ctxA.fill();

  // Crepe paper diagonal micro-wrinkles
  for (let i = 0; i < 95; i++) {
    const x = 10 + rand() * (W - 20);
    ctxA.strokeStyle = rand() > 0.5 ? 'rgba(255,252,240,0.28)' : 'rgba(165,146,110,0.18)';
    ctxA.lineWidth = 1 + rand() * 2.5;
    ctxA.beginPath(); ctxA.moveTo(x, 4); ctxA.lineTo(x + (rand() - 0.5) * 14, H - 4); ctxA.stroke();
    ctxB.strokeStyle = rand() > 0.5 ? '#c6c6c6' : '#4a4a4a';
    ctxB.lineWidth = 2;
    ctxB.beginPath(); ctxB.moveTo(x, 0); ctxB.lineTo(x + (rand() - 0.5) * 14, H); ctxB.stroke();
  }

  return {
    map: finalizeTex(cAlb, { srgb: true, aniso }),
    bumpMap: finalizeTex(cBmp, { aniso }),
  };
}

/**
 * 11. MICRO-RIPPLE WATER PUDDLE NORMAL/BUMP TEXTURE (Bathroom flood & Kitchen wet spots!)
 */
export function createWaterRippleBumpTexture(aniso = 8) {
  const S = 256;
  const c = makeCanvas(S, S), ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S);
  const rand = seededRand(3141);
  for (let i = 0; i < 34; i++) {
    const cx = rand() * S, cy = rand() * S;
    for (let r = 8; r < 52; r += 11) {
      ctx.strokeStyle = r % 22 === 8 ? 'rgba(215,215,215,0.22)' : 'rgba(55,55,55,0.20)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  return finalizeTex(c, { repeat: [6, 4], aniso });
}

/**
 * 12. SUBTLE PAINTED DRYWALL MICRO-PLASTER BUMP (Eliminates CGI flat walls!)
 */
export function createWallPlasterBumpTexture(aniso = 4) {
  const S = 256;
  const c = makeCanvas(S, S), ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S);
  const rand = seededRand(4049);
  for (let i = 0; i < 9000; i++) {
    const v = Math.floor(110 + rand() * 38);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * S, rand() * S, 2, 2);
  }
  return finalizeTex(c, { repeat: [12, 4], aniso });
}

/**
 * 13. QUILTED TOILET PAPER EMBOSS TEXTURE
 */
export function createToiletPaperTexture(aniso = 4) {
  const S = 256;
  const cB = makeCanvas(S, S), ctx = cB.getContext('2d');
  ctx.fillStyle = '#909090'; ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = '#525252'; ctx.lineWidth = 2;
  const step = 32;
  for (let y = -S; y < S * 2; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y + S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(S, y); ctx.lineTo(0, y + S); ctx.stroke();
  }
  // Perforated sheet tear dots
  ctx.fillStyle = '#242424';
  for (let x = 4; x < S; x += 12) ctx.fillRect(x, 126, 6, 3);
  return finalizeTex(cB, { repeat: [3, 2], aniso });
}

/**
 * 14. WOODEN TOY BLOCK ENGRAVED FACE TEXTURE
 */
export function createToyBlockTexture(aniso = 4) {
  const S = 256;
  const c = makeCanvas(S, S), ctx = c.getContext('2d');
  ctx.fillStyle = '#f2eadc'; ctx.fillRect(0, 0, S, S);
  const rand = seededRand(7171);
  for (let y = 0; y < S; y += 3) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(160,120,76,0.09)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y, S, 2);
  }
  // Beveled carved toy block frame
  ctx.strokeStyle = 'rgba(40,28,18,0.22)'; ctx.lineWidth = 14; ctx.strokeRect(14, 14, S - 28, S - 28);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; ctx.strokeRect(24, 24, S - 48, S - 48);
  return finalizeTex(c, { srgb: true, aniso });
}


/**
 * 15. MINIATURE SPICE JAR LABEL TEXTURE
 */
export function createSpiceLabelTexture(title, bandHex, aniso = 4) {
  const W = 256, H = 128;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = bandHex; ctx.fillRect(0, 0, W, 24); ctx.fillRect(0, H - 18, W, 18);
  ctx.fillStyle = '#23201c';
  ctx.font = '900 32px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, 62);
  ctx.fillStyle = '#6c6258'; ctx.font = '700 13px sans-serif';
  ctx.fillText('GOURMET KITCHEN SPICE', W / 2, 94);
  return finalizeTex(c, { srgb: true, aniso });
}

