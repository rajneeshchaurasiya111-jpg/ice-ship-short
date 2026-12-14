// ice_ship · THE CAST: data only (2-4 big saturated shapes per character, plum ink via kit, max 1 face mark).
// Invented designs for Frederic Tudor (1806–1833) story — no names/logos from other series.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF6EC";
const SHADE: [number, number, number] = [0.85, 0.80, 0.94]; // cool lilac shadow (character_sheet.md §8)
const BASE = {
  stripeA: "#E54826",
  stripeB: "#F9F0E7",
  bandana: "#E13525",
  dots: "#FBEDE6",
  skin: SKIN,
  skinShade: SHADE,
};

export interface CastMember { id: string; style: Style3; face: Face }

/** HERO (Frederic Tudor): burgundy frock coat open over cream shirt, gold buttons & waist sash, sculpted brown hair + mustache */
export const HERO: CastMember = {
  id: "hero",
  style: {
    ...BASE,
    width: 1.06,
    seed: 11,
    clothes: [
      { t: "plain", color: "#962439" },
      { t: "open", s0: 0.42, s1: 1.28, a0: 0.14, a1: 0.34, inner: "#FFF4E5" },
      { t: "buttons", ang: 0.52, s0: 0.56, s1: 0.96, n: 3, r: 0.042, color: "#F2B92E" },
      { t: "buttons", ang: -0.52, s0: 0.56, s1: 0.96, n: 3, r: 0.042, color: "#F2B92E" },
      { t: "band", s0: 0.24, s1: 0.40, color: "#22396E" },
    ],
    hat: null,
    hair: { color: "#4A2C22", theta: 0.95, amp: 0.08, spikes: 6, tufts: 5, vol: 0.05 },
    mark: { t: "mustache" },
  },
  face: { eyes: "moon", lid: 0.62, mouth: "smirk", mouthTilt: -0.06, brows: { ang: -0.08, height: 0.01 }, eyesY: 0.025 },
};

/** NEWSBOY: ochre & cream striped shirt, teal polka-dot bandana, bright excited eyes */
export const NEWSBOY: CastMember = {
  id: "newsboy",
  style: {
    ...BASE,
    width: 0.94,
    size: 0.90,
    seed: 23,
    stripeA: "#E88B1C",
    stripeB: "#FFF4E2",
    bandana: "#0F9BA6",
    dots: "#FFF8EC",
  },
  face: { eyes: "O", mouth: "laugh", mouthOpen: 0.72, brows: { ang: 0.18, height: 0.045 }, eyesY: 0.02 },
};

/** MOCK_MERCHANT (Boston skeptic): royal blue coat, gold trim tricorn, red sash, smug grin */
export const MOCK_MERCHANT: CastMember = {
  id: "mock_merchant",
  style: {
    ...BASE,
    width: 1.15,
    seed: 37,
    clothes: [
      { t: "plain", color: "#1F52B8" },
      { t: "open", s0: 0.46, s1: 1.28, a0: 0.12, a1: 0.28, inner: "#FAF0E2" },
      { t: "buttons", ang: 0.48, s0: 0.62, s1: 0.95, n: 3, r: 0.04, color: "#F2B92E" },
      { t: "buttons", ang: -0.48, s0: 0.62, s1: 0.95, n: 3, r: 0.04, color: "#F2B92E" },
      { t: "band", s0: 0.28, s1: 0.46, color: "#E03A2D" },
    ],
    hat: { t: "tricorn", color: "#1C2E66", trim: "#F2B92E" },
    hair: { color: "#3A2B26", theta: 0.75 },
    mark: { t: "mustache" },
  },
  face: { eyes: "moon", lid: 0.42, mouth: "teeth", mouthTilt: -0.1, brows: { ang: -0.16, height: 0.01 }, eyesY: 0.03 },
};

/** GUARD (Debtors' prison): dark indigo uniform, brass belt, stern brows */
export const GUARD: CastMember = {
  id: "guard",
  style: {
    ...BASE,
    width: 1.12,
    seed: 41,
    clothes: [
      { t: "plain", color: "#164BA8" },
      { t: "band", s0: 0.30, s1: 0.46, color: "#F2B92E" },
      { t: "buttons", ang: 0, s0: 0.56, s1: 0.98, n: 3, r: 0.045, color: "#F7CC54" },
    ],
    hat: { t: "tricorn", color: "#1A2542", trim: "#D9A93E" },
    hair: { color: "#2D2224", theta: 0.8 },
  },
  face: { eyes: "moon", lid: 0.40, mouth: "line", mouthTilt: 0.04, brows: { ang: -0.24, height: -0.01 }, eyesY: 0.03 },
};

/** CARPENTER: turquoise shirt, warm leather apron panel, straw hat */
export const CARPENTER: CastMember = {
  id: "carpenter",
  style: {
    ...BASE,
    width: 1.04,
    seed: 53,
    clothes: [
      { t: "plain", color: "#0A97A3" },
      { t: "panel", s0: 0.14, s1: 0.92, a: 0.62, color: "#B86E34" },
      { t: "band", s0: 0.42, s1: 0.52, color: "#6E3B1F" },
    ],
    hat: { t: "straw", color: "#E6C165", band: "#C83B2B" },
  },
  face: { eyes: "moon", lid: 0.72, mouth: "smile", brows: { ang: 0.05, height: 0.015 }, eyesY: 0.025 },
};

