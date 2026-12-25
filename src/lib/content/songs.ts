import { songs } from "@/content/songs";
import { songsSchema, type Song } from "@/lib/schemas";

export async function getSongs(): Promise<Song[]> {
  return songsSchema.parse(songs); // later: a database query with the same return type
}
