// ice_ship · PAINTED 3D PROPS (zero photoreal dirt, clean saturated shapes, readable emissive English signs).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { roundedBox } from "../../kit/materials";
import { worldMat } from "../../kit/light";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

const iceTexCache = new Map<number, THREE.CanvasTexture>();
function iceTexture(seed: number): THREE.CanvasTexture {
  const hit = iceTexCache.get(seed); if (hit) return hit;
  const W = 512, c = document.createElement("canvas"); c.width = c.height = W;
  const g = c.getContext("2d")!, R = rnd(seed * 97 + 13);
  const gr = g.createLinearGradient(0, 0, W, W);
  gr.addColorStop(0, "#eefcff");
  gr.addColorStop(0.5, "#9fe4f9");
  gr.addColorStop(1, "#62c5ec");
  g.fillStyle = gr; g.fillRect(0, 0, W, W);
  // Crisp painted facet streaks
  for (let i = 0; i < 6; i++) {
    const x = R() * W * 0.85, w = 22 + R() * 58;
    g.fillStyle = i % 2 ? "rgba(255,255,255,0.42)" : "rgba(42,145,205,0.16)";
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 95, W); g.lineTo(x - 95, W); g.closePath(); g.fill();
  }
  // Subtle frost edge rim + crystalline crack lines
  g.strokeStyle = "rgba(255,255,255,0.72)"; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, W - 10);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const x0 = R() * W, y0 = R() * W;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (R() - 0.5) * 140, y0 + (R() - 0.5) * 140); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  iceTexCache.set(seed, t); return t;
}

/** Crystal painted pond ice block seated on origin bottom (y = 0..h) */
export function iceBlock(w = 0.68, h = 0.52, d = 0.58, seed = 1, glow = 0.14): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    map: iceTexture(seed),
    color: "#ffffff",
    roughness: 0.22,
    metalness: 0.04,
    emissive: new THREE.Color("#6ed8f8"),
    emissiveIntensity: glow,
  });
  const m = new THREE.Mesh(roundedBox(w, h, d, Math.min(0.045, Math.min(w, h, d) * 0.16)), mat);
  m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Emissive bold painted English signboard (stays readable under every light!) */
