// ice_ship · LAYOUT: pure numbers, shot table, exact words_en anchors, and pure f -> camera path.
// Zero three.js imports so checks.ts runs directly in Node.
import type { PlaceKey } from "./lights_ice";
import { WORDS_EN } from "./words_en";

export const FPS = 30;
export const FRAMES = 1921; // 64.03 s (voice_en.wav = 64.02 s, last word "ship." @ 63.72 s -> 0.31 s crisp tail)
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

export const PLACE_X: Record<PlaceKey, number> = {
  boston: 0,
  street: 200,
  tropic_demo: 400,
  prison: 600,
  hold_build: 800,
  equator: 1000,
  calcutta: 1200,
  xray: 1400,
};

/** Deck / floor elevation (m) where characters stand in each place */
export const PLACE_FLOOR_Y: Record<PlaceKey, number> = {
  boston: 0,
  street: 0,
  tropic_demo: 0,
  prison: 0,
  hold_build: 0,
  equator: 1.25,
  calcutta: 1.25,
  xray: 0,
};

export type ShotDef = {
  id: string;
  a: number;
  b: number;
  place: PlaceKey;
  label: string;
};

/** 11 shots => exactly 10 hard cuts (<= 12 limit, aligned to exact words_en.json sentence starts!) */
export const SHOTS: ShotDef[] = [
  { id: "S01_hook", a: 0, b: 123, place: "boston", label: "S01 Boston Hook" },
  { id: "S02_mock", a: 124, b: 268, place: "street", label: "S02 Gazette Mockery" },
  { id: "S03_melt", a: 269, b: 373, place: "tropic_demo", label: "S03 Tropical Melt" },
  { id: "S04_prison", a: 374, b: 567, place: "prison", label: "S04-05 Debtors Prison" },
  { id: "S06_hold", a: 568, b: 787, place: "hold_build", label: "S06-07 18in Sawdust Wall" },
  { id: "S08_stack", a: 788, b: 864, place: "boston", label: "S08 Masonry Ice Stack" },
  { id: "S09_voyage", a: 865, b: 1012, place: "equator", label: "S09 Equator Voyage" },
  { id: "S10_arrive", a: 1013, b: 1156, place: "calcutta", label: "S10-11 Calcutta Hatch" },
  { id: "S12_reveal", a: 1157, b: 1378, place: "calcutta", label: "S12-15 100T Reveal & Big Gag" },
  { id: "S16_xray", a: 1379, b: 1798, place: "xray", label: "S16-19 X-Ray Mechanism" },
  { id: "S20_payoff", a: 1799, b: 1920, place: "calcutta", label: "S20 Calcutta Payoff & Loop" },
];

export const CUTS: number[] = SHOTS.slice(1).map((s) => s.a);

export function shotAt(F: number): ShotDef {
  const f = Math.max(0, Math.min(FRAMES - 1, Math.floor(F)));
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i];
  return SHOTS[0];
}

export type CamLocal = {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number;
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];

/** Exact camera in LOCAL set coordinates (world x adds PLACE_X[place]).
 *  Rules: base fov 87.7° (range 74-104°), chest height, face ~45% height (above 67-75% caption band!),
 *  moving on f0, scale jump before f40, continuous creep (0 frozen holds > 12 f), roll <= 18°. */
