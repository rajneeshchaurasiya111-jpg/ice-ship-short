// ice_ship · 8 DISTINCT CALIBRATED LIGHTING PRESETS (look_and_light.md CIELAB targets).
// Rule: NO sepia wash (orange-brown <= 70% wide), NO pure black (L* < 5 <= 3%), slate-blue nights,
// warm-vs-cool contrast, crisp white faces (L* 96-99 day, >= 86 night), NeutralToneMapping.
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend } from "../../kit/light";
import type { SeaColors } from "../../kit/sea";

export type PlaceKey =
  | "boston"
  | "street"
  | "tropic_demo"
  | "prison"
  | "hold_build"
  | "equator"
  | "calcutta"
  | "xray";

export interface PlacePreset {
  hdr: string;
  sun: [number, number, number];
  strength: number;
  fill: number;
  warm: string;
  soft: number;
  skyCol: string;
  groundCol: string;
  env: number;
  bg: number;
  fog: [number, number];
  fogColor: string;
  shadow: string;
  skyTop: string;
  horizon: string;
  halo: number;
  nightMix: number;
  sea: SeaColors;
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
}

export const PLACE_PRESETS: Record<PlaceKey, PlacePreset> = {
  /** 1. Boston Winter Harbor: crisp azure winter sky, bright snow-blue fill, clean white sun */
  boston: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    sun: [0.58, 0.56, 0.58], strength: 3.1, fill: 1.55, warm: "#fff7eb", soft: 1.5,
    skyCol: "#c7e0ff", groundCol: "#d2e5f5", env: 0.30, bg: 1.0,
    fog: [60, 260], fogColor: "#cfe6f8", shadow: "#3a5496",
    skyTop: "#2f7ee0", horizon: "#e2f2ff", halo: 0.55, nightMix: 0,
    sea: { near: "#0e73a8", far: "#2b9fd1", crest: "#88ddf5", sky: "#3a8ee4", horizon: "#d4eefc", foam: "#ffffff", stroke: 1, sunGlint: 0.65, fog: "#cfe6f8", fogD: [140, 900], warm: 0.05 },
    character: { shadow: "#2d4078", strength: 0.52, length: 1.5, color: "#fffaf2", ambient: "#b8cde8" },
  },
  /** 2. Newspaper Street: crisp day sky keeping blue counterpoint against red-brick buildings (no sepia!) */
  street: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    sun: [-0.45, 0.64, 0.62], strength: 3.3, fill: 1.45, warm: "#fff1d8", soft: 1.6,
    skyCol: "#cde2ff", groundCol: "#d4d8e8", env: 0.28, bg: 1.0,
    fog: [55, 220], fogColor: "#c8e0f5", shadow: "#445496",
    skyTop: "#2d84e4", horizon: "#d9edff", halo: 0.6, nightMix: 0,
    sea: { near: "#0c85ab", far: "#26b3c7", crest: "#6de4e6", sky: "#3a98e6", horizon: "#b8e6f2", foam: "#ffffff", stroke: 1, sunGlint: 0.5, fog: "#c8e0f5", fogD: [120, 900], warm: 0.05 },
    character: { shadow: "#323f76", strength: 0.50, length: 1.35, color: "#fff4e6", ambient: "#b2c2e4" },
  },
  /** 3. Tropical Dock Demo: balanced crisp azure + turquoise water + sunny key (no washout!) */
  tropic_demo: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    sun: [0.35, 0.72, 0.56], strength: 3.0, fill: 1.15, warm: "#fff0c8", soft: 1.5,
    skyCol: "#a8d6ff", groundCol: "#d8cbb0", env: 0.28, bg: 1.0,
    fog: [70, 260], fogColor: "#b4e0ec", shadow: "#254e8a",
    skyTop: "#146fd1", horizon: "#b8eaf8", halo: 0.85, nightMix: 0,
    sea: { near: "#0582a0", far: "#19b0c2", crest: "#70eaf0", sky: "#218ee0", horizon: "#9ae3f2", foam: "#ffffff", stroke: 1, sunGlint: 0.8, fog: "#b4e0ec", fogD: [140, 1000], warm: 0.14 },
    character: { shadow: "#224374", strength: 0.56, length: 1.15, color: "#fff6e0", ambient: "#9ec2e2" },
  },
  /** 4. Debtors' Prison: balanced slate-blue night ambient (NO black, NOT flat!) + warm amber lanterns */
  prison: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    sun: [-0.62, 0.52, 0.62], strength: 1.95, fill: 1.65, warm: "#adc6ff", soft: 2.0,
    skyCol: "#8ba6dc", groundCol: "#705d4e", env: 0.44, bg: 0.65,
    fog: [22, 100], fogColor: "#384e7d", shadow: "#25345c",
    skyTop: "#243b84", horizon: "#5c80c8", halo: 0, nightMix: 0.72,
    sea: { near: "#16468a", far: "#2358a8", crest: "#4c88d8", sky: "#3566c4", horizon: "#5c8ee0", foam: "#d6e6ff", stroke: 0.7, sunGlint: 0.6, fog: "#384e7d", fogD: [120, 800], warm: 0 },
    character: { shadow: "#1f2b52", strength: 0.46, length: 1.0, color: "#e6eeff", ambient: "#b2bdd4" },
  },
  /** 5. Ship Hold Construction: balanced warm lantern wood + cool blue sky shaft overhead */
  hold_build: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    sun: [0.22, 0.85, 0.46], strength: 2.7, fill: 1.50, warm: "#ffe6bd", soft: 1.8,
    skyCol: "#8db8f2", groundCol: "#c89c68", env: 0.32, bg: 0.9,
    fog: [24, 110], fogColor: "#506c9e", shadow: "#2d3560",
    skyTop: "#2f6cd1", horizon: "#9bc4f0", halo: 0.25, nightMix: 0.2,
    sea: { near: "#0e709e", far: "#2297bc", crest: "#6cd8e8", sky: "#3580c8", horizon: "#8ec4e8", foam: "#eef8ff", stroke: 0.7, sunGlint: 0.3, fog: "#506c9e", fogD: [100, 700], warm: 0.1 },
    character: { shadow: "#2a2b52", strength: 0.50, length: 1.1, color: "#fff0d6", ambient: "#a2b6de" },
  },
  /** 6. Equator Voyage (Brig Tuscany): vibrant sunset peach horizon vs cobalt-blue sky & violet shadows (no muddy olive!) */
  equator: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    sun: [-0.62, 0.30, -0.72], strength: 3.6, fill: 1.45, warm: "#ffcf94", soft: 1.8,
    skyCol: "#84a4f5", groundCol: "#e0b6a6", env: 0.30, bg: 1.0,
    fog: [120, 1100], fogColor: "#9cc0eb", shadow: "#413d82",
    skyTop: "#2958bd", horizon: "#ffd2a6", halo: 1.0, nightMix: 0.08,
    sea: { near: "#0c7ba8", far: "#1da3c4", crest: "#72dce8", sky: "#427cd6", horizon: "#ffcfa8", foam: "#fff8ee", stroke: 1.0, sunGlint: 1.15, fog: "#b8d2ea", fogD: [240, 1600], warm: 0.42 },
    character: { shadow: "#342c66", strength: 0.50, length: 1.7, color: "#ffe7c8", ambient: "#9aaad8" },
  },
  /** 7. Calcutta Hooghly River Dock: radiant warm daylight + turquoise river + bright green palms (never sepia!) */
  calcutta: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    sun: [0.48, 0.62, 0.62], strength: 3.5, fill: 1.50, warm: "#fff0cc", soft: 1.6,
    skyCol: "#c8e4ff", groundCol: "#e6cfa8", env: 0.30, bg: 1.0,
    fog: [90, 420], fogColor: "#d6eef6", shadow: "#36508c",
    skyTop: "#2b86e6", horizon: "#ffebd0", halo: 0.85, nightMix: 0,
    sea: { near: "#0c8f9e", far: "#22b8bc", crest: "#7cf0e6", sky: "#46a2eb", horizon: "#d4eef4", foam: "#ffffff", stroke: 0.95, sunGlint: 0.72, fog: "#d6eef6", fogD: [160, 1000], warm: 0.16 },
    character: { shadow: "#2d4375", strength: 0.52, length: 1.3, color: "#fff5e0", ambient: "#b4c8e6" },
  },
  /** 8. Cutaway X-Ray Shipwright's Workshop: NO BLUE! Rich weathered charcoal-walnut timber hold + warm lantern depth */
  xray: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    sun: [0.42, 0.66, 0.62], strength: 2.85, fill: 1.55, warm: "#fff0d6", soft: 1.8,
    skyCol: "#d4ccc2", groundCol: "#635548", env: 0.30, bg: 0.10,
    fog: [26, 120], fogColor: "#635952", shadow: "#3a342f",
    skyTop: "#4a433d", horizon: "#726860", halo: 0, nightMix: 0.10,
    sea: { near: "#16468a", far: "#2358a8", crest: "#4c88d8", sky: "#3566c4", horizon: "#5c8ee0", foam: "#d6e6ff", stroke: 0.4, sunGlint: 0.2, fog: "#635952", fogD: [80, 600], warm: 0 },
    character: { shadow: "#2d2621", strength: 0.48, length: 1.0, color: "#fff7ea", ambient: "#cfc6bc" },
  },
};