export function signBoard(text: string, opts: { w?: number; h?: number; bg?: string; fg?: string; border?: string; sub?: string; glow?: number } = {}): THREE.Group {
  const w = opts.w ?? 2.2, h = opts.h ?? 0.62, bg = opts.bg ?? "#1f355e", fg = opts.fg ?? "#fff5db", border = opts.border ?? "#f2b92e";
  const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round(1024 * (h / w));
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = border; g.lineWidth = 22; g.strokeRect(14, 14, c.width - 28, c.height - 28);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const fs = Math.min(c.height * (opts.sub ? 0.42 : 0.54), (c.width * 0.86) / Math.max(4, text.length * 0.62));
  g.font = `900 ${Math.round(fs)}px Arial, Helvetica, sans-serif`;
  g.fillText(text, c.width / 2, opts.sub ? c.height * 0.38 : c.height * 0.52);
  if (opts.sub) {
    g.font = `700 ${Math.round(fs * 0.42)}px Arial, Helvetica, sans-serif`;
    g.fillStyle = border;
    g.fillText(opts.sub, c.width / 2, c.height * 0.74);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const grp = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
  face.position.z = 0.042;
  const back = new THREE.Mesh(roundedBox(w + 0.08, h + 0.08, 0.075, 0.02), paintedWood({ base: "#5e3c22", width: 0.16, len: 0, nails: false }));
  back.castShadow = true; back.receiveShadow = true;
  grp.add(back, face);
  return grp;
}

/** High-resolution 2D newspaper insert: "NO JOKE! SLIPPERY SPECULATION" */
export function newspaperCard(w = 0.86, h = 1.08): THREE.Group {
  const c = document.createElement("canvas"); c.width = 768; c.height = 960;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4ebd4"; g.fillRect(0, 0, 768, 960);
  g.strokeStyle = "#2b1b18"; g.lineWidth = 14; g.strokeRect(20, 20, 728, 920);
  g.fillStyle = "#2b1b18"; g.fillRect(44, 52, 680, 96);
  g.fillStyle = "#fff5df"; g.textAlign = "center"; g.font = "900 56px Georgia, serif";
  g.fillText("BOSTON GAZETTE", 384, 118);
  g.fillStyle = "#c82e26"; g.fillRect(54, 180, 660, 160);
  g.fillStyle = "#fff8eb"; g.font = "900 108px Arial, sans-serif";
  g.fillText("NO JOKE!", 384, 298);
  g.fillStyle = "#2b1b18"; g.font = "900 44px Georgia, serif";
  g.fillText("SLIPPERY", 384, 420);
  g.fillText("SPECULATION", 384, 474);
  // Stylized ship + melting puddle cartoon sketch inside paper
  g.fillStyle = "#7ccce8"; g.beginPath(); g.ellipse(384, 650, 240, 58, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2b1b18"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#965d32"; g.fillRect(264, 560, 240, 76); g.strokeRect(264, 560, 240, 76);
  g.fillStyle = "#c7f2ff"; g.fillRect(310, 512, 148, 52); g.strokeRect(310, 512, 148, 52);
  // Newspaper body columns
  g.fillStyle = "#6e5a4c";
  for (let col = 0; col < 3; col++) for (let row = 0; row < 5; row++) {
    g.fillRect(62 + col * 224, 756 + row * 30, 196, 14);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const grp = new THREE.Group();
  const sheet = new THREE.Mesh(roundedBox(w, h, 0.02, 0.01), new THREE.MeshBasicMaterial({ color: "#e5d9bc" }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, h * 0.98), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
  face.position.set(0, 0, 0.012);
  grp.add(sheet, face);
  return grp;
}

/** Painted voyage map insert: Boston -> Equator (x2) -> Calcutta (16,000 MI · 4 MONTHS) */
export function routeMapCard(w = 1.9, h = 1.25): THREE.Group {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 674;
  const g = c.getContext("2d")!;
  // Ocean background
  g.fillStyle = "#2b94c7"; g.fillRect(0, 0, 1024, 674);
  // Continents (clean painted shapes)
  g.fillStyle = "#88c46a"; g.strokeStyle = "#2d3c2e"; g.lineWidth = 6;
  const land = (pts: [number, number][]) => {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke();
  };
  land([[40, 40], [290, 40], [240, 220], [180, 290], [90, 230]]); // North America
  land([[170, 320], [320, 360], [290, 590], [210, 620], [150, 450]]); // South America
  land([[420, 150], [600, 140], [650, 340], [560, 540], [490, 520], [430, 320]]); // Africa
  land([[580, 60], [980, 50], [980, 310], [820, 360], [720, 280], [610, 200]]); // Asia/India
  // Equator dashed line
  g.setLineDash([18, 12]); g.strokeStyle = "#ffe073"; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, 345); g.lineTo(1024, 345); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#fff5d2"; g.font = "900 32px Arial, sans-serif"; g.fillText("EQUATOR", 840, 328);
  // Voyage arc crossing Equator TWICE!
  g.strokeStyle = "#e63b2b"; g.lineWidth = 12; g.lineCap = "round"; g.setLineDash([22, 16]);
  g.beginPath();
  g.moveTo(235, 165);
  g.bezierCurveTo(360, 270, 390, 560, 540, 595);
  g.bezierCurveTo(680, 610, 745, 420, 785, 225);
  g.stroke(); g.setLineDash([]);
  // Pins
  for (const [px, py, lbl, dx] of [[235, 165, "BOSTON", -62], [785, 225, "CALCUTTA", -80]] as const) {
    g.fillStyle = "#ffdf3a"; g.beginPath(); g.arc(px, py, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#2b1b18"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#ffffff"; g.font = "900 34px Arial, sans-serif"; g.fillText(lbl, px + dx, py - 26);
  }
  // Cross markings where route crosses Equator twice
  for (const ex of [356, 744]) {
    g.fillStyle = "#ff5c38"; g.beginPath(); g.arc(ex, 345, 14, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 4; g.stroke();
  }
  // Banner text
  g.fillStyle = "#1b2e52"; g.fillRect(18, 578, 430, 76);
  g.strokeStyle = "#f2b92e"; g.lineWidth = 6; g.strokeRect(18, 578, 430, 76);
  g.fillStyle = "#fff5d2"; g.font = "900 36px Arial, sans-serif";
  g.fillText("16,000 MI · 4 MONTHS", 38, 628);

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const grp = new THREE.Group();
  const frame = new THREE.Mesh(roundedBox(w + 0.1, h + 0.1, 0.06, 0.02), paintedWood({ base: "#6e4422", width: 0.14, len: 0, nails: false }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.035;
  grp.add(frame, face);
  return grp;
}

/** Sawdust golden mound + curled wood shaving chips (seated at y = 0) */
export function sawdustMound(r = 1.1, h = 0.62, seed = 3): THREE.Group {
  const g = new THREE.Group(), R = rnd(seed * 31 + 7);
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e3b568"; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const x = R() * 512, y = R() * 512, rr = 3 + R() * 9;
    ctx.fillStyle = i % 3 === 0 ? "#f7da96" : i % 3 === 1 ? "#c99242" : "#b37c32";
    ctx.beginPath(); ctx.ellipse(x, y, rr * 1.4, rr * 0.75, R() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 2);
  const mat = worldMat("#ffffff", { shine: 0, map: tex });
  const mound = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  mound.scale.set(1, h / r, 0.9); mound.castShadow = true; mound.receiveShadow = true;
  g.add(mound);
  // Shaving chips scattered cleanly around base
  const A = new Builder(), mChip = worldMat("#f5d48a", { shine: 0 });
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 + R() * 0.3, rr = r * (0.65 + 0.45 * R());
    A.box(0.11 + 0.06 * R(), 0.02, 0.06, mChip, Math.cos(ang) * rr, 0.015, Math.sin(ang) * rr, 0.005, [R() * 0.3, R() * 3, R() * 0.3]);
  }
  g.add(A.done(false));
  return g;
}

/** Wooden crate with cross-brace framing (seated at y = 0..h) */
export function woodenCrate(w = 0.78, h = 0.68, d = 0.78, tint = "#c88f4c"): THREE.Group {
  const A = new Builder(), mP = paintedWood({ base: tint, width: 0.16, len: 0, grain: 1.0, nails: false });
  const mF = paintedWood({ base: "#9e6830", width: 0.2, len: 0, grain: 0.6, nails: false });
  A.box(w, h, d, mP, 0, h / 2, 0, 0.02);
  const t = 0.055;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.box(t, h + 0.02, t, mF, sx * (w / 2 - t * 0.35), h / 2, sz * (d / 2 - t * 0.35), 0.01);
  for (const sy of [0.06, h - 0.06]) {
    A.box(w + 0.02, 0.07, 0.04, mF, 0, sy, d / 2, 0.01);
    A.box(w + 0.02, 0.07, 0.04, mF, 0, sy, -d / 2, 0.01);
  }
  const g = A.done(true); return g;
}

/** Empty wooden dock bucket with iron hoops (origin = bottom centre) */
export function woodenBucket(h = 0.42, r = 0.20): THREE.Group {
  const A = new Builder();
  const mW = paintedWood({ base: "#bf8342", width: 0.09, len: 0, nails: false, grain: 1.1 });
  const mI = paintedMetal("#4b5362", { rough: 0.38, metal: 0.35 });
  A.cyl(r * 0.85, h, mW, 0, h / 2, 0, [0, 0, 0], 18, r);
  A.cyl(r * 0.90, 0.032, mI, 0, h * 0.22, 0, [0, 0, 0], 18, r * 0.91);
  A.cyl(r * 0.99, 0.032, mI, 0, h * 0.82, 0, [0, 0, 0], 18, r * 1.0);
  const g = A.done(true);
  // Hollow dark interior disc
  const inside = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 16), worldMat("#4a2d18", { shine: 0 }));
  inside.rotation.x = -Math.PI / 2; inside.position.y = h - 0.02;
  g.add(inside);
  return g;
}

/** Stylized painted branching palm tree (NO blob spheres!) */
export function palmTree(h = 5.4, seed = 5): THREE.Group {
  const g = new THREE.Group(), R = rnd(seed * 41 + 9);
  const pts: THREE.Vector3[] = [];
  const leanX = (R() - 0.5) * 0.9, leanZ = (R() - 0.5) * 0.9;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push(new THREE.Vector3(leanX * t * t, t * h, leanZ * t * t));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.16, 10, false), paintedWood({ base: "#a87846", width: 0.18, len: 0, nails: false, grain: 0.8 }));
  trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
  const top = pts[pts.length - 1];
  const crown = new THREE.Group(); crown.position.copy(top); g.add(crown);
  const frondCols = ["#2c9c48", "#3cb854", "#24843d"];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + R() * 0.25;
    const len = 1.9 + 0.5 * R();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(len * 0.45, 0.36, len, 0);
    shape.quadraticCurveTo(len * 0.45, -0.36, 0, 0);
    const fg = new THREE.ShapeGeometry(shape, 10);
    // Arch downward along X
    const p = fg.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k); p.setZ(k, -0.22 * x * x + 0.28 * x); }
    fg.computeVertexNormals();
    const mat = worldMat(frondCols[i % frondCols.length], { shine: 0.05 }); mat.side = THREE.DoubleSide;
    const fm = new THREE.Mesh(fg, mat);
    fm.rotation.set(-Math.PI / 2, 0, ang); fm.rotation.order = "ZYX";
    fm.castShadow = true; fm.receiveShadow = true;
    crown.add(fm);
  }
  return g;
}

