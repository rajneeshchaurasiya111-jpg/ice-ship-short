// ice_ship · HIGH-DETAIL PAINTED 3D PROPS & ARCHITECTURE (zero flat boxes, zero empty horizons, rich painted textures).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { roundedBox } from "../../kit/materials";
import { worldMat } from "../../kit/light";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

// ==================== RICH PAINTED CANVAS TEXTURES ====================

const texCache = new Map<string, THREE.CanvasTexture>();

function cachedTex(key: string, W: number, H: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, rep: [number, number] = [1, 1]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  draw(g, W, H);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

/** Crystal painted pond ice with internal striations, frost rim, and specular facets */
function iceTexture(seed: number): THREE.CanvasTexture {
  return cachedTex(`ice_${seed}`, 512, 512, (g, W, H) => {
    const R = rnd(seed * 97 + 13);
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, "#f2fdff");
    gr.addColorStop(0.45, "#a4e6fa");
    gr.addColorStop(1, "#54bce8");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {
      const x = R() * W * 0.9, w = 14 + R() * 44;
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.46)" : "rgba(28,132,196,0.18)";
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 110, H); g.lineTo(x - 110, H); g.closePath(); g.fill();
    }
    // Tiny trapped clear air flecks inside natural pond ice
    for (let i = 0; i < 42; i++) {
      const bx = R() * W, by = R() * H, br = 2 + R() * 6;
      g.fillStyle = "rgba(255,255,255,0.55)";
      g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = "rgba(255,255,255,0.78)"; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
    g.strokeStyle = "rgba(42,145,205,0.35)"; g.lineWidth = 4; g.strokeRect(18, 18, W - 36, H - 36);
    g.strokeStyle = "rgba(255,255,255,0.65)"; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const x0 = R() * W, y0 = R() * H;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (R() - 0.5) * 140, y0 + (R() - 0.5) * 120); g.stroke();
    }
  });
}

/** Fibrous pine sawdust & curled wood-shavings painted texture (kills flat polka-dot look!) */
export function sawdustRichTex(rep: [number, number] = [2, 2]): THREE.CanvasTexture {
  return cachedTex(`sawrich_${rep[0]}_${rep[1]}`, 512, 512, (g, W, H) => {
    const R = rnd(313);
    g.fillStyle = "#c98f3c"; g.fillRect(0, 0, W, H);
    // Warm depth wash bands
    for (let i = 0; i < 36; i++) {
      const x = R() * W, y = R() * H, rad = 24 + R() * 68;
      const gr = g.createRadialGradient(x, y, 2, x, y, rad);
      gr.addColorStop(0, i % 2 ? "rgba(245,205,118,0.42)" : "rgba(132,80,26,0.32)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // Hundreds of overlapping golden wood-shaving curls & fine sawdust flakes
    const cols = ["#f7d98c", "#e6b45c", "#d39742", "#b3762b", "#fff0be", "#9e6220"];
    for (let i = 0; i < 950; i++) {
      const x = R() * W, y = R() * H, ang = R() * Math.PI * 2, len = 8 + R() * 20;
      g.save(); g.translate(x, y); g.rotate(ang);
      g.fillStyle = cols[i % cols.length];
      if (i % 5 === 0) {
        g.strokeStyle = cols[i % cols.length]; g.lineWidth = 3.2; g.lineCap = "round";
        g.beginPath(); g.arc(0, 0, len * 0.35, 0, Math.PI * 1.35); g.stroke();
      } else {
        g.beginPath(); g.ellipse(0, 0, len * 0.55, 2.5 + R() * 3.8, 0, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
  }, rep);
}

/** Overlapping curved terracotta / slate roof shingles */
export function roofTileTex(base = "#b84532", dark = "#702418", rep: [number, number] = [3, 2]): THREE.CanvasTexture {
  return cachedTex(`roof_${base}_${rep[0]}_${rep[1]}`, 512, 512, (g, W, H) => {
    const R = rnd(701);
    const bc = new THREE.Color(base);
    g.fillStyle = dark; g.fillRect(0, 0, W, H);
    const rows = 8, cols = 8, bh = H / rows, bw = W / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const col = bc.clone().offsetHSL((R() - 0.5) * 0.02, (R() - 0.5) * 0.08, (R() - 0.5) * 0.07);
        const x = c * bw + off, y = r * bh;
        g.fillStyle = `#${col.getHexString()}`;
        g.beginPath();
        g.roundRect(x + 2, y + 2, bw - 4, bh + 4, [4, 4, 16, 16]);
        g.fill();
        g.fillStyle = "rgba(255,245,220,0.22)";
        g.fillRect(x + 6, y + 5, bw - 12, 6);
        g.fillStyle = "rgba(20,10,10,0.28)";
        g.beginPath(); g.arc(x + bw / 2, y + bh + 1, bw * 0.45, 0, Math.PI); g.fill();
      }
    }
  }, rep);
}

/** Weathered painted stucco / plaster with subtle painterly washes */
export function plasterTex(base = "#f5e6cc", seed = 1, rep: [number, number] = [2, 2]): THREE.CanvasTexture {
  return cachedTex(`plaster_${base}_${seed}`, 512, 512, (g, W, H) => {
    const R = rnd(seed * 53 + 17);
    const bc = new THREE.Color(base);
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) {
      const col = bc.clone().offsetHSL((R() - 0.5) * 0.02, (R() - 0.5) * 0.06, (R() - 0.5) * 0.06);
      const x = R() * W, y = R() * H, rx = 35 + R() * 85, ry = 20 + R() * 65;
      const gr = g.createRadialGradient(x, y, 4, x, y, Math.max(rx, ry));
      gr.addColorStop(0, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.38)`);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    // Subtle plaster cracks / streaks
    g.strokeStyle = "rgba(60,40,30,0.12)"; g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const x = R() * W;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 28, H * (0.25 + R() * 0.4)); g.stroke();
    }
  }, rep);
}

/** Crisp painted brick facade helper */
export function brickTexture(base = "#b8503c", mortar = "#ebe0d0", seed = 4, rep: [number, number] = [2, 2]): THREE.CanvasTexture {
  return cachedTex(`brick_${base}_${seed}_${rep[0]}`, 512, 512, (g, W, H) => {
    const R = rnd(seed * 73 + 5);
    g.fillStyle = mortar; g.fillRect(0, 0, W, H);
    const rows = 10, cols = 5, bh = H / rows, bw = W / cols;
    const bc = new THREE.Color(base);
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let k = -1; k <= cols; k++) {
        const col = bc.clone().offsetHSL((R() - 0.5) * 0.02, (R() - 0.5) * 0.09, (R() - 0.5) * 0.08);
        g.fillStyle = `#${col.getHexString()}`;
        g.fillRect(k * bw + off + 4, r * bh + 4, bw - 8, bh - 8);
        g.fillStyle = "rgba(255,240,220,0.18)";
        g.fillRect(k * bw + off + 6, r * bh + 5, bw - 12, 5);
      }
    }
  }, rep);
}

/** Blueprint drafting grid texture for X-Ray mechanism wall */
export function blueprintTex(): THREE.CanvasTexture {
  return cachedTex("blueprint_grid", 512, 512, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "#193e86");
    gr.addColorStop(1, "#265ab0");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(130,210,255,0.15)"; g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 32) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke();
    }
    g.strokeStyle = "rgba(160,232,255,0.32)"; g.lineWidth = 3;
    for (let i = 0; i <= 512; i += 128) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke();
    }
  }, [3, 2]);
}

