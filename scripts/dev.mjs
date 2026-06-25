import { spawn } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const commands = [
  ["run", "dev", "--workspace", "server"],
  ["run", "dev", "--workspace", "client"]
];

const children = commands.map((args) =>
  spawn(npm, args, {
    stdio: "inherit",
    shell: false
  })
);

function stopAll() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on("SIGINT", () => {
  stopAll();
  process.exit(130);
});

process.on("SIGTERM", () => {
  stopAll();
  process.exit(143);
});

children.forEach((child) => {
  child.on("exit", (code) => {
    if (code && code !== 0) {
      stopAll();
      process.exit(code);
    }
  });
});
