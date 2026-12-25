import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { getSite } from "@/lib/content";
import { SloganStage } from "./SloganStage";

/** Zigzag on a phone. On wide screens the second word moves up beside the first, and the third stands lower right. */
const places = [
  "col-start-1 row-start-1 self-start justify-self-start",
  "self-end lg:col-start-1 lg:row-start-1 lg:justify-self-end",
  "self-start lg:col-start-1 lg:row-start-3 lg:ml-[44%] lg:self-end",
];

/**
 * What it is all for, between what people do here (the cards) and how it began (the story). The whole slogan stands in
 * the middle and its last words are spread over the screen. Screen readers get it once, in one piece.
 */
export async function Slogan() {
  const { slogan, sloganWords } = await getSite();
  const [first, ...rest] = sloganWords.map((word, index) => (
    <span key={word} data-word className={cn("type-wordmark relative flex text-slogan", places[index])}>
      {[...word].map((letter, position) => (
        <span key={position} data-letter>
          {letter}
        </span>
      ))}
    </span>
  ));

  return (
    <Section id="slogan" theme="gold" space="none" className="motion-safe:min-h-[190svh] motion-safe:bg-paper">
      <p className="sr-only">{slogan}</p>
      <SloganStage className="sticky top-0 grid min-h-svh grid-rows-[1fr_auto_1fr] gap-y-6 overflow-x-clip px-(--gutter) py-[calc(var(--header)+2.5rem)]">
        <span data-light className="absolute inset-0 bg-gold" />
        {first}
        <span className="type-subtitle relative col-start-1 row-start-2 max-w-[22rem] justify-self-center text-center">
          {slogan.split(/(?<=\.) /).map((sentence) => (
            <span key={sentence} className="block text-balance">
              {sentence.split(" ").map((word, index) => (
                <span key={index}>
                  <span data-step className="inline-block">
                    {word}
                  </span>{" "}
                </span>
              ))}
            </span>
          ))}
        </span>
        <span className="col-start-1 row-start-3 flex flex-col justify-between gap-6 pt-6 lg:contents">{rest}</span>
      </SloganStage>
    </Section>
  );
}