/** Stratified painted rock-cliff texture */
export function rockStrataTex(base = "#6a7b9e", light = "#9db4d4", seed = 1): THREE.CanvasTexture {
  return cachedTex(`rock_${base}_${seed}`, 512, 512, (g, W, H) => {
    const R = rnd(seed * 61 + 11);
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const bc = new THREE.Color(base), lc = new THREE.Color(light);
    for (let y = 0; y < H; y += 26 + Math.floor(R() * 20)) {
      const col = bc.clone().lerp(lc, 0.15 + R() * 0.45);
      g.fillStyle = `#${col.getHexString()}`;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= W; x += 48) g.lineTo(x, y + (R() - 0.5) * 18);
      g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    }
  });
}

// ==================== HERO & ARCHITECTURAL PROPS ====================

/** Crystal painted pond ice block seated on origin bottom (y = 0..h) */
export function iceBlock(w = 0.68, h = 0.52, d = 0.58, seed = 1, glow = 0.16): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    map: iceTexture(seed),
    color: "#ffffff",
    roughness: 0.18,
    metalness: 0.06,
    emissive: new THREE.Color("#6ed8f8"),
    emissiveIntensity: glow,
  });
  const m = new THREE.Mesh(roundedBox(w, h, d, Math.min(0.045, Math.min(w, h, d) * 0.16)), mat);
  m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Emissive bold painted English signboard (always sharp & readable!) */
export function signBoard(text: string, opts: { w?: number; h?: number; bg?: string; fg?: string; border?: string; sub?: string } = {}): THREE.Group {
  const w = opts.w ?? 2.2, h = opts.h ?? 0.62, bg = opts.bg ?? "#1f355e", fg = opts.fg ?? "#fff5db", border = opts.border ?? "#f2b92e";
  const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round(1024 * (h / w));
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = border; g.lineWidth = 22; g.strokeRect(14, 14, c.width - 28, c.height - 28);
  g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 6; g.strokeRect(34, 34, c.width - 68, c.height - 68);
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
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.044;
  const back = new THREE.Mesh(roundedBox(w + 0.08, h + 0.08, 0.08, 0.02), paintedWood({ base: "#5e3c22", width: 0.16, len: 0, nails: false }));
  back.castShadow = true; back.receiveShadow = true;
  grp.add(back, face);
  return grp;
}

