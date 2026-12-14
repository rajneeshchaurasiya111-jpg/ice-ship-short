// ice_ship · ACTING: pure function f -> list of active characters + poses in local D space (1 D = 0.5 m).
// Rules: flat 2D card faces to camera, planted feet (0 px slide), hands busy, 1-f face snaps (>= 13 faces),
// loose blink ~1/15 s, mouths CLOSED during narrator VO, zero squash/stretch/filler breathing!
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, mix3 } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { HERO, NEWSBOY, MOCK_MERCHANT, GUARD, CARPENTER, CREW_RED, CREW_BLUE, CAL_BOSS, CAL_BYSTANDER, BYSTANDER_INDIGO, FACES } from "./cast";
import { shotAt, m2D } from "./layout";

const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

type StanceOpts = {
  at: [number, number];
  turn: number;
  weight?: 1 | -1;
  open?: number;
  hipsY?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  handRAt?: V3;
  handLAt?: V3;
  face: Face;
};

export function stance(o: StanceOpts): Pose3 {
  const g = o.turn, w = o.weight ?? 1;
  const c = local([o.at[0], o.hipsY ?? 1.21, o.at[1]], g, 0.08 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.28 * w, 0, 0), heading: g - 0.55 * w };
  const free = { p: local(floor, g, -(0.34 + (o.open ?? 0.08)) * w, FREE_TOE_LIFT, 0.2), heading: g + 0.5 * w, toe: FREE_TOE };
  const kA = dl(g, 0.85 * w, 0, 0.45), kB = dl(g, -0.25 * w, 0, 1);
  return {
    hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head,
    footR: w > 0 ? support : free,
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kA : kB,
    kneePoleL: w > 0 ? kB : kA,
    handR: o.handRAt ?? local(c, g, ...o.handR),
    handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: dl(g, 1, -0.25, -0.35),
    elbowPoleL: dl(g, -1, -0.25, -0.35),
    face: o.face,
  };
}

/** 1-frame snap helper (acting_and_poses.md §3) */
const snap = (f: number, list: [number, Face][]): Face => {
  let out = list[0][1];
  for (const [f0, fc] of list) if (f >= f0) out = fc;
  return out;
};

/** Loose blink (~1 per 15 s) — NEVER frequent! */
const looseBlink = (f: number, at: number[]): number => blinkAt(f, at);

export interface ActiveChar { id: string; style: Style3; pose: Pose3 }