export function camLocal(F: number): CamLocal {
  const f = Math.max(0, Math.min(FRAMES - 1, F));
  const sh = shotAt(f);
  const u = clamp01((f - sh.a) / Math.max(1, sh.b - sh.a));
  // Small living sinusoidal breathing offset so camera never parks dead on any frame
  const alive = Math.sin(f * 0.045) * 0.045;

  switch (sh.id) {
    case "S01_hook": {
      // Scale jump before f40: rapid push medium -> tight hero+ice -> pull back wide showing BOSTON HARBOR & TUSCANY
      if (f < 42) {
        const k = sm(f / 42);
        return { pos: lerp3([-1.4, 1.38, 4.1], [-0.45, 1.18, 2.35], k), target: lerp3([0.1, 0.92, -0.55], [0.42, 0.68, -0.55], k), fov: lerp(88, 82, k), roll: -1.4 * k };
      }
      const k = (f - 42) / 81;
      return { pos: lerp3([-0.45, 1.18, 2.35], [-1.95, 1.68, 5.2], sm(k)), target: lerp3([0.42, 0.68, -0.55], [0.35, 1.2, -1.6], sm(k)), fov: lerp(82, 92, sm(k)), roll: lerp(-1.4, 0.6, k) };
    }
    case "S02_mock": {
      // Starts tight on Newsboy + spinning NO JOKE paper, pulls left/back to reveal laughing Merchant & bystander
      const k = sm(u);
      return { pos: lerp3([0.55, 1.38, 3.15], [-0.95, 1.48, 5.25], k), target: lerp3([0.05, 1.22, 0.35], [0.15, 1.28, -0.6], k), fov: lerp(84, 91, k), roll: 1.5 * Math.sin(u * Math.PI) };
    }
    case "S03_melt": {
      // Top-down angled push onto tropical crate ice block melting fast into blue puddle
      const k = u;
      return { pos: lerp3([-1.35, 2.55, 3.35], [0.35, 1.85, 2.15], k), target: lerp3([0.0, 0.95, -0.4], [0.0, 0.72, -0.4], k), fov: lerp(87.7, 79, k), roll: -1.2 * Math.sin(u * Math.PI) };
    }
    case "S04_prison": {
      // Shot-through iron cell bars (z = 1.35) looking at Hero slumped beside tiny cube + Guard
      const k = u;
      return { pos: lerp3([-1.15, 1.22, 2.85], [0.85, 1.12, 2.15], k), target: lerp3([0.22, 1.05, -1.35], [0.35, 1.08, -1.35], k), fov: lerp(89, 83, k), roll: -0.9 + 1.8 * k };
    }
    case "S06_hold": {
      // Double-wall 18 IN GAP cavity with rising sawdust fill + Hero & Carpenter
      const k = u;
      return { pos: lerp3([2.45, 1.52, 2.95], [-0.25, 1.22, 1.35], sm(k)), target: lerp3([0.1, 1.18, -1.85], [0.0, 1.28, -2.56], sm(k)), fov: lerp(90, 81, sm(k)), roll: 1.0 * Math.sin(u * Math.PI) };
    }
    case "S08_stack": {
      // Boston tight masonry stacking beat
      const k = u;
      return { pos: lerp3([-1.55, 1.18, 2.85], [0.35, 1.02, 2.05], k), target: lerp3([0.35, 0.85, -0.85], [0.55, 0.72, -0.85], k), fov: lerp(87.7, 78, k), roll: -1.6 + 2.2 * k };
    }
    case "S09_voyage": {
      // Sweeping epic ocean orbit around Brig Tuscany crossing sunset waves + route map card
      const k = u;
      const ang = lerp(-0.55, 0.35, k);
      const rad = lerp(11.5, 9.2, k);
      return {
        pos: [Math.sin(ang) * rad, lerp(3.4, 2.6, k) + alive * 2, Math.cos(ang) * rad],
        target: lerp3([0.4, 2.4, 0.2], [0.2, 2.8, 1.2], k),
        fov: lerp(89, 85, k),
        roll: 2.0 * Math.sin(u * Math.PI),
      };
    }
    case "S10_arrive": {
      // Calcutta Hooghly dock arrival wide glide -> deck hatch
      const k = u;
      return { pos: lerp3([-3.2, 3.0, 7.6], [0.45, 2.55, 4.1], sm(k)), target: lerp3([0.2, 2.2, -1.4], [0.95, 2.05, -1.5], sm(k)), fov: lerp(90, 84, sm(k)), roll: -1.0 * (1 - k) };
    }
    case "S12_reveal": {
      // S12-S13 tense creep onto hatch -> S14 (f=1237..1339) BIG EXAGGERATION frost burst -> S15 (f=1340..1378) shock close-up!
      if (f < 1237) {
        const k = (f - 1157) / 80;
        return { pos: lerp3([1.85, 2.58, 3.1], [1.35, 2.48, 2.15], k), target: [1.1, 2.05, -1.55], fov: lerp(85, 79, k), roll: 0.4 * Math.sin(k * Math.PI) };
      }
      if (f < 1340) {
        const k = (f - 1237) / 103;
        return { pos: lerp3([1.35, 2.25, 2.45], [-0.45, 2.62, 4.65], sm(k)), target: lerp3([1.1, 2.2, -1.55], [0.85, 2.35, -1.2], sm(k)), fov: lerp(86, 94, sm(k)), roll: -2.2 * Math.sin(k * Math.PI) };
      }
      // S15 close-up on CAL_BOSS shocked face!
      const k = (f - 1340) / 38;
      return { pos: lerp3([-0.75, 2.48, 3.55], [-0.95, 2.44, 2.75], k), target: [-1.15, 2.42, 1.35], fov: lerp(80, 75, k), roll: 1.8 * k };
    }
    case "S16_xray": {
      // Smooth continuous cutaway X-ray glide: tight ice wall -> 18in sawdust air bubbles -> wide sun vs thermometer!
      if (f < 1500) {
        const k = (f - 1379) / 121;
        return { pos: lerp3([2.95, 2.1, 4.3], [1.25, 2.0, 3.2], k), target: lerp3([1.35, 1.75, -0.45], [0.85, 1.72, -0.45], k), fov: lerp(86, 82, k), roll: 0.4 * k };
      }
      if (f < 1682) {
        const k = (f - 1500) / 182;
        return { pos: lerp3([1.25, 2.0, 3.2], [-1.05, 1.92, 2.65], sm(k)), target: lerp3([0.85, 1.72, -0.45], [-1.12, 1.85, 0.25], sm(k)), fov: lerp(82, 85, sm(k)), roll: -1.1 * Math.sin(k * Math.PI) };
      }
      const k = (f - 1682) / 116;
      return { pos: lerp3([-1.05, 1.92, 2.65], [0.15, 2.25, 5.85], sm(k)), target: lerp3([-1.12, 1.85, 0.25], [0.1, 1.95, -0.4], sm(k)), fov: lerp(85, 92, sm(k)), roll: 0.6 * (1 - k) };
    }
    case "S20_payoff":
    default: {
      // Merchants drop hats beside gleaming ice stack on ship -> settles to match f0 left-angle ice+ship framing!
      const k = sm(u);
      return {
        pos: lerp3([-2.15, 2.65, 5.85], [-1.45, 2.58, 4.05], k),
        target: lerp3([0.25, 2.22, -0.55], [0.65, 2.28, -1.25], k),
        fov: lerp(90, 86, k),
        roll: lerp(1.0, -0.4, k),
      };
    }
  }
}

