// Pirate ship example · small world props: flat-colour materials, a hanging lantern and the ship's own flag drawing.
// Simple shapes with flat colours; grip at the origin (the lantern hangs towards −y from its ring).
import * as THREE from "three";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
const BARREL = { at: [2.35, -1.25] as [number, number], height: 0.9 };
const barrelRadius = (y: number, H = BARREL.height) => { const u = Math.min(0.5, Math.max(-0.5, y / H - 0.5)), R = H * 0.34; return R * (1 - 0.56 * u * u); };
const barrelLid = (H = BARREL.height) => H - 0.015;
const barrelLidRadius = (H = BARREL.height) => barrelRadius(H, H) * 0.85;

const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** cached flat world material (double-sided); shine 0 = matte, 1 = polished */
export const mt = (c: string, shine = 0, o: { trans?: number; map?: THREE.Texture } = {}) => {
  const k = `${c}|${shine}|${o.trans ?? 1}|${o.map?.uuid ?? ""}`; let m = MATS.get(k);
  if (!m) { m = worldMat(c, { shine, map: o.map ?? null }); m.side = THREE.DoubleSide; if (o.trans !== undefined && o.trans < 1) { m.transparent = true; m.opacity = o.trans; m.depthWrite = false; } MATS.set(k, m); }
  return m; };
export const COL = { wood: "#9a6a3e", woodDark: "#6e4526", woodLight: "#c49a62", iron: "#5c6068", ironLight: "#9aa0a8", brass: "#d9a93e", gold: "#e8b63a", lead: "#4a4c54" };

const msh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); return m; };
const group = (...children: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...children); return g; };
const shadowed = <T extends THREE.Object3D>(g: T) => { g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const cyl = (r0: number, r1: number, h: number, n = 16, open = false) => new THREE.CylinderGeometry(r0, r1, h, n, 1, open);
const torus = (R: number, r: number, n = 24) => new THREE.TorusGeometry(R, r, 8, n);

/** LANTERN: hangs from its ring (origin) downwards; `light(k)` turns the glass off or on (0-1). `withLight` adds an amber point light (costly: one per lantern) */
export type Lantern = THREE.Group & { light: (k: number) => void };
export const lantern = (withLight = false): Lantern => { const H = mt(COL.iron, 0.6), flame = new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: new THREE.Color("#ff9a2a"), emissiveIntensity: 2.2, roughness: 0.6 });
  const bars = [0, 1, 2, 3].map((i) => msh(cyl(0.005, 0.005, 0.2, 6), H, [0.062 * Math.cos(i * Math.PI / 2 + 0.78), -0.245, 0.062 * Math.sin(i * Math.PI / 2 + 0.78)]));
  const g = shadowed(group(msh(cyl(0.07, 0.085, 0.03, 12), H, [0, -0.36, 0]), msh(cyl(0.03, 0.08, 0.06, 12), H, [0, -0.115, 0]), msh(torus(0.045, 0.006), H, [0, -0.04, 0]), ...bars)) as Lantern;
  g.add(msh(cyl(0.058, 0.058, 0.2, 12), flame, [0, -0.245, 0]));   // the glass casts no shadow
  const pl = withLight ? new THREE.PointLight("#ffb050", 1.2, 4, 2) : null; if (pl) { pl.position.y = -0.245; g.add(pl); }
  g.light = (k: number) => { flame.emissiveIntensity = 2.2 * k; flame.color.set(k > 0.05 ? "#ffd27a" : "#5a544a"); if (pl) pl.intensity = 1.2 * k; }; return g; };

/** DECK BARREL standing on its base (origin = centre of the base): bulging staves with grain, four iron hoops and a plank lid.
 *  The shape is layout.ts `barrelRadius`, the same function the contact checker measures against. */
export const deckBarrel = (H = BARREL.height, tint = "#cc8c40") => {
  const g = new THREE.Group(), prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const y = (i / 16) * H; prof.push(new THREE.Vector2(barrelRadius(y, H), y)); }
  const geo = new THREE.LatheGeometry(prof, 40), uv = geo.attributes.uv, R = barrelRadius(H / 2, H);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 2 * Math.PI * R) / 0.9, (uv.getY(i) * H) / 0.9);
  const staves = paintedWood({ base: tint, metres: 0.9, box: false, width: 0.1, len: 0, nails: false, grain: 1.5, edge: 0.2, seamWidth: 0.011, variation: 0.11 });
  g.add(msh(geo, staves));
  const hoopM = paintedMetal("#465060", { rough: 0.36, metal: 0.3 });
  for (const u of [0.08, 0.25, 0.75, 0.92]) { const y0 = u * H - 0.027, y1 = u * H + 0.027;
    g.add(msh(new THREE.CylinderGeometry(barrelRadius(y1, H) + 0.008, barrelRadius(y0, H) + 0.008, 0.054, 40, 1, true), hoopM, [0, u * H, 0])); }
  const lidM = paintedWood({ base: "#b87c3c", metres: 0.6, box: false, width: 0.1, len: 0, nails: false, grain: 1.2 });
  g.add(msh(new THREE.CylinderGeometry(barrelLidRadius(H), barrelLidRadius(H), 0.02, 28), lidM, [0, barrelLid(H) - 0.01, 0]));
  return shadowed(g);
};

/** Authentic 1833 Boston merchant brig pennant flag (navy/cream/crimson stripes + gold compass star — NO pirate skull!). */
export const paintFlag = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.save();
  g.scale(W / 512, H / 340);
  // Crisp crimson & cream maritime merchant stripes
  const stripes = 7, sh = 340 / stripes;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 === 0 ? "#b82e2e" : "#f6eed8";
    g.fillRect(0, i * sh, 512, sh + 1);
  }
  // Navy blue canton
  g.fillStyle = "#193564";
  g.fillRect(0, 0, 224, sh * 4);
  // Gold embroidered border trim & 8-point mariner star
  g.strokeStyle = "#f2c144"; g.lineWidth = 6;
  g.strokeRect(6, 6, 500, 328);
  g.save(); g.translate(112, sh * 2);
  g.fillStyle = "#ffdf6e";
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 58 : 22;
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath(); g.fill();
  g.strokeStyle = "#193564"; g.lineWidth = 3; g.stroke();
  g.restore();
  g.restore();
};
