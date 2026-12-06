#!/usr/bin/env node
// PreToolUse hook for Bash: blocks git/gh commands that could touch `main`
// or rewrite shared history. See CLAUDE.md, "Skills and hooks".
//
// Blocked:
// - pushing to main (named, HEAD:main, `--all`/`--mirror`, or a bare push while on main)
// - force pushes (`--force`, `-f`, `--force-with-lease`, `+refspec`)
// - `git merge` while on main
// - `gh pr merge`
// - `git reset --hard` on main or on a branch that has been pushed (has an upstream)

import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const PROTECTED = "main";

/** Split a shell command into simple commands, each a list of words. */
export function splitCommands(command) {
  const commands = [];
  let words = [];
  let word = "";
  let quote = null;
  const pushWord = () => {
    if (word !== "") words.push(word);
    word = "";
  };
  const pushCommand = () => {
    pushWord();
    if (words.length) commands.push(words);
    words = [];
  };
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === "\\" && quote === '"' && i + 1 < command.length)
        word += command[++i];
      else word += ch;
    } else if (ch === "'" || ch === '"') quote = ch;
    else if (ch === "\\" && i + 1 < command.length) word += command[++i];
    else if (/\s/.test(ch)) {
      if (ch === "\n") pushCommand();
      else pushWord();
    } else if (";&|()`".includes(ch)) pushCommand();
    else word += ch;
  }
  pushCommand();
  // Commands passed as a string to a shell (`bash -c "git push ..."`, `eval`)
  // are checked too.
  const nested = [];
  for (const w of commands) {
    const shell = w.findIndex((x) => /^(ba|z|da)?sh$|^eval$/.test(x));
    if (shell === -1) continue;
    for (const arg of w.slice(shell + 1)) {
      if (/\s/.test(arg)) nested.push(...splitCommands(arg));
    }
  }
  return [...commands, ...nested];
}

/** Drop env assignments and wrappers, then git global options. */
function normalize(words) {
  let i = 0;
  while (
    i < words.length &&
    (/^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i]) ||
      ["sudo", "command", "env", "exec", "nohup", "time"].includes(words[i]))
  )
    i++;
  const rest = words.slice(i);
  if (rest[0] !== "git") return { tool: rest[0], args: rest.slice(1) };
  const args = rest.slice(1);
  let dir = null;
  while (args.length && args[0].startsWith("-")) {
    const opt = args.shift();
    if (opt === "-C") dir = args.shift();
    else if (["-c", "--git-dir", "--work-tree", "--namespace"].includes(opt))
      args.shift();
  }
  return { tool: "git", dir, sub: args[0], args: args.slice(1) };
}

const isForce = (a) =>
  a === "-f" ||
  a === "--force" ||
  a.startsWith("--force-with-lease") ||
  (/^-[a-zA-Z]+$/.test(a) && a.includes("f"));

const targetsMain = (refspec) => {
  const dst = refspec.replace(/^\+/, "").split(":").pop();
  return dst === PROTECTED || dst === `refs/heads/${PROTECTED}`;
};

/**
 * Decide on one shell command string.
 * `git` gives repo facts: { branch(dir), hasUpstream(dir) }.
 * Returns a reason string to block, or null to allow.
 */
export function evaluate(command, git) {
  for (const words of splitCommands(command)) {
    const { tool, dir, sub, args = [] } = normalize(words);

    if (tool === "gh" && args[0] === "pr" && args[1] === "merge")
      return "Only the developer merges pull requests (AGENTS.md, hard rules).";

    if (tool !== "git") continue;

    if (sub === "push") {
      if (args.some(isForce) || args.some((a) => a.startsWith("+")))
        return "Force-pushing is not allowed (AGENTS.md, hard rules).";
      if (args.includes("--all") || args.includes("--mirror"))
        return `\`git push --all/--mirror\` would push ${PROTECTED}. Push your feature branch only.`;
      const positional = args.filter((a) => !a.startsWith("-"));
      const refspecs = positional.slice(1);
      if (refspecs.some(targetsMain))
        return `Pushing to ${PROTECTED} is not allowed. Push a feature branch and open a PR.`;
      const onMain = git.branch(dir) === PROTECTED;
      if (onMain && (refspecs.length === 0 || refspecs.includes("HEAD")))
        return `You are on ${PROTECTED}: this push would update ${PROTECTED}. Switch to a feature branch.`;
    }

    if (sub === "merge" && !args.includes("--abort")) {
      if (git.branch(dir) === PROTECTED)
        return `Merging into ${PROTECTED} is the developer's job, through a PR.`;
    }

    if (sub === "reset" && args.includes("--hard")) {
      const branch = git.branch(dir);
      if (branch === PROTECTED)
        return `\`git reset --hard\` on ${PROTECTED} is not allowed.`;
      if (git.hasUpstream(dir))
        return `\`git reset --hard\` on ${branch}, a branch that has been pushed, is not allowed. Use a new commit (e.g. git revert) instead.`;
    }
  }
  return null;
}

function realGit(cwd) {
  const run = (dir, args) => {
    try {
      return execFileSync("git", ["-C", dir ?? cwd, ...args], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
    } catch {
      return null;
    }
  };
  return {
    branch: (dir) => run(dir, ["rev-parse", "--abbrev-ref", "HEAD"]),
    hasUpstream: (dir) =>
      run(dir, [
        "rev-parse",
        "--abbrev-ref",
        "--symbolic-full-name",
        "@{u}",
      ]) !== null,
  };
}

async function main() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return;
  }
  const command = input?.tool_input?.command;
  if (typeof command !== "string") return;
  const reason = evaluate(command, realGit(input.cwd ?? process.cwd()));
  if (!reason) return;
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: `Blocked by .claude/hooks/guard-bash.mjs: ${reason}`,
      },
    }),
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
