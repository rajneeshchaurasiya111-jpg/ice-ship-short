// ice_ship · REMOTION COMPOSITION: 64.03 s (1921 f @ 30 fps, 1080x1920), 2D card characters inside 8 painted 3D sets.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountIceWorld } from "./world";
import { activeCast } from "./acting";
import { animAt, camLocal, CAPTION_CARDS, HEIGHT, PLACE_X, shotAt, WIDTH } from "./layout";

export type IceShipProps = {
  skeleton?: boolean;
  /** false = no captions (required for checkers/flaw_scan.py!) */
  captions?: boolean;
};

const FONT_CSS = `
@font-face {
  font-family: 'MontserratShort';
  src: url('${staticFile("fonts/Montserrat-ExtraBold.ttf")}') format('truetype');
  font-weight: 800;
  font-style: normal;
  font-display: block;
}
`;

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = Math.floor(useCurrentFrame());
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountIceWorld(scene, gl), [scene, gl]);

  const [handle] = useState(() => delayRender("ice_ship skies, textures and font"));
  useEffect(() => {
    (async () => {
      try {
        await Promise.all([
          W.load(),
          document.fonts ? document.fonts.ready : Promise.resolve(),
        ]);
      } catch (e) {
        console.error(e);
      }
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    })();
  }, [W, handle, advance]);

  const sh = shotAt(F);
  const offX = PLACE_X[sh.place];
  const s = camLocal(F);
  const cp = new THREE.Vector3(s.pos[0] + offX, s.pos[1], s.pos[2]);
  const tp = new THREE.Vector3(s.target[0] + offX, s.target[1], s.target[2]);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));

  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 2500;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const e = W.update(F, sh.place, cam, animAt(F));
  const camD = W.chars.worldToLocal(cam.position.clone());
  const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow,
    shadowStrength: e.character.shadowStrength,
    shadowLength: e.character.shadowLength,
  };

  useLayoutEffect(() => {
    const cast = activeCast(F);
    const gs = cast.map((c) => {
      const g = buildCharacter(c.pose, c.style, env);
      if (skeleton) addSkeletonOverlay(g);
      return g;
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, sh.place, e);
    invalidate();
    return () => {
      gs.forEach((g) => {
        W.chars.remove(g);
        disposeCharacter(g);
      });
    };
  });

  return null;
};

/** Hard-cut white bold single-word captions centred at y = 1344 (70% height), black outline, NO color/animation (sound_and_subtitles.md §5). */
const Captions: React.FC = () => {
  const F = Math.floor(useCurrentFrame());
  let active = CAPTION_CARDS[0];
  let found = false;
  for (let i = 0; i < CAPTION_CARDS.length; i++) {
    const c = CAPTION_CARDS[i];
    const nextA = i + 1 < CAPTION_CARDS.length ? CAPTION_CARDS[i + 1].a : 1921;
    if (F >= c.a && F < nextA) { active = c; found = true; break; }
  }
  if (!found && F > 1912) return null;
  if (!found) active = CAPTION_CARDS[0];

  return (
    <div
      style={{
        position: "absolute",
        top: 1344,
        left: 0,
        width: WIDTH,
        transform: "translateY(-50%)",
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: "'MontserratShort', 'Arial Black', Arial, sans-serif",
          fontSize: 88,
          fontWeight: 800,
          color: "#ffffff",
          WebkitTextStroke: "12px #1a1010",
          paintOrder: "stroke fill",
          lineHeight: 1.05,
          letterSpacing: "0.01em",
          textAlign: "center",
          maxWidth: 940,
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

export const IceShip: React.FC<IceShipProps> = ({ skeleton, captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#bfe0f8" }}>
    <style>{FONT_CSS}</style>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 87.7, near: 0.05, far: 2500 }}
    >
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    {/* Gentle edge vignette (corner/centre ~0.95, look_and_light.md §4) */}
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 84% 76% at 50% 48%, rgba(0,0,0,0) 68%, rgba(28,22,40,0.14) 100%)",
        pointerEvents: "none",
      }}
    />
    {captions && <Captions />}
  </AbsoluteFill>
);
