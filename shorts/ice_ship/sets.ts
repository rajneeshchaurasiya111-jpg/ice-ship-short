// ice_ship · ALL 8 DISTINCT, COMPLETE PAINTED-BY-CODE 3D SETS (200 m apart on X axis).
// Uses kit/ primitives (Builder, paintedWood, paintedMetal, Ropes, worldMat, inkOutline) + ship.ts.
// Zero photoreal textures, zero pure black, emissive English signs, >= 2-4 living elements per place.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { Ropes, ropeMat } from "../../kit/rope";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { buildShip, SLOOP, type Ship } from "./ship";
import { deckBarrel, lantern, type Lantern } from "./props";
import {
  iceBlock, signBoard, newspaperCard, routeMapCard, sawdustMound,
  woodenCrate, woodenBucket, palmTree, winterPine, seagull,
  thermalArrow, thermometerCard, brickTexture,
} from "./props_ice";
import type { PlaceKey } from "./lights_ice";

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

export interface IceSets {
  groups: Record<PlaceKey, THREE.Group>;
  seaShip: Ship;
  seaMap: THREE.Group;
  calShip: Ship;
  calHatchLid: THREE.Group;
  calIceStack: THREE.Group;
  calFrostBurst: THREE.Group;
  calSteam: THREE.Group;
  demoCube: THREE.Mesh;
  demoPuddle: THREE.Mesh;
  paperInsert: THREE.Group;
  prisonCube: THREE.Mesh;
  prisonPuddle: THREE.Mesh;
  prisonLantern: Lantern;
  holdLantern: Lantern;
  holdSawdustFill: THREE.Mesh;
  xrayHeatArrows: THREE.Group[];
  xrayBubbles: THREE.Mesh[];
  xraySingleCube: THREE.Mesh;
  gulls: { g: THREE.Group; base: THREE.Vector3; rad: number; spd: number; ph: number; update: (t: number, ph: number) => void }[];
  update: (F: number, place: PlaceKey, t: number, sun: THREE.Vector3, sunCol: THREE.Color, cam: THREE.Camera, anim: {
    meltK: number;
    hatchOpen: number;
    frostK: number;
    steamK: number;
    sawFill: number;
    paperSpin: number;
    mapShow: number;
  }) => void;
}

const makeCanvasTile = (bg: string, line: string, cols = 6, rows = 6, seed = 1) => {
  const W = 512, c = document.createElement("canvas"); c.width = c.height = W;
  const g = c.getContext("2d")!;
  g.fillStyle = line; g.fillRect(0, 0, W, W);
  const bw = W / cols, bh = W / rows;
  const bc = new THREE.Color(bg);
  let s = seed * 1237 + 19;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const col = bc.clone().offsetHSL((rnd() - 0.5) * 0.015, (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.06);
    g.fillStyle = `#${col.getHexString()}`;
    g.fillRect(k * bw + 3, r * bh + 3, bw - 6, bh - 6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.anisotropy = 4;
  return t;
};

export const makeStripedAwning = (w: number, d: number, colA: string, colB: string): THREE.Mesh => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? colA : colB; g.fillRect(i * 64, 0, 64, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), worldMat("#ffffff", { shine: 0, map: t }));
  m.rotation.x = 0.28; m.castShadow = true; m.receiveShadow = true;
  return m;
};

