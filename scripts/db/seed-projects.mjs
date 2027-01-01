/**
 * Loads content/projects.json into `portfolio_projects`, matching on the slug.
 * It overwrites the projects in the file and leaves dashboard-made ones alone.
 *
 *   npm run db:seed:projects            every project in the file
 *   npm run db:seed:projects -- qrezy   only the ones named
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { neon } from "@neondatabase/serverless";

/** The same file the site falls back to. */
const PROJECTS = JSON.parse(readFileSync(new URL("../../content/projects.json", import.meta.url), "utf8"));

function loadEnvFile(fileName) {
  const envPath = path.resolve(process.cwd(), fileName);
  if (!existsSync(envPath)) return;

  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }
    // First writer wins, so `.env.local` keeps precedence over `.env`.
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function run() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Add it to .env.local, .env, or your environment.");
  }

  const sql = neon(process.env.DATABASE_URL);

  const only = process.argv.slice(2);
  const chosen = [...PROJECTS.entries()].filter(([, project]) => !only.length || only.includes(project.id));

  for (const [index, { id, onHome, plate, links, case: cases, ...project }] of chosen) {
    const data = {
      ...project,
      builtWith: project.builtWith ?? "",
      showBuiltWith: project.builtWith !== null,
      plateSrc: plate.src ?? "",
      plateCaption: plate.caption,
      plateFocus: plate.focus ?? "",
      linkLive: links.live ?? "",
      linkSource: links.source ?? "",
      cases,
    };
    await sql`
      INSERT INTO portfolio_projects (slug, data, on_home, sort_order)
      VALUES (${id}, ${JSON.stringify(data)}::jsonb, ${onHome}, ${index + 1})
      ON CONFLICT (slug) DO UPDATE SET
        data = EXCLUDED.data, on_home = EXCLUDED.on_home, sort_order = EXCLUDED.sort_order, updated_at = NOW()
    `;
  }

  console.log(`Projects seeded: ${chosen.length}.`);
}

run().catch((error) => {
  console.error("Projects seed failed:", error);
  process.exit(1);
});
