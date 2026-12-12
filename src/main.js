/**
 * LALAMOVE: DELIVER FASTER — Racing game engine
 * Combines:
 * - Image 1's 5-Room Closed Orange Hot Wheels Plastic Track (Living -> Bedroom -> Dining -> Kitchen Spiral -> Bathroom Splash)
 * - Image 2's Photorealistic 5200K Daylight PBR + Macro Shallow-DOF Bokeh + High-Threshold Silk Bloom + Frosted Glass Racing HUD
 * - Full-size Lalamove Vans with steering, rolling wheels and working brake lights
 * - 5 Independently Sculpted Toy Character GLBs cheering trackside across all 5 rooms!
 * - Overpass-safe 3D Track-Spline Physics, 2-Stage Drift Boost (Blue -> Explosive Orange + Chromatic Aberration),
 *   Sector/Lap Timer & Live 5-Room Circuit Mini-Map!
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { AIRPORT_SUN_DIRECTION } from './airport_coast.js';

import { createLivingRoomEnvironment, createSunlitCoastalEnvironment, createSunsetAirportEnvironment } from './textures.js';
import { createLalamoveVan, createGhostVanMesh } from './van.js';
import {
  getCloudMode, fetchLeaderboard, submitRecord, getSavedPlayerName,
  savePersonalBestIfFaster,
  encodeGhostSamples, decodeGhostSamples, sampleGhostAtTime, computeChallengeDelta, MAX_GHOST_SAMPLES,
  buildChallengeShareUrl, parseChallengeFromUrl,
} from './cloud.js';
import { buildHouseholdGimmicks } from './gimmicks.js';

// Mobile / touch device detection (coarse pointer OR touch-capable small screens)
const IS_MOBILE = (() => {
  try {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    const forced = new URLSearchParams(window.location.search).get('mobile') === '1';
    return forced || (coarse && touch);
  } catch {
    return false;
  }
})();
if (IS_MOBILE) document.body.classList.add('is-mobile');

const graphicsStorageKey = 'lalamove_graphics_preset';
const isGraphicsPreset = (value) => value === 'quality' || value === 'performance';
const graphicsPreset = (() => {
  const requested = new URLSearchParams(location.search).get('graphics');
  if (isGraphicsPreset(requested)) return requested;
  try {
    const saved = localStorage.getItem(graphicsStorageKey);
    if (isGraphicsPreset(saved)) return saved;
  } catch { /* The device default works when storage is unavailable. */ }
  return IS_MOBILE ? 'performance' : 'quality';
})();
const IS_PERFORMANCE = graphicsPreset === 'performance';
const USE_COMPACT_GRAPHICS = IS_MOBILE || IS_PERFORMANCE;
document.documentElement.dataset.graphicsPreset = graphicsPreset;

function applyGraphicsPreset(preset) {
  if (!isGraphicsPreset(preset) || preset === graphicsPreset) return;
  const next = new URL(location.href);
  try {
    localStorage.setItem(graphicsStorageKey, preset);
    if (next.searchParams.has('graphics')) next.searchParams.delete('graphics');
  } catch {
    next.searchParams.set('graphics', preset);
  }
  if (next.href === location.href) location.reload();
  else location.replace(next.href);
}

const graphicsSettings = document.getElementById('graphics-preset');
if (graphicsSettings) {
  graphicsSettings.querySelector(`input[value="${graphicsPreset}"]`).checked = true;
  graphicsSettings.addEventListener('change', (event) => applyGraphicsPreset(event.target.value));
  graphicsSettings.hidden = false;
}
import { buildHotWheelsTrack, TRACK_HALF_W } from './track.js';
import { buildDeliveryTrack, DELIVERY_MINIMAP_ROOMS } from './track_delivery.js';
import { buildAirportTrack, AKAGI_MINIMAP_ROOMS, AKAGI_CHECKPOINT_U, AKAGI_TABLE } from './track_akagi_airport.js';
import { buildPetShopTrack, PET_SHOP_SCALE, SHOP_MINIMAP_BOUNDS, SHOP_MINIMAP_ZONES } from './track_pet_shop.js';
import { buildPetShopWorld } from './world_pet_shop.js';
import { buildFiveRoomApartment } from './world.js';
import { buildDeliveryWorld, DELIVERY_ROOM_PROFILES } from './world_delivery.js';
import { buildAirportWorld, AIRPORT_ROOM_PROFILES } from './world_akagi_airport.js';
import { AIRPORT_WORLD_SCALE } from './vehicle_dimensions.js';
import { applyAirportPavement, applyScannedRoadSurface } from './airport_surface.js';
import { createToyAudioEngine } from './audio.js';
import { createGameJuiceParticles, spawnTracksideToySpectators } from './gameplay.js';
import { createGameViewport } from './game_viewport.js';

const launchParams = new URLSearchParams(location.search);
const TRACK_ID = launchParams.get('track') === 'pet-shop' ? 'pet-shop' : 'airport';
const IS_DELIVERY = TRACK_ID === 'delivery';
const IS_AIRPORT = TRACK_ID === 'airport';
const IS_PET_SHOP = TRACK_ID === 'pet-shop';
const IS_SPRINT = IS_AIRPORT || IS_PET_SHOP;
const courseId = IS_PET_SHOP ? 'paw-and-polish-miniature'
  : (IS_AIRPORT ? 'sunset-airport-full-size-checked-finish' : '');
const bestKey = courseId || TRACK_ID;
const worldScale = IS_SPRINT ? AIRPORT_WORLD_SCALE : 1;
const useOriginalPavement = launchParams.get('road') === 'original';
const IS_OUTDOOR = IS_DELIVERY || (IS_SPRINT && !IS_PET_SHOP);
if (IS_PET_SHOP) document.body.classList.add('is-pet-shop');

// Sync Title Screen track selector pills & subtitles immediately
{
  const eyebrow = document.getElementById('title-eyebrow');
  const sub = document.getElementById('title-sub');
  const mmTitle = document.getElementById('mm-title');
  if (eyebrow) eyebrow.textContent = IS_AIRPORT
    ? 'LALAMOVE AIRPORT · SUNSET DOWNHILL'
    : (IS_DELIVERY ? '1:52 LALAMOVE MINIATURE DRIFT GP' : '1:52 HOT WHEELS 5-ROOM APARTMENT');
  if (sub) sub.textContent = IS_AIRPORT
    ? 'Sunset International Airport · Departures Skybridge · Airside Pier · Cargo Apron · Runway 07R'
    : (IS_DELIVERY
      ? 'Airport Cargo · Pet Shop · Artisan Cake Shop · Furniture Moving Warehouse'
      : 'Living Room · Bedroom · Dining Room · Kitchen Cookbook Spiral · Bathroom Splash');
  if (mmTitle) mmTitle.textContent = IS_PET_SHOP ? 'Grooming Salon'
    : (IS_AIRPORT ? 'Airport' : (IS_DELIVERY ? 'Delivery GP' : '5-Room Circuit'));
  if (IS_SPRINT) document.getElementById('mm-scale').textContent = IS_PET_SHOP ? `1:${PET_SHOP_SCALE}` : '1:1';
  document.querySelectorAll('.track-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.track === TRACK_ID);
    btn.addEventListener('click', () => {
      const target = btn.dataset.track;
      if (target === TRACK_ID) return;
      const u = new URL(window.location.href);
      u.searchParams.set('track', target);
      window.location.href = u.toString();
    });
  });
}