export function activeCast(F: number): ActiveChar[] {
  const sh = shotAt(F);
  const f = Math.floor(F);

  switch (sh.id) {
    case "S01_hook": {
      // Hero shoving big crystal ice block into sawdust hold + Crew helper guiding
      const push = ramp(f, 0, 18) * (1 - ramp(f, 45, 72)) * 0.8 + 0.2 * ramp(f, 72, 120);
      const hf = snap(f, [[0, FACES.determined], [42, FACES.focus], [85, FACES.smug]]);
      return [
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([-0.52, -0.15]), turn: 0.35, weight: 1,
            lean: [0.08 + 0.08 * push, -0.05],
            head: { tilt: -0.05 + 0.08 * push },
            handR: [0.68, 0.72, 0.65 + 0.25 * push],
            handL: [0.35, 0.62, 0.7 + 0.2 * push],
            face: { ...hf, blink: looseBlink(f, [92]) },
          }),
        },
        {
          id: "crew_blue", style: CREW_BLUE.style,
          pose: stance({
            at: D2([1.65, -0.45]), turn: -0.42, weight: -1,
            handR: [-0.3, 0.85, 0.5],
            handL: [-0.52, 0.45, 0.15],
            face: { ...(f > 55 ? FACES.doubt : FACES.worried), blink: looseBlink(f, [110]) },
          }),
        },
      ];
    }

    case "S02_mock": {
      // Newsboy waves spinning paper; Merchant & Bystander laugh in staggered chain reaction (+3 f)!
      const wave = Math.sin(f * 0.24) * 0.25;
      const laughM = f >= 148 ? Math.sin((f - 148) * 0.42) * 0.06 : 0;
      const laughB = f >= 152 ? Math.sin((f - 152) * 0.4) * 0.06 : 0;
      return [
        {
          id: "newsboy", style: NEWSBOY.style,
          pose: stance({
            at: D2([-0.92, 0.45]), turn: 0.28, weight: 1,
            handR: [0.62, 1.35 + wave, 0.42],
            handL: [-0.46, 0.5, 0.2],
            head: { tilt: 0.08 },
            face: snap(f, [[124, FACES.laugh], [205, FACES.mockGrin]]),
          }),
        },
        {
          id: "mock_merchant", style: MOCK_MERCHANT.style,
          pose: stance({
            at: D2([0.92, -0.4]), turn: -0.32, weight: -1,
            lean: [-0.05, laughM],
            handR: [0.46, 0.92 + laughM * 2, 0.35],
            handL: [-0.52, 0.42, 0.1],
            face: snap(f, [[124, FACES.doubt], [148, FACES.laugh], [220, FACES.mockGrin]]),
          }),
        },
        {
          id: "bystander_indigo", style: BYSTANDER_INDIGO.style,
          pose: stance({
            at: D2([1.95, -0.95]), turn: -0.45, weight: 1,
            lean: [0, laughB],
            handR: [0.55, 0.85, 0.32],
            handL: [-0.45, 0.42, 0.18],
            face: snap(f, [[124, FACES.focus], [152, FACES.laugh]]),
          }),
        },
      ];
    }

    case "S03_melt": {
      // Hero gestures helplessly beside melting ice block in tropical sun
      const k = ramp(f, 275, 345);
      return [
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([-1.25, -0.35]), turn: 0.45, weight: -1,
            handR: [0.55 + 0.2 * k, 0.85 - 0.15 * k, 0.45],
            handL: [-0.45, 0.52, 0.2],
            head: { tilt: mix(0, 0.12, k) },
            face: snap(f, [[269, FACES.worried], [320, FACES.grimace]]),
          }),
        },
      ];
    }

    case "S04_prison": {
      // S04: slumped in debtors cell behind iron bars (Guard outside/beside) -> S05 (f>=494): stands tall determined!
      const rise = ramp(f, 494, 514);
      const hf = snap(f, [[374, FACES.sadSlump], [435, FACES.grimace], [494, FACES.determined], [535, FACES.ringStare]]);
      return [
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([0.05, -1.2]), turn: 0.08, weight: 1,
            hipsY: mix(0.96, 1.21, rise),
            lean: [0, mix(0.08, -0.04, rise)],
            head: { tilt: mix(0.14, 0, rise), dy: mix(-0.08, 0, rise) },
            handR: mix3([0.38, 0.46, 0.35], [0.52, 1.22, 0.42], rise),
            handL: mix3([-0.38, 0.46, 0.35], [-0.45, 0.48, 0.25], rise),
            face: { ...hf, blink: looseBlink(f, [450]) },
          }),
        },
        {
          id: "guard", style: GUARD.style,
          pose: stance({
            at: D2([-1.05, -0.95]), turn: 0.32, weight: -1,
            handR: [0.46, 0.72, 0.25],
            handL: [-0.44, 0.46, 0.14],
            face: snap(f, [[374, FACES.smug], [498, FACES.shockO]]),
          }),
        },
      ];
    }

    case "S06_hold": {
      // Hero points at 18 IN GAP while Carpenter rams golden sawdust tight!
      const tamp = f >= 682 ? Math.abs(Math.sin((f - 682) * 0.28)) * 0.48 : 0;
      return [
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([-1.1, -0.95]), turn: 0.25, weight: 1,
            handR: [0.68, 1.15, 0.48],
            handL: [-0.46, 0.45, 0.18],
            face: snap(f, [[568, FACES.focus], [682, FACES.determined]]),
          }),
        },
        {
          id: "carpenter", style: CARPENTER.style,
          pose: stance({
            at: D2([0.95, -1.55]), turn: -0.25, weight: -1,
            lean: [0, 0.06 * tamp],
            handR: [0.32, 1.05 - tamp, 0.46],
            handL: [-0.28, 0.92 - tamp, 0.44],
            face: snap(f, [[568, FACES.proudSmile], [682, FACES.focus]]),
          }),
        },
      ];
    }

    case "S08_stack": {
      // Hero & Carpenter lock ice blocks tight like bricks
      const lift = Math.sin(ramp(f, 788, 845) * Math.PI) * 0.32;
      return [
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([-0.52, -0.15]), turn: 0.32, weight: 1,
            handR: [0.62, 0.72 + lift, 0.56],
            handL: [0.22, 0.68 + lift, 0.56],
            face: FACES.focus,
          }),
        },
        {
          id: "carpenter", style: CARPENTER.style,
          pose: stance({
            at: D2([1.65, -0.35]), turn: -0.4, weight: -1,
            handR: [-0.36, 0.76, 0.52],
            handL: [-0.52, 0.5, 0.2],
            face: FACES.proudSmile,
          }),
        },
      ];
    }

    case "S09_voyage": {
      // Crew + Hero standing atop Tuscany deck (placed at local ship height 0 since PLACE_FLOOR_Y=1.25)
      return [
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([0.85, 0.65]), turn: 0.15, weight: 1,
            handR: [0.58, 1.32, 0.36],
            handL: [-0.45, 0.52, 0.2],
            face: FACES.determined,
          }),
        },
        {
          id: "crew_red", style: CREW_RED.style,
          pose: stance({
            at: D2([-0.85, 0.55]), turn: 0.25, weight: -1,
            handR: [0.42, 0.85, 0.28],
            handL: [-0.48, 0.45, 0.14],
            face: FACES.hotSweat,
          }),
        },
      ];
    }

    case "S10_calcutta": {
      // Sweating merchants waiting -> crew pries hatch (1106..1156) -> dead suspense -> S14 (1237..1339) BIG EXAGGERATION shock recoil!
      const pull = f >= 1106 && f < 1165 ? ramp(f, 1106, 1150) * 0.45 : 0;
      const pop = f >= 1237 && f < 1315 ? 1 : 0;
      const bossFace = snap(f, [
        [1013, FACES.hotSweat],
        [1106, FACES.doubt],
        [1237, FACES.blankStun],
        [1265, FACES.shockO],
      ]);
      const bystFace = snap(f, [
        [1013, FACES.smug],
        [1241, FACES.shockO], // staggered +4 f chain reaction!
      ]);
      return [
        {
          id: "cal_boss", style: CAL_BOSS.style,
          pose: stance({
            at: D2([-0.95, 1.35]), turn: 0.22, weight: 1,
            lean: [0, pop ? -0.1 : 0],
            handR: pop ? [0.62, 1.48, 0.32] : [0.48, 0.85, 0.28],
            handL: pop ? [-0.62, 1.44, 0.30] : [-0.45, 0.48, 0.15],
            head: { tilt: pop ? -0.09 : 0.04, dy: pop ? 0.05 : 0 },
            face: bossFace,
          }),
        },
        {
          id: "cal_bystander", style: CAL_BYSTANDER.style,
          pose: stance({
            at: D2([1.62, 1.48]), turn: -0.32, weight: -1,
            handR: f >= 1241 ? [0.58, 1.42, 0.28] : [0.46, 0.65, 0.22],
            handL: [-0.48, 0.5, 0.2],
            face: bystFace,
          }),
        },
        {
          id: "crew_red", style: CREW_RED.style,
          pose: stance({
            at: D2([-0.95, -0.95]), turn: 0.16, weight: 1,
            lean: [0, -0.06 * pull],
            handR: [0.45, 0.65 + pull, 0.42],
            handL: [-0.45, 0.65 + pull, 0.42],
            face: snap(f, [[1013, FACES.focus], [1237, FACES.proudSmile]]),
          }),
        },
      ];
    }

    case "S15_q": {
      // Shocked "O O" close-up on CAL_BOSS
      return [
        {
          id: "cal_boss", style: CAL_BOSS.style,
          pose: stance({
            at: D2([-1.15, 1.35]), turn: 0.22, weight: 1,
            lean: [0, -0.05],
            handR: [0.62, 1.38, 0.32],
            handL: [-0.58, 1.34, 0.30],
            head: { tilt: -0.04 },
            face: FACES.aweBig,
          }),
        },
        {
          id: "cal_bystander", style: CAL_BYSTANDER.style,
          pose: stance({
            at: D2([1.95, 1.55]), turn: -0.32, weight: -1,
            handR: [0.62, 1.35, 0.3],
            handL: [-0.48, 0.5, 0.2],
            face: FACES.shockO,
          }),
        },
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([2.45, -1.25]), turn: -0.38, weight: 1,
            handR: [0.55, 0.88, 0.32],
            handL: [-0.46, 0.45, 0.15],
            face: FACES.proudSmile,
          }),
        },
      ];
    }

    case "S16_xray": {
      // Hero stands clean right side pointing at the sawdust insulation & still air bubbles
      return [
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([2.35, 0.72]), turn: -0.45, weight: 1,
            handR: [0.52, 0.55, 0.2],
            handL: [-0.88, 1.25, 0.48],
            face: snap(f, [[1379, FACES.focus], [1500, FACES.proudSmile], [1682, FACES.smug]]),
          }),
        },
      ];
    }

    case "S20_payoff":
    default: {
      // Merchants frozen in awe dropping hats beside gleaming stacked pond ice on Tuscany!
      const drop = ramp(f, 1812, 1836);
      return [
        {
          id: "cal_boss", style: CAL_BOSS.style,
          pose: stance({
            at: D2([-0.95, 1.35]), turn: 0.22, weight: 1,
            handR: mix3([0.58, 1.44, 0.3], [0.46, 0.65, 0.24], drop),
            handL: [-0.48, 0.52, 0.18],
            face: { ...FACES.aweBig, blink: looseBlink(f, [1890]) },
          }),
        },
        {
          id: "cal_bystander", style: CAL_BYSTANDER.style,
          pose: stance({
            at: D2([1.62, 1.48]), turn: -0.32, weight: -1,
            handR: [0.58, 1.25, 0.30],
            handL: [-0.48, 0.52, 0.18],
            face: FACES.shockO,
          }),
        },
        {
          id: "hero", style: HERO.style,
          pose: stance({
            at: D2([-0.35, -0.95]), turn: 0.2, weight: -1,
            handR: [0.62, 1.15, 0.45],
            handL: [-0.46, 0.48, 0.18],
            face: FACES.proudSmile,
          }),
        },
      ];
    }
  }
}
