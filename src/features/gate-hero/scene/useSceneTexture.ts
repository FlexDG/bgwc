import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { ImageBitmapLoader, SRGBColorSpace, Texture, type Wrapping } from "three";
import { pictureUrl, type ScenePicture } from "./pictures";

/** Decoded off the main thread, so a phone does not stall. Such images cannot be flipped: v = 0 is the top row. */
export function useSceneTexture(name: ScenePicture, small: boolean, wrap?: Wrapping): Texture {
  const image = useLoader(ImageBitmapLoader, pictureUrl(name, small));
  const texture = useMemo(() => {
    const made = new Texture(image);
    made.flipY = false;
    made.colorSpace = SRGBColorSpace;
    made.anisotropy = 4;
    if (wrap) made.wrapS = made.wrapT = wrap;
    made.needsUpdate = true;
    return made;
  }, [image, wrap]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
