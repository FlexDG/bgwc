import { storySteps } from "@/content/home";
import { story, timeline } from "@/content/story";
import { testimonies } from "@/content/testimonies";
import { visions } from "@/content/visions";
import {
  storySchema,
  storyStepsSchema,
  testimoniesSchema,
  timelineSchema,
  visionsSchema,
  type Story,
  type StoryStep,
  type Testimony,
  type TimelineEntry,
  type Vision,
} from "@/lib/schemas";
import { getPhoto } from "./media";

export async function getStory(): Promise<Story> {
  return storySchema.parse(story);
}

export async function getTimeline(): Promise<TimelineEntry[]> {
  return timelineSchema.parse(timeline);
}

export async function getStorySteps(): Promise<StoryStep[]> {
  const steps = storyStepsSchema.parse(storySteps);
  return Promise.all(steps.map(async (step) => ({ ...step, photo: step.photo ? await getPhoto(step.photo) : null })));
}

/** Oldest first. */
export async function getVisions(): Promise<Vision[]> {
  return visionsSchema.parse(visions).toSorted((a, b) => a.year - b.year);
}

export async function getTestimonies(): Promise<Testimony[]> {
  return testimoniesSchema.parse(testimonies);
}
