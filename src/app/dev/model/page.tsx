import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModelViewer } from "@/features/gate-hero/ModelViewer";
import { PosterView } from "@/features/gate-hero/PosterView";

export const metadata: Metadata = { title: "Model", robots: { index: false } };

type ModelPageProps = { searchParams: Promise<{ poster?: string }> };

/** Development only: the model viewer, or with ?poster=wide or ?poster=tall the plain picture that render-posters.mjs saves. */
export default async function ModelPage({ searchParams }: ModelPageProps) {
  if (process.env.NODE_ENV === "production") notFound();
  const { poster } = await searchParams;
  return poster === undefined ? <ModelViewer /> : <PosterView kind={poster === "tall" ? "tall" : "wide"} />;
}
