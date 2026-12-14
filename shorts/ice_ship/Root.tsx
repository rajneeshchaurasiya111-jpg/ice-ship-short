import React from "react";
import { Composition } from "remotion";
import { IceShip } from "./IceShip";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="IceShip" component={IceShip} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: true }} />
    <Composition id="IceShipNoCaptions" component={IceShip} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: false }} />
    <Composition id="IceShipSkeleton" component={IceShip} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: true, captions: true }} />
  </>
);
