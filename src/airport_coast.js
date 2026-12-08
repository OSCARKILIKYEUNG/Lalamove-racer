import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { AIRPORT_WORLD_SCALE } from './vehicle_dimensions.js';

// Direction of the solar disc in the Kloppenheim photograph, measured from the HDR.
const SUN_U = 0.61304;
const SUN_V = 0.52588;
const SUN_AZIMUTH = Math.atan2(0.66, -0.74);
const SUN_ELEVATION = (SUN_V - 0.5) * Math.PI;
const SKY_ROTATION = (SUN_U - 0.5) * Math.PI * 2 - SUN_AZIMUTH;
export const AIRPORT_SUN_DIRECTION = new THREE.Vector3(
  Math.cos(SUN_AZIMUTH) * Math.cos(SUN_ELEVATION), Math.sin(SUN_ELEVATION),
  Math.sin(SUN_AZIMUTH) * Math.cos(SUN_ELEVATION),
);

const skySampling = [
  'uniform sampler2D uSky;',
  'uniform mat3 uSkyRotation;',
  'uniform bool uHasPhoto;',
  'uniform vec3 uSun;',
  'uniform float uTime;',
  'vec3 daylight(vec3 d) {',
  '  vec3 ray = normalize(uSkyRotation * d);',
  '  vec2 uv = vec2(0.5 + atan(ray.z, ray.x) / 6.2831853, 0.5 + asin(clamp(ray.y, -1.0, 1.0)) / 3.14159265);',
  '  vec3 fallback = mix(vec3(0.79, 0.66, 0.52), vec3(0.18, 0.35, 0.6), smoothstep(-0.025, 0.7, d.y));',
  '  fallback += vec3(0.95, 0.48, 0.21) * pow(max(dot(d, uSun), 0.0), 22.0) * 0.55;',
  '  return uHasPhoto ? texture2D(uSky, vec2(uv.x, max(uv.y, 0.498))).rgb * vec3(0.79, 0.70, 0.62) : fallback;',
  '}',
].join('\n');

const positionShader = [
  'varying vec3 vWorld;',
  'void main() {',
  '  vec4 p = modelMatrix * vec4(position, 1.0);',
  '  vWorld = p.xyz;',
  '  gl_Position = projectionMatrix * viewMatrix * p;',
  '}',
].join('\n');

function resizeHdr(photo, maxWidth) {
  const { data, width, height } = photo.image;
  const stride = Math.max(1, Math.ceil(width / maxWidth));
  if (stride === 1) return photo;
  const targetW = Math.floor(width / stride);
  const targetH = Math.floor(height / stride);
  const pixels = new Uint16Array(targetW * targetH * 4);
  const { fromHalfFloat, toHalfFloat } = THREE.DataUtils;
  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < targetW; x++) {
      const offset = (y * targetW + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        let sum = 0;
        for (let dy = 0; dy < stride; dy++) {
          for (let dx = 0; dx < stride; dx++) {
            const index = ((y * stride + dy) * width + x * stride + dx) * 4 + channel;
            sum += fromHalfFloat(data[index]);
          }
        }
        pixels[offset + channel] = toHalfFloat(sum / (stride * stride));
      }
      pixels[offset + 3] = 0x3c00; // Half-float 1.0.
    }
  }
  return makeHdrTexture(pixels, targetW, targetH, photo);
}