// =========================================================================
// PHOTOREALISTIC 1:43 MACRO BOKEH DOF + RADIAL CHROMATIC ABERRATION + VIGNETTE
// =========================================================================
const MacroCinemaShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1440, 860) },
    uFocusY: { value: 0.42 },
    uBokehStrength: { value: 1.05 },
    uChromatic: { value: 0.0004 },
    uVignette: { value: 0.20 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uFocusY;
    uniform float uBokehStrength;
    uniform float uChromatic;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      // Shallow Macro Photography Depth of Field (Background fridge/cabinets soften into creamy bokeh like Image 2!)
      float distFromFocus = abs(vUv.y - uFocusY);
      float coc = smoothstep(0.15, 0.48, distFromFocus) * uBokehStrength;

      vec2 invRes = 1.0 / uResolution;
      vec3 accum = vec3(0.0);
      float wSum = 0.0;

      if (coc > 0.015) {
        const float GOLDEN_ANGLE = 2.39996323;
        float maxRad = coc * 5.6;
        accum += texture2D(tDiffuse, vUv).rgb;
        wSum += 1.0;

        for (int i = 1; i <= 8; i++) {
          float fi = float(i);
          float r = sqrt(fi / 8.0) * maxRad;
          float ang = fi * GOLDEN_ANGLE;
          vec2 off = vec2(cos(ang), sin(ang)) * r * invRes;
          vec3 s = texture2D(tDiffuse, clamp(vUv + off, vec2(0.001), vec2(0.999))).rgb;
          float luma = dot(s, vec3(0.299, 0.587, 0.114));
          float w = 1.0 + smoothstep(0.95, 2.2, luma) * 1.45;
          accum += s * w;
          wSum += w;
        }
        accum /= wSum;
      } else {
        accum = texture2D(tDiffuse, vUv).rgb;
      }

      // Dynamic Speed Edge Chromatic Aberration (Boost / Drift Surge!)
      vec2 radial = vUv - vec2(0.5, 0.5);
      float edgeFactor = dot(radial, radial);
      if (uChromatic > 0.0006) {
        vec2 caOff = radial * (uChromatic * (0.4 + edgeFactor * 2.2));
        float rCh = texture2D(tDiffuse, clamp(vUv + caOff, vec2(0.001), vec2(0.999))).r;
        float bCh = texture2D(tDiffuse, clamp(vUv - caOff, vec2(0.001), vec2(0.999))).b;
        accum.r = mix(accum.r, rCh, 0.72);
        accum.b = mix(accum.b, bCh, 0.72);
      }

      // Clean Subtle Optical Vignette
      vec2 vCoord = radial * vec2(1.16, 1.0);
      float vig = 1.0 - smoothstep(0.22, 0.84, dot(vCoord, vCoord)) * uVignette;
      accum *= mix(vec3(0.90, 0.91, 0.93), vec3(1.0), vig);

      gl_FragColor = vec4(accum, 1.0);
    }
  `,
};

// =========================================================================
// 1. RENDERER, 5200K PHOTOREALISTIC DAYLIGHT LIGHTING & COMPOSER
// =========================================================================
const canvas = document.getElementById('game-canvas');
const graphicsRecovery = document.getElementById('graphics-recovery');
const graphicsStatus = document.getElementById('graphics-status');
let graphicsLost = false;
let graphicsLossCount = 0;
let gameReady = false;
let resizePending = false;
const gameViewport = createGameViewport(IS_MOBILE, (orientationChanged) => {
  resizePending = true;
  if (gameReady && orientationChanged) clearAllTouchInputs();
});
function showGraphicsStatus(message) {
  graphicsStatus.textContent = message;
  graphicsRecovery.hidden = false;
}
document.getElementById('btn-reload-game').addEventListener('click', () => location.reload());

const choosePerformance = document.getElementById('btn-use-performance');
if (choosePerformance) {
  choosePerformance.hidden = IS_PERFORMANCE;
  choosePerformance.addEventListener('click', () => applyGraphicsPreset('performance'));
}
const recoveryStorageKey = `lalamove_graphics_recovery_${graphicsPreset}`;
const pixelRatios = IS_PERFORMANCE ? [1, 0.85, 0.7] : [1.25, 1.1, 1, 0.85, 0.7];
const pixelBudget = IS_MOBILE ? (IS_PERFORMANCE ? 500_000 : 740_000) : 1_100_000;
const lowResolutionLevel = pixelRatios.length - 1;
let resolutionLevel = 0;
if (USE_COMPACT_GRAPHICS) {
  try {
    if (sessionStorage.getItem(recoveryStorageKey) === '1' ||
        (IS_MOBILE && IS_PERFORMANCE && sessionStorage.getItem('lalamove_graphics_recovery') === '1')) {
      resolutionLevel = lowResolutionLevel;
    }
  } catch { /* Storage can be unavailable in private browser sessions. */ }
}
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !USE_COMPACT_GRAPHICS,
    powerPreference: USE_COMPACT_GRAPHICS ? 'default' : 'high-performance',
  });
} catch (error) {
  showGraphicsStatus('3D graphics could not start. Reload the game to try again.');
  throw error;
}
const airportLight = AIRPORT_ROOM_PROFILES.air_s1;
function resizeCompactBuffer(width, height) {
  const pixelRatio = Math.min(
    window.devicePixelRatio || 1, pixelRatios[resolutionLevel], Math.sqrt(pixelBudget / (width * height))
  );
  if (renderer.getPixelRatio() !== pixelRatio || canvas.width !== Math.floor(width * pixelRatio)
      || canvas.height !== Math.floor(height * pixelRatio)) {
    renderer.setDrawingBufferSize(width, height, pixelRatio);
  }
}
if (USE_COMPACT_GRAPHICS) resizeCompactBuffer(gameViewport.width, gameViewport.height);
else {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(gameViewport.width, gameViewport.height, false);
}
renderer.toneMapping = IS_AIRPORT ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = IS_AIRPORT
  ? (IS_MOBILE ? 0.99 : 0.96)
  : (IS_PET_SHOP ? 0.97 : (IS_OUTDOOR ? (IS_MOBILE ? 0.90 : 0.87) : (IS_MOBILE ? 0.96 : 0.90)));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = IS_AIRPORT || IS_PET_SHOP || USE_COMPACT_GRAPHICS ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = !USE_COMPACT_GRAPHICS;
renderer.shadowMap.needsUpdate = true;

const maxAniso = Math.min(IS_PERFORMANCE ? 4 : (IS_MOBILE ? 6 : 8), renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color(IS_PET_SHOP ? '#454037' : (IS_AIRPORT ? '#3c264a' : (IS_OUTDOOR ? '#2b82dc' : '#d2dae2')));
scene.fog = new THREE.FogExp2(
  IS_PET_SHOP ? '#594c3f' : (IS_AIRPORT ? '#a3abb4' : (IS_OUTDOOR ? '#7ebcf2' : '#d6dde4')),
  IS_PET_SHOP ? 0.00087 : (IS_AIRPORT ? 0.00019 : (IS_OUTDOOR ? 0.00085 : 0.0014))
);
scene.environmentIntensity = IS_AIRPORT ? airportLight.envInt : (IS_OUTDOOR ? 0.84 : 0.92);

const camera = new THREE.PerspectiveCamera(46, gameViewport.width / gameViewport.height, 0.18, IS_AIRPORT ? 13200 : (IS_OUTDOOR || IS_PET_SHOP ? 720 : 220));
// Preserve the original course coordinates for driving, camera and timing.
// A shared scene transform expresses the rendered layout in metres.
scene.scale.setScalar(worldScale);
scene.add(camera);

// Dramatic Golden-Hour Sunset (Airport) OR Golden-Afternoon Sunlight (Delivery GP) + Deep Cool-Sky Shadows!
const sunOffset = IS_AIRPORT
  ? AIRPORT_SUN_DIRECTION.clone().multiplyScalar(135)
  : (IS_PET_SHOP ? new THREE.Vector3(-32, 49, 38) : (IS_OUTDOOR ? new THREE.Vector3(-48, 36, -32) : new THREE.Vector3(-30, 26, -24)));
const sunLight = new THREE.DirectionalLight(
  IS_AIRPORT ? airportLight.sunCol : (IS_OUTDOOR ? '#ffebc6' : '#fff8ee'),
  IS_AIRPORT ? airportLight.sunInt : (IS_OUTDOOR ? 2.68 : 2.05)
);
sunLight.position.copy(sunOffset);
sunLight.castShadow = true;
if (IS_AIRPORT || IS_PET_SHOP) {
  sunLight.shadow.radius = IS_PERFORMANCE ? 1.7 : 2.8;
  sunLight.shadow.intensity = IS_PET_SHOP ? 0.67 : 0.76;
}
const shadowMapRes = IS_PERFORMANCE ? 512 : (IS_MOBILE ? 1024 : 2048);
const shadowUpdateInterval = IS_PERFORMANCE ? 1 / 15 : 1 / 20;
sunLight.shadow.mapSize.set(shadowMapRes, shadowMapRes);
sunLight.shadow.camera.near = 4 * worldScale;
sunLight.shadow.camera.far = (IS_AIRPORT ? 255 : (IS_OUTDOOR ? 148 : 96)) * worldScale;
const shadowRange = IS_AIRPORT ? 52.0 : (IS_OUTDOOR || IS_PET_SHOP ? 36.0 : 13.5);
sunLight.shadow.camera.left = -shadowRange * worldScale;
sunLight.shadow.camera.right = shadowRange * worldScale;
sunLight.shadow.camera.top = shadowRange * worldScale;
sunLight.shadow.camera.bottom = -shadowRange * worldScale;
sunLight.shadow.bias = -0.00045;
sunLight.shadow.normalBias = (IS_OUTDOOR ? 0.045 : 0.025) * worldScale;
scene.add(sunLight);
scene.add(sunLight.target);

const hemiLight = new THREE.HemisphereLight(
  IS_AIRPORT ? airportLight.hemiSky : (IS_OUTDOOR ? '#4a92e2' : '#e8f0f8'),
  IS_AIRPORT ? '#898078' : (IS_OUTDOOR ? '#2a2826' : '#5c544b'),
  IS_AIRPORT ? airportLight.hemiInt : (IS_OUTDOOR ? 0.44 : 0.50)
);
scene.add(hemiLight);

const fillLight = new THREE.DirectionalLight(IS_AIRPORT ? '#bfcee2' : (IS_OUTDOOR ? '#68aef5' : '#dfe9f5'), IS_AIRPORT ? 0.20 : (IS_OUTDOOR ? 0.12 : 0.18));
fillLight.position.set(28, 16, 26);
scene.add(fillLight);

// The salon uses direct MSAA on desktop. Its close, bright lamps exposed bloom buffer artifacts.
let composer = null;
let cinemaPass = { uniforms: { uChromatic: { value: 0.0004 }, uVignette: { value: IS_OUTDOOR ? 0.14 : 0.20 }, uBokehStrength: { value: IS_OUTDOOR ? 0.0 : 1.05 }, uResolution: { value: new THREE.Vector2(gameViewport.width, gameViewport.height) } } };
if (!USE_COMPACT_GRAPHICS && !IS_PET_SHOP) {
  const rtWidth = Math.max(1, Math.floor(gameViewport.width * renderer.getPixelRatio()));
  const rtHeight = Math.max(1, Math.floor(gameViewport.height * renderer.getPixelRatio()));
  const renderTarget = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 2 : 0,
  });
  composer = new EffectComposer(renderer, renderTarget);
  composer.setSize(gameViewport.width, gameViewport.height);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(gameViewport.width, gameViewport.height),
    IS_AIRPORT ? 0.075 : (IS_OUTDOOR ? 0.14 : 0.20),
    IS_AIRPORT ? 0.52 : 0.38,
    IS_AIRPORT ? 1.6 : (IS_OUTDOOR ? 1.55 : 1.60)
  );
  composer.addPass(bloomPass);
  cinemaPass = new ShaderPass(MacroCinemaShader);
  cinemaPass.uniforms.uBokehStrength.value = IS_OUTDOOR ? 0.0 : 1.05;
  cinemaPass.uniforms.uVignette.value = IS_OUTDOOR ? 0.14 : 0.20;
  cinemaPass.uniforms.uResolution.value.set(gameViewport.width, gameViewport.height);
  composer.addPass(cinemaPass);
  composer.addPass(new OutputPass());
}
function renderFrame() {
  try {
    if (composer) composer.render();
    else renderer.render(scene, camera);
  } catch (error) {
    // The graphics driver can reset during a draw, before its loss event is dispatched.
    if (!renderer.getContext().isContextLost()) throw error;
  }
}

// Grounded Photorealistic Lighting Grading Profiles (Apartment + Delivery GP + Sunset Airport!)
const ROOM_PROFILES = {
  living:   { sunCol: new THREE.Color('#fff2de'), sunInt: 2.05, hemiSky: new THREE.Color('#eae6de'), hemiInt: 0.50, fogCol: new THREE.Color('#dad5cc'), envInt: 0.88 },
  bedroom:  { sunCol: new THREE.Color('#ffebd0'), sunInt: 1.90, hemiSky: new THREE.Color('#e6dfd6'), hemiInt: 0.46, fogCol: new THREE.Color('#d8cfc5'), envInt: 0.82 },
  dining:   { sunCol: new THREE.Color('#fff1da'), sunInt: 2.10, hemiSky: new THREE.Color('#e8e4dc'), hemiInt: 0.48, fogCol: new THREE.Color('#d8d2c8'), envInt: 0.88 },
  kitchen:  { sunCol: new THREE.Color('#ffffff'), sunInt: 2.15, hemiSky: new THREE.Color('#e4edf6'), hemiInt: 0.54, fogCol: new THREE.Color('#d2dae2'), envInt: 1.00 },
  bathroom: { sunCol: new THREE.Color('#e8faff'), sunInt: 1.95, hemiSky: new THREE.Color('#d2eef4'), hemiInt: 0.52, fogCol: new THREE.Color('#b6dce4'), envInt: 1.02 },
  ...DELIVERY_ROOM_PROFILES,
  ...AIRPORT_ROOM_PROFILES,
  shop_display: { sunCol: new THREE.Color('#ffe4b8'), sunInt: 1.34, hemiSky: new THREE.Color('#e7e4da'), hemiInt: .52, fogCol: new THREE.Color('#594c3f'), envInt: .52 },
  shop_supplies: { sunCol: new THREE.Color('#ffdbac'), sunInt: 1.18, hemiSky: new THREE.Color('#e2e4d8'), hemiInt: .57, fogCol: new THREE.Color('#53483e'), envInt: .53 },
  shop_grooming: { sunCol: new THREE.Color('#fff1d6'), sunInt: 1.51, hemiSky: new THREE.Color('#d8eafa'), hemiInt: .59, fogCol: new THREE.Color('#465253'), envInt: .62 },
  shop_checkout: { sunCol: new THREE.Color('#ffdaa6'), sunInt: 1.39, hemiSky: new THREE.Color('#e8dcce'), hemiInt: .55, fogCol: new THREE.Color('#5a483b'), envInt: .54 },
};

// =========================================================================
// 2. BUILD ACTIVE CIRCUIT (Track 2 Delivery GP or Track 1 5-Room Apartment) & LOAD CAD HIACE
// =========================================================================
const track = IS_PET_SHOP ? buildPetShopTrack(scene, maxAniso) : IS_AIRPORT
  ? buildAirportTrack(scene, maxAniso)
  : (IS_DELIVERY ? buildDeliveryTrack(scene, maxAniso) : buildHotWheelsTrack(scene, maxAniso));
const courseMetres = Math.round(track.totalLength * worldScale);
const checkpoints = IS_PET_SHOP ? track.checkpoints : AKAGI_CHECKPOINT_U;
if (IS_PET_SHOP) {
  const label = document.getElementById('course-label');
  label.textContent = `PAW & POLISH · GROOMING SALON · 1:${PET_SHOP_SCALE}`;
  label.hidden = false;
}
if (IS_AIRPORT) {
  const subtitle = document.getElementById('title-sub');
  if (subtitle) subtitle.textContent = 'Departures Skybridge · Airside Pier · Cargo Apron · Runway 07R (' +
    courseMetres.toLocaleString() + ' m)';
}
const world = IS_PET_SHOP ? buildPetShopWorld(scene, track, USE_COMPACT_GRAPHICS) : IS_AIRPORT
  ? buildAirportWorld(scene, track, maxAniso, USE_COMPACT_GRAPHICS)
  : (IS_DELIVERY
    ? buildDeliveryWorld(scene, track, maxAniso, IS_MOBILE)
    : buildFiveRoomApartment(scene, maxAniso, track, IS_MOBILE));
const gimmicks = IS_OUTDOOR || IS_PET_SHOP
  ? world.gimmicks
  : buildHouseholdGimmicks(scene, track, maxAniso, IS_MOBILE);
const audio = createToyAudioEngine();
const particles = createGameJuiceParticles(scene);

let fallbackEnvironment;
async function loadEnvironment() {
  const hasAirportPhoto = IS_AIRPORT && await world.loadLighting(renderer);
  if (renderer.getContext().isContextLost()) return;
  fallbackEnvironment?.dispose();
  fallbackEnvironment = null;
  if (hasAirportPhoto) return;
  fallbackEnvironment = IS_AIRPORT
    ? createSunsetAirportEnvironment(renderer)
    : (IS_OUTDOOR ? createSunlitCoastalEnvironment(renderer) : createLivingRoomEnvironment(renderer));
  scene.environment = fallbackEnvironment;
  scene.environmentRotation.y = 0;
}
const environmentReady = loadEnvironment();
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  graphicsLost = true;
  graphicsLossCount++;
  if (USE_COMPACT_GRAPHICS) {
    resolutionLevel = lowResolutionLevel;
    try { sessionStorage.setItem(recoveryStorageKey, '1'); } catch { /* Optional. */ }
  }
  if (gameReady) {
    clearAllInputs();
    audio.updateEngine({ active: false });
  }
  showGraphicsStatus('Graphics interrupted. The race will resume when graphics recover.');
});
canvas.addEventListener('webglcontextrestored', async () => {
  const recoveringLoss = graphicsLossCount;
  try {
    await environmentReady;
    if (recoveringLoss !== graphicsLossCount) return;
    await loadEnvironment();
    if (recoveringLoss !== graphicsLossCount || renderer.getContext().isContextLost()) return;
    resizePending = true;
    renderer.shadowMap.needsUpdate = true;
    if (gameReady) clearAllInputs();
    graphicsLost = false;
    graphicsRecovery.hidden = true;
  } catch (error) {
    if (recoveringLoss !== graphicsLossCount) return;
    console.error('Could not restore race graphics', error);
    showGraphicsStatus('Graphics could not recover. Reload the game to try again.');
  }
});

const [van, spectators, , , pavement] = await Promise.all([
  createLalamoveVan(maxAniso, { fullScale: IS_SPRINT, unitsPerMetre: 1 / worldScale }),
  IS_OUTDOOR || IS_PET_SHOP ? Promise.resolve({ colliders: [], update() {} }) : spawnTracksideToySpectators(scene, track),
  world.readyPromise || Promise.resolve(),
  environmentReady,
  IS_PET_SHOP ? applyScannedRoadSurface(track, maxAniso, USE_COMPACT_GRAPHICS) : IS_AIRPORT && !useOriginalPavement ? applyAirportPavement(track, world.pavement, maxAniso, {
    compactSurroundings: USE_COMPACT_GRAPHICS,
    compactRoad: IS_PERFORMANCE,
  }) : 'original',
]);
const allColliders = [
  ...(world.colliders || []),
  ...(spectators.colliders || []),
  ...(gimmicks.colliders || []),
];
let lastHitCollider = '';
// Hide floating orange 3D nav arrow in Hot Wheels circuit mode for ultra-clean Image-2 cinema look!
van.navPivot.visible = false;
van.root.rotation.order = 'YXZ';
// Feathered low-beam projection on the road ahead of the van.
if (IS_AIRPORT) {
  const beamWidth = 4.8;
  const beamLength = 10;
  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = beamCanvas.height = 128;
  const context = beamCanvas.getContext('2d');
  const image = context.createImageData(beamCanvas.width, beamCanvas.height);
  const smoothstep = THREE.MathUtils.smoothstep;
  for (let y = 0; y < image.height; y++) {
    const distance = y / (image.height - 1);
    const spread = 0.24 + 1.29 * distance;
    const falloff = smoothstep(distance, 0.0, 0.22) * (1 - smoothstep(distance, 0.24, 1.0));
    for (let x = 0; x < image.width; x++) {
      const metres = (x / (image.width - 1) - 0.5) * beamWidth;
      const fromNearestLamp = Math.abs(Math.abs(metres) - 0.52);
      const edge = 1 - smoothstep(fromNearestLamp, 0.04, spread);
      const offset = (y * image.width + x) * 4;
      image.data[offset] = 255;
      image.data[offset + 1] = 236;
      image.data[offset + 2] = 200;
      image.data[offset + 3] = 44 * falloff * edge;
    }
  }
  context.putImageData(image, 0, 0);
  const headBeamTex = new THREE.CanvasTexture(beamCanvas);
  headBeamTex.colorSpace = THREE.SRGBColorSpace;
  const headBeamGeo = new THREE.PlaneGeometry(beamWidth, beamLength);
  headBeamGeo.rotateX(-Math.PI / 2);
  const headBeam = new THREE.Mesh(
    headBeamGeo,
    new THREE.MeshBasicMaterial({
      map: headBeamTex,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    })
  );
  headBeam.name = 'Road headlight projection';
  headBeam.scale.setScalar(1 / worldScale);
  headBeam.position.set(0, 0.055, (van.bodyLength + beamLength) / (2 * worldScale));
  van.root.add(headBeam);
}
scene.add(van.root);

// Challenge mode uses the same van geometry as the player.
const ghostVan = createGhostVanMesh('GHOST', van.ghostTemplate, { fullScale: IS_SPRINT, unitsPerMetre: 1 / worldScale });
scene.add(ghostVan.root);

const startBtnEl = document.getElementById('btn-start');
if (startBtnEl) {
  const label = startBtnEl.querySelector('.lbl');
  if (label) label.textContent = 'START RACE';
  startBtnEl.disabled = false;
}

// Frosted Glass Racing HUD References (Matching Image 2!)
const ui = {
  titleOverlay: document.getElementById('title-overlay'),
  startBtn: startBtnEl,
  hudRoot: document.getElementById('hud-root'),
  sectorTitle: document.getElementById('sector-title'),
  centerTimer: document.getElementById('center-timer'),
  lapLabel: document.getElementById('lap-label'),
  rightTimer: document.getElementById('right-timer'),
  speedLine: document.getElementById('speed-line'),
  boostLine: document.getElementById('boost-line'),
  landmarkTitle: document.getElementById('landmark-title'),
  landmarkStatus: document.getElementById('landmark-status'),
  menuBtn: document.getElementById('btn-menu'),
  muteBtn: document.getElementById('btn-mute'),
  fpsVal: document.getElementById('fps-val'),
  toastBox: document.getElementById('toast-banner'),
  minimap: document.getElementById('minimap-canvas'),
  challengeCard: document.getElementById('challenge-card'),
  challengeName: document.getElementById('challenge-name'),
  challengeDelta: document.getElementById('challenge-delta'),
  countdown: document.getElementById('countdown'),
  results: document.getElementById('results-overlay'),
  resTitle: document.getElementById('res-title'),
  resTotal: document.getElementById('res-total'),
  resLaps: document.getElementById('res-laps'),
  resVerdict: document.getElementById('res-verdict'),
  resName: document.getElementById('res-name'),
  resSubmit: document.getElementById('btn-submit'),
  resSubmitStatus: document.getElementById('submit-status'),
  resShare: document.getElementById('btn-share'),
  resAgain: document.getElementById('btn-again'),
  resBoard: document.getElementById('btn-res-board'),
  resMenu: document.getElementById('btn-res-menu'),
  boardBtn: document.getElementById('btn-board'),
  board: document.getElementById('board-overlay'),
  boardList: document.getElementById('board-list'),
  boardClose: document.getElementById('btn-board-close'),
  challengeBanner: document.getElementById('challenge-banner'),
  challengeInvite: document.getElementById('challenge-invite-text'),
  challengeAccept: document.getElementById('btn-accept-challenge'),
  touch: document.getElementById('touch-controls'),
  touchMenu: document.getElementById('btn-touch-menu'),
  autoBtn: document.getElementById('btn-auto'),
  touchReset: document.getElementById('btn-touch-reset'),
};
const mmCtx = ui.minimap ? ui.minimap.getContext('2d') : null;

let toastTimer = 0;
function showToast(text, accentHex = '#f16622') {
  if (!ui.toastBox) return;
  ui.toastBox.textContent = text;
  ui.toastBox.style.borderLeftColor = accentHex;
  ui.toastBox.classList.add('visible');
  toastTimer = 2.6;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec * 100) % 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

// =========================================================================
// 3. VEHICLE STATE ON 3D TRACK SPLINE + LAP / SECTOR TIMING
// =========================================================================
const startSample = track.samples[0];
const startYaw = Math.atan2(startSample.tangent.x, startSample.tangent.z);
const startForward = startSample.tangent.clone().setY(0).normalize();
const finishSample = track.samples[track.N - 1];
const finishForward = finishSample.tangent.clone().setY(0).normalize();
const finishStripeEdge = (track.finishLineLength ?? 2.8) * 0.5 * finishForward.dot(finishSample.tangent);
const vanNoseOffset = van.bodyLength / (2 * worldScale);

const car = {
  x: startSample.pos.x,
  y: startSample.pos.y,
  z: startSample.pos.z,
  yaw: startYaw,
  vx: 0,
  vz: 0,
  steerAngle: 0,
  steerSmooth: 0,
  wheelSpin: 0,
  trackIdx: 0,
  prevProgress: 0,
  maxProgressThisLap: 0,
  lap: 1,
  totalLaps: IS_SPRINT ? checkpoints.length + 1 : 4,
  raceTime: 0,
  bestLap: null,
  lapStartTime: 0,
  lapTimes: [],
  lastSector: 1,
  driftCharge: 0,
  driftStage: 0,
  driftBoostTimer: 0,
  wasDrifting: false,
  throttleSmooth: 0,
  weightFwd: 0,
  isSlipping: false,
  airY: 0,
  airVy: 0,
  gimmickAlert: '',
  gimmickKey: '',
  pitchSpring: 0,
  rollSpring: 0,
  bounceY: 0,
  bounceVel: 0,
  sparkEmitAccum: 0,
  driftEmitAccum: 0,
  skidEmitAccum: 0,
  splashEmitAccum: 0,
  driftDir: 0,
  driftAngle: 0,
  driftBoostStage: 0,
  apexCooldown: 0,
  apexAlertTimer: 0,
  wallAlertTimer: 0,
  oversteerAlertTimer: 0,
  slipSpin: 0,
  wallHitCount: 0,
  apexCount: 0,
  proj: track.projectCar(startSample.pos.x, startSample.pos.y, startSample.pos.z, 0, true),
};

van.root.position.set(car.x, car.y, car.z);
van.root.rotation.y = car.yaw;

const keys = new Set();
const scriptInput = { throttle: 0, brake: 0, steer: 0, drift: false, active: false };
const touchState = { left: false, right: false, gas: false, brake: false, drift: false };
let autoAccel = false;
let isPlaying = false;          // true once the player leaves the title screen (countdown / racing / finished)
let racePhase = 'title';        // 'title' | 'countdown' | 'racing' | 'finished'
let countdownT = 0;
let lastCountdownShown = -1;
let simTime = 0;
let cameraShake = 0;
let customCameraOverride = null; // Optional camera override for Image-1 top-down / Image-2 hero QA shots!

// Challenge Mode state
let challengeTarget = null;      // { name, totalTime, lapTimes, bestLap, ghostSamples, ghostInterval }
let ghostRecord = [];            // Player's own 5 Hz trajectory this race
let ghostRecAccum = 0;
const GHOST_INTERVAL = 0.2;
let lastFinishedRecord = null;   // Most recent completed race (for submit & share)
let submittedThisRace = false;

function capSprintDeckEnds(idx) {
  const atStart = idx === 0;
  if (!atStart && idx !== track.N - 1) return;
  const { pos, tangent } = atStart ? startSample : finishSample;
  const direction = atStart ? startForward : finishForward;
  const sign = atStart ? -1 : 1;
  const deckLength = atStart ? track.startApproachLength : track.finishRunoffLength;
  const horizontal = direction.dot(tangent);
  const limit = deckLength * horizontal - vanNoseOffset;
  const distance = ((car.x - pos.x) * direction.x + (car.z - pos.z) * direction.z) * sign;
  if (!(distance > limit)) return;

  const excess = (distance - limit) * sign;
  car.x -= direction.x * excess;
  car.z -= direction.z * excess;
  car.y = pos.y + tangent.y * sign * limit / horizontal;
  const travel = car.vx * direction.x + car.vz * direction.z;
  if (travel * sign > 0) {
    car.vx -= direction.x * travel;
    car.vz -= direction.z * travel;
  }
}

function sprintFinishCrossing(prevX, prevZ, prevFwdX, prevFwdZ, fwdX, fwdZ) {
  const { x: tx, z: tz } = finishForward;
  if (fwdX * tx + fwdZ * tz < 0.25 ||
      (car.x - prevX) * tx + (car.z - prevZ) * tz <= 0 ||
      car.vx * tx + car.vz * tz <= 0) return null;

  const noseX = prevX - finishSample.pos.x + prevFwdX * vanNoseOffset;
  const noseZ = prevZ - finishSample.pos.z + prevFwdZ * vanNoseOffset;
  const nextX = car.x - finishSample.pos.x + fwdX * vanNoseOffset;
  const nextZ = car.z - finishSample.pos.z + fwdZ * vanNoseOffset;
  const before = noseX * tx + noseZ * tz - finishStripeEdge;
  const after = nextX * tx + nextZ * tz - finishStripeEdge;
  if (before >= 0 || after < 0) return null;

  const fraction = -before / (after - before);
  const crossX = THREE.MathUtils.lerp(noseX, nextX, fraction);
  const crossZ = THREE.MathUtils.lerp(noseZ, nextZ, fraction);
  const lateral = crossX * finishSample.right.x + crossZ * finishSample.right.z;
  return Math.abs(lateral) <= finishSample.halfW - 0.07 ? fraction : null;
}

function readInput() {
  if (scriptInput.active) return scriptInput;
  // Desktop: W/S and A/D (or arrows) to drive, Shift to drift.
  const kbThrottle = (keys.has('KeyW') || keys.has('ArrowUp')) ? 1 : 0;
  const kbBrake = (keys.has('KeyS') || keys.has('ArrowDown')) ? 1 : 0;
  const kbSteer = ((keys.has('KeyA') || keys.has('ArrowLeft')) ? 1 : 0)
                - ((keys.has('KeyD') || keys.has('ArrowRight')) ? 1 : 0);
  const kbDrift = keys.has('ShiftLeft') || keys.has('ShiftRight');

  // Touch steering sits on the left, with gas, brake and drift on the right.
  const touchSteer = (touchState.left ? 1 : 0) - (touchState.right ? 1 : 0);
  const touchBrake = touchState.brake ? 1 : 0;
  const touchGas = touchState.gas ? 1 : 0;

  const brake = Math.max(kbBrake, touchBrake);
  const throttle = Math.max(kbThrottle, touchGas, (autoAccel && brake < 0.1) ? 1 : 0);
  return {
    throttle,
    brake,
    steer: THREE.MathUtils.clamp(kbSteer + touchSteer, -1, 1),
    drift: kbDrift || touchState.drift,
  };
}

function resetRaceState() {
  const sp = track.samples[0];
  car.x = sp.pos.x; car.y = sp.pos.y; car.z = sp.pos.z;
  car.yaw = Math.atan2(sp.tangent.x, sp.tangent.z);
  car.vx = 0; car.vz = 0;
  car.trackIdx = 0;
  car.prevProgress = 0;
  car.maxProgressThisLap = 0;
  car.lap = 1;
  car.raceTime = 0;
  car.lapStartTime = 0;
  car.lapTimes = [];
  car.bestLap = null;
  car.lastSector = 1;
  car.driftCharge = 0; car.driftStage = 0; car.driftBoostTimer = 0; car.wasDrifting = false;
  car.driftDir = 0; car.driftAngle = 0; car.driftBoostStage = 0;
  car.apexCooldown = 0; car.apexAlertTimer = 0; car.wallAlertTimer = 0; car.oversteerAlertTimer = 0;
  car.slipSpin = 0; car.wallHitCount = 0; car.apexCount = 0;
  car.throttleSmooth = 0; car.steerSmooth = 0; car.weightFwd = 0; car.isSlipping = false;
  car.airY = 0; car.airVy = 0; car.gimmickAlert = ''; car.gimmickKey = '';
  gimmicks.reset();
  car.bounceY = 0; car.bounceVel = 0;
  car.proj = track.projectCar(car.x, car.y, car.z, 0, true);
  ghostRecord = [{ x: car.x, y: car.y, z: car.z, yaw: car.yaw, p: 0 }];
  ghostRecAccum = 0;
  submittedThisRace = false;
  van.root.position.set(car.x, car.y, car.z);
  van.root.rotation.y = car.yaw;
  camPosSmooth.set(car.x - sp.tangent.x * 6.4, car.y + 2.55, car.z - sp.tangent.z * 6.4);
  camLookSmooth.set(car.x + sp.tangent.x * 3.8, car.y + 0.95, car.z + sp.tangent.z * 3.8);
}

function startGame(opts = {}) {
  if (graphicsLost) return;
  audio.initAudio();
  if (racePhase === 'countdown' || racePhase === 'racing') return;
  setChallengeTarget(IS_PET_SHOP ? null : opts.challenge);
  ui.challengeBanner?.classList.remove('visible');
  ui.titleOverlay?.classList.add('hidden');
  ui.results?.classList.remove('visible');
  ui.board?.classList.remove('visible');
  ui.hudRoot?.classList.add('visible');
  ui.touch?.classList.toggle('visible', IS_MOBILE);

  resetRaceState();
  isPlaying = true;

  if (opts.skipCountdown) {
    beginRacing();
  } else {
    racePhase = 'countdown';
    countdownT = 3.0;
    lastCountdownShown = -1;
  }
}

function beginRacing() {
  racePhase = 'racing';
  if (ui.countdown) { ui.countdown.textContent = 'GO!'; ui.countdown.classList.add('visible'); }
  setTimeout(() => ui.countdown?.classList.remove('visible'), 650);
  audio.playNewOrderChime();
  showToast(challengeTarget
    ? `CHALLENGE vs ${challengeTarget.name}! Beat ${formatTime(challengeTarget.totalTime)}${IS_AIRPORT ? ' down the mountain' : ' over 4 laps'}!`
    : IS_PET_SHOP ? 'PET PICK-UP · Follow the model road through the salon'
    : (IS_AIRPORT
      ? `GREEN FLAG! ${courseMetres} m airport sprint · 4 sectors`
      : 'GREEN FLAG! 4 laps — Carve hairpins with clean drifts!'), '#f16622');
}

function finishRace() {
  racePhase = 'finished';
  const totalTime = car.raceTime;
  const lapTimes = car.lapTimes.slice(0, car.totalLaps);
  const bestLap = lapTimes.length ? Math.min(...lapTimes) : null;
  ghostRecord.push({ x: car.x, y: car.y, z: car.z, yaw: car.yaw, p: IS_SPRINT ? 1 : car.totalLaps });
  const ghostSampleCount = Math.min(ghostRecord.length, MAX_GHOST_SAMPLES);

  lastFinishedRecord = {
    name: getSavedPlayerName() || 'YOU',
    courseId,
    totalTime,
    bestLap,
    lapTimes,
    ghost: encodeGhostSamples(ghostRecord),
    ghostInterval: totalTime / Math.max(1, ghostSampleCount - 1),
    device: IS_MOBILE ? 'mobile' : 'desktop',
    createdAt: Date.now(),
  };
  savePersonalBestIfFaster(lastFinishedRecord, bestKey);

  particles.burstConfetti(car.x, car.y + 1.0, car.z);
  particles.burstConfetti(car.x, car.y + 1.6, car.z);
  audio.playDeliveryFanfare();
  cameraShake = Math.max(cameraShake, 0.3);
  ui.touch?.classList.remove('visible');
  clearAllTouchInputs();

  const completedRace = lastFinishedRecord;
  setTimeout(() => {
    if (racePhase === 'finished' && lastFinishedRecord === completedRace) showResults();
  }, 1400);
}

function returnToMenu() {
  racePhase = 'title';
  isPlaying = false;
  countdownT = 0;
  lastCountdownShown = -1;
  keys.clear();
  scriptInput.active = false;
  clearAllTouchInputs();
  ui.hudRoot?.classList.remove('visible');
  ui.touch?.classList.remove('visible');
  ui.results?.classList.remove('visible');
  ui.board?.classList.remove('visible');
  ui.countdown?.classList.remove('visible');
  ui.toastBox?.classList.remove('visible');
  toastTimer = 0;
  setChallengeTarget(null);
  resetRaceState();
  ui.titleOverlay?.classList.remove('hidden');
}

function resetCarOnTrack() {
  if (racePhase !== 'racing') return;
  const idx = IS_SPRINT ? Math.min(car.trackIdx, track.N - 2) : car.trackIdx % track.N;
  const sp = track.samples[idx];
  car.trackIdx = idx;
  car.x = sp.pos.x; car.y = sp.pos.y; car.z = sp.pos.z;
  car.yaw = Math.atan2(sp.tangent.x, sp.tangent.z);
  car.vx = 0; car.vz = 0; car.throttleSmooth = 0; car.steerSmooth = 0;
  car.driftCharge = 0; car.driftStage = 0; car.driftBoostTimer = 0;
  car.bounceY = 0.16; car.bounceVel = 0;
  showToast('Reset to Track Centerline!', '#f16622');
}

function isTypingTarget(e) {
  const t = e.target;
  return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
}

window.addEventListener('keydown', (e) => {
  if (graphicsLost || isTypingTarget(e)) return;
  const startKey = e.code === 'Enter' || e.code === 'Space';
  if (startKey && e.target?.closest?.('button, a[href]')) return;
  const preventCodes = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight'];
  if (preventCodes.includes(e.code)) e.preventDefault();
  keys.add(e.code);
  // Clear stale drift input when a modifier key is released outside the game.
  if (e.code !== 'ShiftLeft' && e.code !== 'ShiftRight' && !e.shiftKey) {
    keys.delete('ShiftLeft'); keys.delete('ShiftRight');
  }
  if (racePhase === 'title' && startKey && !ui.board?.classList.contains('visible')) {
    e.preventDefault();
    startGame();
  }
  if (e.code === 'Escape' && isPlaying) returnToMenu();
  if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) resetCarOnTrack();
  if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey) toggleMute();
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (!e.shiftKey) { keys.delete('ShiftLeft'); keys.delete('ShiftRight'); }
});

function toggleMute() {
  audio.initAudio();
  const m = audio.setMuted(!audio.isMuted());
  if (ui.muteBtn) {
    ui.muteBtn.textContent = m ? '🔇 MUTED' : '🔊 SFX';
    ui.muteBtn.classList.toggle('muted', m);
  }
}
// Instant mobile-safe tap helper: fires immediately on pointerdown (works even under multi-touch + touch-action:none!)
// and prevents duplicate click firing!
function bindInstantTap(el, handler) {
  if (!el) return;
  let lastFire = 0;
  const trigger = (e) => {
    const now = performance.now();
    if (now - lastFire < 220) { e.preventDefault(); return; }
    lastFire = now;
    e.preventDefault();
    e.stopPropagation();
    handler(e);
  };
  el.addEventListener('pointerdown', trigger);
  el.addEventListener('click', trigger);
}

ui.startBtn?.addEventListener('click', () => startGame());
bindInstantTap(ui.menuBtn, () => returnToMenu());
bindInstantTap(ui.resMenu, () => returnToMenu());
bindInstantTap(ui.muteBtn, toggleMute);

// =========================================================================
// 3b. MOBILE MULTI-TOUCH CONTROLS (Stateless `e.touches` Reconciliation — Impossible to Stick!)
//     Left: ◀ / ▶ Steer | Right: GAS / BRAKE / DRIFT
// =========================================================================
const touchBtns = Array.from(document.querySelectorAll('#touch-controls [data-key]'));
const activeTouchKeys = new Set();
const mousePointerMap = new Map(); // Non-touch pointerId -> key (for desktop mouse/QA testing only)

function applyTouchState() {
  for (const k of Object.keys(touchState)) {
    let down = activeTouchKeys.has(k);
    if (!down) {
      for (const mk of mousePointerMap.values()) {
        if (mk === k) { down = true; break; }
      }
    }
    touchState[k] = down;
  }
  for (const el of touchBtns) {
    el.classList.toggle('pressed', Boolean(touchState[el.dataset.key]));
  }
}

function clearAllTouchInputs() {
  activeTouchKeys.clear();
  mousePointerMap.clear();
  applyTouchState();
}

function clearAllInputs() {
  keys.clear();
  clearAllTouchInputs();
}

function hitTestTouchButton(clientX, clientY, pad = 12) {
  let bestKey = null;
  let bestDist = Infinity;
  for (const el of touchBtns) {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    // Use un-scaled offsetWidth/Height so CSS press scale(0.94) never causes edge flicker!
    const baseRad = Math.max(el.offsetWidth || r.width, el.offsetHeight || r.height) * 0.5;
    const maxRad = baseRad + pad;
    const d = Math.hypot(clientX - cx, clientY - cy);
    if (d <= maxRad && d < bestDist) {
      bestDist = d;
      bestKey = el.dataset.key;
    }
  }
  return bestKey;
}

function syncFromTouchList(e) {
  if (graphicsLost || !isPlaying || !ui.touch?.classList.contains('visible')) {
    if (activeTouchKeys.size > 0) {
      activeTouchKeys.clear();
      applyTouchState();
    }
    return;
  }
  activeTouchKeys.clear();
  let hitControl = false;
  const touches = e.touches;
  for (let i = 0; i < touches.length; i++) {
    const t = touches[i];
    const key = hitTestTouchButton(t.clientX, t.clientY, 12);
    if (key) {
      activeTouchKeys.add(key);
      hitControl = true;
    }
  }
  const onTopPill = Boolean(e.target?.closest?.('.t-pill, button'));
  if (hitControl && !onTopPill && e.cancelable) {
    e.preventDefault();
    audio.initAudio();
  }
  applyTouchState();
}

window.addEventListener('touchstart', syncFromTouchList, { passive: false });
window.addEventListener('touchmove', (e) => {
  syncFromTouchList(e);
  if (isPlaying && !e.target?.closest?.('.scrollable') && e.cancelable) e.preventDefault();
}, { passive: false });
window.addEventListener('touchend', syncFromTouchList, { passive: false });
window.addEventListener('touchcancel', syncFromTouchList, { passive: false });

// Mouse/pen fallback (ignores pointerType === 'touch' so iOS/Android never suffer dual-event or stuck pointerId bugs!)
for (const el of touchBtns) {
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    e.preventDefault();
    audio.initAudio();
    mousePointerMap.set(e.pointerId, el.dataset.key);
    applyTouchState();
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || !mousePointerMap.has(e.pointerId)) return;
  if (e.buttons === 0) {
    mousePointerMap.delete(e.pointerId);
  } else {
    const hit = hitTestTouchButton(e.clientX, e.clientY, 12);
    if (hit) mousePointerMap.set(e.pointerId, hit);
    else mousePointerMap.delete(e.pointerId);
  }
  applyTouchState();
});
const releaseMousePointer = (e) => {
  if (e.pointerType === 'touch') return;
  if (mousePointerMap.delete(e.pointerId)) applyTouchState();
};
window.addEventListener('pointerup', releaseMousePointer);
window.addEventListener('pointercancel', releaseMousePointer);
window.addEventListener('blur', clearAllInputs);
window.addEventListener('pagehide', clearAllInputs);
window.addEventListener('orientationchange', clearAllTouchInputs);
document.addEventListener('visibilitychange', () => {
  lastTime = performance.now();
  if (document.hidden) {
    clearAllInputs();
    audio.updateEngine({ active: false });
  }
});

function refreshAutoBtn() {
  if (!ui.autoBtn) return;
  ui.autoBtn.textContent = autoAccel ? 'AUTO GAS: ON' : 'AUTO GAS: OFF';
  ui.autoBtn.classList.toggle('on', autoAccel);
  document.body.classList.toggle('auto-gas', autoAccel);
}
try { autoAccel = localStorage.getItem('lalamove_toy_express_auto_gas') === '1'; } catch { autoAccel = false; }
refreshAutoBtn();
bindInstantTap(ui.autoBtn, () => {
  autoAccel = !autoAccel;
  try { localStorage.setItem('lalamove_toy_express_auto_gas', autoAccel ? '1' : '0'); } catch { /* ignore */ }
  refreshAutoBtn();
});
bindInstantTap(ui.touchMenu, () => returnToMenu());
bindInstantTap(ui.touchReset, () => resetCarOnTrack());
// Block pinch-zoom / double-tap zoom while racing on phones
document.addEventListener('gesturestart', (e) => e.preventDefault());

// =========================================================================
// 3c. RESULTS SCREEN, CLOUD LEADERBOARD & CHALLENGE FLOW
// =========================================================================
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showResults() {
  const rec = lastFinishedRecord;
  if (!rec || !ui.results) return;
  if (ui.resTotal) ui.resTotal.textContent = formatTime(rec.totalTime);
  if (ui.resLaps) {
    const splitLabel = IS_SPRINT ? 'SECTOR' : 'LAP';
    ui.resLaps.innerHTML = rec.lapTimes.map((t, i) => {
      const best = !IS_SPRINT && rec.bestLap !== null && Math.abs(t - rec.bestLap) < 1e-6;
      return `<div class="lap-row${best ? ' best' : ''}"><span>${splitLabel} ${i + 1}</span><span>${formatTime(t)}${best ? ' ★' : ''}</span></div>`;
    }).join('');
  }
  if (challengeTarget) {
    const diff = rec.totalTime - challengeTarget.totalTime;
    const won = diff < 0;
    if (ui.resTitle) ui.resTitle.textContent = won ? 'CHALLENGE WON!' : 'CHALLENGE LOST';
    if (ui.resVerdict) {
      ui.resVerdict.innerHTML = won
        ? `You beat <b>${escapeHtml(challengeTarget.name)}</b> by <b>${Math.abs(diff).toFixed(2)}s</b> 🏆`
        : `<b>${escapeHtml(challengeTarget.name)}</b> was faster by <b>${diff.toFixed(2)}s</b> — try again!`;
      ui.resVerdict.className = won ? 'won' : 'lost';
    }
  } else {
    if (ui.resTitle) ui.resTitle.textContent = 'RACE COMPLETE!';
    if (ui.resVerdict) {
      ui.resVerdict.textContent = IS_PET_SHOP ? 'Delivery complete · Paw & Polish reception' : IS_AIRPORT
        ? 'Akagi sprint finished. Submit your time and let friends challenge you!'
        : '4 laps finished. Submit your time and let friends challenge you!';
      ui.resVerdict.className = '';
    }
  }
  if (ui.resName) ui.resName.value = getSavedPlayerName();
  if (ui.resSubmit) { ui.resSubmit.disabled = false; ui.resSubmit.textContent = 'SUBMIT RECORD'; }
  if (ui.resShare) ui.resShare.style.display = 'none';
  if (ui.resSubmitStatus && !IS_PET_SHOP) {
    const mode = getCloudMode(courseId);
    ui.resSubmitStatus.textContent = mode === 'local'
      ? 'Cloud leaderboard not connected yet — record is saved on this device only.'
      : 'Your record will be uploaded to the public cloud leaderboard.';
  }
  ui.results.classList.add('visible');
}

async function handleSubmit() {
  if (IS_PET_SHOP || !lastFinishedRecord || submittedThisRace) return;
  const name = (ui.resName?.value || '').trim().slice(0, 18);
  if (!name) {
    if (ui.resSubmitStatus) ui.resSubmitStatus.textContent = 'Please enter your name first.';
    ui.resName?.focus();
    return;
  }
  lastFinishedRecord.name = name;
  ui.resSubmit.disabled = true;
  ui.resSubmit.textContent = 'SUBMITTING...';
  try {
    const res = await submitRecord(lastFinishedRecord);
    submittedThisRace = true;
    lastFinishedRecord.id = res.record.id;
    ui.resSubmit.textContent = 'SUBMITTED ✓';
    if (ui.resSubmitStatus) {
      ui.resSubmitStatus.textContent = res.mode === 'local'
        ? 'Saved on this device. Share the challenge link with friends!'
        : 'Uploaded to the leaderboard. Share a link to invite a challenger.';
    }
    if (ui.resShare) ui.resShare.style.display = '';
  } catch (err) {
    console.warn('Submit failed:', err);
    ui.resSubmit.disabled = false;
    ui.resSubmit.textContent = 'RETRY SUBMIT';
    if (ui.resSubmitStatus) ui.resSubmitStatus.textContent = 'Upload failed (network/cloud). Saved locally — please retry.';
  }
}

async function handleShare() {
  if (!lastFinishedRecord) return;
  const url = buildChallengeShareUrl(lastFinishedRecord);
  const text = `${lastFinishedRecord.name} finished LALAMOVE: DELIVER FASTER in ${formatTime(lastFinishedRecord.totalTime)}. Can you beat it?`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'LALAMOVE: DELIVER FASTER Challenge', text, url });
      return;
    }
  } catch { /* user cancelled share sheet */ }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    if (ui.resSubmitStatus) ui.resSubmitStatus.textContent = 'Challenge link copied! Paste it to your friends.';
  } catch {
    window.prompt('Copy this challenge link:', url);
  }
}

async function openBoard() {
  if (IS_PET_SHOP || !ui.board || !ui.boardList) return;
  ui.board.classList.add('visible');
  ui.boardList.innerHTML = '<li class="board-empty">Loading leaderboard...</li>';
  const loadingRow = ui.boardList.firstElementChild;
  try {
    const { records } = await fetchLeaderboard(5, courseId);
    if (ui.boardList.firstElementChild !== loadingRow) return;
    ui.boardList.innerHTML = records.length ? records.map((record, index) => {
      const name = escapeHtml(record.name);
      return `
      <li class="board-row">
        <span class="rank" aria-hidden="true">${index + 1}</span>
        <span class="who">${name}</span>
        <span class="time">${formatTime(record.totalTime)}</span>
        <button type="button" class="btn-challenge" aria-label="Challenge ${name}"><span aria-hidden="true">👻</span> CHALLENGE</button>
      </li>`;
    }).join('') : '<li class="board-empty">No race records yet.</li>';
    ui.boardList.querySelectorAll('.btn-challenge').forEach((button, index) => {
      button.addEventListener('click', () => startGame({ challenge: records[index] }));
    });
  } catch (err) {
    if (ui.boardList.firstElementChild === loadingRow) {
      console.warn('Leaderboard load failed:', err);
      ui.boardList.innerHTML = '<li class="board-empty">Could not load the leaderboard.</li>';
    }
  }
}

function setChallengeTarget(rec) {
  challengeTarget = rec ? {
    id: rec.id,
    name: rec.name,
    totalTime: rec.totalTime,
    lapTimes: rec.lapTimes || [],
    bestLap: rec.bestLap,
    ghostSamples: rec === challengeTarget ? challengeTarget.ghostSamples : decodeGhostSamples(rec.ghost || ''),
    ghostInterval: Number.isFinite(rec.ghostInterval) && rec.ghostInterval > 0 ? rec.ghostInterval : GHOST_INTERVAL,
  } : null;
  if (challengeTarget) ghostVan.setLabel(challengeTarget.name);
  ghostVan.setVisible((challengeTarget?.ghostSamples.length ?? 0) > 1);
  ui.challengeCard?.classList.toggle('visible', Boolean(challengeTarget));
  if (ui.challengeName) {
    ui.challengeName.textContent = challengeTarget
      ? `VS ${challengeTarget.name} · ${formatTime(challengeTarget.totalTime)}`
      : '';
  }
  if (ui.challengeDelta) {
    ui.challengeDelta.textContent = challengeTarget ? '±0.00s' : '';
    ui.challengeDelta.className = '';
  }
}

ui.boardBtn?.addEventListener('click', openBoard);
ui.resBoard?.addEventListener('click', () => { ui.results?.classList.remove('visible'); openBoard(); });
ui.boardClose?.addEventListener('click', () => {
  ui.board.classList.remove('visible');
  if (racePhase === 'finished') ui.results?.classList.add('visible');
});
ui.resSubmit?.addEventListener('click', handleSubmit);
ui.resShare?.addEventListener('click', handleShare);
ui.resAgain?.addEventListener('click', () => startGame({ challenge: challengeTarget }));
ui.resName?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSubmit(); });

// A shared link is an invitation. Only its own button starts a challenge.
setChallengeTarget(null);
const urlChallenge = IS_PET_SHOP ? null : parseChallengeFromUrl();
if (urlChallenge?.courseId === courseId && ui.challengeInvite && ui.challengeAccept) {
  ui.challengeInvite.textContent = `${urlChallenge.name} challenged you to beat ${formatTime(urlChallenge.totalTime)}.`;
  ui.challengeBanner?.classList.add('visible');
  ui.challengeAccept.addEventListener('click', () => startGame({ challenge: urlChallenge }));
}

// =========================================================================
// 4. LIVE 5-ROOM MINI-MAP RENDERER (Matching Image 1 Floorplan!)
// =========================================================================
function drawMiniMapBackground(ctx, tx, ty) {
  const rooms = IS_PET_SHOP ? SHOP_MINIMAP_ZONES : IS_AIRPORT ? AKAGI_MINIMAP_ROOMS : (IS_DELIVERY ? DELIVERY_MINIMAP_ROOMS : [
    { x0: -72, z0: -46, x1: -24, z1: 2,  col: 'rgba(182, 132, 86, 0.34)' }, // Living
    { x0: -24, z0: -46, x1: 22,  z1: 2,  col: 'rgba(205, 185, 154, 0.34)' }, // Bedroom
    { x0: 22,  z0: -46, x1: 72,  z1: 2,  col: 'rgba(182, 132, 86, 0.34)' }, // Dining
    { x0: -72, z0: 2,   x1: 2,   z1: 46, col: 'rgba(48, 188, 206, 0.38)' },  // Bathroom
    { x0: 2,   z0: 2,   x1: 72,  z1: 46, col: 'rgba(218, 224, 232, 0.34)' }, // Kitchen
  ]);
  for (const r of rooms) {
    ctx.fillStyle = r.col;
    ctx.fillRect(tx(r.x0), ty(r.z0), tx(r.x1) - tx(r.x0), ty(r.z1) - ty(r.z0));
    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx(r.x0), ty(r.z0), tx(r.x1) - tx(r.x0), ty(r.z1) - ty(r.z0));
  }

  // Draw glowing Orange Hot Wheels Closed Circuit Spine!
  ctx.strokeStyle = '#ff7224';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i < track.N; i += 4) {
    const p = track.samples[i].pos;
    if (i === 0) ctx.moveTo(tx(p.x), ty(p.z));
    else ctx.lineTo(tx(p.x), ty(p.z));
  }
  if (!track.open) ctx.closePath();
  ctx.stroke();

  // Start/Finish white notch
  const sp0 = track.samples[0].pos;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(tx(sp0.x) - 2, ty(sp0.z) - 4, 4, 8);
  if (track.open) {
    // Sprint: green START notch + checkered FINISH notch
    ctx.fillStyle = '#18c474';
    ctx.fillRect(tx(sp0.x) - 2, ty(sp0.z) - 4, 4, 8);
    const spF = track.samples[track.N - 1].pos;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tx(spF.x) - 2, ty(spF.z) - 4, 4, 8);
    ctx.strokeStyle = '#181a1e';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tx(spF.x) - 2, ty(spF.z) - 4, 4, 8);
  }
}

let minimapBackground = null;
function drawMiniMap() {
  if (!mmCtx || !ui.minimap) return;
  const W = ui.minimap.width, H = ui.minimap.height;
  const { minX, maxX, minZ, maxZ } = IS_PET_SHOP ? SHOP_MINIMAP_BOUNDS : IS_AIRPORT ? AKAGI_TABLE : IS_DELIVERY
    ? { minX: -108, maxX: 108, minZ: -75, maxZ: 75 }
    : { minX: -74, maxX: 74, minZ: -48, maxZ: 48 };
  const tx = (wx) => 8 + ((wx - minX) / (maxX - minX)) * (W - 16);
  const ty = (wz) => 8 + ((wz - minZ) / (maxZ - minZ)) * (H - 16);
  mmCtx.clearRect(0, 0, W, H);
  if (!minimapBackground || minimapBackground.width !== W || minimapBackground.height !== H) {
    minimapBackground = document.createElement('canvas');
    minimapBackground.width = W;
    minimapBackground.height = H;
    drawMiniMapBackground(minimapBackground.getContext('2d'), tx, ty);
  }
  mmCtx.drawImage(minimapBackground, 0, 0);

  // Live Ghost Van glowing cyan dot on 5-room mini-map!
  if (challengeTarget && ghostVan.root.visible) {
    const gx = tx(ghostVan.root.position.x), gy = ty(ghostVan.root.position.z);
    mmCtx.fillStyle = '#ffffff';
    mmCtx.beginPath(); mmCtx.arc(gx, gy, 4.4, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.fillStyle = '#22ecff';
    mmCtx.beginPath(); mmCtx.arc(gx, gy, 2.8, 0, Math.PI * 2); mmCtx.fill();
  }

  // Live Player Van glowing dot!
  const px = tx(car.x), py = ty(car.z);
  mmCtx.fillStyle = '#ffffff';
  mmCtx.beginPath(); mmCtx.arc(px, py, 4.8, 0, Math.PI * 2); mmCtx.fill();
  mmCtx.fillStyle = '#ff5e08';
  mmCtx.beginPath(); mmCtx.arc(px, py, 3.0, 0, Math.PI * 2); mmCtx.fill();
}

// =========================================================================
// 5. SIMULATION STEP (3D Track-Rail Physics, 2-Stage Drift Boost & Optical FX)
// =========================================================================
const camPosSmooth = new THREE.Vector3(-56, 2.4, -32);
const camLookSmooth = new THREE.Vector3(-44, 1.0, -32);
let chromaSmooth = 0.0004;
let vigSmooth = 0.20;
let nextShadowUpdate = 0;

function stepSimulation(rawDt) {
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  simTime += dt;
  const racing = racePhase === 'racing';
  if (racing) car.raceTime += dt;

  // 3-2-1 countdown (car frozen on the grid)
  if (racePhase === 'countdown') {
    countdownT -= dt;
    const n = Math.ceil(countdownT);
    if (n !== lastCountdownShown && n > 0) {
      lastCountdownShown = n;
      if (ui.countdown) { ui.countdown.textContent = String(n); ui.countdown.classList.add('visible'); }
      audio.playWoodClack?.(0.9);
    }
    if (countdownT <= 0) beginRacing();
  }

  const inp = racing ? readInput() : { throttle: 0, brake: 0, steer: 0, drift: false };
  if (racePhase === 'finished') inp.brake = IS_SPRINT ? 0.8 : 0.35;
  const prevX = car.x, prevZ = car.z;
  const fwdX = Math.sin(car.yaw), fwdZ = Math.cos(car.yaw);
  const leftX = Math.cos(car.yaw), leftZ = -Math.sin(car.yaw);

  let vFwd = car.vx * fwdX + car.vz * fwdZ;
  let vLat = car.vx * leftX + car.vz * leftZ;
  const horizSpeed = Math.hypot(car.vx, car.vz);

  // --- TRACK GIMMICKS (Evaluated first so Cream Glaze Drift Zone can boost driftChargeMult!) ---
  const gFx = gimmicks.update(dt, simTime, car, car.proj, audio, particles, racing);
  car.gimmickAlert = gFx.hudAlert || '';
  car.gimmickKey = gFx.activeKey || '';
  if (gFx.bumpShake > 0) cameraShake = Math.max(cameraShake, gFx.bumpShake);
  if (gFx.launchVy > 0 && car.airY <= 0.05) {
    car.airVy = gFx.launchVy;
  }
  if (car.airY > 0 || car.airVy > 0) {
    car.airVy -= 20.0 * dt;
    car.airY += car.airVy * dt;
    if (car.airY <= 0) { car.airY = 0; car.airVy = 0; }
  }

  // --- v14.1 ACCESSIBLE HIGH-REWARD DRIFT (Lower Entry Speed 19 km/h, Corner Auto-Seed, Fast 0.36s Charge & Forgiving Angle!) ---
  car.apexCooldown = Math.max(0, car.apexCooldown - dt);
  car.apexAlertTimer = Math.max(0, car.apexAlertTimer - dt);
  car.wallAlertTimer = Math.max(0, car.wallAlertTimer - dt);
  car.oversteerAlertTimer = Math.max(0, car.oversteerAlertTimer - dt);

  let isDrifting = racing && inp.drift && horizSpeed > 4.5;
  if (isDrifting) {
    // Lock drift direction on entry (left=+1, right=-1); also auto-seed from track curve if player pre-holds Drift into a bend!
    if (car.driftDir === 0) {
      if (Math.abs(inp.steer) > 0.08) {
        car.driftDir = Math.sign(inp.steer);
      } else if (Math.abs(car.proj?.curvature || 0) > 0.025) {
        // Right curvature (+curv) needs steer right (-1); Left curvature (-curv) needs steer left (+1)
        car.driftDir = -Math.sign(car.proj.curvature);
      } else {
        isDrifting = false;
      }
    }
  }
  if (isDrifting && car.driftDir !== 0) {
    const steerRel = inp.steer * car.driftDir; // +1 = deeper into corner, -1 = counter-steer wide
    const targetAng = steerRel > 0.08 ? (0.38 + steerRel * 0.40) : (steerRel < -0.08 ? (0.34 + steerRel * 0.16) : 0.36);
    const angleRate = steerRel > 0.08 ? 1.85 : 2.35;
    car.driftAngle = THREE.MathUtils.clamp(THREE.MathUtils.lerp(car.driftAngle || 0.32, targetAng, Math.min(1, dt * angleRate)), 0.16, 0.84);
    car.driftCharge += dt;
    car.driftStage = 0;
  } else {
    // Pure motorsport drift: smooth exit with NO arcade turbo boost surge!
    car.driftDir = 0;
    car.driftAngle = THREE.MathUtils.lerp(car.driftAngle, 0, Math.min(1, dt * 9.0));
    car.driftCharge = 0;
    car.driftStage = 0;
  }
  car.wasDrifting = isDrifting;
  car.driftBoostTimer = 0;
  car.driftBoostStage = 0;

  // --- v12 HIGH-CEILING NON-LINEAR ACCELERATION + HUGE DRIFT EXIT ADVANTAGE ---
  const prevProj = car.proj;
  const onWater = Boolean(prevProj?.zone?.inWater);
  const onKitchenTile = prevProj?.zone?.room === 'kitchen';
  const onCarpetApron = Boolean(prevProj?.onCarpetApron);

  const V_MAX_CRUISE = 29.8; // ~125 km/h straightaway cruise top speed
  const V_MAX_DRIFT = 35.8;  // ~150 km/h single-stage drift exit turbo!
  const maxSpeed = Math.max(
    car.driftBoostTimer > 0.02 ? V_MAX_DRIFT : V_MAX_CRUISE,
    gFx.boostMaxSpeed || 0
  );

  const slipTurning = racing && inp.throttle > 0.55 && Math.abs(inp.steer) > 0.24 && vFwd > 12.5;
  const isLowGripSlip = slipTurning && (onWater || onKitchenTile || gFx.soapSlip);
  car.isSlipping = isLowGripSlip;

  // Wet/Soap real oversteer spin-out build-up when slamming full gas in slippery corners!
  if (isLowGripSlip && !isDrifting) {
    const spinRate = gFx.soapSlip ? 1.85 : (onWater ? 1.35 : 0.85);
    car.slipSpin = Math.min(1.5, car.slipSpin + dt * spinRate * inp.throttle);
  } else {
    car.slipSpin = Math.max(0, car.slipSpin - dt * 2.4);
  }
  const isSpinningOut = car.slipSpin > 0.72;

  // Extra-smooth low-sensitivity progressive throttle ramp on press, instant engine-cut & crisp engine braking on lift-off!
  // Gives generous speed modulation room ("點放油門") so players can set up clean drifts in almost every corner.
  const throttleRate = inp.throttle > (car.throttleSmooth || 0) ? 1.45 : 15.0;
  car.throttleSmooth = THREE.MathUtils.lerp(car.throttleSmooth || 0, inp.throttle, Math.min(1, dt * throttleRate));

  let longAccel = 0;
  if (car.driftBoostTimer > 0.02) {
    longAccel = 44.0; // Explosive single-stage drift exit surge!
  } else if (inp.throttle > 0.02 && inp.brake < 0.1) {
    // Low-sensitivity progressive acceleration: silky 0->65 km/h modulation window for corner entry & drifting,
    // still smoothly winding out toward ~122 km/h on long straights!
    const ratio = THREE.MathUtils.clamp(Math.max(0, vFwd) / V_MAX_CRUISE, 0, 1);
    const torqueFactor = ratio < 0.55
      ? (1.0 - 0.16 * (ratio / 0.55))
      : 0.84 * (0.28 + 0.72 * Math.pow(Math.max(0, 1.0 - (ratio - 0.55) / 0.45), 1.30));
    const wheelspinPenalty = isSpinningOut ? 0.25 : ((gFx.soapSlip && slipTurning) ? 0.42 : ((onWater && slipTurning) ? 0.50 : ((onKitchenTile && slipTurning) ? 0.64 : 1.0)));
    longAccel = 13.4 * torqueFactor * Math.max(0.16, car.throttleSmooth) * wheelspinPenalty;
  } else if (inp.brake > 0) {
    longAccel = vFwd > 1.2 ? -40.0 * inp.brake : -15.5 * inp.brake;
  }
  if (gFx.boostAccel > 0) {
    longAccel = Math.max(longAccel, gFx.boostAccel);
  }
  // Subtle authentic downhill touge gravity momentum on Airport downhill slopes!
  if (IS_SPRINT && racing && prevProj && prevProj.pitchSlope < -0.005) {
    longAccel += Math.min(2.2, -prevProj.pitchSlope * 14.0);
  }

  // Balanced aero drag (~122 km/h long-straight top speed) + crisp engine braking when lifting off gas
  if (Math.abs(vFwd) > 0.05) {
    const aeroDrag = 0.00295 * vFwd * Math.abs(vFwd);
    const rollDrag = Math.sign(vFwd) * (inp.throttle > 0 || gFx.boostAccel > 0 ? 0.36 : 3.60);
    longAccel -= (aeroDrag + rollDrag);
  } else if (inp.throttle === 0 && inp.brake === 0 && gFx.boostAccel <= 0) {
    vFwd = 0;
  }

  vFwd += longAccel * dt;
  // Household hazards (Sticky Honey / Wrinkled Sock) & Plush Carpet slowdown strip!
  if (gFx.slowCapSpeed > 0 && vFwd > gFx.slowCapSpeed) {
    vFwd = Math.max(gFx.slowCapSpeed, vFwd - 36.0 * dt);
  } else if (onCarpetApron && vFwd > 11.4) {
    vFwd = Math.max(11.4, vFwd - 30.0 * dt);
  }
  if (vFwd > maxSpeed) {
    vFwd = Math.max(maxSpeed, vFwd - 15.0 * dt);
  }
  vFwd = Math.max(-11.5, vFwd);
  if (IS_SPRINT && racePhase === 'finished') vFwd = Math.max(0, vFwd);

  // --- WEIGHT TRANSFER: SEVERE FULL-THROTTLE HIGH-SPEED UNDERSTEER vs SHARP LIFT-OFF / TRAIL-BRAKING ---
  const targetWeight = inp.brake > 0.1
    ? 1.0
    : (inp.throttle > 0.1 ? -0.95 : 0.65);
  car.weightFwd = THREE.MathUtils.lerp(car.weightFwd || 0, targetWeight, Math.min(1, dt * 8.0));

  const spdFrac = THREE.MathUtils.clamp((horizSpeed - 10.5) / 19.3, 0, 1);
  // Full throttle at 115-125 km/h => progressive understeer; Lift-off / Trail-brake => crisp controllable turn-in!
  const weightTurnMult = 1.0 + car.weightFwd * (car.weightFwd < 0 ? 0.65 : 0.40) * spdFrac;

  // Lower left/right steering sensitivity: smooth progressive ramp on press, instant snap-center on release!
  const steerSameDir = Math.sign(inp.steer) === Math.sign(car.steerSmooth || 0);
  const steerRate = Math.abs(inp.steer) < 0.05 ? 13.0 : (steerSameDir ? 5.6 : 9.2);
  car.steerSmooth = THREE.MathUtils.lerp(car.steerSmooth || 0, inp.steer, Math.min(1, dt * steerRate));
  const steerEff = car.steerSmooth;

  car.steerAngle = THREE.MathUtils.lerp(car.steerAngle, steerEff * 0.48, Math.min(1, dt * 12));
  const speedSteerFactor = THREE.MathUtils.clamp(horizSpeed / 5.2, 0, 1);
  const reverseSign = vFwd >= -0.3 ? 1 : -1;

  let yawRate = 0;
  if (isDrifting && car.driftDir !== 0) {
    // Smooth, predictable controllable drift yaw (lower left/right twitchiness):
    // Neutral (0) = 0.84 rad/s sweeper | Full Inside (+1) = 1.96 rad/s tight hairpin | Counter-steer (-1) = 0.16 rad/s wide slide
    const steerRel = steerEff * car.driftDir; // -1..+1
    const driftTurnRate = 0.84 + (steerRel >= 0 ? steerRel * 1.12 : steerRel * 0.68) + (car.driftAngle - 0.36) * 0.38;
    yawRate = car.driftDir * Math.max(0.15, driftTurnRate) * speedSteerFactor;
    const targetSlipLat = -car.driftDir * Math.sin(car.driftAngle) * Math.min(horizSpeed, 26) * 0.42;
    vLat = THREE.MathUtils.lerp(vLat, targetSlipLat, Math.min(1, dt * 6.0));
  } else {
    const baseYawRate = 1.68;
    yawRate = steerEff * baseYawRate * weightTurnMult * speedSteerFactor * reverseSign;
    // Outward understeer push under full throttle at high speed
    if (racing && Math.abs(steerEff) > 0.15 && spdFrac > 0.12 && car.weightFwd < -0.2) {
      vLat -= Math.sign(steerEff) * 5.8 * spdFrac * (-car.weightFwd) * dt;
    }
  }

  // Real slippery spin-out tail whip on Bathroom Soap/Water & Kitchen Tile if player refuses to feather gas!
  if (isSpinningOut && !isDrifting) {
    const whip = Math.sign(inp.steer || 1) * (gFx.soapSlip ? 3.8 : 2.6) * (car.slipSpin - 0.65);
    yawRate += whip;
    vLat += Math.sign(inp.steer || 1) * 9.5 * dt;
    vFwd *= Math.max(0.75, 1.0 - 1.8 * dt);
  }

  car.yaw += yawRate * dt;

  let latGrip = isDrifting ? 1.9 : 9.2;
  if (gFx.soapSlip) {
    latGrip = slipTurning ? 1.15 : 2.8;
    if (slipTurning && !isDrifting) vLat += Math.sign(inp.steer) * 6.2 * dt;
  } else if (onWater) {
    latGrip = slipTurning ? 1.55 : 4.4;
    if (slipTurning && !isDrifting) vLat += Math.sign(inp.steer) * 5.0 * dt;
  } else if (onKitchenTile) {
    latGrip = slipTurning ? 2.4 : 6.2;
    if (slipTurning && !isDrifting) vLat += Math.sign(inp.steer) * 3.0 * dt;
  }
  if (!isDrifting) vLat *= Math.max(0, 1 - latGrip * dt);

  const nFwdX = Math.sin(car.yaw), nFwdZ = Math.cos(car.yaw);
  const nLeftX = Math.cos(car.yaw), nLeftZ = -Math.sin(car.yaw);
  car.vx = nFwdX * vFwd + nLeftX * vLat;
  car.vz = nFwdZ * vFwd + nLeftZ * vLat;
  car.x += car.vx * dt;
  car.z += car.vz * dt;

  // --- OVERPASS-SAFE 3D HOT WHEELS TRACK PROJECTION & REAL WALL-SCRAPE PENALTY (NO MORE WALL-RIDING!) ---
  const proj = track.projectCar(car.x, car.y, car.z, car.trackIdx, false);
  car.proj = proj;
  car.trackIdx = proj.idx;
  car.y = proj.deckY;

  const railClearance = 0.58;
  const maxLat = Math.max(1.20, (proj.halfW || TRACK_HALF_W) - railClearance);
  let railContact = track.getRailContact?.(car.x, car.z, proj.idx, railClearance);
  if (railContact === undefined && Math.abs(proj.lat) > maxLat) {
    const side = Math.sign(proj.lat);
    railContact = {
      normalX: proj.right.x * side,
      normalZ: proj.right.z * side,
      penetration: Math.abs(proj.lat) - maxLat,
    };
  }
  let railScrape = false;
  if (railContact) {
    const { normalX, normalZ, penetration } = railContact;
    car.x -= normalX * penetration;
    car.z -= normalZ * penetration;

    const vOut = car.vx * normalX + car.vz * normalZ;
    if (vOut > 0) {
      // Bounce cleanly off wall normal instead of sliding frictionlessly!
      car.vx -= normalX * vOut * 1.24;
      car.vz -= normalZ * vOut * 1.24;
      // Heavy wall-impact speed penalty (30-45% scrub on hard slam + continuous friction while scraping!)
      const impactRatio = THREE.MathUtils.clamp(vOut / 14.0, 0, 1);
      const impactDrop = 1.0 - impactRatio * 0.34;
      const scrapeFriction = Math.max(0.55, 1.0 - 3.6 * dt);
      car.vx *= impactDrop * scrapeFriction;
      car.vz *= impactDrop * scrapeFriction;

      if (horizSpeed > 6.5) {
        railScrape = true;
        if (vOut > 3.2) {
          car.wallHitCount += 1;
          audio.playBumpThud(Math.min(1, vOut / 12));
          cameraShake = Math.max(cameraShake, Math.min(0.24, vOut * 0.018));
        }
        // Cancel drift charge only on hard guardrail slam (allow light outer-edge brush during wide drifts!)
        if (vOut > 4.2 && (car.driftCharge > 0.15 || car.driftStage > 0)) {
          car.driftCharge = 0;
          car.driftStage = 0;
          car.wallAlertTimer = 0.95;
        }
      }
    }
  } else if (racing && horizSpeed > 11.5 && Math.abs(proj.curvature) > 0.048 && car.apexCooldown <= 0) {
    // --- PERFECT APEX BONUS: Carving cleanly along the inside lane of a sharp corner without hitting the rail! ---
    const insideSign = Math.sign(proj.curvature); // +1 = right-hand curve (+right is inside), -1 = left-hand curve
    const insideLat = proj.lat * insideSign;
    if (insideLat > proj.halfW * 0.28 && insideLat < maxLat - 0.12) {
      car.apexCooldown = 2.6;
      car.apexAlertTimer = 1.05;
      car.apexCount += 1;
      if (isDrifting) car.driftCharge += 0.42; // Reward apex clipping with rapid Purple charge!
      else {
        // Subtle clean exit momentum boost on non-drift trail-braked apex!
        car.vx *= 1.06; car.vz *= 1.06;
      }
      audio.playNewOrderChime();
    }
  }

  // --- SOLID 3D OBSTACLE COLLISION RESOLUTION (Cabinets, Kitchen Island, Rubber Duck, Spectators & Props!) ---
  const VAN_COL_R = 0.82;
  for (let ci = 0; ci < allColliders.length; ci++) {
    const col = allColliders[ci];
    if (car.y > col.maxY) continue;
    let nx = 0, nz = 0, pen = 0;
    if (col.type === 'circle') {
      const dx = car.x - col.cx, dz = car.z - col.cz;
      const dist = Math.hypot(dx, dz);
      const minD = col.r + VAN_COL_R;
      if (dist < minD) {
        nx = dist > 0.001 ? dx / dist : 1;
        nz = dist > 0.001 ? dz / dist : 0;
        pen = minD - dist;
      }
    } else {
      const clampedX = THREE.MathUtils.clamp(car.x, col.cx - col.hx, col.cx + col.hx);
      const clampedZ = THREE.MathUtils.clamp(car.z, col.cz - col.hz, col.cz + col.hz);
      const dx = car.x - clampedX, dz = car.z - clampedZ;
      const dist = Math.hypot(dx, dz);
      if (dist < VAN_COL_R) {
        if (dist > 0.001) {
          nx = dx / dist; nz = dz / dist; pen = VAN_COL_R - dist;
        } else {
          // Car center inside box: push out along nearest face!
          const ox = col.hx - Math.abs(car.x - col.cx);
          const oz = col.hz - Math.abs(car.z - col.cz);
          if (ox < oz) { nx = car.x >= col.cx ? 1 : -1; pen = ox + VAN_COL_R; }
          else { nz = car.z >= col.cz ? 1 : -1; pen = oz + VAN_COL_R; }
        }
      }
    }
    if (pen > 0) {
      car.x += nx * pen;
      car.z += nz * pen;
      lastHitCollider = col.label;
      const vn = car.vx * nx + car.vz * nz;
      if (vn < 0) {
        car.vx -= nx * vn * 1.28;
        car.vz -= nz * vn * 1.28;
        car.vx *= 0.84; car.vz *= 0.84;
        if (-vn > 3.5) {
          audio.playBumpThud(Math.min(1, -vn / 14));
          cameraShake = Math.max(cameraShake, Math.min(0.24, -vn * 0.015));
          railScrape = true;
        }
      }
    }
  }

  if (IS_SPRINT) capSprintDeckEnds(proj.idx);

  // --- SECTOR CHECKPOINT, LAP COUNTER & FINISH (4-lap loop OR airport sprint) ---
  if (racing) {
    if (proj.progress > car.maxProgressThisLap && proj.progress - car.maxProgressThisLap < 0.25) {
      car.maxProgressThisLap = proj.progress;
    }
    if (IS_SPRINT) {
      const nextCp = car.lapTimes.length;
      if (nextCp < checkpoints.length && proj.progress >= checkpoints[nextCp]
          && car.maxProgressThisLap >= checkpoints[nextCp] - 0.002) {
        const split = car.raceTime - car.lapStartTime;
        car.lapTimes.push(split);
        car.lapStartTime = car.raceTime;
        car.lastSector = proj.zone.sector;
        audio.playNewOrderChime();
        if (!IS_PET_SHOP) particles.burstConfetti(car.x, car.y + 0.8, car.z);
        showToast(`SECTOR ${nextCp + 1} · ${formatTime(split)}${nextCp === 2 ? ' — FINAL SECTOR!' : ''}`, '#18c474');
      }
      if (car.lapTimes.length === checkpoints.length && proj.idx >= track.N - 2) {
        const fraction = sprintFinishCrossing(prevX, prevZ, fwdX, fwdZ, nFwdX, nFwdZ);
        if (fraction !== null) {
          car.raceTime -= (1 - fraction) * dt;
          car.lapTimes.push(car.raceTime - car.lapStartTime);
          car.bestLap = car.raceTime;
          showToast(`🏁 FINISH! ${formatTime(car.raceTime)}`, '#18c474');
          finishRace();
        }
      }
    } else if (car.prevProgress > 0.85 && proj.progress < 0.15 && car.maxProgressThisLap > 0.72) {
      // Completed 1 full 5-room circuit lap!
      const lapTime = car.raceTime - car.lapStartTime;
      car.lapTimes.push(lapTime);
      car.lapStartTime = car.raceTime;
      car.bestLap = car.bestLap === null ? lapTime : Math.min(car.bestLap, lapTime);
      car.maxProgressThisLap = 0;
      if (car.lap >= car.totalLaps) {
        car.prevProgress = proj.progress;
        showToast(`🏁 FINISH! ${formatTime(car.raceTime)}`, '#18c474');
        finishRace();
      } else {
        car.lap += 1;
        particles.burstConfetti(car.x, car.y + 0.8, car.z);
        audio.playDeliveryFanfare();
        cameraShake = Math.max(cameraShake, 0.26);
        const finalLapTxt = car.lap === car.totalLaps ? ' — FINAL LAP!' : '';
        showToast(`LAP ${car.lap - 1} COMPLETE! (${formatTime(lapTime)})${finalLapTxt}`, car.lap === car.totalLaps ? '#ff3b3b' : '#18c474');
      }
    } else if (proj.zone.sector !== car.lastSector) {
      car.lastSector = proj.zone.sector;
      audio.playNewOrderChime();
    }
    car.prevProgress = proj.progress;

    // Record own 5 Hz ghost trajectory (p = completed laps + furthest progress this lap)
    if (racePhase === 'racing') {
      ghostRecAccum += dt;
      while (ghostRecAccum >= GHOST_INTERVAL) {
        ghostRecAccum -= GHOST_INTERVAL;
        ghostRecord.push({ x: car.x, y: car.y, z: car.z, yaw: car.yaw, p: (car.lap - 1) + car.maxProgressThisLap });
      }
    }
  }

  // Challenge Real CAD Ghost Van playback + live delta (stages cleanly side-by-side on countdown!)
  if (challengeTarget && isPlaying) {
    const gs = challengeTarget.ghostSamples;
    if (gs && gs.length > 1) {
      const g = sampleGhostAtTime(gs, racePhase === 'countdown' ? 0 : car.raceTime, challengeTarget.ghostInterval);
      if (g) {
        const sideOffset = racePhase === 'countdown' ? 1.55 : 0;
        const gRightX = Math.cos(g.yaw), gRightZ = -Math.sin(g.yaw);
        ghostVan.root.position.set(g.x + gRightX * sideOffset, g.y, g.z + gRightZ * sideOffset);
        ghostVan.root.rotation.y = g.yaw;
        const dGhost = Math.hypot(ghostVan.root.position.x - car.x, ghostVan.root.position.z - car.z);
        ghostVan.root.visible = dGhost > 0.35 || racePhase === 'countdown';
      }
    }
    if (racePhase === 'racing' && ui.challengeDelta) {
      const pTotal = (car.lap - 1) + car.maxProgressThisLap;
      const finishProgress = IS_SPRINT ? 1 : car.totalLaps;
      const delta = computeChallengeDelta(gs, car.raceTime, pTotal, challengeTarget.totalTime, challengeTarget.ghostInterval, finishProgress);
      ui.challengeDelta.textContent = `${delta <= 0 ? '-' : '+'}${Math.abs(delta).toFixed(2)}s`;
      ui.challengeDelta.className = delta <= 0 ? 'ahead' : 'behind';
    }
  }

  // Elastic Suspension Pitch (Road slope pitches whole van + 4 wheels flush on ramps; accel pitches chassis!) + Corner Roll!
  const alignDot = nFwdX * proj.tangent.x + nFwdZ * proj.tangent.z;
  const slopePitch = -Math.atan(proj.pitchSlope) * alignDot;
  const accelPitch = THREE.MathUtils.clamp(-longAccel * 0.0028, -0.055, 0.065);
  const lateralG = THREE.MathUtils.clamp(yawRate * (vFwd / 18), -1.4, 1.4);

  car.slopePitchSmooth = THREE.MathUtils.lerp(car.slopePitchSmooth || 0, slopePitch, Math.min(1, dt * 14));
  car.pitchSpring = THREE.MathUtils.lerp(car.pitchSpring, accelPitch, Math.min(1, dt * 12));
  car.rollSpring = THREE.MathUtils.lerp(car.rollSpring, lateralG * 0.095, Math.min(1, dt * 11));
  const springAcc = -95.0 * car.bounceY - 12.0 * car.bounceVel;
  car.bounceVel += springAcc * dt;
  car.bounceY = THREE.MathUtils.clamp(car.bounceY + car.bounceVel * dt, -0.10, 0.18);

  const slopeLift = Math.abs(car.slopePitchSmooth) * 0.24 + (gFx.rampLiftY || 0) + (car.airY || 0);
  van.root.position.set(car.x, car.y + slopeLift, car.z);
  van.root.rotation.y = car.yaw;
  const airPitch = car.airY > 0.02 ? THREE.MathUtils.clamp(-car.airVy * 0.045, -0.22, 0.18) : (gFx.rampLiftY ? -0.16 : 0);
  van.root.rotation.x = car.slopePitchSmooth + airPitch;
  van.chassis.position.y = car.bounceY;
  van.chassis.rotation.x = car.pitchSpring;
  van.chassis.rotation.z = car.rollSpring;

  car.wheelSpin += (vFwd / van.wheelRadius) * dt;
  for (const sp of van.steerPivots) sp.rotation.y = car.steerAngle;
  for (const wm of van.spinMeshes) wm.rotation.x = car.wheelSpin;

  // Dynamic Natural Daylight Grading Crossfade
  const prof = ROOM_PROFILES[proj.zone.room] || ROOM_PROFILES.kitchen;
  const lf = Math.min(1, dt * 3.8);
  sunLight.color.lerp(prof.sunCol, lf);
  sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, prof.sunInt, lf);
  hemiLight.color.lerp(prof.hemiSky, lf);
  hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, prof.hemiInt, lf);
  scene.fog.color.lerp(prof.fogCol, lf);
  if (!IS_OUTDOOR) scene.background.lerp(prof.fogCol, lf);
  scene.environmentIntensity = THREE.MathUtils.lerp(scene.environmentIntensity, prof.envInt, lf);

  const isBraking = isPlaying && ((inp.brake > 0 && vFwd > 0.5) || inp.drift);
  van.setLightingState(IS_SPRINT ? 0.0 : (proj.zone.room === 'bedroom' ? 0.35 : 0.15), isBraking);

  // Update the light and its shadow together so the cached map remains aligned.
  if (!USE_COMPACT_GRAPHICS || simTime >= nextShadowUpdate) {
    const leadDist = IS_OUTDOOR ? 14.0 : 0.0;
    const texelWorld = (shadowRange * 2) / shadowMapRes;
    const shX = Math.round((car.x + nFwdX * leadDist) / texelWorld) * texelWorld;
    const shZ = Math.round((car.z + nFwdZ * leadDist) / texelWorld) * texelWorld;
    sunLight.position.set(shX + sunOffset.x, car.y + sunOffset.y, shZ + sunOffset.z);
    sunLight.target.position.set(shX, car.y, shZ);
    sunLight.target.updateMatrixWorld();
    if (USE_COMPACT_GRAPHICS) {
      nextShadowUpdate = simTime + shadowUpdateInterval;
      renderer.shadowMap.needsUpdate = true;
    }
  }

  // Tire smoke, rubber skid marks and water spray.
  if (isPlaying) {
    const rearL_x = car.x - nFwdX * 0.84 + nLeftX * 0.48;
    const rearL_z = car.z - nFwdZ * 0.84 + nLeftZ * 0.48;
    const rearR_x = car.x - nFwdX * 0.84 - nLeftX * 0.48;
    const rearR_z = car.z - nFwdZ * 0.84 - nLeftZ * 0.48;

    if (isDrifting || railScrape || Math.abs(vLat) > 4.0) {
      car.driftEmitAccum += dt; car.skidEmitAccum += dt;
      if (car.driftEmitAccum > 0.048) {
        car.driftEmitAccum = 0;
        particles.spawnDriftSmoke(rearL_x, car.y, rearL_z, -car.vx * 0.14, -car.vz * 0.14);
        particles.spawnDriftSmoke(rearR_x, car.y, rearR_z, -car.vx * 0.14, -car.vz * 0.14);
      }
      if (car.skidEmitAccum > 0.044) {
        car.skidEmitAccum = 0;
        particles.addSkidMark(rearL_x, car.y, rearL_z, car.yaw);
        particles.addSkidMark(rearR_x, car.y, rearR_z, car.yaw);
      }
    }
    if (proj.zone.inWater && horizSpeed > 4.0) {
      car.splashEmitAccum += dt;
      if (car.splashEmitAccum > 0.026) {
        car.splashEmitAccum = 0;
        particles.spawnWaterSplash(rearL_x, car.y, rearL_z, nLeftX * 2.5 - car.vx * 0.1, nLeftZ * 2.5 - car.vz * 0.1);
        particles.spawnWaterSplash(rearR_x, car.y, rearR_z, -nLeftX * 2.5 - car.vx * 0.1, -nLeftZ * 2.5 - car.vz * 0.1);
      }
    }
  }

  // Dynamic Optical Chromatic Aberration & Vignette
  const boostOptical = car.driftBoostTimer > 0.02 ? 0.45 : 0.0;
  chromaSmooth = THREE.MathUtils.lerp(chromaSmooth, 0.0003 + Math.min(1.2, boostOptical) * 0.0044, Math.min(1, dt * 8));
  vigSmooth = THREE.MathUtils.lerp(vigSmooth, 0.18 + Math.min(1.0, boostOptical) * 0.14, Math.min(1, dt * 6));
  cinemaPass.uniforms.uChromatic.value = chromaSmooth;
  cinemaPass.uniforms.uVignette.value = vigSmooth;

  world.updateWorld(dt, simTime);
  spectators.update(simTime, van.root.position);
  particles.update(dt);
  audio.updateEngine({
    speedRatio: horizSpeed / 25.0, isDrifting: isDrifting || car.isSlipping,
    onRug: proj.zone.room === 'bedroom' || proj.onCarpetApron, inPuddle: proj.zone.inWater, isAirborne: false, active: isPlaying,
  });

  updateCamera(dt, nFwdX, nFwdZ, horizSpeed);
  updateHUD(dt, horizSpeed, proj);
}

function lookAlongCourse(x, y, z) {
  camera.lookAt(x * worldScale, y * worldScale, z * worldScale);
}

function updateCamera(dt, fwdX, fwdZ, speed) {
  if (customCameraOverride) {
    camera.position.set(...customCameraOverride.pos);
    lookAlongCourse(...customCameraOverride.look);
    camera.fov = customCameraOverride.fov || 44;
    camera.updateProjectionMatrix();
    cinemaPass.uniforms.uBokehStrength.value = customCameraOverride.bokeh ?? 1.0;
    return;
  }
  cinemaPass.uniforms.uBokehStrength.value = IS_OUTDOOR ? 0.0 : 0.65;

  if (!isPlaying && IS_PET_SHOP) {
    const sweep = Math.sin(simTime * .24) * 1.95;
    camera.position.set(car.x - 10.2, car.y + 4.2 + sweep * .20, car.z + .24 + sweep);
    lookAlongCourse(car.x + 4.30, car.y + 1.28, car.z - 1.55);
    camera.fov = 49;
    camera.updateProjectionMatrix();
    camPosSmooth.copy(camera.position);
    camLookSmooth.set(car.x + 4.3, car.y + 1.28, car.z - 1.55);
    return;
  }
  if (!isPlaying) {
    // Showcase low-angle 1:43 macro orbit right at the Checkered Start/Finish Line in Living Room!
    const ang = simTime * 0.22 + 0.68;
    const rad = 6.0;
    camera.position.set(car.x + Math.sin(ang) * rad, car.y + 1.85, car.z + Math.cos(ang) * rad);
    lookAlongCourse(car.x + 0.4, car.y + 0.85, car.z);
    camera.fov = 42;
    camera.updateProjectionMatrix();
    camPosSmooth.copy(camera.position);
    camLookSmooth.set(car.x, car.y + 0.9, car.z);
    return;
  }

  // Wider Pro Chase Camera (pulls back smoothly at high speed so players clearly read wide drift lines & apexes!)
  const chaseDist = 6.9 + (speed / 34) * 1.4;
  const chaseHeight = 2.75 + (car.y > 0.6 ? 0.35 : 0);

  const desiredX = car.x - fwdX * chaseDist;
  const desiredZ = car.z - fwdZ * chaseDist;
  const desiredY = car.y + chaseHeight;

  const damp = Math.min(1, dt * 7.2);
  camPosSmooth.x = THREE.MathUtils.lerp(camPosSmooth.x, desiredX, damp);
  camPosSmooth.y = THREE.MathUtils.lerp(camPosSmooth.y, desiredY, damp);
  camPosSmooth.z = THREE.MathUtils.lerp(camPosSmooth.z, desiredZ, damp);

  camLookSmooth.x = THREE.MathUtils.lerp(camLookSmooth.x, car.x + fwdX * 4.2, Math.min(1, dt * 10));
  camLookSmooth.y = THREE.MathUtils.lerp(camLookSmooth.y, car.y + 0.82, Math.min(1, dt * 10));
  camLookSmooth.z = THREE.MathUtils.lerp(camLookSmooth.z, car.z + fwdZ * 4.2, Math.min(1, dt * 10));

  camera.position.copy(camPosSmooth);
  if (cameraShake > 0.005) {
    camera.position.x += (Math.random() - 0.5) * cameraShake;
    camera.position.y += (Math.random() - 0.5) * cameraShake * 0.7;
    cameraShake = Math.max(0, cameraShake - dt * 1.2);
  }
  lookAlongCourse(camLookSmooth.x, camLookSmooth.y, camLookSmooth.z);

  const targetFov = (IS_PET_SHOP ? 51 : 48) + (speed / 34) * 9.5;
  camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 6.5));
  camera.updateProjectionMatrix();
}

let fpsFrames = 0, fpsAccum = 0;
let nextMobileHudUpdate = 0;
function updateHUD(dt, speed, proj) {
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0 && ui.toastBox) ui.toastBox.classList.remove('visible');
  }

  if (!IS_MOBILE) {
    fpsFrames++; fpsAccum += dt;
    if (fpsAccum >= 0.4) {
      if (ui.fpsVal) ui.fpsVal.textContent = `${Math.round(fpsFrames / fpsAccum)} FPS`;
      fpsFrames = 0; fpsAccum = 0;
    }
  }
  if (!isPlaying) return;
  if (IS_MOBILE) {
    if (simTime < nextMobileHudUpdate) return;
    nextMobileHudUpdate = simTime + 1 / 15;
  }

  const tStr = formatTime(car.raceTime);
  if (ui.sectorTitle) ui.sectorTitle.textContent = proj.zone.sectorName;
  if (ui.centerTimer) ui.centerTimer.textContent = tStr;
  const sprintPercent = racePhase === 'finished' ? 100 : Math.min(99, Math.round(car.maxProgressThisLap * 100));
  if (ui.lapLabel) ui.lapLabel.textContent = IS_PET_SHOP ? `SECTOR ${Math.min(4, car.lapTimes.length + 1)}/4 · ${sprintPercent}%`
    : IS_AIRPORT
    ? `SECTOR ${car.lastSector}/4 · ${sprintPercent}%`
    : `LAP ${car.lap} / ${car.totalLaps}`;
  if (ui.rightTimer) ui.rightTimer.textContent = tStr;

  const kmh = Math.round(speed * 4.2);
  if (ui.speedLine) ui.speedLine.textContent = `SPEED: ${kmh} KM/H`;
  let boostText = '';
  if (car.wallAlertTimer > 0) boostText = '💥 WALL HIT!';
  else if (car.oversteerAlertTimer > 0) boostText = '🌀 OVERSTEER! COUNTER-STEER!';
  else if (car.slipSpin > 0.72) boostText = '💦 SPINNING OUT! FEATHER GAS!';
  else if (car.apexAlertTimer > 0) boostText = '🎯 PERFECT APEX!';
  else if (car.gimmickAlert) boostText = car.gimmickAlert;
  else if (proj.onCarpetApron) boostText = 'CARPET EDGE · SLOWDOWN!';
  else if (car.isSlipping) boostText = 'LOW GRIP · FEATHER GAS!';
  else if (car.driftDir !== 0) boostText = 'DRIFTING · CLEAN LINE';

  if (ui.boostLine) {
    ui.boostLine.textContent = boostText;
    ui.boostLine.classList.toggle('active', Boolean(boostText));
  }
  if (ui.landmarkTitle) ui.landmarkTitle.textContent = proj.zone.landmark;
  if (ui.landmarkStatus) ui.landmarkStatus.textContent = boostText;

  drawMiniMap();
}

function resizeGame() {
  const { width: w, height: h } = gameViewport;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (USE_COMPACT_GRAPHICS) resizeCompactBuffer(w, h);
  else renderer.setSize(w, h, false);
  composer?.setSize(w, h);
  cinemaPass.uniforms.uResolution.value.set(w, h);
  resizePending = false;
}

let lastTime = performance.now();
let rafPaused = false;
let frameWindowSeconds = 0;
let frameWindowCount = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const elapsed = Math.max(0, (now - lastTime) / 1000);
  lastTime = now;
  if (rafPaused || graphicsLost || document.hidden) return;

  if (USE_COMPACT_GRAPHICS) {
    if (racePhase === 'racing' && resolutionLevel < lowResolutionLevel) {
      frameWindowSeconds += elapsed;
      frameWindowCount++;
      if (frameWindowSeconds >= 1.8) {
        if (frameWindowSeconds / frameWindowCount > 1 / 35) {
          resolutionLevel++;
          resizePending = true;
        }
        frameWindowSeconds = 0;
        frameWindowCount = 0;
      }
    } else {
      frameWindowSeconds = 0;
      frameWindowCount = 0;
    }
  }
  if (resizePending) resizeGame();
  if (IS_MOBILE) {
    // Keep slow rendering from advancing the race in a single large physics step.
    const delta = Math.min(0.15, elapsed);
    const steps = Math.max(1, Math.ceil(delta * 30));
    for (let i = 0; i < steps; i++) stepSimulation(delta / steps);
  } else {
    stepSimulation(Math.min(0.05, elapsed));
  }
  renderFrame();
}
gameReady = true;
requestAnimationFrame(animate);

// Deterministic QA Hooks for Playwright Multi-Room + Image-1 Blueprint + Image-2 Hero Angle Verification!
window.__TOY_EXPRESS__ = {
  startGame,
  returnToMenu,
  hideToast() { toastTimer = 0; ui.toastBox?.classList.remove('visible'); },
  setPaused(p) { rafPaused = Boolean(p); },
  setCameraOverride(cfg) { customCameraOverride = cfg; },
  startRace(opts = {}) { startGame(opts); },
  restartRace() { racePhase = 'title'; startGame({ skipCountdown: true }); },
  skipCountdown() { if (racePhase === 'countdown') beginRacing(); },
  forceFinishLaps(n = 4) {
    // QA helper: simulate n completed laps (or 4 sector splits on the sprint) so the finish flow can be tested quickly
    if (IS_SPRINT && racePhase === 'racing') {
      for (let i = 0; i < car.totalLaps; i++) {
        car.raceTime += 12 + i * 0.7;
        car.lapTimes.push(12 + i * 0.7);
        car.lapStartTime = car.raceTime;
        ghostRecord.push({ x: car.x, y: car.y, z: car.z, yaw: car.yaw, p: (i + 1) / car.totalLaps });
      }
      car.bestLap = car.raceTime;
      finishRace();
      return;
    }
    for (let i = 0; i < n && racePhase === 'racing'; i++) {
      car.raceTime += 25 + i;
      const lapTime = car.raceTime - car.lapStartTime;
      car.lapTimes.push(lapTime);
      car.lapStartTime = car.raceTime;
      car.bestLap = car.bestLap === null ? lapTime : Math.min(car.bestLap, lapTime);
      for (let s = 1; s <= 5; s++) ghostRecord.push({ x: car.x, y: car.y, z: car.z, yaw: car.yaw, p: i + s / 5 });
      if (car.lap >= car.totalLaps) finishRace(); else car.lap += 1;
    }
  },
  showResultsNow() { showResults(); },
  openBoard,
  getRacePhase() { return racePhase; },
  getLastRecord() { return lastFinishedRecord ? { ...lastFinishedRecord, ghostLen: lastFinishedRecord.ghost.length } : null; },
  isMobile: IS_MOBILE,
  placeOnTrackSample(sampleIdx, speed = 20, latOffset = 0) {
    const idx = ((sampleIdx % track.N) + track.N) % track.N;
    const sp = track.samples[idx];
    car.trackIdx = idx;
    car.x = sp.pos.x + sp.right.x * latOffset;
    car.y = sp.pos.y;
    car.z = sp.pos.z + sp.right.z * latOffset;
    car.yaw = Math.atan2(sp.tangent.x, sp.tangent.z);
    car.vx = sp.tangent.x * speed;
    car.vz = sp.tangent.z * speed;
    van.root.position.set(car.x, car.y, car.z);
    van.root.rotation.y = car.yaw;
    camPosSmooth.set(car.x - sp.tangent.x * 6.4, car.y + 2.55, car.z - sp.tangent.z * 6.4);
    camLookSmooth.set(car.x + sp.tangent.x * 3.8, car.y + 0.95, car.z + sp.tangent.z * 3.8);
  },
  setInput(obj) { Object.assign(scriptInput, obj); },
  stepPhysicsOnly(n = 10, dt = 1 / 60) {
    for (let i = 0; i < n; i++) stepSimulation(dt);
  },
  stepFrames(n = 10, dt = 1 / 60) {
    for (let i = 0; i < n; i++) stepSimulation(dt);
    renderFrame();
  },
  getTrackSample(idx) {
    const sp = track.samples[((idx % track.N) + track.N) % track.N];
    return { x: sp.pos.x, y: sp.pos.y, z: sp.pos.z, tx: sp.tangent.x, tz: sp.tangent.z, rx: sp.right.x, rz: sp.right.z, curv: sp.curvature, halfW: sp.halfW };
  },
  trackId: TRACK_ID,
  getState() {
    return {
      trackId: TRACK_ID, pavement, worldScale, courseMetres,
      isMobile: IS_MOBILE, graphicsPreset, usesComposer: Boolean(composer),
      isPlaying, x: car.x, y: car.y, z: car.z, yaw: car.yaw, raceTime: car.raceTime,
      speed: Math.hypot(car.vx, car.vz), trackIdx: car.trackIdx, totalSamples: track.N,
      room: car.proj.zone.room, sector: car.proj.zone.sector, landmark: car.proj.zone.landmark,
      inWater: car.proj.zone.inWater, lap: car.lap, totalLaps: car.totalLaps, driftStage: car.driftStage,
      kmh: Math.round(Math.hypot(car.vx, car.vz) * 4.2), racePhase, lapTimes: car.lapTimes.slice(),
      halfW: car.proj.halfW, onCarpetApron: car.proj.onCarpetApron, weightFwd: car.weightFwd, isSlipping: car.isSlipping,
      collidersCount: allColliders.length, lastHitCollider,
      driftDir: car.driftDir, driftAngle: car.driftAngle, driftBoostStage: car.driftBoostStage,
      wallHitCount: car.wallHitCount, apexCount: car.apexCount, slipSpin: car.slipSpin,
      ghostVisible: ghostVan.root.visible, challengeDelta: ui.challengeDelta?.textContent || '',
      driftBoostTimer: car.driftBoostTimer, chromatic: cinemaPass.uniforms.uChromatic.value,
      steerSmooth: car.steerSmooth, touchState: { ...touchState }, activeKeys: Array.from(keys),
    };
  },
};
