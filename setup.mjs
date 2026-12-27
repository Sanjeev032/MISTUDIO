// Project packages. Run through setup.sh or setup.ps1.
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
const read = () => JSON.parse(readFileSync("package.json", "utf8"));

const deps = ["react", "react-dom", "motion", "gsap", "@gsap/react", "hono", "zod",
  "pitchy", "@mediapipe/tasks-vision", "@huggingface/transformers"];
const devDeps = ["typescript@~6.0", "vite", "@vitejs/plugin-react", "wrangler",
  "@cloudflare/vite-plugin", "@cloudflare/workers-types", "@types/react",
  "@types/react-dom", "vitest", "@playwright/test", "eslint", "typescript-eslint"];

// Secrets must be ignored before anything can be committed.
const ignore = [".env", ".env.*", "!.env.example", ".dev.vars", ".dev.vars.*",
  "!.dev.vars.example", "*.pem", "*.key", "*.p12", "credentials*.json",
  "service-account*.json", "*.sqlite", "*.db", "*.sql.gz", "recordings/",
  "transcripts/", "*.log", ".wrangler/", "node_modules/", "dist/", "coverage/",
  "test-results/", "playwright-report/", ".DS_Store"];
const current = existsSync(".gitignore") ? readFileSync(".gitignore", "utf8") : "";
const missingLines = ignore.filter((l) => !current.split(/\r?\n/).includes(l));
if (missingLines.length) {
  writeFileSync(".gitignore", [current.trimEnd(), ...missingLines].filter(Boolean).join("\n") + "\n");
}
if (!existsSync(".git")) run("git init");

if (!existsSync("package.json")) {
  run("npm init -y");
  run("npm pkg set type=module");
  run("npm pkg set private=true --json");
}
if (existsSync("package-lock.json")) run("npm install");

const missing = (list) => {
  const p = read();
  const listed = { ...p.dependencies, ...p.devDependencies };
  return list.filter((spec) => {
    const name = spec.replace(/(?!^)@.*$/, "");
    const ok = listed[name] && existsSync(`node_modules/${name}/package.json`);
    if (ok) console.log(`OK   ${name}`);
    return !ok;
  });
};
const a = missing(deps);
if (a.length) run(`npm install ${a.map((s) => `"${s}"`).join(" ")}`);
const b = missing(devDeps);
if (b.length) run(`npm install -D ${b.map((s) => `"${s}"`).join(" ")}`);

if (!process.env.SKIP_BROWSERS) run("npx playwright install");

if (!existsSync(".dev.vars.example")) {
  writeFileSync(".dev.vars.example",
    "GEMINI_API_KEY=\nGROQ_API_KEY=\nTURNSTILE_SECRET_KEY=\nIP_HASH_SECRET=\n");
}
if (!existsSync(".dev.vars")) {
  writeFileSync(".dev.vars", readFileSync(".dev.vars.example"));
  console.log("Created .dev.vars. Add your keys there. Never commit it.");
}
console.log("\nSetup complete.");
