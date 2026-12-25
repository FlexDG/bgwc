import { cn } from "@/lib/cn";
import type { Vision } from "@/lib/schemas";

// Flat token colors, oldest to newest. The newest year always lands on gold.
const colors = ["bg-paper", "bg-stone", "bg-sand", "bg-gold"];

type VisionCardProps = { vision: Vision; /** 0 is the newest. */ age: number; className?: string };

export function VisionCard({ vision, age, className }: VisionCardProps) {
  const color = colors[colors.length - 1 - (age % colors.length)];
  return (
    <article className={cn("grid content-between gap-8 rounded-card p-6 text-night sm:p-10", color, className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <p className="type-wordmark times">{vision.year}</p>
        <h3 className="type-display">{vision.theme}</h3>
      </div>
      <blockquote className="grid max-w-[52ch] gap-2">
        <p className="text-lead leading-snug text-pretty">{vision.verse}</p>
        <footer className="font-medium">{vision.reference}</footer>
      </blockquote>
    </article>
  );
}