/** Multi-mullion paned window with wooden frame, shutters, sill, & warm glow */
export function shutterWindow(w = 0.92, h = 1.18, shutterCol = "#1f6f8a", glowCol = "#ffe8ad"): THREE.Group {
  const g = new THREE.Group(), A = new Builder();
  const mFrame = worldMat("#f7efe0", { shine: 0 });
  const mShut = worldMat(shutterCol, { shine: 0.04 });
  const mGlass = new THREE.MeshBasicMaterial({ color: glowCol, toneMapped: false });
  // Glow pane + mullions
  A.box(w, h, 0.06, mGlass, 0, 0, 0, 0);
  A.box(w + 0.14, 0.12, 0.18, mFrame, 0, h / 2 + 0.06, 0.04, 0.02); // lintel
  A.box(w + 0.22, 0.12, 0.24, mFrame, 0, -h / 2 - 0.06, 0.07, 0.02); // sill
  A.box(0.08, h + 0.08, 0.14, mFrame, -w / 2 - 0.03, 0, 0.03, 0.01);
  A.box(0.08, h + 0.08, 0.14, mFrame, w / 2 + 0.03, 0, 0.03, 0.01);
  // Cross mullions
  A.box(w, 0.055, 0.09, mFrame, 0, 0, 0.03, 0.005);
  A.box(0.055, h, 0.09, mFrame, 0, 0, 0.03, 0.005);
  // Louvered shutters left & right
  for (const s of [-1, 1]) {
    A.box(w * 0.42, h + 0.04, 0.07, mShut, s * (w / 2 + w * 0.25), 0, 0.05, 0.01);
    for (let k = -2; k <= 2; k++) A.box(w * 0.34, 0.035, 0.09, worldMat("#134254", { shine: 0 }), s * (w / 2 + w * 0.25), k * 0.18, 0.06, 0.005);
  }
  g.add(A.done(true)); return g;
}

/** Hanging wrought-iron scalloped harbor pennant bunting line between two 3D points */
export function buntingLine(a: [number, number, number], b: [number, number, number], sag = 0.5, cols = ["#e63c2e", "#f7c23a", "#1f8aa8", "#fff4dc"]): THREE.Group {
  const g = new THREE.Group();
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    pts.push(A.clone().lerp(B, t).add(new THREE.Vector3(0, -4 * sag * t * (1 - t), 0)));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.018, 6, false), worldMat("#3c2d26", { shine: 0 })));
  const flagGeo = new THREE.ConeGeometry(0.16, 0.34, 3);
  flagGeo.rotateX(Math.PI);
  for (let i = 1; i <= 10; i++) {
    const p = curve.getPoint(i / 11);
    const fm = new THREE.Mesh(flagGeo, worldMat(cols[i % cols.length], { shine: 0 }));
    fm.position.set(p.x, p.y - 0.18, p.z);
    fm.rotation.y = Math.atan2(B.z - A.z, B.x - A.x);
    g.add(fm);
  }
  return g;
}

/** Layered painted cumulus cloud cluster (adds depth & charm to every exterior sky!) */
export function cloudBank(x: number, y: number, z: number, scale = 1, tint = "#fffaf4"): THREE.Group {
  const g = new THREE.Group(), R = rnd(Math.round(Math.abs(x * 13 + z * 7)) + 17);
  const m = new THREE.MeshBasicMaterial({ color: tint, toneMapped: false, transparent: true, opacity: 0.92 });
  const mShade = new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(0.86).offsetHSL(0.05, 0.12, 0), toneMapped: false, transparent: true, opacity: 0.88 });
  for (const [cx, cy, cz, r] of [[-2.4, 0, 0, 1.5], [-0.9, 0.75, 0.2, 2.05], [1.1, 0.45, -0.1, 1.75], [2.7, -0.05, 0.1, 1.35]] as const) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r * scale * (0.94 + 0.12 * R()), 14, 10), m);
    p.scale.set(1.3, 0.78, 0.7); p.position.set(cx * scale, cy * scale, cz * scale);
    g.add(p);
  }
  // Soften cloud underside so it blends cleanly without hard pancake rim
  const base = new THREE.Mesh(new THREE.SphereGeometry(2.6 * scale, 14, 10), mShade);
  base.scale.set(1.38, 0.52, 0.72); base.position.set(0.15 * scale, -0.18 * scale, -0.18 * scale);
  g.add(base);
  g.position.set(x, y, z);
  return g;
}

