import { z } from "zod";

const text = z.string().trim().min(1);
const https = z.url({ protocol: /^https$/ });

export const siteSchema = z.strictObject({
  name: text,
  shortName: text,
  slogan: text,
  sloganWords: z.array(text).length(3),
  address: z.strictObject({ line1: text, line2: text, city: text, region: text, postalCode: text, area: text }),
  facebook: https,
  messenger: https,
  instagram: https.optional(),
  email: z.email().optional(),
  phone: z.string().regex(/^\+?[\d\s()-]{7,20}$/).optional(),
});

export const navSchema = z.array(z.strictObject({ href: z.string().regex(/^\/[a-z-]+$/), label: text })).min(1);

export const servicesSchema = z
  .array(
    z.strictObject({
      id: text,
      name: text,
      time: z.string().regex(/^\d{1,2}:\d{2} (AM|PM)$/),
      start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    }),
  )
  .min(1);

export const storySchema = z.strictObject({
  title: text,
  paragraphs: z.array(text).min(1),
  whoWeAreFrom: z.int().nonnegative(),
});

export const timelineSchema = z.array(z.strictObject({ when: text, what: text })).min(1);

export const songsSchema = z
  .array(z.strictObject({ title: text, src: z.string().regex(/^\/audio\/[\w.-]+$/).optional() }))
  .min(1);

export const visionsSchema = z
  .array(z.strictObject({ year: z.int().min(2014), theme: text, verse: text, reference: text }))
  .min(1);

export const peopleSchema = z.array(z.strictObject({ id: text, name: text, role: text, excerpt: text }));

export const testimoniesSchema = z.array(z.strictObject({ quote: text, name: text }));

const percent = z.number().min(0).max(100);

export const mediaSchema = z.record(
  z.string(),
  z.strictObject({
    width: z.int().positive(),
    height: z.int().positive(),
    alt: text,
    focal: z.tuple([percent, percent]),
    group: text.optional(),
    publish: z.boolean(),
  }),
);

export const ministriesSchema = z.array(
  z.strictObject({ id: text, name: text, description: text, draft: z.boolean(), photo: text, standIn: text.optional() }),
);

export const storyStepsSchema = z.array(
  z.strictObject({ marker: text, title: text, text, photo: text.optional() }),
);

export const photoStripSchema = z.strictObject({ top: z.array(text), bottom: z.array(text) });

export type Site = z.infer<typeof siteSchema>;
export type NavItem = z.infer<typeof navSchema>[number];
export type Service = z.infer<typeof servicesSchema>[number];
export type Story = z.infer<typeof storySchema>;
export type TimelineEntry = z.infer<typeof timelineSchema>[number];
export type Song = z.infer<typeof songsSchema>[number];
export type Vision = z.infer<typeof visionsSchema>[number];
export type Person = z.infer<typeof peopleSchema>[number];
export type Testimony = z.infer<typeof testimoniesSchema>[number];

/** A photo that is cleared for the site, with everything a component needs to draw it. */
export type Photo = { key: string; src: string; width: number; height: number; alt: string; focal: [number, number] };
export type PhotoGroup = { name: string; photos: Photo[] };
export type Ministry = Omit<z.infer<typeof ministriesSchema>[number], "photo" | "standIn"> & { photo: Photo | null };
export type StoryStep = Omit<z.infer<typeof storyStepsSchema>[number], "photo"> & { photo: Photo | null };