function makeHdrTexture(pixels, width, height, photo) {
  const texture = new THREE.DataTexture(pixels, width, height, THREE.RGBAFormat, photo.type);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.flipY = photo.flipY;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function makeReflectionSource(photo, isMobile) {
  const source = isMobile ? resizeHdr(photo, 512) : photo;
  const { data, width, height } = source.image;
  const pixels = source === photo ? data.slice() : data;
  const read = isMobile ? THREE.DataUtils.fromHalfFloat : value => value;
  const write = isMobile ? THREE.DataUtils.toHalfFloat : value => value;
  for (let i = 0; i < pixels.length; i += 4) {
    const red = read(pixels[i]);
    const green = read(pixels[i + 1]);
    const blue = read(pixels[i + 2]);
    const peak = Math.max(red, green, blue);
    if (peak <= 1.0) continue;
    // Preserve the photograph and roll off only the specular source peaks.
    const highlight = peak - 1;
    const shoulder = (1 + highlight / (1 + highlight / 1.85)) / peak;
    pixels[i] = write(red * shoulder);
    pixels[i + 1] = write(green * shoulder);
    pixels[i + 2] = write(blue * shoulder);
  }
  return source === photo ? makeHdrTexture(pixels, width, height, photo) : source;
}

export function buildAirportCoast(scene, isMobile = false) {
  let sourcePromise;
  let environmentTarget;
  const uniforms = {
    uTime: { value: 0 },
    uSky: { value: null },
    uHasPhoto: { value: false },
    uSun: { value: AIRPORT_SUN_DIRECTION },
    uSkyRotation: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationY(-SKY_ROTATION)) },
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(7300, isMobile ? 32 : 64, isMobile ? 16 : 32), new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: positionShader,
    fragmentShader: [
      'varying vec3 vWorld;',
      skySampling,
      'void main() {',
      '  vec3 ray = normalize(vWorld - cameraPosition);',
      '  vec3 col = daylight(ray);',
      ...(!isMobile ? [
        // Slowly advect a second cloud layer sampled from the photograph.
        '  vec3 moving = daylight(normalize(ray + vec3(sin(uTime * 0.009), 0.0, -0.7) * 0.045));',
        '  float lift = smoothstep(0.08, 0.30, ray.y) * (1.0 - smoothstep(0.55, 0.93, ray.y));',
        '  col = mix(col, moving, 0.09 * lift);',
      ] : []),
      '  gl_FragColor = vec4(col, 1.0);',
      '  #include <tonemapping_fragment>',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  }));
  sky.renderOrder = -100;
  sky.frustumCulled = false;
  sky.name = 'Photographic sky with drifting cloud layer';
  scene.add(sky);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(25800, 25800), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: positionShader,
    fragmentShader: [
      'varying vec3 vWorld;',
      skySampling,
      'void main() {',
      '  vec3 eye = cameraPosition - vWorld;',
      '  float distance = length(eye);',
      '  vec3 viewDir = normalize(eye);',
      '  vec2 metres = vWorld.xz;',
      '  float a = dot(metres, vec2(0.086, 0.054)) + uTime * 0.54;',
      '  float b = dot(metres, vec2(-0.185, 0.123)) + uTime * 1.13;',
      '  vec2 slope = vec2(0.044, 0.025) * cos(a) + vec2(-0.027, 0.019) * cos(b);',
      ...(!isMobile ? [
        '  float c = dot(metres, vec2(0.48, -0.22)) + uTime * 1.67;',
        '  slope += vec2(0.014, -0.008) * cos(c);',
      ] : []),
      '  vec3 n = normalize(vec3(slope.x, 1.0, slope.y));',
      '  vec3 bounce = reflect(-viewDir, n);',
      '  float fresnel = 0.021 + 0.979 * pow(1.0 - max(dot(n, viewDir), 0.0), 5.0);',
      '  vec3 ambient = min(daylight(bounce), vec3(1.45));',
      '  vec3 water = mix(vec3(0.025, 0.064, 0.068), ambient * 0.72, fresnel);',
      '  water += vec3(0.89, 0.57, 0.30) * 0.18 * pow(max(dot(bounce, uSun), 0.0), 180.0);',
      '  vec3 horizon = daylight(normalize(vec3(-viewDir.x, 0.018, -viewDir.z)));',
      '  water = mix(water, min(horizon, vec3(0.61)) * vec3(0.83, 0.90, 0.97), 1.0 - exp(-distance * 0.00021));',
      '  gl_FragColor = vec4(water, 1.0);',
      '  #include <tonemapping_fragment>',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -2.8;
  scene.add(sea);

  const ready = new GLTFLoader().loadAsync('./assets/models/airport-lantau-backdrop.glb').then(({ scene: land }) => {
    land.scale.setScalar(1 / AIRPORT_WORLD_SCALE);
    scene.add(land);
  }).catch(error => console.warn('Coastal terrain could not load.', error));

  return {
    ready,
    update(time) { uniforms.uTime.value = time; },
    async loadLighting(renderer) {
      if (!sourcePromise) {
        sourcePromise = new RGBELoader().setDataType(isMobile ? THREE.HalfFloatType : THREE.FloatType)
          .loadAsync('./assets/environments/kloppenheim_06_puresky_2k.hdr')
          .then(original => {
            const photo = isMobile ? resizeHdr(original, 1024) : original;
            if (photo !== original) original.dispose();
            photo.wrapS = THREE.RepeatWrapping;
            uniforms.uSky.value = photo;
            uniforms.uHasPhoto.value = true;
            return photo;
          }).catch(error => {
            sourcePromise = undefined;
            console.warn('Using the built-in airport lighting.', error);
            return null;
          });
      }
      const photo = await sourcePromise;
      if (!photo || renderer.getContext().isContextLost()) return false;
      const reflection = makeReflectionSource(photo, isMobile);
      const generator = new THREE.PMREMGenerator(renderer);
      try {
        const previousTarget = environmentTarget;
        environmentTarget = generator.fromEquirectangular(reflection);
        scene.environment = environmentTarget.texture;
        scene.environmentRotation.y = SKY_ROTATION;
        previousTarget?.dispose();
        return true;
      } catch (error) {
        console.warn('Using the built-in airport lighting.', error);
        return false;
      } finally {
        generator.dispose();
        reflection.dispose();
      }
    },
  };
}
