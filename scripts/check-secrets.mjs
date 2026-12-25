// npm run secrets: fails if source files or the browser bundle contain something that looks like a key.
// It prints the file and the kind of match, never the match itself.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const patterns = {
  "private key": /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  "Supabase service role": /service_role["'\s:=]+[\w.-]{20,}|sb_secret_[\w-]{10,}/,
  "live payment key": /\b[sr]k_live_\w{10,}/,
  "bearer token": /\bBearer\s+[\w.~+/-]{30,}/i,
  "JSON web token": /\beyJ[\w-]{15,}\.eyJ[\w-]{15,}\.[\w-]{15,}/,
  "cloud or API key": /\bAKIA[0-9A-Z]{16}\b|\bAIza[\w-]{35}\b|\bgh[pousr]_\w{36,}\b|\bxox[abprs]-[\w-]{10,}/,
  "assigned secret": /\b(?:secret|password|passwd|api_?key|access_?token)\b["']?\s*[:=]\s*["'][^"'\s]{16,}["']/i,
};

const skipped = new Set(["node_modules", ".next", ".git", "church_images", "assets-source", "coverage", "playwright-report", "test-results", ".lighthouse"]);
const text = /\.(?:[cm]?[jt]sx?|json|md|css|html|svg|txt|ya?ml|toml|webmanifest|map)$|(?:^|[\\/])\.(?:env\.example|gitignore|nvmrc|npmrc)$/;

async function* files(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      if (!skipped.has(entry.name)) yield* files(full);
    } else if (text.test(full)) yield full;
  }
}

const targets = ["."];
try {
  await readdir(".next/static");
  targets.push(".next/static");
} catch {
  console.log("No build output yet, so only source files were checked.");
}

let count = 0;
const found = [];
for (const target of targets) {
  for await (const file of files(target)) {
    if (file === "package-lock.json" || file === path.join("scripts", "check-secrets.mjs")) continue;
    count += 1;
    const content = await readFile(file, "utf8");
    for (const [kind, pattern] of Object.entries(patterns)) if (pattern.test(content)) found.push(`${file}: ${kind}`);
  }
}

if (found.length) {
  console.error(`Possible secrets found:\n  ${found.join("\n  ")}`);
  process.exit(1);
}
console.log(`No secrets in ${count} files.`);
