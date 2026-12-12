import * as THREE from 'three';

async function loadSurfaceMaps(asset, maxAniso, compact) {
  const loader = new THREE.TextureLoader();
  const resolution = compact ? '512' : '1k';
  const [colour, normal, roughness] = await Promise.all(['diff', 'nor_gl', 'rough'].map(async (map) => {
    const url = new URL('../assets/textures/airport/' + asset + '_' + map + '_' + resolution + '.jpg', import.meta.url);
    const texture = await loader.loadAsync(url.href);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = maxAniso;
    return texture;
  }));
  colour.colorSpace = THREE.SRGBColorSpace;
  return { colour, normal, roughness };
}

function addDetail(mesh, maps, surface) {
  const material = mesh.material;
  const isCountryRoad = surface === 'country road';
  const isDeck = surface === 'race deck' || isCountryRoad;
  const isConcrete = surface === 'apron';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.pavementColour = { value: maps.colour };
    shader.uniforms.pavementNormal = { value: maps.normal };
    shader.uniforms.pavementRoughness = { value: maps.roughness };
    shader.uniforms.detailTileSize = { value: isConcrete ? 4.1 : 2.4 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 pavementMetres;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\npavementMetres = (modelMatrix * vec4(position, 1.0)).xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', [
        '#include <common>',
        'varying vec2 pavementMetres;',
        'uniform sampler2D pavementColour, pavementNormal, pavementRoughness;',
        'uniform float detailTileSize;',
      ].join('\n'))
      .replace('#include <map_fragment>', [
        '#include <map_fragment>',
        'vec2 photoUv = pavementMetres / detailTileSize;',
        'vec3 photoColour = texture2D(pavementColour, photoUv).rgb;',
        'float grain = dot(photoColour, vec3(0.2126, 0.7152, 0.0722));',
        'float paint = smoothstep(0.11, 0.35, max(diffuseColor.r, diffuseColor.g));',
        isDeck
          ? 'float paved = smoothstep(0.12, 0.14, vMapUv.x) * (1.0 - smoothstep(0.86, 0.88, vMapUv.x));'
          : 'float paved = 1.0;',
        'float wear = texture2D(pavementColour, pavementMetres / 23.0).r;',
        'float surfaceMask = paved * (1.0 - paint);',
        isDeck && !isCountryRoad
          ? 'float seal = (1.0 - smoothstep(0.0010, 0.0050, abs(vMapUv.x - 0.70 + sin(pavementMetres.y * 0.39) * 0.005))) * smoothstep(0.10, 0.21, wear);'
          : 'float seal = 0.0;',
        isConcrete ? [
          'vec2 slabs = pavementMetres / vec2(5.85, 5.45);',
          'vec2 slabEdge = min(fract(slabs), 1.0 - fract(slabs));',
          'float edge = min(slabEdge.x, slabEdge.y);',
          'float aa = min(0.065, max(fwidth(slabs.x), fwidth(slabs.y)));',
          'float jointAmount = (1.0 - smoothstep(0.003, 0.004 + aa, edge)) * (1.0 - smoothstep(0.026, 0.067, aa));',
          'float load = fract(sin(dot(floor(slabs), vec2(32.1, 73.9))) * 4719.642);',
          'float slabTint = 0.94 + load * 0.10;',
          'vec3 concrete = mix(vec3(0.15, 0.147, 0.138), photoColour, 0.59) * slabTint;',
          'diffuseColor.rgb = concrete * (0.83 + wear * 0.53) * (1.0 - jointAmount * 0.39);',
        ].join('\n') : [
          'float warmStone = clamp(grain, 0.030, 0.17);',
          'vec3 asphalt = mix(vec3(0.046, 0.049, 0.053), vec3(warmStone), 0.57);',
          'asphalt *= 0.81 + wear * 1.1 - seal * 0.23;',
          isCountryRoad ? [
            'vec3 cleanRoad = vec3(0.034, 0.039, 0.041) + vec3(clamp(grain, 0.04, 0.31) * 0.27);',
            'float wheelWear = 0.9 + 0.1 * cos(vMapUv.x * 33.0) + (wear - 0.12) * 0.36;',
            'diffuseColor.rgb = mix(diffuseColor.rgb, cleanRoad * wheelWear, surfaceMask * 0.91);',
            'diffuseColor.rgb *= mix(0.85 + 0.48 * grain, 1.0, paved);',
          ].join('\n') : isDeck ? [
            'float stripeInk = (1.0 - smoothstep(0.009, 0.015, abs(vMapUv.x - 0.50)))',
            '    * (1.0 - smoothstep(0.012, 0.022, max(diffuseColor.r, diffuseColor.b)));',
            'float courseInk = max(1.0 - smoothstep(0.004, 0.011, min(fract(vMapUv.y), 1.0 - fract(vMapUv.y))), stripeInk);',
            'asphalt *= 0.92 + 0.08 * sin(vMapUv.x * 20.0);',
            'diffuseColor.rgb = mix(diffuseColor.rgb, asphalt, surfaceMask * mix(0.83, 0.10, courseInk));',
          ].join('\n') : 'diffuseColor.rgb = mix(diffuseColor.rgb, asphalt, surfaceMask * 0.87);',
        ].join('\n'),
      ].join('\n'))
      .replace('#include <roughnessmap_fragment>', [
        '#include <roughnessmap_fragment>',
        'float photoRoughness = texture2D(pavementRoughness, photoUv).g;',
        'roughnessFactor = mix(roughnessFactor, 0.72 + 0.25 * photoRoughness, surfaceMask * 0.88);',
      ].join('\n'))
      .replace('#include <normal_fragment_maps>', [
        '#include <normal_fragment_maps>',
        'vec2 photoNormal = texture2D(pavementNormal, photoUv).rg * 2.0 - 1.0;',
        'vec3 east = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);',
        'vec3 north = normalize((viewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);',
        'vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);',
        'float amount = surfaceMask * smoothstep(0.2, 0.87, dot(up, nonPerturbedNormal));',
        isDeck && !isCountryRoad
          ? 'float joint = smoothstep(0.003, 0.012, min(fract(vMapUv.y), 1.0 - fract(vMapUv.y)));'
          : 'float joint = 1.0;',
        'normal = normalize(mix(normal, nonPerturbedNormal, amount * joint * 0.78)',
        '                 + (east * photoNormal.x + north * photoNormal.y) * amount * 0.49);',
      ].join('\n'));
  };
  material.customProgramCacheKey = () => 'airport-pavement:' + surface;
  material.needsUpdate = true;
}

