import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync(".preview")) {
    execFileSync("git", ["clone", "--depth=1", "https://github.com/haivcon/banmao.fun.git", ".preview"], { stdio: "inherit" });
}
execFileSync(process.execPath, [".github/apply-airdrop.mjs", ".."], { cwd: ".preview", stdio: "inherit" });
if (!existsSync(".preview/node_modules/next")) {
    execFileSync("npm ci --force", { shell: true, cwd: ".preview", stdio: "inherit" });
}
