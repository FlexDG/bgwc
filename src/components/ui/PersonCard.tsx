import type { Person } from "@/lib/schemas";
import { Text } from "./Text";

type PersonCardProps = { person: Person; level: 2 | 3 };

/** Somebody named in the church's story, quoted from it. */
export function PersonCard({ person, level }: PersonCardProps) {
  const Name = `h${level}` as const;
  // A quote that starts mid-sentence says so.
  const lead = /^[a-z]/.test(person.excerpt) ? "\u2026" : "";
  return (
    <article className="grid content-start gap-2 border-t border-line pt-5">
      <Name className="type-subtitle">{person.name}</Name>
      <p className="font-medium text-accent">{person.role}</p>
      <Text>
        &ldquo;{lead}
        {person.excerpt}&rdquo;
      </Text>
      <Text size="small" muted>
        From our story
      </Text>
    </article>
  );
}
