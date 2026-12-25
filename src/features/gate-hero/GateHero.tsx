import { ButtonLink } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Heading";
import { Text } from "@/components/ui/Text";
import { getCopy, getPhoto, getServices, getSite, getSongs } from "@/lib/content";
import { GateFront } from "./GateFront";
import { GateStage } from "./GateStage";
import { HeroCards } from "./HeroCards";
import { Poster } from "./Poster";
import { View3dButton } from "./View3dButton";

/** All text of the opening, rendered on the server. GateStage only adds the movement. */
export async function GateHero() {
  const [copy, services, songs, site, band, exterior] = await Promise.all([
    getCopy(),
    getServices(),
    getSongs(),
    getSite(),
    getPhoto("band-singing"),
    getPhoto("church-exterior"),
  ]);

  return (
    <GateStage>
      <div
        data-layer="a"
        className="wrap relative grid h-svh min-h-[34rem] max-w-none grid-rows-[auto_minmax(6rem,1fr)_auto] gap-4 overflow-clip pt-[calc(var(--header)+0.5rem)] pb-5 lg:grid-cols-[minmax(20rem,0.42fr)_1fr] lg:grid-rows-[1fr_auto] lg:gap-x-10 live:absolute live:inset-x-0 live:top-0"
      >
        <div className="relative z-content grid gap-3 low:max-w-1/2 lg:content-center lg:gap-6">
          <div className="overflow-clip pb-1">
            <Heading level={1} size="display" data-title className="max-lg:max-w-[14ch]">
              {copy.heroTitle}
            </Heading>
          </div>
          <div className="overflow-clip pb-1">
            <div data-body className="grid justify-items-start gap-4 lg:gap-6">
              <Text className="max-w-[44ch] lg:text-lead lg:leading-snug">
                {copy.heroBody}
              </Text>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/visit">{copy.heroCta}</ButtonLink>
                <View3dButton label={copy.heroIn3d} />
              </div>
            </div>
          </div>
        </div>
        <div data-frame="a" className="relative low:absolute low:top-(--header) low:right-(--gutter) low:h-[calc(100svh-var(--header)-1rem)] low:w-[46%] lg:mt-2">
          <Poster />
        </div>
        <div className="relative z-content min-w-0 max-lg:row-start-3 lg:col-span-2 xl:col-span-1 xl:col-start-2">
          <HeroCards sundayTitle={copy.thisSunday} services={services} songs={songs} songsLabel={copy.heroMusic} soonTitle={copy.soonTitle} band={band} />
        </div>
      </div>
      <GateFront wordmark={copy.frontWordmark} sub={copy.frontSub} services={services} site={site} photo={exterior} />
    </GateStage>
  );
}