/** Stratified painted coastal rock island / cliff headland with surf ring & optional palms */
export function distantIsland(w = 14, h = 6.5, seed = 3, withPalms = true, snow = false): THREE.Group {
  const g = new THREE.Group(), R = rnd(seed * 89 + 5);
  const mRock = worldMat("#ffffff", { shine: 0, map: rockStrataTex(snow ? "#5a729a" : "#6c5d7a", snow ? "#bfd5ee" : "#a88c82", seed) });
  const mTop = worldMat(snow ? "#eff7ff" : "#3a944a", { shine: 0 });
  const A = new Builder();
  // Stacked sculpted rocky strata ridges (no lone flat triangle!)
  A.cyl(w * 0.52, h * 0.55, mRock, 0, h * 0.25, 0, [0, 0.2, 0], 10, w * 0.36);
  A.cyl(w * 0.34, h * 0.48, mRock, -w * 0.14, h * 0.62, -0.3, [0, 0.5, 0.05], 9, w * 0.18);
  A.cyl(w * 0.25, h * 0.35, mRock, w * 0.2, h * 0.48, 0.4, [0, 0.1, -0.08], 8, w * 0.13);
  // Lush rounded green/snow crowns tucked snugly INSIDE rock ridge tops (no floating saucer!)
  A.cyl(w * 0.16, 0.52, mTop, -w * 0.14, h * 0.85, -0.3, [0, 0, 0], 12, w * 0.22);
  A.cyl(w * 0.11, 0.44, mTop, w * 0.2, h * 0.65, 0.4, [0, 0, 0], 10, w * 0.16);
  g.add(A.done(true));
  // White surf foam collar at waterline
  const surf = new THREE.Mesh(
    new THREE.RingGeometry(w * 0.48, w * 0.62, 24),
    new THREE.MeshBasicMaterial({ color: "#eaf8ff", transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  surf.rotation.x = -Math.PI / 2; surf.position.y = 0.08; g.add(surf);
  if (withPalms) {
    for (let i = 0; i < 3; i++) {
      const p = palmTree(3.2 + R() * 1.6, seed * 10 + i);
      p.position.set(-w * 0.18 + i * w * 0.16, h * (i === 2 ? 0.66 : 0.84), (R() - 0.5) * 1.2);
      g.add(p);
    }
  }
  return g;
}

/** Framed paneled wooden doorway with stone step, X-braces, iron hinges & brass handle */
export function framedDoor(w = 1.65, h = 2.25, col = "#8a532d"): THREE.Group {
  const g = new THREE.Group(), A = new Builder();
  const mFrame = worldMat("#ebe0cc", { shine: 0 });
  const mDoor = paintedWood({ base: col, width: 0.22, len: 0, grain: 0.9, nails: false });
  const mIron = paintedMetal("#3a4252", { rough: 0.38, metal: 0.35 });
  A.box(w, h, 0.14, mDoor, 0, h / 2, 0, 0.01);
  // X-brace timbers
  A.box(w * 0.92, 0.12, 0.19, worldMat("#633b1e", { shine: 0 }), 0, 0.22, 0.02, 0.01);
  A.box(w * 0.92, 0.12, 0.19, worldMat("#633b1e", { shine: 0 }), 0, h - 0.22, 0.02, 0.01);
  A.box(w * 1.05, 0.1, 0.18, worldMat("#522f17", { shine: 0 }), 0, h / 2, 0.02, 0.01, [0, 0, 0.68]);
  A.box(w * 1.05, 0.1, 0.18, worldMat("#522f17", { shine: 0 }), 0, h / 2, 0.02, 0.01, [0, 0, -0.68]);
  // Frame pilasters & lintel
  A.box(0.16, h + 0.16, 0.24, mFrame, -w / 2 - 0.07, h / 2 + 0.06, 0.04, 0.02);
  A.box(0.16, h + 0.16, 0.24, mFrame, w / 2 + 0.07, h / 2 + 0.06, 0.04, 0.02);
  A.box(w + 0.42, 0.22, 0.30, mFrame, 0, h + 0.15, 0.06, 0.02);
  // Iron hinges + brass handle
  for (const hy of [0.45, h - 0.45]) A.box(0.45, 0.07, 0.22, mIron, -w / 2 + 0.25, hy, 0.03, 0.01);
  A.ball(0.075, paintedMetal("#f2c144", { rough: 0.25, metal: 0.6 }), w / 2 - 0.26, h * 0.48, 0.14);
  g.add(A.done(true)); return g;
}

/** High-detail architectural storefront building (replaces flat rectangular boxes!) */
export function detailedStorefront(opts: {
  w: number; h: number; d: number; wallTex: THREE.Texture; trimCol?: string; roofCol?: string; shutterCol?: string; awningA: string; awningB: string; sign?: string;
}): THREE.Group {
  const g = new THREE.Group(), A = new Builder();
  const { w, h, d } = opts;
  const mTrim = worldMat(opts.trimCol ?? "#f2e7d3", { shine: 0 });
  const mWall = worldMat("#ffffff", { shine: 0, map: opts.wallTex });
  const mRoof = worldMat("#ffffff", { shine: 0.04, map: roofTileTex(opts.roofCol ?? "#b84532", "#692218") });
  // Stone plinth foundation + corner pilasters + cornice molding
  A.box(w + 0.24, 0.62, d + 0.24, worldMat("#758399", { shine: 0.04 }), 0, 0.31, 0, 0.02);
  A.box(w, h, d, mWall, 0, h / 2, 0, 0.03);
  for (const sx of [-1, 1]) A.box(0.26, h + 0.05, 0.26, mTrim, sx * (w / 2 - 0.08), h / 2, d / 2 - 0.06, 0.02);
  A.box(w + 0.48, 0.28, d + 0.44, mTrim, 0, h + 0.12, 0, 0.02);
  // Pitched shingle roof + chimney
  A.box(w + 0.6, 0.24, d * 0.72, mRoof, 0, h + 0.85, d * 0.26, 0.02, [0.46, 0, 0]);
  A.box(w + 0.6, 0.24, d * 0.72, mRoof, 0, h + 0.85, -d * 0.26, 0.02, [-0.46, 0, 0]);
  A.box(0.72, 1.35, 0.72, worldMat("#7e4d3c", { shine: 0 }), w * 0.28, h + 1.35, -0.2, 0.02);
  A.box(0.88, 0.16, 0.88, mTrim, w * 0.28, h + 2.05, -0.2, 0.02);
  g.add(A.done(true));

  // Upper shuttered paned windows
  const nx = Math.max(2, Math.floor(w / 1.9));
  for (let i = 0; i < nx; i++) {
    const wx = -w * 0.34 + (nx > 1 ? (i / (nx - 1)) * w * 0.68 : 0);
    const win = shutterWindow(0.82, 1.08, opts.shutterCol ?? "#1f6e8a");
    win.position.set(wx, h * 0.68, d / 2 + 0.04);
    g.add(win);
  }
  // Framed door
  const dr = framedDoor(1.22, 2.0, "#754424"); dr.position.set(0, 0, d / 2 + 0.02); g.add(dr);
  // Scalloped striped awning
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const ctx = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? opts.awningA : opts.awningB; ctx.fillRect(i * 64, 0, 64, 128); }
  const at = new THREE.CanvasTexture(c); at.colorSpace = THREE.SRGBColorSpace;
  const aw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.08, 1.35), worldMat("#ffffff", { shine: 0, map: at }));
  aw.position.set(0, 2.52, d / 2 + 0.66); aw.rotation.x = 0.3; aw.castShadow = true; g.add(aw);
  // Signboard if supplied
  if (opts.sign) {
    const sb = signBoard(opts.sign, { w: Math.min(w * 0.72, 2.8), h: 0.64, bg: "#1c2d4f", border: "#f5c242" });
    sb.position.set(0, h - 0.56, d / 2 + 0.14); g.add(sb);
  }
  return g;
}