export interface IceLights {
  light: Light;
  sky: SkyBlend | null;
  halo: THREE.Sprite;
  load: (sf: (p: string) => string) => Promise<void>;
  apply: (place: PlaceKey, cam: THREE.Camera) => {
    sea: SeaColors;
    sun: THREE.Vector3;
    sunCol: THREE.Color;
    character: { key: { dir: [number, number, number]; color: string; strength: number }; shadow: string; shadowStrength: number; shadowLength: number; color: string; ambient: string };
    night: number;
  };
}

const haloTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.14, "rgba(255,248,220,0.58)");
    gr.addColorStop(0.38, "rgba(255,220,170,0.22)");
    gr.addColorStop(1, "rgba(255,220,170,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

export const mountIceLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): IceLights => {
  const P0 = PLACE_PRESETS.boston;
  const PP = palette("#fff4e0", "#22a8bd", "#f2a93b");
  PP.skyTop = new THREE.Color(P0.skyTop);
  PP.horizon = new THREE.Color(P0.horizon);
  const light = mountLight(scene, gl, PP, { sun: P0.sun, strength: P0.strength, fill: P0.fill, map: 2048, warm: P0.warm, soft: P0.soft, skyCol: P0.skyCol, groundCol: P0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(P0.fogColor), P0.fog[0], P0.fog[1]);

  const paint = paintedSky(scene, PP, light.sunDir, { halo: P0.halo });
  paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial;
  pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader
    .replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    .replace("vec3 c = mix(uH, uA, pow(h, 0.45));",
      "vec3 cr = mix(vec3(1.0, 0.96, 0.88), uH * 1.08, uNight), az = mix(vec3(0.46, 0.76, 0.99), mix(uH, uA, 0.52), uNight); vec3 c = h < 0.04 ? mix(uH, cr, h / 0.04) : (h < 0.16 ? mix(cr, az, smoothstep(0.04, 0.16, h)) : mix(az, uA, pow((h - 0.16) / 0.84, 0.72)));")
    .replace("vec3(0.62, 0.68, 0.82)", "vec3(0.95, 0.86, 0.82)")
    .replace("uniform float uK;", "uniform float uK; uniform float uPaint; uniform float uNight;")
    .replace("c = mix(c, cloud, m * 0.9);", "c = mix(c, mix(cloud, uA * 1.9 + 0.04, uNight), m * 0.85 * (1.0 - 0.65 * uNight));");
  pm.uniforms.uPaint = { value: 1 };
  pm.uniforms.uNight = { value: 0 };
  pm.needsUpdate = true;

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTex(), color: "#ffd890", blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true,
  }));
  halo.renderOrder = -8; halo.frustumCulled = false; scene.add(halo);

  let urlOf: (p: string) => string = (p) => p;
  const envs = new Map<string, { env: THREE.Texture; az: number }>();
  let sky: SkyBlend | null = null;
  const uniqueHdrs = ["sky/kloppenheim_06_puresky_2k.hdr", "sky/rogland_moonlit_night_2k.hdr", "sky/spruit_sunrise_2k.hdr"];

  const out: IceLights = {
    light, sky: null, halo,
    load: async (sf) => {
      urlOf = sf;
      sky = await skyBlend(scene, gl, uniqueHdrs.map(sf), { envCap: 3 });
      out.sky = sky;
      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      for (const h of uniqueHdrs) {
        const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(sf(h));
        const img = t.image as unknown as { data: Float32Array; width: number; height: number };
        let best = -1, bi = 0;
        for (let i = 0; i < img.width * img.height; i++) {
          const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2];
          if (l > best) { best = l; bi = i; }
        }
        const d2 = new Float32Array(img.data.length);
        for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
        const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType);
        noSun.mapping = THREE.EquirectangularReflectionMapping;
        noSun.flipY = t.flipY;
        noSun.minFilter = noSun.magFilter = THREE.LinearFilter;
        noSun.needsUpdate = true;
        const pmg = new THREE.PMREMGenerator(gl);
        envs.set(h, { env: pmg.fromEquirectangular(noSun).texture, az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI });
        pmg.dispose(); noSun.dispose(); t.dispose();
      }
    },
    apply: (place, cam) => {
      const A = PLACE_PRESETS[place];
      const sun = new THREE.Vector3(...A.sun).normalize();
      light.move(sun);
      light.sun.color.set(A.warm);
      light.sun.intensity = A.strength;
      light.sky.color.set(A.skyCol);
      light.sky.groundColor.set(A.groundCol);
      light.sky.intensity = A.fill;
      scene.environmentIntensity = A.env;
      const f = scene.fog as THREE.Fog;
      f.color.set(A.fogColor); f.near = A.fog[0]; f.far = A.fog[1];
      if (sky) sky.set({ url: urlOf(A.hdr), sunDir: sun, bg: A.bg, tint: new THREE.Color("#ffffff") }, { url: urlOf(A.hdr), sunDir: sun, bg: A.bg, tint: new THREE.Color("#ffffff") }, 0);
      const E = envs.get(A.hdr);
      if (E) { scene.environment = E.env; scene.environmentRotation.set(0, E.az - Math.atan2(sun.z, sun.x), 0); }
      halo.visible = A.halo > 0.05;
      halo.position.copy(cam.position).addScaledVector(sun, 680);
      halo.scale.setScalar(160);
      (halo.material as THREE.SpriteMaterial).opacity = Math.min(0.6, 0.34 * A.halo);
      (halo.material as THREE.SpriteMaterial).color.set(A.warm);
      PP.skyTop.set(A.skyTop);
      PP.horizon.set(A.horizon);
      pm.uniforms.uK.value = A.halo;
      pm.uniforms.uNight.value = A.nightMix;
      pm.uniforms.uPaint.value = 1.0;
      paint.visible = true;
      return {
        sea: A.sea,
        sun,
        sunCol: light.sun.color.clone(),
        character: {
          key: { dir: [sun.x, sun.y, sun.z], color: `#${light.sun.color.getHexString()}`, strength: A.strength },
          shadow: A.character.shadow,
          shadowStrength: A.character.strength,
          shadowLength: A.character.length,
          color: A.character.color,
          ambient: A.character.ambient,
        },
        night: A.nightMix,
      };
    },
  };
  return out;
};
