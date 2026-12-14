// ice_ship · WORLD MANAGER: sea + 8 calibrated light presets + 8 sets (200 m apart) + siteLight helper.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { texBase, texturesReady } from "../../kit/materials";
import { ropeTime } from "../../kit/rope";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountIceLights, type PlaceKey, type IceLights } from "./lights_ice";
import { buildAllSets, PLACE_X, type IceSets } from "./sets";
import { PLACE_FLOOR_Y } from "./layout";

export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

export type IceWorld = ReturnType<typeof mountIceWorld>;

export const mountIceWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const root = new THREE.Group();
  const L: IceLights = mountIceLights(scene, gl);
  const sea = new Sea(root);
  const sets: IceSets = buildAllSets(root);

  // One character group per render, placed at current scene's world offset (PLACE_X[place])
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  root.add(chars);

  scene.add(root);

  return {
    root, L, sea, sets, chars,
    load: async () => {
      await L.load(staticFile);
      await texturesReady();
    },
    update: (
      F: number,
      place: PlaceKey,
      cam: THREE.PerspectiveCamera,
      anim: Parameters<IceSets["update"]>[6]
    ) => {
      const t = 1.2 + F / 30;
      scene.userData.camera = cam;
      const e = L.apply(place, cam);
      L.light.fit(cam, 28, 14);
      ropeTime.value = t;

      const showSea = place === "boston" || place === "tropic_demo" || place === "equator" || place === "calcutta";
      sea.mesh.visible = showSea;
      if (showSea) {
        // Keep sea cleanly BELOW dock piers so waves never clip through wooden planks (D1/D3 FIXED!)
        sea.mesh.position.y = place === "boston" || place === "tropic_demo" ? -0.95 : place === "calcutta" ? -0.35 : 0;
        const px = PLACE_X[place];
        const rx = place === "equator" ? px : place === "calcutta" ? px - 0.4 : px - 4.2;
        const rz = place === "equator" ? 0 : place === "calcutta" ? -2.1 : -4.6;
        sea.foam = [{ a: [rx - 6.5, rz], b: [rx + 6.5, rz], r: 2.0 }];
        sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      }
      sets.update(F, place, t, e.sun, e.sunCol, cam, anim);
      const fy = place === "equator" ? sets.seaShip.g.position.y + PLACE_FLOOR_Y.equator : PLACE_FLOOR_Y[place];
      chars.position.set(PLACE_X[place], fy, 0);
      chars.updateMatrixWorld(true);
      return e;
    },
    siteLight: (group: THREE.Object3D, place: PlaceKey, e: { character: { color: string; ambient: string }; night: number }) => {
      const lamps: Lamp[] = [];
      if (place === "prison") {
        for (const src of [sets.prisonLantern, sets.prisonLantern2]) {
          const lp = group.worldToLocal(src.getWorldPosition(new THREE.Vector3()));
          lamps.push({ pos: [lp.x, lp.y - 0.45, lp.z], color: "#ffb458", strength: 1.25, reach: 4.5 / D_SCALE });
        }
      } else if (place === "hold_build") {
        const lp = group.worldToLocal(sets.holdLantern.getWorldPosition(new THREE.Vector3()));
        lamps.push({ pos: [lp.x, lp.y - 0.45, lp.z], color: "#ffb458", strength: 0.9, reach: 4.5 / D_SCALE });
      }
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
