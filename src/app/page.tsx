import type { Metadata } from "next";
import { ComingSoon } from "@/features/coming-soon/ComingSoon";
import { GalleryStrip } from "@/features/gallery-strip/GalleryStrip";
import { GateHero } from "@/features/gate-hero/GateHero";
import { Slogan } from "@/features/slogan/Slogan";
import { Story } from "@/features/story/Story";
import { Testimonies } from "@/features/testimonies/Testimonies";
import { YearlyVision } from "@/features/vision/YearlyVision";
import { Closing } from "@/features/visit/Closing";
import { VisitUs } from "@/features/visit/VisitUs";
import { JoinUs } from "@/features/welcome/JoinUs";
import { MinistryCards } from "@/features/welcome/MinistryCards";
import { Statement } from "@/features/welcome/Statement";
import { TheWord } from "@/features/word/TheWord";
import { getCopy } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return pageMetadata({ description: copy.heroBody, path: "/" });
}

export default function HomePage() {
  return (
    <>
      <GateHero />
      <Statement />
      <JoinUs />
      <MinistryCards />
      <Slogan />
      <Story />
      <ComingSoon />
      <YearlyVision />
      <TheWord />
      <GalleryStrip />
      <Testimonies />
      <VisitUs />
      <Closing />
    </>
  );
}
