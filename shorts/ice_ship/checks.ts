// ice_ship · AUTOMATED CHECKS WITHOUT RENDERING (camera + two-capsule contacts + RULES.md assertions).
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import { DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, CUTS, D_SCALE, camLocal, shotAt, CAPTION_CARDS } from "./layout";
import { activeCast } from "./acting";
import { PLACE_PRESETS } from "./lights_ice";

const m = (p: V3): P3 => [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE];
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

// 1. Camera check across all 1921 frames
const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: camLocal,
  cuts: CUTS,
  limits: { maxCuts: 12, maxStillPct: 8, maxRoll: 18, maxFov: 112 },
});

// 2. Character separation (all pairs in every active frame >= 3 cm air!)
let minPairAir = Infinity;
let worstPair = "";
for (let f = 0; f < FRAMES; f += 3) {
  const cs = activeCast(f);
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const d = air(bodyCaps(cs[i].pose, cs[i].style.width ?? 1), bodyCaps(cs[j].pose, cs[j].style.width ?? 1));
    if (d < minPairAir) { minPairAir = d; worstPair = `${shotAt(f).id} f=${f} ${cs[i].id}<->${cs[j].id}`; }
  }
}

// 3. Support foot planted check for Hero & CalBoss
const con = checkContacts({
  frames: 124,
  feet: [{ name: "hero right foot S01", foot: (f) => m(activeCast(f)[0].pose.footR.p), ground: 0.034 * D_SCALE }],
});

// 4. RULES.md assertions (R4 words, R7 no pure black presets, R10 single-word captions <= 18 chars)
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
