// Runs before every build (npm "prebuild"). On Vercel only:
//  1. safety checks — stop the build if anything that must never go live is in the repo;
//  2. put the site's published dataset (deploy-data/<site>/admin) where the app reads it
//     (.data/admin). Site: HERO_COMPARE=1 → "compare" (crisil-hero-compare), else "country".
// If the Vercel project has DATABASE_URL set, the site reads the database instead and the
// copied files are simply unused. Locally this script does nothing.
import { cpSync, existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";

if (!process.env.VERCEL) process.exit(0);
const stop = (msg) => { console.error(`\n  BUILD STOPPED: ${msg}\n`); process.exit(1); };

// example logos of real organisations are for the local mock-up only
if (readFileSync("lib/partners.ts", "utf8").includes("example: true") || existsSync("public/logos/example"))
  stop("lib/partners.ts still uses example logos (public/logos/example/). Replace them with the real stakeholders' logos.");

// no client workbooks, PDFs or secrets in what was pushed
let files = [];
try { files = execSync("git ls-files", { encoding: "utf8" }).split("\n"); } catch { /* no git metadata: skip */ }
const bad = files.filter((f) => /\.(xlsx|xlsm|pdf)$/i.test(f) || /(^|\/)\.env(\..*)?$/.test(f) && !f.endsWith(".env.example"));
if (bad.length) stop(`private files are in the repository: ${bad.join(", ")}. Remove them from git.`);

const site = process.env.HERO_COMPARE === "1" ? "compare" : "country";
const from = `deploy-data/${site}/admin`;
if (!existsSync(`${from}/versions.json`)) stop(`missing ${from}/versions.json — the site would have no data.`);
cpSync(from, ".data/admin", { recursive: true });
console.log(`  vercel-prepare: checks passed; dataset "${site}" copied to .data/admin`);