/** Stylized painted branching winter pine with crisp snow-capped scalloped bough layers (no plain smooth cones) */
export function winterPine(h = 5.2, seed = 2): THREE.Group {
  const g = new THREE.Group(), R = rnd(seed * 29 + 3);
  const A = new Builder();
  A.cyl(0.22, h * 0.45, paintedWood({ base: "#734828", width: 0.16, len: 0, nails: false }), 0, h * 0.225, 0, [0, 0, 0], 10, 0.12);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), y = h * (0.28 + 0.56 * t), rad = (1.65 - 0.95 * t) * (0.94 + 0.12 * R());
    const th = 1.45 - 0.45 * t;
    const mGreen = worldMat(i % 2 === 0 ? "#246e54" : "#2f8666", { shine: 0 });
    const mSnow = worldMat("#f2f9ff", { shine: 0.12 });
    // Build faceted bough star ring (distinct branches, not a smooth plastic cone)
    for (let b = 0; b < 7; b++) {
      const ang = (b / 7) * Math.PI * 2 + i * 0.45;
      A.box(rad * 0.95, th * 0.45, rad * 0.34, mGreen, Math.cos(ang) * rad * 0.42, y, Math.sin(ang) * rad * 0.42, 0.04, [0, -ang, -0.34]);
      A.box(rad * 0.85, 0.13, rad * 0.28, mSnow, Math.cos(ang) * rad * 0.44, y + th * 0.22, Math.sin(ang) * rad * 0.44, 0.04, [0, -ang, -0.34]);
    }
  }
  g.add(A.done(true)); return g;
}

