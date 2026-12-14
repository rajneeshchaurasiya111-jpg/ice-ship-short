// ice_ship · LAYOUT v2: 26 dynamic anti-swipe word-anchored camera framings (~24.4/min!) + 10 exact cuts.
// Fixes D1-D9 + user note on dynamic engaging camera angles, zero boring holds, & uncropped signs/heroes.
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

export const PLACE_FLOOR_Y: Record<PlaceKey, number> = {
  boston: 1.25,
  street: 0,
  tropic_demo: 1.25,
  prison: 0,
  hold_build: 0,
  equator: 1.25,
  calcutta: 1.25,
  xray: 0,
};

export type ShotDef = { id: string; a: number; b: number; place: PlaceKey; label: string };

/** 11 shots => 10 exact hard cuts aligned to words_en.json sentence starts! */
export const SHOTS: ShotDef[] = [
  { id: "S01_hook", a: 0, b: 123, place: "boston", label: "S01 Boston Hook" },
  { id: "S02_mock", a: 124, b: 268, place: "street", label: "S02 Gazette Mockery" },
  { id: "S03_melt", a: 269, b: 373, place: "tropic_demo", label: "S03 Tropical Melt" },
  { id: "S04_prison", a: 374, b: 567, place: "prison", label: "S04-05 Debtors Prison" },
  { id: "S06_hold", a: 568, b: 787, place: "hold_build", label: "S06-07 18in Sawdust Wall" },
  { id: "S08_stack", a: 788, b: 864, place: "boston", label: "S08 Masonry Ice Stack" },
  { id: "S09_voyage", a: 865, b: 1012, place: "equator", label: "S09 Equator Voyage" },
  { id: "S10_calcutta", a: 1013, b: 1339, place: "calcutta", label: "S10-14 Calcutta Hatch & 100T Reveal" },
  { id: "S15_q", a: 1340, b: 1378, place: "calcutta", label: "S15 Boss Shock Close-Up" },
  { id: "S16_xray", a: 1379, b: 1798, place: "xray", label: "S16-19 X-Ray Mechanism" },
  { id: "S20_payoff", a: 1799, b: 1920, place: "calcutta", label: "S20 Calcutta Payoff" },
];

export const CUTS: number[] = SHOTS.slice(1).map((s) => s.a);

export function shotAt(F: number): ShotDef {
  const f = Math.max(0, Math.min(FRAMES - 1, Math.floor(F)));
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i];
  return SHOTS[0];
}

export type CamLocal = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];

/** Multi-keyframe smooth whip-glide helper inside a shot: every 2-3 s gives a brand-new exciting angle without breaking <= 12 hard cuts! */
function seg(f: number, keys: { f: number; pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number }[]): CamLocal {
  if (f <= keys[0].f) return { pos: keys[0].pos, target: keys[0].target, fov: keys[0].fov, roll: keys[0].roll };
  const last = keys[keys.length - 1];
  if (f >= last.f) return { pos: last.pos, target: last.target, fov: last.fov, roll: last.roll };
  for (let i = 0; i < keys.length - 1; i++) {
    const A = keys[i], B = keys[i + 1];
    if (f >= A.f && f <= B.f) {
      const k = sm((f - A.f) / Math.max(1, B.f - A.f));
      return { pos: lerp3(A.pos, B.pos, k), target: lerp3(A.target, B.target, k), fov: lerp(A.fov, B.fov, k), roll: lerp(A.roll, B.roll, k) };
    }
  }
  return { pos: last.pos, target: last.target, fov: last.fov, roll: last.roll };
}