function addScannedMaterial(material, maps, repeats, strength) {
  material.map = maps.colour;
  material.roughnessMap = maps.roughness;
  material.normalMap = maps.normal;
  for (const map of Object.values(maps)) map.repeat.set(...repeats);
  material.normalScale.set(strength, strength);
  material.metalness = 0;
  material.needsUpdate = true;
}

export async function applyScannedRoadSurface(track, maxAniso, compact) {
  const asphalt = await loadSurfaceMaps('asphalt_track', maxAniso, compact);
  addDetail(track.road, asphalt, 'country road');
  return 'photographic';
}

export async function applyAirportPavement(track, { apron, runway, verges }, maxAniso, {
  compactSurroundings = false,
  compactRoad = false,
} = {}) {
  try {
    const [asphalt, concrete] = await Promise.all([
      loadSurfaceMaps('asphalt_track', maxAniso, compactRoad),
      loadSurfaceMaps('concrete_floor_01', maxAniso, compactSurroundings),
    ]);
    addDetail(track.road, asphalt, 'race deck');
    addDetail(apron, concrete, 'apron');
    addDetail(runway, asphalt, 'runway');
    const details = await Promise.allSettled([
      loadSurfaceMaps('grass_path_3', maxAniso, compactSurroundings),
      loadSurfaceMaps('concrete_wall_009', maxAniso, compactSurroundings),
    ]);
    if (details[0].status === 'fulfilled') {
      const grass = verges[0].material;
      grass.color.set('#adb18c');
      addScannedMaterial(grass, details[0].value, [8, 184], 0.50);
    }
    if (details[1].status === 'fulfilled' && track.pierMaterial) {
      const pier = track.pierMaterial;
      pier.color.set('#d0cfcb');
      addScannedMaterial(pier, details[1].value, [3.5, 1], 0.50);
      pier.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', [
          '#include <uv_vertex>',
          'float height = (modelMatrix * instanceMatrix * vec4(position, 1.0)).y / 1.8;',
          'vMapUv.y = height;',
          'vNormalMapUv.y = height;',
          'vRoughnessMapUv.y = height;',
        ].join('\n'));
      };
      pier.customProgramCacheKey = () => 'airport-precast-concrete';
      pier.needsUpdate = true;
    }
    return 'photographic';
  } catch (error) {
    console.warn('Using the original airport pavement.', error);
    return 'original';
  }
}