/** Animated painted seagull (flapping wings via update(t)) */
export function seagull(): { g: THREE.Group; update: (t: number, phase: number) => void } {
  const g = new THREE.Group();
  const mW = worldMat("#f8fbff", { shine: 0.05 }); mW.side = THREE.DoubleSide;
  const mTip = worldMat("#3a4e68", { shine: 0.05 }); mTip.side = THREE.DoubleSide;
  const wingGeo = new THREE.BoxGeometry(0.46, 0.03, 0.15); wingGeo.translate(0.23, 0, 0);
  const wL = new THREE.Mesh(wingGeo, mW), wR = new THREE.Mesh(wingGeo, mW);
  const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.1), mTip); tipL.position.x = 0.48; wL.add(tipL);
  const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.1), mTip); tipR.position.x = 0.48; wR.add(tipR);
  wR.rotation.y = Math.PI;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 4, 8), mW); body.rotation.x = Math.PI / 2;
  g.add(body, wL, wR);
  return {
    g,
    update: (t, phase) => {
      const a = Math.sin(t * 7.2 + phase) * 0.55;
      wL.rotation.z = a;
      wR.rotation.z = -a;
    },
  };
}

/** Clean 3D thermal arrow (red-orange heat / cyan cold) for cutaway X-ray mechanism */
export function thermalArrow(color = "#ff5a2a", len = 1.0): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len * 0.68, 10), m);
  shaft.rotation.z = -Math.PI / 2; shaft.position.x = len * 0.34;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.15, len * 0.34, 12), m);
  head.rotation.z = -Math.PI / 2; head.position.x = len * 0.84;
  g.add(shaft, head);
  return g;
}

