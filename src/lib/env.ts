import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .url({ protocol: /^https?$/, error: "must be a full address such as https://example.com" })
    .transform((url) => url.replace(/\/$/, "")),
});

const parsed = envSchema.safeParse({ NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL });

if (!parsed.success) {
  // Names and reasons only. Values never reach the log.
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Environment is not set up. Copy .env.example to .env.local and fill in:\n${problems.join("\n")}`);
}

export const env = parsed.data;
