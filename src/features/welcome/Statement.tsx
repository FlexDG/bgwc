import { TextFill } from "@/components/motion/TextFill";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { getCopy } from "@/lib/content";
import { slots } from "./slots";

/**
 * The bright room behind the gate. It holds still while the visitor scrolls the sentence full, letter by letter;
 * `data-track` is the stretch of scrolling that takes. On wide screens it keeps five places free around the text. The
 * photos in them belong to the ministry cards further down and only visit here (PhotoFlight).
 */
export async function Statement() {
  const copy = await getCopy();

  return (
    <Section id="statement" theme="paper" space="none" data-track className="motion-safe:h-[210svh] lg:motion-safe:h-[250svh]">
      <div data-room className="sticky top-0 flex min-h-svh items-center overflow-x-clip pt-[calc(var(--header)+1rem)] pb-6 lg:motion-safe:pt-[calc(var(--header)+9rem)] lg:motion-safe:pb-44">
        <div className="relative w-full px-(--gutter)">
          {slots.map(({ className }, index) => (
            <div key={index} data-slot aria-hidden="true" className={cn("invisible absolute max-lg:hidden motion-reduce:hidden", className)} />
          ))}
          <TextFill className="type-display lg:mx-auto lg:w-[58vw] lg:text-statement lg:leading-[1.05]">{copy.statement}</TextFill>
        </div>
      </div>
    </Section>
  );
}
