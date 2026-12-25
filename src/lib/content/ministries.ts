import { ministries } from "@/content/ministries";
import { ministriesSchema, type Ministry } from "@/lib/schemas";
import { getPhoto } from "./media";

export async function getMinistries(): Promise<Ministry[]> {
  const list = ministriesSchema.parse(ministries);
  return Promise.all(
    list.map(async ({ photo, standIn, ...ministry }) => ({ ...ministry, photo: await getPhoto(photo, standIn) })),
  );
}