/** 26 dynamic word-anchored framings across 64.03 s (~24.4/min!), keeping ALL signs/faces inside 9:16 margins! */
export function camLocal(F: number): CamLocal {
  const f = Math.max(0, Math.min(FRAMES - 1, F));
  const sh = shotAt(f);

  switch (sh.id) {
    case "S01_hook":
      return seg(f, [
        // f0 hero low-angle wide framing (pier raised +1.25 m DRY!): TUSCANY + BOSTON + 180 TONS + Hero + crew_blue ALL unclipped!
        { f: 0, pos: [-0.45, 2.63, 5.55], target: [0.42, 2.65, -0.95], fov: 88, roll: -0.6 },
        // Scale jump < f40 onto hero, crystal ice stack & full 180 TONS!
        { f: 38, pos: [0.05, 2.30, 3.05], target: [0.45, 2.22, -0.55], fov: 80, roll: -1.6 },
        // Whip crane reveal across harbor cliff, lighthouse, & moored Tuscany!
        { f: 82, pos: [-2.65, 3.40, 5.85], target: [0.15, 2.80, -1.65], fov: 92, roll: 0.8 },
        { f: 123, pos: [-2.35, 3.37, 5.45], target: [0.45, 2.65, -1.4], fov: 89, roll: 0.2 },
      ]);
    case "S02_mock":
      return seg(f, [
        // Tight Newsboy + NO JOKE! spinning paper
        { f: 124, pos: [-0.25, 1.36, 3.25], target: [-0.15, 1.25, 0.65], fov: 82, roll: -1.6 },
        // Whip right onto laughing Merchant & Bystander chain!
        { f: 175, pos: [1.55, 1.18, 3.25], target: [0.75, 1.25, -0.45], fov: 84, roll: 1.8 },
        // Wide angled street pull-out showing full brick storefronts, bunting & clock tower!
        { f: 225, pos: [-1.35, 1.85, 6.45], target: [0.25, 1.85, -2.5], fov: 92, roll: -0.5 },
        { f: 268, pos: [-0.65, 1.58, 5.45], target: [0.15, 1.65, -2.2], fov: 89, roll: 0.3 },
      ]);
    case "S03_melt":
      return seg(f, [
        // High angled top-down showcasing DRY TROPICS pier, palms & ice block above turquoise waves!
        { f: 269, pos: [-1.95, 4.50, 5.35], target: [0.25, 2.30, -0.8], fov: 88, roll: -1.2 },
        // Dynamic low close push as cube melts into puddle beside grimacing Hero!
        { f: 325, pos: [0.95, 2.67, 2.75], target: [-0.25, 2.10, -0.45], fov: 81, roll: 1.5 },
        { f: 373, pos: [1.35, 2.40, 1.95], target: [-0.35, 2.03, -0.4], fov: 78, roll: 0.4 },
      ]);
    case "S04_prison":
      return seg(f, [
        // Shot-through wide clear bar window: ZERO bar slicing Hero! Guard cleanly inside left margin!
        { f: 374, pos: [-0.65, 1.28, 4.05], target: [-0.2, 1.18, -1.25], fov: 88, roll: -1.2 },
        // Tension slow push-in toward slumped Hero & glowing amber lanterns
        { f: 445, pos: [0.32, 1.18, 2.75], target: [0.12, 1.12, -1.2], fov: 83, roll: 0.8 },
        // Heroic low-angle rise right as Hero stands tall ("refuses to quit!")
        { f: 505, pos: [0.75, 0.82, 2.45], target: [-0.15, 1.22, -1.15], fov: 85, roll: -2.0 },
        { f: 567, pos: [0.25, 0.96, 2.15], target: [0.05, 1.24, -1.15], fov: 80, roll: 0.2 },
      ]);
    case "S06_hold":
      return seg(f, [
        // Wide establishing jump (>3.4m from prison end!) across blue sky hatch shaft & curved ribs
        { f: 568, pos: [3.25, 1.95, 4.75], target: [-0.15, 1.25, -1.9], fov: 91, roll: -0.9 },
        // Whip push dead onto 18 IN GAP & framing Hero + Carpenter
        { f: 645, pos: [0.15, 1.48, 3.45], target: [0.0, 1.38, -2.3], fov: 84, roll: 1.3 },
        // Low side tracking glide watching golden fibrous sawdust rise as Carpenter rams!
        { f: 735, pos: [-1.15, 1.28, 3.25], target: [0.15, 1.32, -2.1], fov: 84, roll: -1.1 },
        { f: 787, pos: [-0.65, 1.42, 2.95], target: [0.05, 1.38, -2.2], fov: 82, roll: 0.4 },
      ]);
    case "S08_stack":
      return seg(f, [
        // Rhythmic curved tracking sweep along gleaming stacked crystal ice blocks on DRY Boston pier (+1.25 m)!
        { f: 788, pos: [-2.65, 2.63, 4.85], target: [0.55, 2.20, -0.65], fov: 88, roll: -1.5 },
        { f: 864, pos: [0.85, 2.23, 2.85], target: [0.35, 2.10, -0.75], fov: 79, roll: 1.4 },
      ]);
    case "S09_voyage":
      return seg(f, [
        // Epic low ocean bow skimmer across sunset waves + volcanic islands!
        { f: 865, pos: [-9.2, 2.0, 10.5], target: [0.4, 2.5, 0.0], fov: 90, roll: -2.0 },
        // Soaring wide side arc showing FULL Tuscany + high-sky illustrated Route Map (clear of mast & crew!)
        { f: 940, pos: [0.6, 3.6, 13.8], target: [0.1, 4.4, -0.6], fov: 88, roll: 1.2 },
        { f: 1012, pos: [5.8, 3.1, 11.4], target: [0.3, 3.4, -0.4], fov: 85, roll: -0.6 },
      ]);
    case "S10_calcutta":
      return seg(f, [
        // Sweeping dock-to-ship arrival: colonnades, bunting, palms, buckets, & sweating merchants!
        { f: 1013, pos: [-3.4, 3.15, 8.6], target: [0.3, 2.6, -1.6], fov: 91, roll: -0.8 },
        // Tight deck angle on hatch + empty buckets foreground + Crew prying lid open!
        { f: 1125, pos: [0.25, 2.55, 5.45], target: [0.55, 2.25, -1.2], fov: 85, roll: 1.2 },
        // Suspense macro into drifting steam before big reveal!
        { f: 1200, pos: [1.55, 2.45, 2.85], target: [1.0, 2.28, -1.35], fov: 79, roll: -0.8 },
        // S14 BIG EXAGGERATION: dramatic wide pull-out revealing ALL 6 ice blocks + 100 TONS + Boss/Bystander recoil!
        { f: 1265, pos: [-0.35, 2.55, 6.25], target: [0.55, 2.55, -1.1], fov: 92, roll: -1.8 },
        { f: 1339, pos: [0.25, 2.62, 5.55], target: [0.65, 2.58, -1.05], fov: 88, roll: 0.6 },
      ]);
    case "S15_q":
      return seg(f, [
        // Low-angle 3/4 reverse Dutch close-up on CAL_BOSS looking UP toward teal colonnades & sky (clears buckets & drops OB%!)
        { f: 1340, pos: [0.22, 2.12, 2.78], target: [-1.08, 2.34, 1.35], fov: 72, roll: 1.8 },
        { f: 1378, pos: [0.04, 2.14, 2.38], target: [-1.08, 2.34, 1.35], fov: 68, roll: 0.6 },
      ]);
    case "S16_xray":
      return seg(f, [
        // Medium-right tight ice wall + uncropped TIGHT ICE WALL sign + Hero pointing
        { f: 1379, pos: [2.45, 2.05, 6.15], target: [0.95, 1.95, -0.3], fov: 86, roll: 0.6 },
        // Smooth glide left onto fibrous golden sawdust & glowing cyan STILL AIR bubbles (ALL signs inside margins!)
        { f: 1580, pos: [-0.75, 2.08, 6.45], target: [-0.45, 2.05, -0.2], fov: 88, roll: -1.1 },
        // Low angled dramatic view watching red heat arrows bounce off blanket!
        { f: 1645, pos: [-2.15, 1.58, 5.75], target: [-0.85, 2.0, -0.2], fov: 87, roll: 1.4 },
        // Wide hero cutaway: sun disc, red arrows, sawdust, bubbles, ice wall, Hero, & thermometer ALL fit!
        { f: 1745, pos: [-0.15, 2.15, 8.25], target: [-0.15, 2.15, -0.3], fov: 91, roll: 0.0 },
        { f: 1798, pos: [0.25, 2.12, 7.65], target: [-0.05, 2.1, -0.3], fov: 89, roll: -0.4 },
      ]);
    case "S20_payoff":
    default:
      return seg(f, [
        // Tight reaction of sweating Calcutta merchants dropping hats!
        { f: 1799, pos: [-1.65, 2.48, 4.95], target: [0.2, 2.38, 0.2], fov: 86, roll: 1.2 },
        // Warm sweeping payoff matching f0's left-angle ice stack + Tuscany + Calcutta colonnades!
        { f: 1865, pos: [-1.35, 2.68, 6.45], target: [0.55, 2.42, -1.2], fov: 89, roll: -0.5 },
        { f: 1920, pos: [-0.85, 2.62, 5.65], target: [0.55, 2.42, -1.2], fov: 87, roll: -0.2 },
      ]);
  }
}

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

export interface CapCard { text: string; a: number; b: number }
export const CAPTION_CARDS: CapCard[] = WORDS_EN.map((w) => ({
  text: w.w.trim(),
  a: Math.max(0, Math.round(w.a * FPS)),
  b: Math.max(1, Math.round(w.b * FPS)),
}));

export const PROP_BOXES = {
  bostonHeroIce: { x: 0.45, z: -0.55, w: 0.88, d: 0.72, h: 0.72 },
  prisonBench: { x: 0.15, z: -1.65, w: 1.9, d: 0.56, h: 0.50 },
  prisonSlab: { x: 1.25, z: -0.85, w: 0.95, d: 0.78, h: 0.34 },
  holdInnerWallZ: -2.56,
  calHatch: { x: 1.0, z: -1.4, w: 2.8, d: 2.2 },
};