/** CREW_RED & CREW_BLUE (Tuscany sailors) */
export const CREW_RED: CastMember = {
  id: "crew_red",
  style: { ...BASE, seed: 61, stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FFF3E8" },
  face: { eyes: "moon", lid: 0.68, mouth: "smile", eyesY: 0.025 },
};
export const CREW_BLUE: CastMember = {
  id: "crew_blue",
  style: { ...BASE, seed: 67, width: 1.02, stripeA: "#2F62C9", stripeB: "#F5ECE8", bandana: "#F5B72A", dots: "#FFF8EC" },
  face: { eyes: "O", mouth: "smirk", eyesY: 0.025 },
};

/** CAL_BOSS (Calcutta dock merchant): vibrant teal coat, cream front panel, crimson-trimmed straw hat + mustache */
export const CAL_BOSS: CastMember = {
  id: "cal_boss",
  style: {
    ...BASE,
    width: 1.12,
    seed: 79,
    clothes: [
      { t: "plain", color: "#0E857F" },
      { t: "open", s0: 0.42, s1: 1.28, a0: 0.14, a1: 0.30, inner: "#FFF6E6" },
      { t: "band", s0: 0.25, s1: 0.44, color: "#F2B92E" },
      { t: "buttons", ang: 0.5, s0: 0.60, s1: 0.94, n: 3, r: 0.04, color: "#F6C945" },
    ],
    hat: { t: "straw", color: "#F2CE72", band: "#D93A3A" },
    mark: { t: "mustache" },
  },
  face: { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: -0.05, brows: { ang: -0.1, height: 0.01 }, eyesY: 0.028 },
};

/** CAL_BYSTANDER: bright marigold coat, dark hair */
export const CAL_BYSTANDER: CastMember = {
  id: "cal_bystander",
  style: {
    ...BASE,
    width: 0.98,
    seed: 89,
    clothes: [
      { t: "plain", color: "#E8A220" },
      { t: "band", s0: 0.24, s1: 0.40, color: "#C83B2B" },
    ],
    hat: null,
    hair: { color: "#2A1F22", theta: 1.0, amp: 0.07, spikes: 7, tufts: 4, vol: 0.04 },
  },
  face: { eyes: "moon", lid: 0.66, mouth: "line", eyesY: 0.025 },
};

/** BYSTANDER_PURPLE (Boston street/dock extra): rich berry-violet tunic */
export const BYSTANDER_INDIGO: CastMember = {
  id: "bystander_indigo",
  style: {
    ...BASE,
    width: 1.0,
    seed: 97,
    clothes: [
      { t: "plain", color: "#5846B8" },
      { t: "band", s0: 0.28, s1: 0.44, color: "#F0B93A" },
    ],
    hat: null,
    hair: { color: "#6E4226", theta: 0.92, amp: 0.06, spikes: 5, tufts: 3, vol: 0.04 },
  },
  face: { eyes: "moon", lid: 0.64, mouth: "smile", eyesY: 0.025 },
};

/** Expressive face catalogue (>= 13 distinct faces, acting_and_poses.md §3) */
export const FACES: Record<string, Face> = {
  smug: { eyes: "moon", lid: 0.46, mouth: "smirk", mouthTilt: -0.1, brows: { ang: -0.12, height: 0.025 }, eyesY: 0.025 },
  determined: { eyes: "moon", lid: 0.56, mouth: "line", mouthTilt: 0.02, brows: { ang: -0.22, height: -0.01 }, eyesY: 0.025 },
  laugh: { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.16, height: 0.045 }, eyesY: 0.02 },
  mockGrin: { eyes: "moon", lid: 0.40, mouth: "teeth", mouthTilt: -0.14, brows: { ang: -0.18, height: 0.02 }, eyesY: 0.03 },
  shockO: { eyes: "O", mouth: "o", mouthOpen: 0.95, mouthScale: 1.15, brows: { ang: 0.22, height: 0.065 }, eyesY: 0.015 },
  aweBig: { eyes: "big", mouth: "o", mouthOpen: 0.78, brows: { ang: 0.18, height: 0.055 }, eyesY: 0.01, look: [0, 0.1] },
  worried: { eyes: "O", mouth: "wavy", mouthScale: 1.0, brows: { ang: 0.24, height: 0.04 }, eyesY: 0.02 },
  grimace: { eyes: "chevron", mouth: "wavy", mouthScale: 1.1, brows: { ang: -0.22, height: 0.01 }, eyesY: 0.025 },
  sadSlump: { eyes: "line", mouth: "wavy", mouthTilt: 0.12, brows: { ang: 0.22, height: 0.02 }, eyesY: 0.04 },
  focus: { eyes: "moon", lid: 0.62, mouth: "line", brows: { ang: -0.12, height: 0.0 }, eyesY: 0.025 },
  proudSmile: { eyes: "arc", mouth: "smile", mouthScale: 1.12, brows: { ang: 0.08, height: 0.035 }, eyesY: 0.02 },
  doubt: { eyes: "moon", lid: 0.36, mouth: "smirk", mouthTilt: 0.12, brows: { ang: -0.14, height: 0.03 }, eyesY: 0.03 },
  blankStun: { eyes: "blank", mouth: "o", mouthOpen: 0.65, brows: { ang: 0.14, height: 0.055 }, eyesY: 0.02 },
  ringStare: { eyes: "ring", mouth: "teeth", mouthOpen: 0.5, brows: { ang: -0.25, height: 0.02 }, eyesY: 0.02 },
  hotSweat: { eyes: "moon", lid: 0.35, mouth: "o", mouthOpen: 0.45, brows: { ang: 0.2, height: 0.03 }, eyesY: 0.035 },
};