/** Painted 2D cutaway thermometer insert */
export function thermometerCard(h = 1.6): THREE.Group {
  const c = document.createElement("canvas"); c.width = 256; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#162d5c"; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = "#f2b92e"; g.lineWidth = 10; g.strokeRect(10, 10, 236, 492);
  // Glass tube
  g.fillStyle = "#e6f5ff"; g.fillRect(98, 48, 60, 330); g.strokeStyle = "#2b1b18"; g.lineWidth = 8; g.strokeRect(98, 48, 60, 330);
  // Mercury cold vs hot top
  g.fillStyle = "#ff4e32"; g.fillRect(108, 60, 40, 110);
  g.fillStyle = "#2ad4f5"; g.fillRect(108, 220, 40, 160);
  g.beginPath(); g.arc(128, 412, 54, 0, Math.PI * 2); g.fillStyle = "#2ad4f5"; g.fill(); g.stroke();
  g.fillStyle = "#ffffff"; g.font = "900 30px Arial"; g.textAlign = "center";
  g.fillText("95°F", 184, 105);
  g.fillStyle = "#7cf2ff";
  g.fillText("32°F", 184, 250);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(new THREE.PlaneGeometry(h * 0.5, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
  return grp;
}

/** Crisp painted brick facade helper (for Newspaper Street / Sawmill backdrop) */
export function brickTexture(base = "#b8503c", mortar = "#e8dccb", seed = 4): THREE.CanvasTexture {
  const W = 512, c = document.createElement("canvas"); c.width = c.height = W;
  const g = c.getContext("2d")!, R = rnd(seed * 73 + 5);
  g.fillStyle = mortar; g.fillRect(0, 0, W, W);
  const rows = 8, cols = 4, bh = W / rows, bw = W / cols;
  const bc = new THREE.Color(base);
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw / 2);
    for (let k = -1; k <= cols; k++) {
      const col = bc.clone().offsetHSL((R() - 0.5) * 0.02, (R() - 0.5) * 0.08, (R() - 0.5) * 0.07);
      g.fillStyle = `#${col.getHexString()}`;
      g.fillRect(k * bw + off + 4, r * bh + 4, bw - 8, bh - 8);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
