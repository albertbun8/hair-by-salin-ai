#!/usr/bin/env node
// PostToolUse hook for Edit/Write: runs Prettier on the edited file.
// Files outside the project, ignored files and unknown file types are skipped.
// Never fails the tool call.

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

try {
  const input = JSON.parse(raw);
  const file = input?.tool_input?.file_path;
  const root = process.env.CLAUDE_PROJECT_DIR ?? input?.cwd ?? process.cwd();
  const prettier = path.join(root, "node_modules", ".bin", "prettier");
  const rel = typeof file === "string" ? path.relative(root, file) : "";
  const inProject = rel && !rel.startsWith("..") && !path.isAbsolute(rel);
  if (inProject && existsSync(file) && existsSync(prettier)) {
    spawnSync(prettier, ["--write", "--ignore-unknown", file], {
      cwd: root,
      stdio: "ignore",
    });
  }
} catch {
  // Formatting is best effort.
}
