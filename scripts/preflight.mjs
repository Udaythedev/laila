import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import net from "node:net";

let failed = false;
const ok = (m) => console.log(`✔ ${m}`);
const bad = (m) => { failed = true; console.log(`✘ ${m}`); };
const sh = (c) => { try { return execSync(c, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return null; } };

const want = Number(readFileSync(".nvmrc", "utf8").trim());
const have = Number(process.versions.node.split(".")[0]);
have >= want ? ok(`Node ${process.versions.node}`) : bad(`Node ${process.versions.node}, need ${want}+ (see .nvmrc)`);

const pnpm = sh("pnpm -v");
pnpm ? ok(`pnpm ${pnpm}`) : bad("pnpm not found: npm install -g pnpm");
sh("docker info") ? ok("Docker is running") : bad("Docker is not running: start Docker Desktop");
existsSync(".env") ? ok(".env present") : bad(".env missing: copy .env.example to .env");

const inUse = (port) => new Promise((res) => {
  const s = net.connect(port, "127.0.0.1");
  s.once("connect", () => { s.destroy(); res(true); });
  s.once("error", () => res(false));
});
for (const [name, port] of [["Postgres", 5432], ["Redis", 6379], ["S3 storage", 9000], ["S3 console", 9001]]) {
  (await inUse(port))
    ? console.log(`! port ${port} (${name}) in use: fine if Laila's containers are running`)
    : ok(`port ${port} free (${name})`);
}
process.exit(failed ? 1 : 0);
