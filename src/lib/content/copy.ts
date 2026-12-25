import { copy } from "@/content/copy";

export type CopyKey = keyof typeof copy;

/** Interface text. The draft markers stay in the content file. */
export async function getCopy(): Promise<Record<CopyKey, string>> {
  const entries = Object.entries(copy).map(([key, { text }]) => {
    if (!text.trim()) throw new Error(`copy.${key} is empty`);
    return [key, text];
  });
  return Object.fromEntries(entries);
}