/** Pure world-animation parameters for sets.ts at frame F */
export function animAt(F: number) {
  const meltK = sm((F - 275) / 88);
  const hatchOpen = F < 1106 ? 0 : F < 1165 ? sm((F - 1106) / 56) : 1.0;
  const frostK = F < 1237 ? 0 : F < 1260 ? sm((F - 1237) / 6) : F < 1315 ? 1.0 : Math.max(0, 1 - (F - 1315) / 20);
  const steamK = F >= 1175 && F < 1275 ? 1.0 : 0.25;
  const sawFill = F < 682 ? 0.12 : F < 770 ? 0.12 + 0.88 * sm((F - 682) / 82) : 1.0;
  const paperSpin = F < 124 ? 0 : sm((F - 124) / 24);
  const mapShow = F >= 905 && F < 1013 ? sm((F - 905) / 14) : 0;
  return { meltK, hatchOpen, frostK, steamK, sawFill, paperSpin, mapShow };
}

/** Single-word (occasionally 2-word) caption card builder from exact WORDS_EN timestamps */
export interface CapCard { text: string; a: number; b: number }
export const CAPTION_CARDS: CapCard[] = WORDS_EN.map((w) => ({
  text: w.w.trim(),
  a: Math.max(0, Math.round(w.a * FPS)),
  b: Math.max(1, Math.round(w.b * FPS)),
}));

/** Useful named frame checks */
export const PROP_BOXES = {
  bostonHeroIce: { x: 0.45, z: -0.55, w: 0.88, d: 0.72, h: 0.68 },
  prisonBench: { x: 0.1, z: -1.65, w: 1.9, d: 0.56, h: 0.50 },
  prisonSlab: { x: 1.25, z: -0.85, w: 0.95, d: 0.78, h: 0.34 },
  holdInnerWallZ: -2.56,
  calHatch: { x: 1.1, z: -1.6, w: 2.8, d: 2.2 },
};

/** Frame indices for Stop 3 Set Stills (1 crisp hero beat per place!) */
export const STILL_FRAMES: { name: string; frame: number; place: PlaceKey }[] = [
  { name: "01_boston_hook", frame: 18, place: "boston" },
  { name: "02_street_gazette", frame: 180, place: "street" },
  { name: "03_tropic_melt", frame: 320, place: "tropic_demo" },
  { name: "04_prison_bars", frame: 440, place: "prison" },
  { name: "05_hold_18in_gap", frame: 735, place: "hold_build" },
  { name: "06_equator_tuscany", frame: 940, place: "equator" },
  { name: "07_calcutta_reveal", frame: 1265, place: "calcutta" },
  { name: "08_xray_mechanism", frame: 1580, place: "xray" },
  { name: "09_calcutta_payoff", frame: 1870, place: "calcutta" },
  { name: "10_boston_f0", frame: 0, place: "boston" },
];
