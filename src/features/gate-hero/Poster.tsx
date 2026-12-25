import { getImageProps } from "next/image";
import tall from "../../../public/images/hero/evening-tall.jpg";
import wide from "../../../public/images/hero/evening-wide.jpg";
import previews from "./previews.json";
import { buildingAspect, posters, type PosterKind } from "./posters";

/** One transparent pixel. */
const nothing = "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=";
// Imported, so that a new picture gets a new address. Otherwise visitors would see the old one from a cache for hours.
const files = { wide, tall };

const percent = (value: number) => `${value * 100}%`;

/**
 * Place and preview. The preview is a few pixels that come with the page, so that the evening is there before the
 * picture is.
 */
function pictureStyle(kind: PosterKind) {
  const { left, right, top, bottom } = posters[kind].margin;
  return { left: percent(-left), top: percent(-top), width: percent(1 + left + right), height: percent(1 + top + bottom), backgroundImage: `url(${previews[kind]})`, backgroundSize: "100% 100%" };
}

/** `sizes` counts the margins, because the picture is much larger than the building in it. */
const sources = (kind: PosterKind, sizes: string) =>
  getImageProps({ src: files[kind], alt: "", fill: true, sizes, loading: "eager", fetchPriority: "high" }).props;

/** The evening street around the frame it stands in. Its building lies exactly where the live one will be drawn. */
export function Poster() {
  const [landscape, portrait] = [sources("wide", "150vw"), sources("tall", "180vw")];
  return (
    <div className="absolute inset-0 grid [container-type:size] place-items-center transition-[opacity,visibility] duration-(--dur-base) scene-ready:invisible scene-ready:opacity-0">
      {/* Each picture swaps itself for `nothing` on screens that show the other one, so only one is downloaded. */}
      {/* As large as the building fits into the frame: the same sum as fitLens. */}
      <div className="relative" style={{ width: `min(100cqw, 100cqh * ${buildingAspect})`, aspectRatio: buildingAspect }}>
        <div className="absolute portrait:hidden lg:portrait:block" style={pictureStyle("wide")}>
          <picture>
            <source media="(orientation: portrait) and (max-width: 63.99rem)" srcSet={nothing} />
            <img {...landscape} alt="" />
          </picture>
        </div>
        <div className="absolute lg:hidden landscape:hidden" style={pictureStyle("tall")}>
          <picture>
            <source media="(orientation: landscape), (min-width: 64rem)" srcSet={nothing} />
            <img {...portrait} alt="" />
          </picture>
        </div>
      </div>
    </div>
  );
}
