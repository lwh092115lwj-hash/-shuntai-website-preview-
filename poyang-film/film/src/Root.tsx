import { Composition } from "remotion";
import { Film } from "./Film";
import { FPS, H, W } from "./lib";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Poyang"
      component={Film}
      durationInFrames={120 * FPS}
      fps={FPS}
      width={W}
      height={H}
    />
  );
};
