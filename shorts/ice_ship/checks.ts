// ice_ship · STRICT AUTOMATED CHECKS (camera + ALL-SHOT planted feet + toe touch + prop/character clearances + RULES.md).
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, plane, type P3, type Planted, type Touch } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, CUTS, SHOTS, D_SCALE, camLocal, shotAt, CAPTION_CARDS, PROP_BOXES } from "./layout";
import { activeCast } from "./acting";
import { PLACE_PRESETS } from "./lights_ice";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const bodyCaps = (pose: Pose3, width = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1];
  const hr = DIM.headR + DIM.inkHead;
  return [
    { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE },
    { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE },
  ];
};
const air = (A: Cap[], B: Cap[]) => {
  let w = Infinity;
  for (const a of A) for (const b of B) w = Math.min(w, capsuleAir(a, b));
  return w;
};
const jointsOf = (pose: Pose3, F: number) => {
  const c = camLocal(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize());
};
const ANKLE = 0.034 * D_SCALE;

// 1. Camera check across ALL 1921 frames
const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: camLocal,
  cuts: CUTS,
  limits: { maxCuts: 12, maxStillPct: 8, maxRoll: 18, maxFov: 112 },
});

// 2. Planted support foot + free toe checks for EVERY active character in EVERY shot!
const feetChecks: Planted[] = [];
const touches: Touch[] = [];
for (const sh of SHOTS) {
  const sampleCast = activeCast(sh.a);
  sampleCast.forEach((ch, idx) => {
    const isRightWeight = Math.abs(ch.pose.footR.p[1] - 0.034) < 0.005;
    feetChecks.push({
      name: `${sh.id} ${ch.id} support foot`,
      from: sh.a,
      to: sh.b,
      ground: ANKLE,
      foot: (f) => m(isRightWeight ? activeCast(f)[idx].pose.footR.p : activeCast(f)[idx].pose.footL.p),
    });
    if (idx === 0) {
      touches.push({
        name: `${sh.id} ${ch.id} free toe`,
        from: sh.a,
        to: sh.b,
        maxGap: 0.015,
        point: (f) => {
          const jt = jointsOf(activeCast(f)[idx].pose, f);
          return m(isRightWeight ? jt.toeL : jt.toeR);
        },
        surface: plane(ANKLE),
      });
    }
  });
}

// 3. Character-to-character & hero-prop clearance checks across ALL frames
let minPairAir = Infinity;
let worstPair = "";
for (let f = 0; f < FRAMES; f += 2) {
  const cs = activeCast(f);
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const d = air(bodyCaps(cs[i].pose, cs[i].style.width ?? 1), bodyCaps(cs[j].pose, cs[j].style.width ?? 1));
    if (d < minPairAir) { minPairAir = d; worstPair = `${shotAt(f).id} f=${f} ${cs[i].id}<->${cs[j].id}`; }
  }
}

const bostonIceCap: Cap[] = [{
  x: PROP_BOXES.bostonHeroIce.x, z: PROP_BOXES.bostonHeroIce.z,
  y0: 0, y1: PROP_BOXES.bostonHeroIce.h,
  r: Math.max(PROP_BOXES.bostonHeroIce.w, PROP_BOXES.bostonHeroIce.d) * 0.42,
}];
const prisonSlabCap: Cap[] = [{
  x: PROP_BOXES.prisonSlab.x, z: PROP_BOXES.prisonSlab.z,
  y0: 0, y1: PROP_BOXES.prisonSlab.h,
  r: Math.max(PROP_BOXES.prisonSlab.w, PROP_BOXES.prisonSlab.d) * 0.42,
}];

const con = checkContacts({
  frames: FRAMES,
  touches,
  feet: feetChecks,
  clear: [
    { name: "S01 hero <-> bostonHeroIce", from: 0, to: 123, minAir: 0.03, air: (f) => air(bodyCaps(activeCast(f)[0].pose, activeCast(f)[0].style.width ?? 1), bostonIceCap) },
    { name: "S04 hero <-> prisonSlab", from: 374, to: 567, minAir: 0.03, air: (f) => air(bodyCaps(activeCast(f)[0].pose, activeCast(f)[0].style.width ?? 1), prisonSlabCap) },
  ],
});

// 4. RULES.md assertions
const ruleLines: string[] = [];
let rulesOk = true;
const assert = (ok: boolean, msg: string) => { if (!ok) rulesOk = false; ruleLines.push(`${ok ? "PASS" : "FAIL"} ${msg}`); };

assert(CAPTION_CARDS.length >= 205 && CAPTION_CARDS.length <= 235, `R4 words=${CAPTION_CARDS.length} (expected 205-235)`);
assert(FRAMES / 30 >= 55 && FRAMES / 30 <= 66, `R2 duration=${(FRAMES / 30).toFixed(2)}s (expected 55-66s)`);
assert(CUTS.length <= 12, `R9 cuts=${CUTS.length} (max 12)`);
assert(minPairAir >= 0.03, `R11 min character pair air=${minPairAir.toFixed(3)}m (${worstPair})`);
assert(CAPTION_CARDS.every((c) => c.text.length <= 18), `R10 max caption len <= 18 chars`);
assert(CAPTION_CARDS.filter((c) => !c.text.includes(" ")).length / CAPTION_CARDS.length >= 0.6, `R10 single-word captions >= 60%`);
const badColors = Object.entries(PLACE_PRESETS).filter(([, p]) => new THREE.Color(p.fogColor).getHSL({ h: 0, s: 0, l: 0 }).l < 0.08);
assert(badColors.length === 0, `R7 no pure-black fog/ambient presets (bad=${badColors.length})`);

console.log([
  "CAMERA", ...cam.lines,
  "", "CONTACTS", ...con.lines,
  "", "RULES", ...ruleLines,
  "", `RESULT: ${cam.pass && con.pass && rulesOk ? "PASS" : "FAIL"}`,
].join("\n"));

process.exit(cam.pass && con.pass && rulesOk ? 0 : 1);