/** High-detail Calcutta colonial riverside warehouse with arched colonnade pillars & dormer roof */
export function colonialWarehouse(opts: { w: number; h: number; d: number; wallCol: string; roofCol: string; shutterCol: string; awningA: string; awningB: string; sign?: string }): THREE.Group {
  const g = new THREE.Group(), A = new Builder();
  const { w, h, d } = opts;
  const mTrim = worldMat("#fff6e4", { shine: 0 });
  const mWall = worldMat("#ffffff", { shine: 0, map: plasterTex(opts.wallCol, Math.round(w * 7)) });
  const mRoof = worldMat("#ffffff", { shine: 0.04, map: roofTileTex(opts.roofCol, "#5c2618", [3, 2]) });
  // Plinth + main wall + veranda colonnade pillars + cornice + balustrade
  A.box(w + 0.4, 0.7, d + 1.2, worldMat("#9c9992", { shine: 0.04 }), 0, 0.35, 0.3, 0.02);
  A.box(w, h, d, mWall, 0, h / 2, 0, 0.03);
  // Veranda gallery overhang & 5 pillars
  A.box(w + 0.3, 0.22, 1.3, mTrim, 0, 2.75, d / 2 + 0.55, 0.02);
  for (let i = 0; i < 5; i++) {
    const px = -w * 0.44 + (i / 4) * w * 0.88;
    A.cyl(0.14, 2.5, mTrim, px, 1.45, d / 2 + 1.05, [0, 0, 0], 12);
    A.box(0.38, 0.18, 0.38, mTrim, px, 0.22, d / 2 + 1.05, 0.02);
  }
  // Upper parapet balustrade & pitched tiled roof
  A.box(w + 0.42, 0.28, d + 0.42, mTrim, 0, h + 0.14, 0, 0.02);
  for (let i = -3; i <= 3; i++) A.box(0.18, 0.42, 0.18, mTrim, i * (w / 7.5), h + 0.48, d / 2 + 0.1, 0.01);
  A.box(w + 0.5, 0.2, 0.14, mTrim, 0, h + 0.72, d / 2 + 0.1, 0.01);
  A.box(w + 0.6, 0.26, d * 0.72, mRoof, 0, h + 1.15, d * 0.24, 0.02, [0.42, 0, 0]);
  A.box(w + 0.6, 0.26, d * 0.72, mRoof, 0, h + 1.15, -d * 0.24, 0.02, [-0.42, 0, 0]);
  g.add(A.done(true));

  for (let i = 0; i < 3; i++) {
    const wx = -w * 0.32 + i * w * 0.32;
    const win = shutterWindow(0.84, 1.24, opts.shutterCol, "#9ad8ed");
    win.position.set(wx, h * 0.72, d / 2 + 0.05); g.add(win);
  }
  // Striped veranda awning
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const ctx = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? opts.awningA : opts.awningB; ctx.fillRect(i * 64, 0, 64, 128); }
  const at = new THREE.CanvasTexture(c); at.colorSpace = THREE.SRGBColorSpace;
  const aw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.08, 1.2), worldMat("#ffffff", { shine: 0, map: at }));
  aw.position.set(0, 2.75, d / 2 + 0.92); aw.rotation.x = 0.28; aw.castShadow = true; g.add(aw);

  if (opts.sign) {
    const sb = signBoard(opts.sign, { w: Math.min(w * 0.78, 3.2), h: 0.72, bg: "#0f5a6b", border: "#ffd452" });
    sb.position.set(0, h + 0.1, d / 2 + 0.36); g.add(sb);
  }
  return g;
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
  g.fillStyle = "#7ccce8"; g.beginPath(); g.ellipse(384, 650, 240, 58, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2b1b18"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#965d32"; g.fillRect(264, 560, 240, 76); g.strokeRect(264, 560, 240, 76);
  g.fillStyle = "#c7f2ff"; g.fillRect(310, 512, 148, 52); g.strokeRect(310, 512, 148, 52);
  g.fillStyle = "#6e5a4c";
  for (let col = 0; col < 3; col++) for (let row = 0; row < 5; row++) g.fillRect(62 + col * 224, 756 + row * 30, 196, 14);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const grp = new THREE.Group();
  const sheet = new THREE.Mesh(roundedBox(w, h, 0.024, 0.01), new THREE.MeshBasicMaterial({ color: "#cbbba0" }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
  face.position.set(0, 0, 0.014);
  grp.add(sheet, face);
  return grp;
}

/** Illustrated world route map insert: smooth coastlines, compass rose, lat/lon grid, crossing Equator TWICE! */
export function routeMapCard(w = 2.0, h = 1.32): THREE.Group {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 674;
  const g = c.getContext("2d")!;
  // Ocean depth gradient + parchment map border
  const og = g.createLinearGradient(0, 0, 0, 674);
  og.addColorStop(0, "#1c7eb8"); og.addColorStop(0.5, "#28a2cf"); og.addColorStop(1, "#186b9e");
  g.fillStyle = og; g.fillRect(0, 0, 1024, 674);
  // Subtle nautical latitude/longitude grid
  g.strokeStyle = "rgba(255,250,230,0.16)"; g.lineWidth = 2;
  for (let x = 80; x < 1024; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 674); g.stroke(); }
  for (let y = 70; y < 674; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  // Smooth multi-point painted continents
  const land = (pts: [number, number][]) => {
    g.fillStyle = "#8bc868"; g.strokeStyle = "#2b422a"; g.lineWidth = 5;
    g.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) g.moveTo(x, y);
      else { const [px, py] = pts[i - 1]; g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); }
    });
    g.closePath(); g.fill(); g.stroke();
    // Subtle sunlit inner rim
    g.strokeStyle = "rgba(240,255,200,0.4)"; g.lineWidth = 3; g.stroke();
  };
  land([[35, 70], [180, 42], [295, 65], [260, 165], [228, 225], [165, 290], [110, 260], [60, 180]]); // N. America
  land([[175, 315], [248, 305], [322, 370], [308, 470], [268, 560], [218, 610], [190, 520], [155, 420]]); // S. America
  land([[425, 118], [565, 110], [610, 155], [510, 195], [440, 180]]); // Europe
  land([[435, 210], [565, 200], [648, 285], [630, 390], [578, 520], [515, 530], [478, 430], [420, 325]]); // Africa
  land([[575, 95], [760, 62], [975, 82], [955, 245], [845, 285], [790, 355], [742, 265], [665, 235], [585, 175]]); // Eurasia + India!
  // Compass rose bottom-right
  g.save(); g.translate(920, 570);
  g.fillStyle = "rgba(255,245,210,0.9)"; g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2b1b18"; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    g.fillStyle = i === 0 ? "#d93a2b" : "#243b6b";
    g.beginPath(); g.moveTo(0, -38); g.lineTo(10, 0); g.lineTo(0, 8); g.lineTo(-10, 0); g.closePath(); g.fill();
  }
  g.restore();
  // Equator dashed line
  g.setLineDash([18, 12]); g.strokeStyle = "#ffe073"; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, 345); g.lineTo(1024, 345); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#fff8d6"; g.font = "900 28px Arial, sans-serif"; g.fillText("EQUATOR", 842, 328);
  // Route arc crossing Equator TWICE
  g.strokeStyle = "#e83c2c"; g.lineWidth = 11; g.lineCap = "round"; g.setLineDash([20, 14]);
  g.beginPath();
  g.moveTo(232, 168);
  g.bezierCurveTo(368, 255, 385, 558, 545, 588);
  g.bezierCurveTo(682, 608, 742, 425, 788, 270);
  g.stroke(); g.setLineDash([]);
  for (const [px, py, lbl, dx] of [[232, 168, "BOSTON", -68], [788, 270, "CALCUTTA", -85]] as const) {
    g.fillStyle = "#ffdf3a"; g.beginPath(); g.arc(px, py, 16, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#2b1b18"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#ffffff"; g.font = "900 32px Arial, sans-serif"; g.fillText(lbl, px + dx, py - 24);
  }
  for (const ex of [358, 748]) {
    g.fillStyle = "#ff5c38"; g.beginPath(); g.arc(ex, 345, 13, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 4; g.stroke();
  }
  g.fillStyle = "#1b2e52"; g.fillRect(20, 578, 438, 76);
  g.strokeStyle = "#f2b92e"; g.lineWidth = 6; g.strokeRect(20, 578, 438, 76);
  g.fillStyle = "#fff5d2"; g.font = "900 35px Arial, sans-serif";
  g.fillText("16,000 MI · 4 MONTHS", 42, 628);

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const grp = new THREE.Group();
  const frame = new THREE.Mesh(roundedBox(w + 0.12, h + 0.12, 0.06, 0.02), paintedWood({ base: "#6e4422", width: 0.14, len: 0, nails: false }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.036;
  grp.add(frame, face);
  return grp;
}

/** Sawdust golden mound: 100% solid multi-lobe SphereGeometry heap with fibrous wood-shaving texture + curled chips */
export function sawdustMound(r = 0.95, h = 0.56, seed = 3): THREE.Group {
  const g = new THREE.Group(), R = rnd(seed * 31 + 7);
  const mat = worldMat("#ffffff", { shine: 0, map: sawdustRichTex([2, 2]) });
  const mainGeo = new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const mound = new THREE.Mesh(mainGeo, mat);
  mound.scale.set(1.0, h / r, 0.92);
  mound.castShadow = true; mound.receiveShadow = true;
  g.add(mound);
  // Two smaller organic side lobes so the pile reads like a natural poured heap
  for (const [lx, lz, lr, lh] of [[-r * 0.48, r * 0.18, r * 0.52, h * 0.55], [r * 0.46, -r * 0.12, r * 0.46, h * 0.48]] as const) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(lr, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    lobe.position.set(lx, 0, lz); lobe.scale.set(1.0, lh / lr, 0.95);
    lobe.castShadow = true; lobe.receiveShadow = true; g.add(lobe);
  }
  const A = new Builder(), mChip = worldMat("#f7dc92", { shine: 0 });
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + R() * 0.3, rr = r * (0.76 + 0.38 * R());
    A.box(0.11 + 0.07 * R(), 0.025, 0.055, mChip, Math.cos(ang) * rr, 0.015, Math.sin(ang) * rr, 0.006, [R() * 0.4, R() * 3, R() * 0.4]);
  }
  g.add(A.done(false));
  return g;
}

/** Wooden crate with cross-brace framing (seated at y = 0..h) */
export function woodenCrate(w = 0.78, h = 0.68, d = 0.78, tint = "#c88f4c"): THREE.Group {
  const A = new Builder(), mP = paintedWood({ base: tint, width: 0.16, len: 0, grain: 1.0, nails: false });
  const mF = paintedWood({ base: "#935f2a", width: 0.2, len: 0, grain: 0.6, nails: false });
  A.box(w, h, d, mP, 0, h / 2, 0, 0.02);
  const t = 0.055;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.box(t, h + 0.02, t, mF, sx * (w / 2 - t * 0.35), h / 2, sz * (d / 2 - t * 0.35), 0.01);
  for (const sy of [0.06, h - 0.06]) {
    A.box(w + 0.02, 0.07, 0.04, mF, 0, sy, d / 2, 0.01);
    A.box(w + 0.02, 0.07, 0.04, mF, 0, sy, -d / 2, 0.01);
  }
  // Diagonal brace slat
  A.box(Math.hypot(w, h) * 0.85, 0.07, 0.04, mF, 0, h / 2, d / 2 + 0.01, 0.01, [0, 0, Math.atan2(h, w)]);
  return A.done(true);
}

/** Empty wooden dock bucket with iron hoops (origin = bottom centre) */
export function woodenBucket(h = 0.46, r = 0.22): THREE.Group {
  const A = new Builder();
  const mW = paintedWood({ base: "#bf8342", width: 0.09, len: 0, nails: false, grain: 1.1 });
  const mI = paintedMetal("#4b5362", { rough: 0.38, metal: 0.35 });
  A.cyl(r * 0.85, h, mW, 0, h / 2, 0, [0, 0, 0], 18, r);
  A.cyl(r * 0.90, 0.032, mI, 0, h * 0.22, 0, [0, 0, 0], 18, r * 0.91);
  A.cyl(r * 0.99, 0.032, mI, 0, h * 0.82, 0, [0, 0, 0], 18, r * 1.0);
  const g = A.done(true);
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
  // Coconuts tucked under crown
  const mCoco = worldMat("#6d4623", { shine: 0.05 });
  for (let c = 0; c < 3; c++) {
    const cm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mCoco);
    cm.position.set(Math.cos(c * 2.1) * 0.2, -0.15, Math.sin(c * 2.1) * 0.2);
    crown.add(cm);
  }
  const frondCols = ["#2c9c48", "#3cb854", "#24843d"];
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + R() * 0.25;
    const len = 2.0 + 0.5 * R();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(len * 0.45, 0.38, len, 0);
    shape.quadraticCurveTo(len * 0.45, -0.38, 0, 0);
    const fg = new THREE.ShapeGeometry(shape, 10);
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

/** Stylized painted branching winter pine with rich scalloped drooping boughs & snowdrifts */
export function winterPine(h = 5.4, seed = 2): THREE.Group {
  const g = new THREE.Group(), R = rnd(seed * 29 + 3);
  const A = new Builder();
  A.cyl(0.24, h * 0.46, paintedWood({ base: "#734828", width: 0.16, len: 0, nails: false }), 0, h * 0.23, 0, [0, 0, 0], 10, 0.12);
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), y = h * (0.24 + 0.62 * t), rad = (1.72 - 1.05 * t) * (0.94 + 0.12 * R());
    const th = 1.25 - 0.32 * t;
    const mGreen = worldMat(i % 2 === 0 ? "#1f6c52" : "#2c8664", { shine: 0 });
    const mSnow = worldMat("#f2f9ff", { shine: 0.10 });
    for (let b = 0; b < 9; b++) {
      const ang = (b / 9) * Math.PI * 2 + i * 0.38;
      A.box(rad * 0.96, th * 0.42, rad * 0.36, mGreen, Math.cos(ang) * rad * 0.42, y, Math.sin(ang) * rad * 0.42, 0.05, [0, -ang, -0.36]);
      A.box(rad * 0.84, 0.14, rad * 0.30, mSnow, Math.cos(ang) * rad * 0.44, y + th * 0.22, Math.sin(ang) * rad * 0.44, 0.05, [0, -ang, -0.36]);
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

/** Clean 3D thermal arrow (red-orange heat / cyan cold) */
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

/** Painted aged-brass & espresso wood thermometer instrument plaque (NO flat blue!). */
export function thermometerCard(h = 1.6): THREE.Group {
  const c = document.createElement("canvas"); c.width = 256; c.height = 512;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 256, 512);
  bg.addColorStop(0, "#382c24"); bg.addColorStop(1, "#241c17");
  g.fillStyle = bg; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = "#d9aa42"; g.lineWidth = 12; g.strokeRect(10, 10, 236, 492);
  g.strokeStyle = "rgba(255,232,170,0.28)"; g.lineWidth = 3; g.strokeRect(22, 22, 212, 468);
  g.fillStyle = "#f7eed8"; g.fillRect(72, 48, 54, 330); g.strokeStyle = "#2b1b18"; g.lineWidth = 8; g.strokeRect(72, 48, 54, 330);
  // Graduated tick marks
  g.fillStyle = "#3a2e26";
  for (let ty = 72; ty <= 352; ty += 28) g.fillRect(108, ty, 16, 4);
  g.fillStyle = "#e84a2d"; g.fillRect(82, 60, 34, 110);
  g.fillStyle = "#29cde8"; g.fillRect(82, 220, 34, 160);
  g.beginPath(); g.arc(99, 412, 50, 0, Math.PI * 2); g.fillStyle = "#29cde8"; g.fill(); g.stroke();
  g.fillStyle = "#ffca94"; g.font = "900 32px Arial"; g.textAlign = "left";
  g.fillText("95°F", 142, 110);
  g.fillStyle = "#8ff4ff";
  g.fillText("32°F", 142, 260);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const grp = new THREE.Group();
  const backing = new THREE.Mesh(roundedBox(h * 0.54, h + 0.08, 0.08, 0.02), paintedWood({ base: "#4d3524", width: 0.14, len: 0, nails: false }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.5, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.044;
  grp.add(backing, face);
  return grp;
}