export function buildAllSets(root: THREE.Group): IceSets {
  const groups = {} as Record<PlaceKey, THREE.Group>;
  const mk = (k: PlaceKey) => {
    const g = new THREE.Group(); g.position.set(PLACE_X[k], 0, 0);
    groups[k] = g; root.add(g); return g;
  };
  const gulls: IceSets["gulls"] = [];
  const addGull = (parent: THREE.Object3D, base: [number, number, number], rad: number, spd: number, ph: number) => {
    const sg = seagull(); sg.g.position.set(...base); parent.add(sg.g);
    gulls.push({ ...sg, base: new THREE.Vector3(...base), rad, spd, ph });
  };

  const mTimber = paintedWood({ base: "#a87442", width: 0.24, len: 2.2, grain: 0.85, variation: 0.08 });
  const mDarkWood = paintedWood({ base: "#6e4628", width: 0.22, len: 0, grain: 0.7, nails: false });
  const mDeck = paintedWood({ base: "#c99b62", width: 0.22, len: 2.4, grain: 0.9, variation: 0.07 });
  const mSnow = worldMat("#f0f7ff", { shine: 0.08 });
  const mIron = paintedMetal("#424b5c", { rough: 0.38, metal: 0.35 });
  const mWaterPond = worldMat("#79c2e8", { shine: 0.45 });

  // ==================== 1. BOSTON WINTER HARBOR (x = 0) ====================
  {
    const G = mk("boston"), A = new Builder();
    // Wooden pier floor + pilings extending into winter water
    A.box(16, 0.28, 10, mDeck, 0, -0.14, 0, 0.02);
    for (let x = -7; x <= 7; x += 2.8) for (const z of [-4.6, 4.6]) A.cyl(0.22, 2.2, mDarkWood, x, -1.2, z, [0, 0, 0], 10);
    // Snow banks on far bank + frozen pond plate
    A.box(28, 0.5, 16, mSnow, 0, -0.25, -13, 0.08);
    A.box(14, 0.06, 8, mWaterPond, -3.5, 0.02, -9.8, 0.02);
    // Ice House timber barn (hero structure behind right)
    A.box(5.6, 3.8, 4.2, paintedWood({ base: "#4f6d99", width: 0.28, len: 0, grain: 0.5, nails: false }), 3.2, 1.9, -3.4, 0.04);
    A.box(6.2, 0.28, 4.8, mSnow, 3.2, 3.92, -3.4, 0.04);
    // Wooden gable roof
    A.box(4.6, 0.24, 4.6, paintedWood({ base: "#364f73", width: 0.25, len: 0, nails: false }), 1.5, 4.5, -3.4, 0.02, [0, 0, 0.48]);
    A.box(4.6, 0.24, 4.6, paintedWood({ base: "#364f73", width: 0.25, len: 0, nails: false }), 4.9, 4.5, -3.4, 0.02, [0, 0, -0.48]);
    // Open dark doorway inside Ice House
    A.box(1.9, 2.3, 0.16, worldMat("#2c4166", { shine: 0 }), 2.8, 1.15, -1.28, 0.01);
    // Timber loading ramp leading toward moored ship rail
    A.box(2.4, 0.14, 3.8, mTimber, -2.1, 0.16, -2.2, 0.02, [0.06, 0.22, 0]);
    // Foreground bollards & wharf rail cropping lower corners
    for (const [bx, bz] of [[-2.6, 2.9], [2.4, 3.0]]) A.cyl(0.18, 0.72, mDarkWood, bx, 0.36, bz, [0, 0, 0], 10);
    G.add(A.done(true));

    // Snow-capped branching winter pines on background ridge
    for (const [px, pz, ph, sd] of [[-7.2, -7.8, 5.8, 1], [-4.2, -11.8, 6.4, 2], [-0.4, -8.8, 5.1, 3], [7.8, -7.6, 5.5, 4], [-8.8, -11.2, 6.8, 5]] as const) {
      const p = winterPine(ph, sd); p.position.set(px, 0, pz); G.add(p);
    }
    // Moored wooden ship cargo hull edge behind pier (left)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.1, 3.2), paintedWood({ base: "#7a4a2a", width: 0.24, len: 2.8, vertical: false }));
    hull.position.set(-4.2, 0.6, -4.6); hull.castShadow = true; hull.receiveShadow = true; G.add(hull);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.18, 0.2), mDeck);
    rail.position.set(-4.2, 1.68, -3.05); G.add(rail);
    const hullSign = signBoard("TUSCANY", { w: 2.0, h: 0.48, bg: "#1c2e54", border: "#f2b92e" });
    hullSign.position.set(-3.6, 1.05, -2.96); G.add(hullSign);

    // Big gleaming stacked ice blocks & hero block right on pier + sawdust mound
    for (const [ix, iy, iz, w, h, d, sd] of [
      [0.45, 0, -0.55, 0.88, 0.68, 0.72, 1], // hero block
      [1.25, 0, -0.85, 0.68, 0.56, 0.62, 2],
      [0.95, 0.68, -0.78, 0.62, 0.52, 0.58, 3],
      [-0.75, 0, -1.65, 0.72, 0.58, 0.62, 4],
      [-1.55, 0, -1.45, 0.68, 0.56, 0.60, 5],
      [2.6, 0, -1.0, 0.74, 0.62, 0.62, 6],
    ] as const) {
      const b = iceBlock(w, h, d, sd, 0.14); b.position.set(ix, iy + h / 2, iz); G.add(b);
    }
    const sdM = sawdustMound(1.05, 0.56, 1); sdM.position.set(-1.35, 0, 0.55); G.add(sdM);
    const cr1 = woodenCrate(0.84, 0.72, 0.84); cr1.position.set(2.85, 0, 0.65); cr1.rotation.y = -0.35; G.add(cr1);
    const R = new Ropes(); R.coil([-2.0, 0, 1.9], 0.40, 6, 0.022); G.add(R.mesh(ropeMat("#c9a46a")));

    const s1 = signBoard("BOSTON HARBOR", { w: 2.8, h: 0.64, bg: "#1c3663", border: "#f2b92e" });
    s1.position.set(3.2, 3.25, -1.24); G.add(s1);
    const s2 = signBoard("180 TONS ICE", { w: 1.6, h: 0.46, bg: "#14537a", border: "#8ee7ff" });
    s2.position.set(2.85, 0.96, 0.65); s2.rotation.y = -0.35; G.add(s2);

    addGull(G, [-2, 6.2, -4], 5.5, 0.65, 0.0);
    addGull(G, [2.5, 7.0, -5], 6.5, 0.52, 2.2);
    addGull(G, [0, 5.4, -7], 4.2, 0.75, 4.1);
  }

  // ==================== 2. NEWSPAPER STREET (x = 200) ====================
  {
    const G = mk("street"), A = new Builder();
    const stone = makeCanvasTile("#8898b0", "#4f5b70", 8, 8, 2);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.2, 16), worldMat("#ffffff", { shine: 0.06, map: stone }));
    floor.position.y = -0.1; floor.receiveShadow = true; G.add(floor);
    // Sidewalk curb
    A.box(22, 0.16, 4.2, worldMat("#c8d2e2", { shine: 0.04 }), 0, 0.08, -3.6, 0.02);
    // Left teal storefront + middle red-brick Gazette + right slate-blue chandlery (balanced colour families!)
    const mBrick = worldMat("#ffffff", { shine: 0, map: brickTexture("#bd5440", "#ebe0d0", 3) });
    A.box(5.4, 5.4, 3.0, mBrick, 0, 2.7, -5.8, 0.04);
    A.box(4.8, 4.8, 3.0, worldMat("#2f7a8c", { shine: 0.02 }), -5.3, 2.4, -5.9, 0.04);
    A.box(5.0, 5.1, 3.0, worldMat("#3b558c", { shine: 0.02 }), 5.4, 2.55, -5.8, 0.04);
    // Emissive warm windows
    const mWin = new THREE.MeshBasicMaterial({ color: "#ffe7ab", toneMapped: false });
    for (const [wx, wy] of [[-1.4, 3.5], [0, 3.5], [1.4, 3.5], [-5.3, 3.3], [5.4, 3.4]] as const) {
      A.box(0.88, 1.1, 0.08, mWin, wx, wy, -4.3, 0.01);
      A.box(1.06, 0.12, 0.2, worldMat("#f2e6d5", { shine: 0 }), wx, wy - 0.58, -4.24, 0.01);
    }
    // Foreground street lamp post
    A.cyl(0.08, 3.8, mIron, -2.5, 1.9, 2.6, [0, 0, 0], 10);
    A.box(0.45, 0.5, 0.45, mWin, -2.5, 3.9, 2.6, 0.03);
    G.add(A.done(true));

    // Striped awnings (blue/cream & red/cream)
    const aw1 = makeStripedAwning(4.6, 1.35, "#235ea8", "#fff6e6"); aw1.position.set(0, 2.45, -3.7); G.add(aw1);
    const aw2 = makeStripedAwning(3.8, 1.2, "#c8382c", "#fff6e6"); aw2.position.set(-5.3, 2.35, -3.8); G.add(aw2);
    const aw3 = makeStripedAwning(4.0, 1.2, "#1c8a84", "#fff6e6"); aw3.position.set(5.4, 2.4, -3.7); G.add(aw3);

    const gSign = signBoard("GAZETTE", { w: 2.9, h: 0.7, bg: "#1c2d4f", border: "#f5c242" });
    gSign.position.set(0, 4.45, -4.24); G.add(gSign);
    const b1 = deckBarrel(0.88, "#be7e3a"); b1.position.set(2.4, 0, -2.0); G.add(b1);
    const cr = woodenCrate(0.82, 0.7, 0.82, "#2f6b9a"); cr.position.set(-2.3, 0, -1.8); G.add(cr);
    addGull(G, [0, 7.2, -3], 6.0, 0.55, 1.4);
  }
  const paperInsert = newspaperCard(0.95, 1.18);
  paperInsert.position.set(PLACE_X.street + 0.0, 1.65, 1.4);
  root.add(paperInsert);

  // ==================== 3. TROPICAL DOCK DEMO (x = 400) ====================
  const demoCube = iceBlock(1.15, 1.05, 1.1, 9, 0.16);
  const demoPuddle = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 32),
    worldMat("#4ccbf0", { shine: 0.7 })
  );
  {
    const G = mk("tropic_demo"), A = new Builder();
    A.box(14, 0.25, 8.5, mDeck, 0, -0.125, 0, 0.02);
    for (let x = -6; x <= 6; x += 3) for (const z of [-4.0, 4.0]) A.cyl(0.2, 2.2, mDarkWood, x, -1.2, z, [0, 0, 0], 10);
    // Warm crate pedestal for demo ice block
    A.box(1.5, 0.58, 1.4, paintedWood({ base: "#c88e46", width: 0.18, len: 0 }), 0, 0.29, -0.4, 0.02);
    G.add(A.done(true));
    for (const [px, pz, ph, sd] of [[-4.2, -2.8, 5.2, 1], [4.0, -2.6, 5.8, 2], [-5.2, -1.2, 4.6, 3]] as const) {
      const p = palmTree(ph, sd); p.position.set(px, 0, pz); G.add(p);
    }
    const aw = makeStripedAwning(3.6, 1.4, "#0f8c9a", "#fff7e2"); aw.position.set(3.4, 2.5, -2.6); G.add(aw);
    const ts = signBoard("TROPICS", { w: 2.2, h: 0.58, bg: "#0e6f82", border: "#ffd452" });
    ts.position.set(3.2, 3.25, -3.0); G.add(ts);
    demoPuddle.rotation.x = -Math.PI / 2; demoPuddle.position.set(0, 0.59, -0.4); demoPuddle.scale.setScalar(0.12);
    demoCube.position.set(0, 0.58 + 0.525, -0.4);
    G.add(demoPuddle, demoCube);
    const bk = woodenBucket(); bk.position.set(-1.6, 0, 0.4); G.add(bk);
    addGull(G, [0, 6.2, -4], 5.5, 0.62, 0.8);
    addGull(G, [-2, 7.0, -5], 6.5, 0.48, 3.0);
  }

  // ==================== 4. DEBTORS' PRISON CELL (x = 600 — CLOSED SET!) ====================
  const prisonCube = iceBlock(0.46, 0.42, 0.44, 12, 0.14);
  const prisonPuddle = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), worldMat("#58c6f0", { shine: 0.65 }));
  const prisonLantern = lantern(true);
  {
    const G = mk("prison"), A = new Builder();
    const mStone = worldMat("#ffffff", { shine: 0, map: makeCanvasTile("#4f6aa4", "#2f406e", 5, 4, 7) });
    const mFloor = worldMat("#ffffff", { shine: 0.04, map: makeCanvasTile("#5a73aa", "#2b3b66", 6, 6, 8) });
    // Closed room (floor + ceiling + 4 walls — NO sky leak!)
    A.box(10, 0.25, 10, mFloor, 0, -0.125, 0, 0);
    A.box(10, 0.25, 10, mStone, 0, 4.9, 0, 0);
    A.box(10, 5.2, 0.35, mStone, 0, 2.5, -4.4, 0);
    A.box(0.35, 5.2, 10, mStone, -4.6, 2.5, 0, 0);
    A.box(0.35, 5.2, 10, mStone, 4.6, 2.5, 0, 0);
    A.box(10, 5.2, 0.35, mStone, 0, 2.5, 4.6, 0);
    // Moonlit barred window on back wall
    A.box(2.0, 1.35, 0.12, new THREE.MeshBasicMaterial({ color: "#8cb8ff", toneMapped: false }), -1.1, 3.15, -4.18, 0.01);
    for (let i = -2; i <= 2; i++) A.cyl(0.032, 1.45, mIron, -1.1 + i * 0.36, 3.15, -4.08, [0, 0, 0], 8);
    // Foreground iron prison bars (shot-through occlusion!)
    for (let bx = -3.8; bx <= 3.8; bx += 0.56) {
      if (Math.abs(bx) < 0.25) continue;
      A.cyl(0.038, 4.9, mIron, bx, 2.45, 1.35, [0, 0, 0], 8);
    }
    A.box(8.2, 0.12, 0.14, mIron, 0, 0.45, 1.35, 0.01);
    A.box(8.2, 0.12, 0.14, mIron, 0, 2.75, 1.35, 0.01);
    // Wooden bench at 0.30 * character height (~0.50 m!)
    A.box(1.9, 0.08, 0.56, mTimber, 0.1, 0.46, -1.65, 0.02);
    for (const sx of [-0.75, 0.75]) A.box(0.12, 0.44, 0.46, mDarkWood, 0.1 + sx, 0.22, -1.65, 0.01);
    // Stone slab holding the tiny melting cube
    A.box(0.95, 0.34, 0.78, worldMat("#6d84bd", { shine: 0.06 }), 1.25, 0.17, -0.85, 0.02);
    G.add(A.done(true));

    // Warm hanging practical lantern (cool moon vs warm lamp!)
    prisonLantern.position.set(1.85, 2.65, -1.55); prisonLantern.light(1.0); G.add(prisonLantern);
    const pSign = signBoard("DEBTORS CELL", { w: 2.3, h: 0.54, bg: "#21325c", border: "#f2b92e" });
    pSign.position.set(1.55, 3.3, -4.16); G.add(pSign);
    prisonPuddle.rotation.x = -Math.PI / 2; prisonPuddle.position.set(1.25, 0.35, -0.85);
    prisonCube.position.set(1.25, 0.34 + 0.21, -0.85);
    G.add(prisonPuddle, prisonCube);
    // Cool moonlight spot onto floor
    const moonSpot = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 2.4),
      new THREE.MeshBasicMaterial({ color: "#90b8ff", transparent: true, opacity: 0.16, depthWrite: false })
    );
    moonSpot.rotation.x = -Math.PI / 2; moonSpot.position.set(-0.9, 0.015, -1.4); G.add(moonSpot);
  }

  // ==================== 5. SHIP HOLD CONSTRUCTION & SAWMILL (x = 800) ====================
  const holdLantern = lantern(true);
  const holdSawdustFill = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.85, 0.42),
    worldMat("#e6b662", { shine: 0 })
  );
  {
    const G = mk("hold_build"), A = new Builder();
    // Wooden cargo hold interior floor + ribs + outer wall + inner double wall showing 18 IN GAP!
    A.box(12, 0.26, 9, mDeck, 0, -0.13, 0, 0);
    A.box(12, 4.4, 0.25, paintedWood({ base: "#734625", width: 0.24, len: 2.2 }), 0, 2.2, -3.2, 0); // outer hull
    A.box(0.3, 4.4, 9, mDarkWood, -5.8, 2.2, 0, 0);
    A.box(0.3, 4.4, 9, mDarkWood, 5.8, 2.2, 0, 0);
    // Inner plank wall leaving crisp 18-inch (~0.46 m) visible cavity!
    A.box(6.0, 1.95, 0.14, paintedWood({ base: "#c99658", width: 0.22, len: 2.0 }), 0, 0.98, -2.56, 0.02);
    // Framing timber studs inside gap
    for (let x = -2.6; x <= 2.6; x += 1.3) A.box(0.14, 2.0, 0.44, mDarkWood, x, 1.0, -2.84, 0.01);
    // Overhead hatch rim opening to blue daylight sky
    A.box(12, 0.28, 3.0, mDarkWood, 0, 4.35, -3.0, 0);
    A.box(12, 0.28, 3.0, mDarkWood, 0, 4.35, 3.0, 0);
    // Lumber stack + workbench
    A.box(2.2, 0.72, 0.9, mTimber, -3.2, 0.36, -0.4, 0.02);
    A.box(1.4, 0.08, 0.18, worldMat("#d4a263", { shine: 0 }), -3.2, 0.76, -0.35, 0.01);
    G.add(A.done(true));

    holdSawdustFill.position.set(0, 0.02, -2.84); G.add(holdSawdustFill);
    const sd1 = sawdustMound(1.15, 0.62, 5); sd1.position.set(2.35, 0, -0.45); G.add(sd1);
    const sd2 = sawdustMound(0.82, 0.46, 6); sd2.position.set(-1.6, 0, 0.55); G.add(sd2);
    const cr = woodenCrate(0.8, 0.68, 0.8); cr.position.set(3.2, 0, 0.65); G.add(cr);
    const R = new Ropes(); R.coil([-2.4, 0, 1.7], 0.38, 6, 0.02); G.add(R.mesh(ropeMat("#c9a46a")));
    holdLantern.position.set(-0.9, 2.95, -1.0); holdLantern.light(1.0); G.add(holdLantern);

    const gapSign = signBoard("18 IN GAP", { w: 1.9, h: 0.54, bg: "#1a3c6e", border: "#ffd452", sub: "DRY SAWDUST" });
    gapSign.position.set(0, 2.55, -2.42); G.add(gapSign);
    // Stacked sample ice blocks ready for loading
    for (let i = 0; i < 3; i++) {
      const b = iceBlock(0.68, 0.54, 0.58, 20 + i, 0.14); b.position.set(1.55 + i * 0.69, 0.27, -1.65); G.add(b);
    }
  }

  // ==================== 6. OPEN SEA / BRIG TUSCANY (x = 1000) ====================
  const seaShip = buildShip({
    ...SLOOP,
    hull: { tint: "#7c4b2a" },
    bulwarkIn: "#b84f34",
    stripes: [{ y0: 1.66, y1: 1.84, color: "#1d5b9e" }, { y0: -0.05, y1: 0.34, color: "#2d6c58" }],
  });
  const seaMap = routeMapCard(2.3, 1.52);
  {
    const G = mk("equator");
    seaShip.sides.forEach((m) => { m.castShadow = false; });
    const nameSign = signBoard("TUSCANY", { w: 2.1, h: 0.46, bg: "#1b2e54", border: "#f2b92e" });
    nameSign.position.set(0.5, 1.05, 2.38); seaShip.g.add(nameSign);
    const nameSign2 = signBoard("TUSCANY", { w: 2.1, h: 0.46, bg: "#1b2e54", border: "#f2b92e" });
    nameSign2.position.set(0.5, 1.05, -2.38); nameSign2.rotation.y = Math.PI; seaShip.g.add(nameSign2);
    const hatch = woodenCrate(1.9, 0.46, 1.65, "#9c6835"); hatch.position.set(1.5, 0, 0); seaShip.deck.add(hatch);
    const br = deckBarrel(); br.position.set(2.5, 0, -1.1); seaShip.deck.add(br);
    const R = new Ropes(); R.coil([2.4, 0, 1.0], 0.36, 6, 0.02); seaShip.deck.add(R.mesh(ropeMat("#c9a46a")));
    inkOutline(seaShip.g, { width: 0.02, min: 3.0, max: 6.5 });
    G.add(seaShip.g);
    seaMap.position.set(0, 3.2, 4.2); seaMap.visible = false; G.add(seaMap);
    addGull(G, [0, 8.8, -2], 7.0, 0.58, 0.5);
    addGull(G, [4, 7.6, -5], 5.5, 0.72, 2.7);
  }

  // ==================== 7. CALCUTTA HOOGHLY RIVER DOCK (x = 1200) ====================
  const calShip = buildShip({
    ...SLOOP,
    hull: { tint: "#855230" },
    bulwarkIn: "#c45435",
    stripes: [{ y0: 1.66, y1: 1.84, color: "#1d5b9e" }, { y0: -0.05, y1: 0.34, color: "#2d6c58" }],
    flag: true,
  });
  const calHatchLid = new THREE.Group();
  const calIceStack = new THREE.Group();
  const calFrostBurst = new THREE.Group();
  const calSteam = new THREE.Group();
  {
    const G = mk("calcutta"), A = new Builder();
    // Timber Hooghly river dock pier beside Tuscany
    A.box(16, 0.3, 8.0, mDeck, 0, 1.1, 3.8, 0.02);
    for (let x = -7; x <= 7; x += 2.8) for (const z of [0.2, 7.2]) A.cyl(0.22, 2.6, mDarkWood, x, -0.35, z, [0, 0, 0], 10);
    // Colonial riverside warehouses (cream, teal, blue-trimmed — crisp bright colors, NOT sepia!)
    A.box(5.6, 5.2, 3.4, worldMat("#f7ebd4", { shine: 0 }), -4.6, 3.8, -7.8, 0.04);
    A.box(5.8, 4.8, 3.4, worldMat("#1e7e8c", { shine: 0 }), 1.4, 3.6, -8.2, 0.04);
    A.box(5.0, 5.0, 3.4, worldMat("#3962a8", { shine: 0 }), 6.9, 3.7, -7.8, 0.04);
    // Terracotta roofs & bright arches
    A.box(6.0, 0.45, 3.8, worldMat("#c44a36", { shine: 0 }), -4.6, 6.5, -7.8, 0.04);
    A.box(6.2, 0.45, 3.8, worldMat("#d48f2e", { shine: 0 }), 1.4, 6.1, -8.2, 0.04);
    G.add(A.done(true));

    // Awnings + palms + signs
    const awC = makeStripedAwning(4.8, 1.5, "#158a99", "#fff7e2"); awC.position.set(-4.6, 3.1, -5.6); G.add(awC);
    const awD = makeStripedAwning(4.6, 1.4, "#d93a30", "#fff7e2"); awD.position.set(1.4, 3.0, -6.0); G.add(awD);
    for (const [px, pz, ph, sd] of [[-7.2, -3.5, 6.2, 11], [6.6, -3.2, 5.8, 12], [-1.8, -4.6, 6.6, 13], [4.2, -4.8, 5.5, 14]] as const) {
      const p = palmTree(ph, sd); p.position.set(px, 0, pz); G.add(p);
    }
    const cSign = signBoard("CALCUTTA DOCK", { w: 3.1, h: 0.68, bg: "#0f5a6b", border: "#ffd452" });
    cSign.position.set(1.4, 4.75, -6.42); G.add(cSign);

    calShip.sides.forEach((m) => { m.castShadow = false; });
    calShip.g.position.set(-0.4, -0.05, -2.1);
    const tSign = signBoard("TUSCANY", { w: 2.2, h: 0.48, bg: "#1c2e54", border: "#f2b92e" });
    tSign.position.set(1.2, 1.08, 2.38); calShip.g.add(tSign);
    inkOutline(calShip.g, { width: 0.02, min: 3.0, max: 6.5 });
    G.add(calShip.g);

    // Big cargo hatch frame on deck (hinged lid at back edge!)
    const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.34, 2.2), mDarkWood);
    hatchFrame.position.set(1.1, 1.42, -1.6); G.add(hatchFrame);
    calHatchLid.position.set(1.1, 1.59, -2.7); // pivot at back edge
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 2.2), mTimber);
    lidMesh.position.set(0, 0.07, 1.1); lidMesh.castShadow = true; lidMesh.receiveShadow = true;
    calHatchLid.add(lidMesh);
    G.add(calHatchLid);

    // Stacked gleaming crystal pond ice mound rising out of the hatch!
    for (const [ix, iy, iz, w, h, d, sd] of [
      [-0.65, 0, 0.0, 0.72, 0.62, 0.62, 31],
      [0.05, 0, 0.0, 0.72, 0.64, 0.64, 32],
      [0.72, 0, 0.0, 0.70, 0.60, 0.60, 33],
      [-0.32, 0.62, -0.08, 0.68, 0.56, 0.60, 34],
      [0.36, 0.62, -0.05, 0.68, 0.56, 0.60, 35],
      [0.02, 1.18, -0.06, 0.62, 0.50, 0.56, 36],
    ] as const) {
      const b = iceBlock(w, h, d, sd, 0.24); b.position.set(ix, iy + h / 2, iz); calIceStack.add(b);
    }
    const tonsSign = signBoard("100 TONS", { w: 1.85, h: 0.52, bg: "#0d5b85", border: "#9ef4ff" });
    tonsSign.position.set(0.02, 2.02, 0.35); calIceStack.add(tonsSign);
    calIceStack.position.set(1.1, 1.25, -1.6); G.add(calIceStack);

    // Stylized crystalline frost burst ring + sharp shards (S14 BIG EXAGGERATION — zero white spheres!)
    calFrostBurst.position.set(1.1, 2.05, -1.5);
    const mShard = new THREE.MeshBasicMaterial({ color: "#b6f6ff", toneMapped: false, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mShard);
      sh.scale.set(0.55, 2.1, 0.55);
      sh.position.set(Math.cos(ang) * 1.4, Math.sin(ang) * 0.95 + 0.3, Math.sin(ang * 2) * 0.4);
      sh.rotation.z = ang - Math.PI / 2;
      calFrostBurst.add(sh);
    }
    calFrostBurst.visible = false; G.add(calFrostBurst);

    // Soft translucent steam ribbons (NOT opaque puffs!)
    calSteam.position.set(1.1, 1.65, -1.4);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(
        new THREE.PlaneGeometry(0.85, 0.85),
        new THREE.MeshBasicMaterial({ color: "#f5fcff", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
      );
      rib.position.set((i - 2.5) * 0.35, 0.4 + (i % 3) * 0.35, (i % 2) * 0.25);
      calSteam.add(rib);
    }
    G.add(calSteam);

    // Dock props: empty buckets & crates framing foreground
    for (const [bx, bz] of [[-1.6, 2.1], [2.4, 2.4], [0.6, 3.1]]) {
      const bk = woodenBucket(); bk.position.set(bx, 1.25, bz); G.add(bk);
    }
    const dc = woodenCrate(0.85, 0.72, 0.82, "#c68942"); dc.position.set(-2.9, 1.25, 2.5); G.add(dc);
    addGull(G, [0, 7.6, -3], 7.0, 0.55, 1.0);
    addGull(G, [3.5, 6.8, -5], 5.5, 0.68, 3.4);
  }

  // ==================== 8. CUTAWAY X-RAY HOLD (x = 1400) ====================
  const xrayHeatArrows: THREE.Group[] = [];
  const xrayBubbles: THREE.Mesh[] = [];
  const xraySingleCube = iceBlock(0.75, 0.72, 0.72, 50, 0.2);
  {
    const G = mk("xray"), A = new Builder();
    // Clean royal-slate blueprint floor & back curved wall (high contrast!)
    const mBack = worldMat("#1e4386", { shine: 0.02 });
    const mFloor = worldMat("#254e96", { shine: 0.04 });
    A.box(16, 0.2, 10, mFloor, 0, -0.1, 0, 0);
    A.box(16, 9, 0.3, mBack, 0, 4.4, -3.5, 0);
    // Double wooden walls cross-section! (Outer left hull -> 18 IN SAWDUST -> Inner plank wall -> Ice blocks)
    A.box(0.32, 3.8, 2.2, paintedWood({ base: "#7d4d27", width: 0.24, len: 0 }), -1.9, 1.9, -0.5, 0.02);
    A.box(0.28, 3.8, 2.2, paintedWood({ base: "#be8c52", width: 0.22, len: 0 }), -0.35, 1.9, -0.5, 0.02);
    // Golden sawdust insulation wall filling exact 18-inch gap!
    A.box(1.24, 3.7, 2.05, worldMat("#e4b358", { shine: 0 }), -1.12, 1.85, -0.52, 0.02);
    // Blazing sun disc outside left
    const sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 32),
      new THREE.MeshBasicMaterial({ color: "#ffbd42", toneMapped: false })
    );
    sunDisc.position.set(-4.35, 2.85, -0.6); G.add(sunDisc);
    G.add(A.done(true));

    // Tightly stacked crystal ice masonry wall on right (ZERO exposed gaps!)
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const b = iceBlock(0.82, 0.78, 0.9, 60 + row * 3 + col, 0.26);
      b.position.set(0.28 + col * 0.825, 0.39 + row * 0.785, -0.52);
      G.add(b);
    }
    // Millions of trapped cyan STILL AIR pockets inside the sawdust cross-section!
    const mAir = new THREE.MeshBasicMaterial({ color: "#76efff", toneMapped: false, transparent: true, opacity: 0.85 });
    const gAir = new THREE.SphereGeometry(0.085, 12, 10);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
      const bb = new THREE.Mesh(gAir, mAir);
      bb.position.set(-1.60 + c * 0.31 + ((r % 2) * 0.12), 0.32 + r * 0.42, 0.54);
      G.add(bb); xrayBubbles.push(bb);
    }
    // Red-orange heat arrows coming from left sun -> hitting outer hull!
    for (let i = 0; i < 4; i++) {
      const ar = thermalArrow("#ff5c2e", 1.15);
      ar.position.set(-3.7, 0.85 + i * 0.75, 0.1);
      G.add(ar); xrayHeatArrows.push(ar);
    }
    // Comparison single exposed cube top-right (S16)
    xraySingleCube.position.set(3.45, 2.65, -0.4); G.add(xraySingleCube);
    // Labels & thermometer insert (all emissive!)
    const l1 = signBoard("18 IN SAWDUST", { w: 2.0, h: 0.46, bg: "#7a4f16", border: "#ffd766" });
    l1.position.set(-1.12, 4.18, -0.2); G.add(l1);
    const l2 = signBoard("STILL AIR", { w: 1.55, h: 0.42, bg: "#0d5b82", border: "#7ef2ff" });
    l2.position.set(-1.12, 1.9, 0.68); G.add(l2);
    const l3 = signBoard("TIGHT ICE WALL", { w: 2.1, h: 0.46, bg: "#0e5c8a", border: "#9cf4ff" });
    l3.position.set(1.12, 3.08, -0.1); G.add(l3);
    const therm = thermometerCard(1.75);
    therm.position.set(3.25, 1.15, -0.15); G.add(therm);
  }

  return {
    groups, seaShip, seaMap, calShip, calHatchLid, calIceStack, calFrostBurst, calSteam,
    demoCube, demoPuddle, paperInsert, prisonCube, prisonPuddle, prisonLantern,
    holdLantern, holdSawdustFill, xrayHeatArrows, xrayBubbles, xraySingleCube, gulls,
    update: (F, place, t, sun, sunCol, cam, anim) => {
      // Show only active place + clean sea visibility
      (Object.keys(groups) as PlaceKey[]).forEach((k) => { groups[k].visible = k === place; });
      // Animate gulls
      for (const s of gulls) {
        const a = t * s.spd + s.ph;
        s.g.position.set(s.base.x + Math.cos(a) * s.rad, s.base.y + Math.sin(a * 1.6) * 0.4, s.base.z + Math.sin(a) * s.rad * 0.6);
        s.g.rotation.y = -a + Math.PI / 2;
        s.update(t, s.ph);
      }
      // Subtle ±4% lantern flame flicker ONLY (known_errors.md)
      const flk = 0.96 + 0.04 * Math.sin(t * 9.3);
      prisonLantern.light(flk);
      holdLantern.light(flk);
      // Demo melting block (S03)
      const mS = Math.max(0.18, 1 - 0.78 * anim.meltK);
      demoCube.scale.set(1, mS, 1); demoCube.position.y = 0.58 + 0.525 * mS;
      demoPuddle.scale.setScalar(0.18 + 0.95 * anim.meltK);
      // Prison cube tiny drip
      const pm = 0.85 - 0.25 * Math.sin(t * 0.4);
      prisonCube.scale.setScalar(pm); prisonCube.position.y = 0.34 + 0.21 * pm;
      // Newspaper spin (S02)
      paperInsert.visible = place === "street";
      paperInsert.rotation.y = Math.sin(t * 1.8) * 0.14 + (1 - anim.paperSpin) * 1.8;
      paperInsert.position.y = 1.62 + Math.sin(t * 2.4) * 0.04;
      // Hold sawdust rising fill (S07)
      const sf = Math.max(0.08, anim.sawFill);
      holdSawdustFill.scale.set(1, sf, 1); holdSawdustFill.position.y = 0.02 + 0.925 * sf;
      // Ocean ships update (living sails/flags!)
      if (place === "equator") {
        seaShip.g.rotation.set(Math.sin(t * 1.2) * 0.032, 0, Math.sin(t * 0.95 + 0.6) * 0.04, "YXZ");
        seaShip.g.position.y = Math.sin(t * 1.1) * 0.16 - 0.04;
        seaShip.update(t, sun, sunCol, cam);
        seaMap.visible = anim.mapShow > 0.05;
        seaMap.scale.setScalar(0.85 + 0.15 * anim.mapShow);
      }
      if (place === "calcutta") {
        calShip.g.rotation.set(Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 0.8) * 0.014, "YXZ");
        calShip.update(t, sun, sunCol, cam);
        calHatchLid.rotation.x = -anim.hatchOpen * 1.88;
        calIceStack.position.y = 0.62 + 0.65 * anim.hatchOpen;
        calFrostBurst.visible = anim.frostK > 0.02;
        calFrostBurst.scale.setScalar(0.45 + 1.15 * anim.frostK);
        calFrostBurst.rotation.z = F * 0.04;
        calSteam.visible = anim.steamK > 0.02;
        calSteam.children.forEach((ch, idx) => {
          ch.position.y = 0.3 + ((t * 0.5 + idx * 0.25) % 1.2);
          (ch as THREE.Mesh).rotation.y = Math.sin(t + idx) * 0.4;
        });
      }
      if (place === "xray") {
        xrayHeatArrows.forEach((ar, i) => {
          const cyc = (t * 0.65 + i * 0.23) % 1;
          ar.position.x = -3.75 + Math.sin(cyc * Math.PI) * 1.35;
        });
        xrayBubbles.forEach((bb, i) => {
          const s = 0.88 + 0.18 * Math.sin(t * 2.6 + i * 0.9);
          bb.scale.setScalar(s);
        });
        xraySingleCube.rotation.y = t * 0.55;
      }
    },
  };
}
