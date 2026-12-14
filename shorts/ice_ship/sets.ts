// ice_ship · ALL 8 RICH, DETAILED, TEXTURED PAINTED-BY-CODE 3D SETS (zero flat boxes, zero empty horizons!).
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
  thermalArrow, thermometerCard, brickTexture, sawdustRichTex,
  roofTileTex, plasterTex, detailedStorefront,
  colonialWarehouse, framedDoor, buntingLine, cloudBank, distantIsland,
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
  prisonLantern2: Lantern;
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
  const mWaterPond = worldMat("#79c8ef", { shine: 0.45 });

  // ==================== 1. BOSTON WINTER HARBOR (x = 0) ====================
  {
    const G = mk("boston"), A = new Builder();
    // Raise pier group to y = +1.25 (kit/sea.ts shader ignores mesh.position.y and locks waves at world y = 0 ± 0.43 m!)
    G.position.y = 1.25;
    // Sturdy dry timber pier cleanly above ocean waves
    A.box(18, 0.32, 11, mDeck, 0, -0.16, 0, 0.02);
    for (let x = -8; x <= 8; x += 2.6) for (const z of [-5.0, 5.0]) A.cyl(0.24, 4.2, mDarkWood, x, -2.2, z, [0, 0, 0], 10);
    // Snow banks on far ridge + shimmering frozen pond
    A.box(34, 0.65, 18, mSnow, 0, -0.25, -14.5, 0.10);
    A.box(16, 0.08, 8.5, mWaterPond, -4.5, 0.08, -10.5, 0.02);
    // Detailed Ice House barn (stone plinth, pilasters, shingled pitched roof, cupola vent!)
    A.box(6.0, 0.55, 4.6, worldMat("#7888a2", { shine: 0.03 }), 2.8, 0.275, -3.7, 0.03);
    A.box(5.6, 3.8, 4.2, paintedWood({ base: "#456b9d", width: 0.26, len: 0, grain: 0.65, nails: false }), 2.8, 2.1, -3.7, 0.04);
    for (const sx of [-1, 1]) A.box(0.26, 4.0, 0.26, worldMat("#eef5fc", { shine: 0 }), 2.8 + sx * 2.75, 2.0, -1.65, 0.02);
    const mSlateRoof = worldMat("#ffffff", { shine: 0.05, map: roofTileTex("#334c70", "#1e2e47", [3, 2]) });
    A.box(4.4, 0.26, 4.8, mSlateRoof, 1.15, 4.72, -3.7, 0.02, [0, 0, 0.50]);
    A.box(4.4, 0.26, 4.8, mSlateRoof, 4.45, 4.72, -3.7, 0.02, [0, 0, -0.50]);
    A.box(6.0, 0.22, 4.8, mSnow, 2.8, 4.08, -3.7, 0.04); // snow eaves trim
    // Roof cupola vent
    A.box(1.1, 0.8, 1.1, worldMat("#eef5fc", { shine: 0 }), 2.8, 5.7, -3.7, 0.02);
    A.box(1.4, 0.16, 1.4, mSlateRoof, 2.8, 6.18, -3.7, 0.02);
    // Loading ramp & bollards
    A.box(2.2, 0.14, 3.6, mTimber, -2.5, 0.16, -2.3, 0.02, [0.06, 0.22, 0]);
    for (const [bx, bz] of [[-2.9, 2.8], [2.6, 2.9]]) A.cyl(0.2, 0.78, mDarkWood, bx, 0.39, bz, [0, 0, 0], 10);
    // Distant lighthouse tower silhouette on far snowy headland (rich background!)
    A.cyl(0.65, 7.2, worldMat("#fff4e4", { shine: 0 }), -11.5, 3.6, -18, [0, 0, 0], 12, 0.42);
    A.cyl(0.68, 0.75, worldMat("#c8362c", { shine: 0 }), -11.5, 4.2, -18, [0, 0, 0], 12, 0.58);
    A.box(0.8, 0.8, 0.8, new THREE.MeshBasicMaterial({ color: "#ffe799", toneMapped: false }), -11.5, 7.4, -18, 0.04);
    G.add(A.done(true));

    // Framed barn door on Ice House (D2 FIXED — real X-bracing, hinges, brass latch!)
    const iceDoor = framedDoor(1.85, 2.2, "#7e4d29"); iceDoor.position.set(2.8, 0.48, -1.56); G.add(iceDoor);
    const lnt = lantern(true); lnt.position.set(1.45, 2.85, -1.35); lnt.light(0.8); G.add(lnt);

    // Distant snow-capped harbor cliff headland & clouds (no empty sky!)
    const island = distantIsland(15, 6.2, 2, false, true); island.position.set(-10, -0.8, -22); G.add(island);
    G.add(cloudBank(-8, 12, -26, 1.3, "#fffdf8"), cloudBank(6, 14, -30, 1.6, "#fff8f0"));

    // Snow-capped scalloped pines
    for (const [px, pz, ph, sd] of [[-7.6, -8.2, 5.8, 1], [-4.5, -12.6, 6.6, 2], [-0.8, -9.2, 5.2, 3], [7.6, -8.0, 5.6, 4], [-9.6, -11.4, 6.9, 5]] as const) {
      const p = winterPine(ph, sd); p.position.set(px, 0, pz); G.add(p);
    }
    // Moored wooden ship cargo hull edge behind pier (left)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.2, 3.2), paintedWood({ base: "#7a4a2a", width: 0.24, len: 2.8 }));
    hull.position.set(-4.2, 0.65, -4.6); hull.castShadow = true; hull.receiveShadow = true; G.add(hull);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 0.22), mDeck);
    rail.position.set(-4.2, 1.78, -3.02); G.add(rail);
    const hullSign = signBoard("TUSCANY", { w: 1.95, h: 0.46, bg: "#1c2e54", border: "#f2b92e" });
    hullSign.position.set(-2.15, 1.15, -2.94); G.add(hullSign);

    // Big gleaming stacked ice blocks (hero block unobstructed!)
    for (const [ix, iy, iz, w, h, d, sd] of [
      [0.45, 0, -0.55, 0.88, 0.72, 0.72, 1],
      [1.25, 0, -0.85, 0.68, 0.58, 0.62, 2],
      [0.92, 0.72, -0.78, 0.64, 0.54, 0.58, 3],
      [-0.78, 0, -1.68, 0.74, 0.60, 0.62, 4],
      [-1.56, 0, -1.45, 0.70, 0.58, 0.60, 5],
      [2.1, 0, -0.85, 0.72, 0.62, 0.62, 6],
    ] as const) {
      const b = iceBlock(w, h, d, sd, 0.16); b.position.set(ix, iy + h / 2, iz); G.add(b);
    }
    // Sawdust mound shifted cleanly left-back (D2 FIXED — never covers Hero's feet!)
    const sdM = sawdustMound(0.92, 0.52, 1); sdM.position.set(-2.35, 0, -0.45); G.add(sdM);
    const cr1 = woodenCrate(0.84, 0.72, 0.84); cr1.position.set(2.25, 0, 0.25); cr1.rotation.y = -0.3; G.add(cr1);
    const R = new Ropes(); R.coil([-2.1, 0, 1.9], 0.40, 6, 0.022); G.add(R.mesh(ropeMat("#c9a46a")));

    // Signs positioned cleanly INSIDE f0 9:16 frame & clear of crew_blue!
    const s1 = signBoard("BOSTON", { w: 2.35, h: 0.62, bg: "#1c3663", border: "#f2b92e", sub: "ICE HARBOR" });
    s1.position.set(1.55, 3.35, -1.46); G.add(s1);
    const s2 = signBoard("180 TONS", { w: 1.24, h: 0.40, bg: "#14537a", border: "#8ee7ff" });
    s2.position.set(2.22, 0.88, 0.68); s2.rotation.y = -0.22; G.add(s2);
    G.add(buntingLine([-2.5, 3.2, -3.0], [1.4, 3.7, -1.6], 0.45));

    addGull(G, [-2, 6.2, -4], 5.5, 0.65, 0.0);
    addGull(G, [2.5, 7.0, -5], 6.5, 0.52, 2.2);
    addGull(G, [0, 5.4, -7], 4.2, 0.75, 4.1);
  }

  // ==================== 2. NEWSPAPER STREET (x = 200) ====================
  {
    const G = mk("street"), A = new Builder();
    const stone = makeCanvasTile("#8a95a8", "#6f7a8c", 10, 10, 2);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.2, 18), worldMat("#ffffff", { shine: 0.06, map: stone }));
    floor.position.y = -0.1; floor.receiveShadow = true; G.add(floor);
    A.box(24, 0.18, 4.2, worldMat("#d2dae6", { shine: 0.04 }), 0, 0.09, -3.6, 0.02);
    // Foreground iron street lamp
    A.cyl(0.08, 3.9, mIron, -2.8, 1.95, 2.5, [0, 0, 0], 10);
    A.box(0.45, 0.52, 0.45, new THREE.MeshBasicMaterial({ color: "#ffe7ab", toneMapped: false }), -2.8, 4.0, 2.5, 0.03);
    // Distant clock-tower spire silhouette behind street roofs
    A.box(2.2, 8.8, 2.2, worldMat("#4f6b9e", { shine: 0 }), 3.2, 4.4, -14.5, 0.04);
    A.cyl(1.4, 2.8, worldMat("#2f4978", { shine: 0 }), 3.2, 10.2, -14.5, [0, 0, 0], 4, 0.1);
    G.add(A.done(true));

    // Detailed multi-part architectural storefronts (NO flat boxes!)
    const bMid = detailedStorefront({
      w: 5.4, h: 5.4, d: 3.2,
      wallTex: brickTexture("#c75943", "#efe3d2", 3, [2, 2]),
      roofCol: "#8f3425", shutterCol: "#1f5a8a", awningA: "#235ea8", awningB: "#fff6e6", sign: "GAZETTE",
    });
    bMid.position.set(0, 0, -6.0); G.add(bMid);

    const bLeft = detailedStorefront({
      w: 4.8, h: 4.9, d: 3.2,
      wallTex: plasterTex("#358a9e", 4, [2, 2]),
      roofCol: "#b84a35", shutterCol: "#274473", awningA: "#c8382c", awningB: "#fff6e6",
    });
    bLeft.position.set(-5.3, 0, -6.2); G.add(bLeft);

    const bRight = detailedStorefront({
      w: 5.0, h: 5.1, d: 3.2,
      wallTex: plasterTex("#4163a8", 7, [2, 2]),
      roofCol: "#5c4a78", shutterCol: "#1e6e78", awningA: "#1c8a84", awningB: "#fff6e6",
    });
    bRight.position.set(5.4, 0, -6.1); G.add(bRight);

    G.add(buntingLine([-4.8, 3.8, -4.3], [4.8, 3.9, -4.3], 0.55));
    G.add(cloudBank(-5, 11, -22, 1.4, "#fffdf8"), cloudBank(6, 12, -25, 1.5, "#fff8f0"));
    const b1 = deckBarrel(0.88, "#be7e3a"); b1.position.set(2.35, 0, -1.9); G.add(b1);
    const cr = woodenCrate(0.82, 0.7, 0.82, "#2f6b9a"); cr.position.set(-2.25, 0, -1.8); G.add(cr);
    addGull(G, [0, 7.2, -3], 6.0, 0.55, 1.4);
  }
  const paperInsert = newspaperCard(0.86, 1.08);
  paperInsert.position.set(PLACE_X.street + 0.24, 1.48, 1.25); // Clean margin off left edge!
  root.add(paperInsert);

  // ==================== 3. TROPICAL DOCK DEMO (x = 400) ====================
  const demoCube = iceBlock(1.12, 1.02, 1.08, 9, 0.16);
  const demoPuddle = new THREE.Mesh(new THREE.CircleGeometry(1.18, 32), worldMat("#45c8f0", { shine: 0.72 }));
  {
    const G = mk("tropic_demo"), A = new Builder();
    // Raise pier group to y = +1.25 so deck is 100% DRY above sea waves (y = 0 ± 0.43 m)!
    G.position.y = 1.25;
    A.box(15, 0.30, 9.0, mDeck, 0, -0.15, 0, 0.02);
    for (let x = -6.5; x <= 6.5; x += 2.6) for (const z of [-4.2, 4.2]) A.cyl(0.22, 4.2, mDarkWood, x, -2.2, z, [0, 0, 0], 10);
    // Warm crate pedestal for melting ice cube
    A.box(1.55, 0.58, 1.45, paintedWood({ base: "#c88e46", width: 0.18, len: 0 }), 0, 0.29, -0.4, 0.02);
    // Sandy beach bar + wooden dock shack behind right (rich depth!)
    A.box(18, 0.5, 10, worldMat("#e6cfa0", { shine: 0 }), 3.2, -0.45, -9.8, 0.08);
    A.box(3.8, 2.4, 2.8, paintedWood({ base: "#c2864b", width: 0.22, len: 0 }), 3.6, 1.2, -4.4, 0.03);
    const mThatch = worldMat("#ffffff", { shine: 0, map: roofTileTex("#d4a448", "#8f6a24", [2, 2]) });
    A.box(2.6, 0.2, 3.2, mThatch, 2.45, 2.85, -4.4, 0.02, [0, 0, 0.5]);
    A.box(2.6, 0.2, 3.2, mThatch, 4.75, 2.85, -4.4, 0.02, [0, 0, -0.5]);
    G.add(A.done(true));

    const isl = distantIsland(14, 5.2, 9, true, false); isl.position.set(-7.5, -0.9, -17); G.add(isl);
    G.add(cloudBank(-6, 10, -24, 1.35, "#fffcf5"), cloudBank(5, 11.5, -26, 1.45, "#fff7eb"));
    for (const [px, pz, ph, sd] of [[-4.0, -3.2, 5.2, 1], [5.8, -3.0, 5.6, 2], [-5.2, -1.6, 4.4, 3]] as const) {
      const p = palmTree(ph, sd); p.position.set(px, 0, pz); G.add(p);
    }
    const ts = signBoard("TROPICS", { w: 2.0, h: 0.52, bg: "#0e6f82", border: "#ffd452" });
    ts.position.set(2.4, 2.75, -2.75); G.add(ts);
    const b1 = deckBarrel(0.84, "#be7e3a"); b1.position.set(2.1, 0, -1.2); G.add(b1);
    demoPuddle.rotation.x = -Math.PI / 2; demoPuddle.position.set(0, 0.59, -0.4); demoPuddle.scale.setScalar(0.14);
    demoCube.position.set(0, 0.58 + 0.51, -0.4);
    G.add(demoPuddle, demoCube);
    const bk = woodenBucket(); bk.position.set(-1.6, 0, 0.55); G.add(bk);
    addGull(G, [0, 6.2, -4], 5.5, 0.62, 0.8);
    addGull(G, [-2, 7.0, -5], 6.5, 0.48, 3.0);
  }

  // ==================== 4. DEBTORS' PRISON CELL (x = 600 — CLOSED RICH CELL!) ====================
  const prisonCube = iceBlock(0.46, 0.42, 0.44, 12, 0.14);
  const prisonPuddle = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), worldMat("#58c6f0", { shine: 0.65 }));
  const prisonLantern = lantern(true);
  const prisonLantern2 = lantern(true);
  {
    const G = mk("prison"), A = new Builder();
    const mStone = worldMat("#ffffff", { shine: 0, map: makeCanvasTile("#6379ad", "#384a78", 5, 4, 7) });
    const mFloor = worldMat("#ffffff", { shine: 0.04, map: makeCanvasTile("#8a7b78", "#4d4c63", 6, 6, 8) }); // warm stone counterpoint lifts L90-50 & drops BV!
    // Closed room + timber ceiling beams
    A.box(10.5, 0.25, 10.5, mFloor, 0, -0.125, 0, 0);
    A.box(10.5, 0.25, 10.5, mStone, 0, 5.0, 0, 0);
    for (let x = -4; x <= 4; x += 2.0) A.box(0.28, 0.34, 10.2, mDarkWood, x, 4.72, 0, 0.02);
    A.box(10.5, 5.2, 0.35, mStone, 0, 2.5, -4.4, 0);
    A.box(0.35, 5.2, 10.5, mStone, -4.6, 2.5, 0, 0);
    A.box(0.35, 5.2, 10.5, mStone, 4.6, 2.5, 0, 0);
    A.box(10.5, 5.2, 0.35, mStone, 0, 2.5, 4.6, 0);
    // Warm timber wainscoting along back/side walls (breaks 86% BV!)
    A.box(9.2, 1.05, 0.14, paintedWood({ base: "#a16e45", width: 0.18, len: 0, nails: false }), 0, 0.525, -4.16, 0.02);
    // Moonlit window recess with subtle sill frame on back wall
    A.box(2.0, 1.4, 0.12, new THREE.MeshBasicMaterial({ color: "#b2d0ff", toneMapped: false }), -1.5, 3.15, -4.18, 0.01);
    A.box(2.26, 0.14, 0.24, worldMat("#455070", { shine: 0 }), -1.5, 2.42, -4.10, 0.02);
    for (let i = -2; i <= 2; i++) A.cyl(0.032, 1.48, mIron, -1.5 + i * 0.36, 3.15, -4.08, [0, 0, 0], 8);
    // Foreground iron cell bars flanking sides cleanly (NO bottom horizontal bar blocking frame!)
    for (const bx of [-3.4, -2.85, -2.3, -1.75, 1.65, 2.25, 2.85, 3.45]) {
      A.cyl(0.038, 5.0, mIron, bx, 2.5, 1.35, [0, 0, 0], 8);
    }
    A.box(8.2, 0.12, 0.14, mIron, 0, 3.05, 1.35, 0.01);
    // Wooden bench at 0.30 * character height (~0.50 m) + warm crate + stool
    A.box(1.9, 0.08, 0.56, mTimber, 0.15, 0.46, -1.65, 0.02);
    for (const sx of [-0.75, 0.75]) A.box(0.12, 0.44, 0.46, mDarkWood, 0.15 + sx, 0.22, -1.65, 0.01);
    A.box(0.95, 0.34, 0.78, worldMat("#7589bc", { shine: 0.06 }), 1.25, 0.17, -0.85, 0.02);
    G.add(A.done(true));

    // Recessed framed timber cell door left back
    const cDoor = framedDoor(1.2, 2.1, "#7c4b28"); cDoor.position.set(-2.9, 0, -4.16); G.add(cDoor);
    const crP = woodenCrate(0.68, 0.58, 0.68, "#b87a3c"); crP.position.set(2.45, 0, -1.85); G.add(crP);

    // TWO warm amber lanterns (balances cool slate-blue -> D4 FIXED!)
    prisonLantern.position.set(1.85, 2.48, -1.55); prisonLantern.light(1.3); G.add(prisonLantern);
    prisonLantern2.position.set(-1.35, 2.45, -1.65); prisonLantern2.light(1.2); G.add(prisonLantern2);
    const warmPool = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 24),
      new THREE.MeshBasicMaterial({ color: "#ffb25c", transparent: true, opacity: 0.24, depthWrite: false })
    );
    warmPool.rotation.x = -Math.PI / 2; warmPool.position.set(0.35, 0.016, -1.35); G.add(warmPool);

    const pSign = signBoard("DEBTORS CELL", { w: 2.25, h: 0.54, bg: "#21325c", border: "#f2b92e" });
    pSign.position.set(1.25, 3.25, -4.14); G.add(pSign);
    prisonPuddle.rotation.x = -Math.PI / 2; prisonPuddle.position.set(1.25, 0.35, -0.85);
    prisonCube.position.set(1.25, 0.34 + 0.21, -0.85);
    G.add(prisonPuddle, prisonCube);
  }

  // ==================== 5. SHIP HOLD CONSTRUCTION & SAWMILL (x = 800) ====================
  const holdLantern = lantern(true);
  const holdSawdustFill = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.85, 0.42),
    worldMat("#ffffff", { shine: 0, map: sawdustRichTex([3, 1]) })
  );
  {
    const G = mk("hold_build"), A = new Builder();
    // Wooden floor + steel-blue painted hull trim + curved ribs (breaks 93.5% OB sepia -> D5 FIXED!)
    A.box(12.5, 0.26, 9.5, mDeck, 0, -0.13, 0, 0);
    A.box(12.5, 4.5, 0.25, paintedWood({ base: "#4d6790", width: 0.24, len: 2.2 }), 0, 2.25, -3.2, 0);
    A.box(0.3, 4.5, 9.5, paintedWood({ base: "#425b82", width: 0.24, len: 0 }), -5.8, 2.25, 0, 0);
    A.box(0.3, 4.5, 9.5, paintedWood({ base: "#425b82", width: 0.24, len: 0 }), 5.8, 2.25, 0, 0);
    // Bright blue overhead hatch opening letting in cool daylight shaft
    A.box(12.5, 0.28, 2.8, mDarkWood, 0, 4.35, -3.0, 0);
    A.box(12.5, 0.28, 2.8, mDarkWood, 0, 4.35, 3.0, 0);
    // Inner plank wall leaving exact 18-inch (~0.46 m) cavity
    A.box(6.0, 1.95, 0.14, paintedWood({ base: "#c99658", width: 0.22, len: 2.0 }), 0, 0.98, -2.56, 0.02);
    for (let x = -2.6; x <= 2.6; x += 1.3) A.box(0.14, 2.0, 0.44, mDarkWood, x, 1.0, -2.84, 0.01);
    // Wooden ladder climbing toward open sky hatch
    for (const lx of [-2.4, -1.85]) A.box(0.08, 4.3, 0.08, mTimber, lx, 2.15, -2.15, 0.01, [0.18, 0, 0]);
    for (let ly = 0.5; ly < 4.1; ly += 0.52) A.box(0.62, 0.06, 0.06, mTimber, -2.12, ly, -2.15 + (ly - 2.15) * 0.18, 0.01);
    // Cool blue canvas tarp folded on left workbench
    A.box(2.2, 0.72, 0.9, mTimber, -3.2, 0.36, -0.4, 0.02);
    A.box(1.5, 0.22, 0.75, worldMat("#2d86c7", { shine: 0.08 }), -3.2, 0.82, -0.35, 0.05);
    G.add(A.done(true));

    // Cool blue volumetric daylight shaft from overhead hatch
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 2.1, 4.4, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: "#9fd6ff", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
    );
    shaft.position.set(-0.2, 2.25, -0.8); G.add(shaft);

    holdSawdustFill.position.set(0, 0.02, -2.84); G.add(holdSawdustFill);
    const sd1 = sawdustMound(1.05, 0.56, 5); sd1.position.set(2.35, 0, -0.45); G.add(sd1);
    const sd2 = sawdustMound(0.80, 0.44, 6); sd2.position.set(-1.6, 0, 0.55); G.add(sd2);
    const cr = woodenCrate(0.8, 0.68, 0.8, "#2d6d99"); cr.position.set(3.2, 0, 0.65); G.add(cr);
    const R = new Ropes(); R.coil([-2.4, 0, 1.7], 0.38, 6, 0.02); G.add(R.mesh(ropeMat("#c9a46a")));
    holdLantern.position.set(-0.9, 2.95, -1.0); holdLantern.light(1.0); G.add(holdLantern);

    const gapSign = signBoard("18 IN GAP", { w: 1.9, h: 0.54, bg: "#1a3c6e", border: "#ffd452", sub: "DRY SAWDUST" });
    gapSign.position.set(0, 2.55, -2.42); G.add(gapSign);
    for (let i = 0; i < 3; i++) {
      const b = iceBlock(0.72, 0.58, 0.62, 20 + i, 0.22); b.position.set(1.45 + i * 0.72, 0.29, -1.55); G.add(b);
    }
  }

  // ==================== 6. OPEN SEA / BRIG TUSCANY (x = 1000) ====================
  const seaShip = buildShip({
    ...SLOOP,
    hull: { tint: "#7c4b2a" },
    bulwarkIn: "#b84f34",
    stripes: [{ y0: 1.66, y1: 1.84, color: "#1d5b9e" }, { y0: -0.05, y1: 0.34, color: "#2d6c58" }],
  });
  const seaMap = routeMapCard(2.15, 1.42);
  {
    const G = mk("equator");
    seaShip.sides.forEach((m) => { m.castShadow = false; });
    const nameSign = signBoard("TUSCANY", { w: 2.1, h: 0.46, bg: "#1b2e54", border: "#f2b92e" });
    nameSign.position.set(0.5, 1.05, 2.38); seaShip.g.add(nameSign);
    const nameSign2 = signBoard("TUSCANY", { w: 2.1, h: 0.46, bg: "#1b2e54", border: "#f2b92e" });
    nameSign2.position.set(0.5, 1.05, -2.38); nameSign2.rotation.y = Math.PI; seaShip.g.add(nameSign2);
    const hatch = woodenCrate(1.9, 0.46, 1.65, "#9c6835"); hatch.position.set(1.5, 0, 0); seaShip.deck.add(hatch);
    const br = deckBarrel(); br.position.set(2.5, 0, -1.1); seaShip.deck.add(br);
    const ic = iceBlock(0.58, 0.44, 0.52, 81, 0.22); ic.position.set(1.5, 0.68, 0); seaShip.deck.add(ic);
    const R = new Ropes(); R.coil([2.4, 0, 1.0], 0.36, 6, 0.02); seaShip.deck.add(R.mesh(ropeMat("#c9a46a")));
    inkOutline(seaShip.g, { width: 0.02, min: 3.0, max: 6.5 });
    G.add(seaShip.g);

    // Rich sunset background! Volcanic islands + distant schooner + layered golden clouds (USER #1 NOTE FIXED!)
    const islL = distantIsland(18, 8.2, 15, true, false); islL.position.set(-18, -0.4, -26); G.add(islL);
    const islR = distantIsland(15, 6.4, 21, true, false); islR.position.set(20, -0.4, -30); G.add(islR);
    G.add(cloudBank(-10, 11.5, -28, 1.6, "#ffe4c8"), cloudBank(9, 13.5, -34, 1.9, "#ffd8bc"), cloudBank(0, 15.5, -40, 2.2, "#ffe9d4"));

    // Route map cleanly IN FRONT of upper mast/jib at z = 3.2 so 100% readable & unclipped!
    seaMap.position.set(0.35, 7.6, 3.2);
    seaMap.scale.setScalar(1.32);
    seaMap.visible = false; G.add(seaMap);

    addGull(G, [0, 8.8, -2], 7.0, 0.58, 0.5);
    addGull(G, [4, 7.6, -5], 5.5, 0.72, 2.7);
    addGull(G, [-5, 6.8, -8], 6.2, 0.48, 4.4);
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
    A.box(18, 0.30, 8.5, mDeck, 0, 1.1, 3.8, 0.02);
    for (let x = -8; x <= 8; x += 2.6) for (const z of [0.1, 7.5]) A.cyl(0.22, 2.6, mDarkWood, x, -0.35, z, [0, 0, 0], 10);
    // Wooden cargo crane beam on dock right
    A.cyl(0.16, 4.6, mDarkWood, 5.2, 3.4, 1.8, [0, 0, 0], 10);
    A.box(2.8, 0.16, 0.18, mTimber, 4.1, 5.2, 1.8, 0.02, [0, 0, 0.28]);
    G.add(A.done(true));

    // Detailed colonial colonnade warehouses (NO flat boxes! Balanced cream/teal/blue vs orange!)
    const w1 = colonialWarehouse({
      w: 5.8, h: 5.2, d: 3.4, wallCol: "#f5e8cf", roofCol: "#b84532", shutterCol: "#1a6884",
      awningA: "#158a99", awningB: "#fff7e2",
    });
    w1.position.set(-4.8, 1.0, -7.8); G.add(w1);
    const w2 = colonialWarehouse({
      w: 6.0, h: 4.9, d: 3.4, wallCol: "#238a9c", roofCol: "#b84e34", shutterCol: "#1f4273",
      awningA: "#235ea8", awningB: "#fff7e2", sign: "CALCUTTA DOCK",
    });
    w2.position.set(1.4, 1.0, -8.2); G.add(w2);
    const w3 = colonialWarehouse({
      w: 5.2, h: 5.1, d: 3.4, wallCol: "#3d6cb8", roofCol: "#c96e2c", shutterCol: "#1f6e78",
      awningA: "#e09a24", awningB: "#fff7e2",
    });
    w3.position.set(7.2, 1.0, -7.8); G.add(w3);

    G.add(buntingLine([-6.8, 5.2, -3.5], [6.8, 5.3, -3.2], 0.65));
    G.add(cloudBank(-6, 12, -26, 1.5, "#fffcf5"), cloudBank(6, 13.5, -28, 1.6, "#fff6eb"));
    for (const [px, pz, ph, sd] of [[-7.2, -3.5, 6.2, 11], [6.6, -3.2, 5.8, 12], [-2.0, -4.6, 6.6, 13], [4.2, -4.8, 5.5, 14]] as const) {
      const p = palmTree(ph, sd); p.position.set(px, 0, pz); G.add(p);
    }

    calShip.sides.forEach((m) => { m.castShadow = false; });
    calShip.g.position.set(-0.4, -0.05, -2.1);
    const tSign = signBoard("TUSCANY", { w: 2.2, h: 0.48, bg: "#1c2e54", border: "#f2b92e" });
    tSign.position.set(1.2, 1.08, 2.38); calShip.g.add(tSign);
    inkOutline(calShip.g, { width: 0.02, min: 3.0, max: 6.5 });
    G.add(calShip.g);

    // Big cargo hatch frame on deck (hinged lid folds FLAT back so NEVER blocks sign -> D7 FIXED!)
    const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.34, 2.2), mDarkWood);
    hatchFrame.position.set(1.0, 1.42, -1.4); G.add(hatchFrame);
    calHatchLid.position.set(1.0, 1.59, -2.5);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 2.2), mTimber);
    lidMesh.position.set(0, 0.07, 1.1); lidMesh.castShadow = true; lidMesh.receiveShadow = true;
    calHatchLid.add(lidMesh);
    G.add(calHatchLid);

    // Gleaming 6-block pond ice pyramid rising proudly ABOVE ship rail (D7 FIXED!)
    for (const [ix, iy, iz, w, h, d, sd] of [
      [-0.72, 0, 0.0, 0.72, 0.64, 0.62, 31],
      [0.0, 0, 0.0, 0.72, 0.66, 0.64, 32],
      [0.72, 0, 0.0, 0.70, 0.62, 0.60, 33],
      [-0.36, 0.64, -0.05, 0.68, 0.58, 0.60, 34],
      [0.36, 0.64, -0.05, 0.68, 0.58, 0.60, 35],
      [0.0, 1.22, -0.04, 0.64, 0.52, 0.56, 36],
    ] as const) {
      const b = iceBlock(w, h, d, sd, 0.28); b.position.set(ix, iy + h / 2, iz); calIceStack.add(b);
    }
    const tonsSign = signBoard("100 TONS", { w: 1.85, h: 0.50, bg: "#0d5b85", border: "#9ef4ff" });
    tonsSign.position.set(0.0, 2.08, 0.28); calIceStack.add(tonsSign);
    calIceStack.position.set(1.0, 1.55, -1.25); G.add(calIceStack);

    // Stylized crystalline frost burst ring framing 100 TONS cleanly (clear of CALCUTTA DOCK sign!)
    calFrostBurst.position.set(1.0, 2.18, -1.15);
    const mShard = new THREE.MeshBasicMaterial({ color: "#b6f6ff", toneMapped: false, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), mShard);
      sh.scale.set(0.55, 1.55, 0.55);
      sh.position.set(Math.cos(ang) * 1.12, Math.sin(ang) * 0.65 + 0.12, Math.sin(ang * 2) * 0.32);
      sh.rotation.z = ang - Math.PI / 2;
      calFrostBurst.add(sh);
    }
    calFrostBurst.visible = false; G.add(calFrostBurst);

    calSteam.position.set(1.0, 1.85, -1.2);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(
        new THREE.PlaneGeometry(0.85, 0.85),
        new THREE.MeshBasicMaterial({ color: "#f5fcff", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
      );
      rib.position.set((i - 2.5) * 0.35, 0.4 + (i % 3) * 0.35, (i % 2) * 0.25);
      calSteam.add(rib);
    }
    G.add(calSteam);

    // Clearly visible foreground empty wooden buckets shifted clear of cal_boss!
    for (const [bx, bz] of [[0.0, 1.92], [1.05, 2.15], [2.25, 2.25]]) {
      const bk = woodenBucket(); bk.position.set(bx, 1.25, bz); G.add(bk);
    }
    const dc = woodenCrate(0.85, 0.72, 0.82, "#2f6b9a"); dc.position.set(-2.9, 1.25, 2.4); G.add(dc);
    const db = deckBarrel(0.88, "#be7e3a"); db.position.set(2.9, 1.25, 2.1); G.add(db);
    addGull(G, [0, 7.6, -3], 7.0, 0.55, 1.0);
    addGull(G, [3.5, 6.8, -5], 5.5, 0.68, 3.4);
  }

  // ==================== 8. REALISTIC 3D SHIPWRIGHT'S CUTAWAY HOLD (x = 1400 — ZERO BLUE, ZERO FLAT GRID!) ====================
  const xrayHeatArrows: THREE.Group[] = [];
  const xrayBubbles: THREE.Mesh[] = [];
  const xraySingleCube = iceBlock(0.70, 0.66, 0.66, 50, 0.26);
  {
    const G = mk("xray"), A = new Builder();
    // Neutral weathered charcoal-walnut & espresso shipwright workshop (28m x 22m x 16m — ZERO sky strips, ZERO blue!)
    const mPlankBack = paintedWood({ base: "#4f4742", width: 0.30, len: 2.8, grain: 1.15, variation: 0.14 });
    const mRib = paintedWood({ base: "#3a312b", width: 0.22, len: 0, grain: 1.0, nails: false });
    const mFloorOak = paintedWood({ base: "#615144", width: 0.26, len: 2.4, grain: 1.05, variation: 0.11 });
    const mDado = worldMat("#ffffff", { shine: 0.04, map: makeCanvasTile("#5e5854", "#3b3532", 8, 2, 11) });
    const mBracket = paintedMetal("#403e3e", { rough: 0.42, metal: 0.55 });
    const mBrass = paintedMetal("#d4a13c", { rough: 0.30, metal: 0.65 });

    // Full enclosed timber floor extending forward past camera bottom + massive back wall + angled side walls
    A.box(28, 0.24, 18, mFloorOak, 0, -0.12, 2.5, 0);
    A.box(28, 22, 0.35, mPlankBack, 0, 10.5, -4.4, 0);
    A.box(0.4, 22, 18, mPlankBack, -10.5, 10.5, 2.5, 0);
    A.box(0.4, 22, 18, mPlankBack, 10.5, 10.5, 2.5, 0);
    A.box(28, 0.4, 18, mRib, 0, 19.5, 2.5, 0);

    // Lower stone dado wainscot + molding cap along rear wall
    A.box(26, 1.35, 0.24, mDado, 0, 0.675, -4.18, 0.02);
    A.box(26, 0.16, 0.34, mRib, 0, 1.38, -4.14, 0.02);

    // Deep vertical structural ship-hull oak ribs + iron bolted brackets (real 3D parallax!)
    for (let rx = -9.6; rx <= 9.6; rx += 2.4) {
      A.box(0.44, 19, 0.58, mRib, rx, 9.5, -4.02, 0.03);
      A.box(0.54, 0.28, 0.64, mBracket, rx, 3.85, -3.98, 0.02);
      A.box(0.54, 0.28, 0.64, mBracket, rx, 6.4, -3.98, 0.02);
    }
    // Heavy overhead deck rafters + angled knee braces casting warm depth shadows
    for (const ry of [6.5, 9.6, 12.6]) {
      A.box(26, 0.46, 0.68, mRib, 0, ry, -3.72, 0.03);
      for (const kx of [-6.0, -1.2, 3.6, 7.2]) {
        A.box(1.3, 0.26, 0.38, mRib, kx, ry - 0.62, -3.78, 0.02, [0, 0, 0.65]);
      }
    }
    // Warm sunlit arched workshop transom window high right-back (adds natural depth counterpoint!)
    A.box(2.8, 1.75, 0.14, new THREE.MeshBasicMaterial({ color: "#e8cfa6", toneMapped: false }), 5.2, 7.6, -4.18, 0.02);
    A.box(3.1, 0.18, 0.28, mRib, 5.2, 6.7, -4.1, 0.02);
    A.box(3.1, 0.18, 0.28, mRib, 5.2, 8.5, -4.1, 0.02);
    for (const wx of [4.3, 5.2, 6.1]) A.box(0.09, 1.78, 0.2, mRib, wx, 7.6, -4.1, 0.01);

    // Double wooden walls cross-section + cutaway heavy oak beams & iron corner straps
    A.box(6.2, 0.38, 2.45, mDarkWood, -0.05, 3.92, -0.5, 0.02);
    A.box(6.2, 0.38, 2.45, mDarkWood, -0.05, -0.02, -0.5, 0.02);
    A.box(0.36, 3.8, 2.25, paintedWood({ base: "#7d4f2c", width: 0.24, len: 0 }), -1.9, 1.9, -0.5, 0.02);
    A.box(0.30, 3.8, 2.25, paintedWood({ base: "#be8f58", width: 0.22, len: 0 }), -0.35, 1.9, -0.5, 0.02);
    // Brass/iron corner plates & rivets along double wall cutaway edge
    for (const by of [0.35, 1.9, 3.45]) {
      A.box(0.42, 0.16, 0.08, mBracket, -1.9, by, 0.65, 0.01);
      A.box(0.36, 0.16, 0.08, mBracket, -0.35, by, 0.65, 0.01);
      A.ball(0.04, mBrass, -1.9, by, 0.70);
      A.ball(0.04, mBrass, -0.35, by, 0.70);
    }
    // Fibrous golden sawdust texture filling exact 18-inch gap!
    A.box(1.24, 3.7, 2.05, worldMat("#ffffff", { shine: 0, map: sawdustRichTex([1, 3]) }), -1.12, 1.85, -0.52, 0.02);

    // Small wooden display pedestal stool for single exposed comparison cube (NO floating cube!)
    A.box(0.96, 0.10, 0.96, mTimber, 3.25, 0.68, -0.45, 0.02);
    for (const [lx, lz] of [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]]) {
      A.box(0.10, 0.68, 0.10, mDarkWood, 3.25 + lx, 0.34, -0.45 + lz, 0.01);
    }
    // Workshop shelf behind right & side sawdust-sack bench props
    A.box(2.4, 0.14, 0.72, mDarkWood, -5.8, 1.45, -3.55, 0.02);
    A.box(2.4, 0.14, 0.72, mDarkWood, 5.8, 1.45, -3.55, 0.02);
    G.add(A.done(true));

    // Background 3D barrels, crates, burlap sawdust mounds, & coiled rope for realistic hold depth!
    const bgB1 = deckBarrel(0.96, "#8c5c34"); bgB1.position.set(-5.2, 0, -2.5); G.add(bgB1);
    const bgB2 = deckBarrel(0.86, "#754c2b"); bgB2.position.set(-6.1, 0, -2.2); G.add(bgB2);
    const bgCr = woodenCrate(0.92, 0.80, 0.92, "#9a6c3e"); bgCr.position.set(5.4, 0, -2.4); bgCr.rotation.y = -0.25; G.add(bgCr);
    const bgSd = sawdustMound(1.15, 0.56, 17); bgSd.position.set(-4.3, 0, -3.1); G.add(bgSd);
    const R = new Ropes(); R.coil([4.4, 0, -1.9], 0.42, 6, 0.022); G.add(R.mesh(ropeMat("#c49e62")));

    // Three real hanging warm amber oil lanterns creating rich depth pools across rear beams!
    for (const [lx, ly, lz, lk] of [[-4.8, 5.2, -3.1, 1.35], [0.2, 5.6, -3.0, 1.2], [4.6, 5.2, -3.1, 1.35]] as const) {
      const xl = lantern(true); xl.position.set(lx, ly, lz); xl.light(lk); G.add(xl);
    }

    // Layered glowing radiant tropical heat source outside left (replaces flat yellow circle!)
    const sunGrp = new THREE.Group();
    sunGrp.position.set(-3.95, 2.75, -0.55);
    sunGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), new THREE.MeshBasicMaterial({ color: "#ffd86e", toneMapped: false })));
    sunGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.88, 24, 20), new THREE.MeshBasicMaterial({ color: "#ff8c2e", toneMapped: false, transparent: true, opacity: 0.34, depthWrite: false })));
    for (const rad of [1.08, 1.34]) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.032, 8, 28, Math.PI * 0.85), new THREE.MeshBasicMaterial({ color: "#ffaa44", toneMapped: false, transparent: true, opacity: 0.68 }));
      arc.rotation.z = -Math.PI * 0.42; sunGrp.add(arc);
    }
    G.add(sunGrp);

    // Tightly stacked crystal ice masonry wall on right
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const b = iceBlock(0.78, 0.76, 0.9, 60 + row * 3 + col, 0.28);
      b.position.set(0.26 + col * 0.785, 0.38 + row * 0.765, -0.52);
      G.add(b);
    }
    // 3D curled wood-shaving chips sticking visibly on cross-section face!
    const chipM = worldMat("#f7d88b", { shine: 0 });
    const chipG = new THREE.BoxGeometry(0.18, 0.045, 0.06);
    for (let i = 0; i < 24; i++) {
      const cm = new THREE.Mesh(chipG, chipM);
      cm.position.set(-1.62 + ((i * 0.29) % 1.0), 0.35 + ((i * 0.43) % 3.2), 0.52);
      cm.rotation.z = (i * 1.1) % Math.PI;
      G.add(cm);
    }
    // Glowing rimmed cyan translucent STILL AIR pockets!
    const mAir = new THREE.MeshBasicMaterial({ color: "#76f2ff", toneMapped: false, transparent: true, opacity: 0.82 });
    const mRing = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, transparent: true, opacity: 0.62 });
    const gAir = new THREE.SphereGeometry(0.088, 12, 10);
    const gRim = new THREE.TorusGeometry(0.092, 0.015, 6, 16);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
      const bb = new THREE.Mesh(gAir, mAir);
      const bx = -1.58 + c * 0.30 + ((r % 2) * 0.11), by = 0.42 + r * 0.48;
      bb.position.set(bx, by, 0.56);
      const rg = new THREE.Mesh(gRim, mRing); rg.position.set(bx, by, 0.565);
      G.add(bb, rg); xrayBubbles.push(bb);
    }
    // Red-orange heat arrows coming from radiant heat source -> stopping at sawdust wall
    for (let i = 0; i < 4; i++) {
      const ar = thermalArrow("#ff5c2e", 1.1);
      ar.position.set(-3.55, 0.85 + i * 0.75, 0.1);
      G.add(ar); xrayHeatArrows.push(ar);
    }
    // Single exposed comparison cube seated cleanly atop its wooden pedestal!
    xraySingleCube.position.set(3.25, 0.73 + 0.33, -0.45); G.add(xraySingleCube);
    // Brass-and-espresso workshop plaques (warm, cohesive, zero flat blue!)
    const l1 = signBoard("18 IN SAWDUST", { w: 2.05, h: 0.48, bg: "#4a331d", border: "#f2c14a" });
    l1.position.set(-1.12, 4.46, 0.25); G.add(l1);
    const l2 = signBoard("STILL AIR", { w: 1.5, h: 0.40, bg: "#1c4a52", border: "#8af4ff" });
    l2.position.set(-1.12, 1.95, 0.76); G.add(l2);
    const l3 = signBoard("TIGHT ICE WALL", { w: 2.05, h: 0.44, bg: "#2b383d", border: "#9ef4ff" });
    l3.position.set(1.05, 3.05, 0.18); G.add(l3);
    // Brass-and-espresso thermometer mounted high & clearly above Hero's head!
    const therm = thermometerCard(1.55);
    therm.position.set(3.25, 2.75, -0.35); G.add(therm);
  }

  return {
    groups, seaShip, seaMap, calShip, calHatchLid, calIceStack, calFrostBurst, calSteam,
    demoCube, demoPuddle, paperInsert, prisonCube, prisonPuddle, prisonLantern, prisonLantern2,
    holdLantern, holdSawdustFill, xrayHeatArrows, xrayBubbles, xraySingleCube, gulls,
    update: (F, place, t, sun, sunCol, cam, anim) => {
      (Object.keys(groups) as PlaceKey[]).forEach((k) => { groups[k].visible = k === place; });
      for (const s of gulls) {
        const a = t * s.spd + s.ph;
        s.g.position.set(s.base.x + Math.cos(a) * s.rad, s.base.y + Math.sin(a * 1.6) * 0.4, s.base.z + Math.sin(a) * s.rad * 0.6);
        s.g.rotation.y = -a + Math.PI / 2;
        s.update(t, s.ph);
      }
      const flk = 0.96 + 0.04 * Math.sin(t * 9.3);
      prisonLantern.light(1.25 * flk);
      prisonLantern2.light(1.15 * flk);
      holdLantern.light(flk);
      const mS = Math.max(0.18, 1 - 0.78 * anim.meltK);
      demoCube.scale.set(1, mS, 1); demoCube.position.y = 0.58 + 0.51 * mS;
      demoPuddle.scale.setScalar(0.18 + 0.95 * anim.meltK);
      const pm = 0.85 - 0.25 * Math.sin(t * 0.4);
      prisonCube.scale.setScalar(pm); prisonCube.position.y = 0.34 + 0.21 * pm;
      paperInsert.visible = place === "street";
      paperInsert.rotation.y = Math.sin(t * 1.8) * 0.14 + (1 - anim.paperSpin) * 1.6;
      paperInsert.position.y = 1.48 + Math.sin(t * 2.4) * 0.03;
      const sf = Math.max(0.08, anim.sawFill);
      holdSawdustFill.scale.set(1, sf, 1); holdSawdustFill.position.y = 0.02 + 0.925 * sf;
      if (place === "equator") {
        seaShip.g.rotation.set(Math.sin(t * 1.2) * 0.032, 0, Math.sin(t * 0.95 + 0.6) * 0.04, "YXZ");
        seaShip.g.position.y = Math.sin(t * 1.1) * 0.16 - 0.04;
        seaShip.update(t, sun, sunCol, cam);
        seaMap.visible = anim.mapShow > 0.05;
        seaMap.scale.setScalar(1.18 + 0.16 * anim.mapShow);
      }
      if (place === "calcutta") {
        calShip.g.rotation.set(Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 0.8) * 0.014, "YXZ");
        calShip.update(t, sun, sunCol, cam);
        // Lid folds flat back (-2.95 rad) so it NEVER blocks CALCUTTA DOCK sign (D7 FIXED!)
        calHatchLid.rotation.x = -anim.hatchOpen * 2.95;
        calIceStack.position.y = 1.05 + 0.72 * anim.hatchOpen;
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
          ar.position.x = -3.65 + Math.sin(cyc * Math.PI) * 1.15;
        });
        xrayBubbles.forEach((bb, i) => {
          bb.scale.setScalar(0.88 + 0.18 * Math.sin(t * 2.6 + i * 0.9));
        });
        xraySingleCube.rotation.y = t * 0.55;
      }
    },
  };
}
