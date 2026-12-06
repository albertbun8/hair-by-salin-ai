#!/usr/bin/env node
// PreToolUse hook for Bash: blocks git/gh commands that could touch `main`
// or rewrite shared history, and shell access to `.env*` files.
// See CLAUDE.md, "Skills and hooks". This is a guard rail for agents, not a
// security boundary: branch protection on GitHub (PLAN.md step 6) is the backstop.
//
// Blocked:
// - pushing to main (named, HEAD:main, `--all`/`--mirror`, or a push of HEAD/@
//   or of a computed refspec while on main)
// - force pushes (`--force`, `-f`, `--force-with-lease`, `+refspec`)
// - `git merge` while on main
// - `gh pr merge`
// - `git reset --hard` on main or on a branch that has been pushed
// - reading or writing `.env*` files through the shell (`.env.example` is fine)
// Branch checks follow `git switch`/`git checkout` earlier in the same command.

import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const PROTECTED = "main";
const UNKNOWN = "<unknown>";

/**
 * Split a shell command into simple commands, each a list of words.
 * Quotes are honoured, heredoc bodies are skipped, `bash -c "..."` is recursed into.
 */
export function splitCommands(command) {
  const commands = [];
  let words = [];
  let word = "";
  let quote = null;
  let heredocs = [];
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
    else if (ch === "<" && command[i + 1] === "<" && command[i + 2] !== "<") {
      // Heredoc: remember its delimiter, skip its body at the next newline.
      pushWord();
      i += 2;
      const strip = command[i] === "-";
      if (strip) i++;
      while (command[i] === " " || command[i] === "\t") i++;
      let delim = "";
      while (i < command.length && !/[\s;&|<>()]/.test(command[i])) {
        if (command[i] !== "'" && command[i] !== '"' && command[i] !== "\\")
          delim += command[i];
        i++;
      }
      i--;
      if (delim) heredocs.push({ delim, strip });
    } else if (ch === "\n") {
      pushCommand();
      for (const { delim, strip } of heredocs) {
        while (i + 1 < command.length) {
          const end = command.indexOf("\n", i + 1);
          const line = command.slice(i + 1, end === -1 ? undefined : end);
          i = end === -1 ? command.length : end;
          if ((strip ? line.replace(/^\t+/, "") : line) === delim) break;
        }
      }
      heredocs = [];
    } else if (/\s/.test(ch) || ch === "<" || ch === ">") pushWord();
    else if (";&|()`".includes(ch)) pushCommand();
    else word += ch;
  }
  pushCommand();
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

const WRAPPERS = [
  "sudo",
  "command",
  "env",
  "exec",
  "nohup",
  "time",
  "timeout",
  "nice",
  "xargs",
  "stdbuf",
  "watch",
];

/** Find the git/gh call in a simple command, past env assignments and wrappers. */
function normalize(words) {
  let i = 0;
  while (i < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i++;
  if (WRAPPERS.includes(words[i])) {
    const at = words.findIndex((w, j) => j > i && (w === "git" || w === "gh"));
    if (at !== -1) i = at;
  }
  const rest = words.slice(i);
  if (rest[0] === "gh") {
    const args = rest.slice(1);
    while (args.length && args[0].startsWith("-")) {
      const opt = args.shift();
      if (["-R", "--repo"].includes(opt)) args.shift();
    }
    return { tool: "gh", args };
  }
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
  a === "--force" ||
  a.startsWith("--force-with-lease") ||
  (/^-[a-zA-Z]+$/.test(a) && a.includes("f"));

const targetsMain = (refspec) => {
  const dst = refspec.replace(/^\+/, "").split(":").pop();
  return dst === PROTECTED || dst === `refs/heads/${PROTECTED}`;
};

const isEnvFile = (w) =>
  /(^|\/)\.env(\.[\w.-]+)?$/.test(w) && !/\.example$/.test(w);

/** Branch a `git switch`/`git checkout` moves to, or null if it does not switch. */
function switchTarget(sub, args) {
  if (sub !== "switch" && sub !== "checkout") return null;
  if (args.includes("--")) return null; // checkout of paths
  const create = args.findIndex((a) => /^-[bBcC]$/.test(a));
  if (create !== -1) return args[create + 1] ?? UNKNOWN;
  const positional = args.filter((a) => !a.startsWith("-"));
  if (positional.length === 0) return args.includes("-") ? UNKNOWN : null;
  return positional.length === 1 ? positional[0] : null;
}

/**
 * Decide on one shell command string.
 * `git` gives repo facts: { branch(dir), isPushed(dir, branch) }.
 * Returns a reason string to block, or null to allow.
 */
export function evaluate(command, git) {
  const switched = new Map(); // dir -> branch after a switch in this command
  const current = (dir) =>
    switched.has(dir ?? "") ? switched.get(dir ?? "") : git.branch(dir);
  const onMain = (dir) => {
    const b = current(dir);
    return b === PROTECTED || b === UNKNOWN;
  };

  for (const words of splitCommands(command)) {
    if (words.some(isEnvFile))
      return "`.env*` files hold secrets: agents do not read or write them (AGENTS.md, hard rules). Ask the developer.";

    const { tool, dir, sub, args = [] } = normalize(words);

    if (tool === "gh") {
      if (args[0] === "pr" && args[1] === "merge")
        return "Only the developer merges pull requests (AGENTS.md, hard rules).";
      if (
        args[0] === "api" &&
        args.some((a) => /\/pulls\/[^/]+\/merge$/.test(a))
      )
        return "Only the developer merges pull requests (AGENTS.md, hard rules).";
      continue;
    }
    if (tool !== "git") continue;

    const target = switchTarget(sub, args);
    if (target) {
      switched.set(dir ?? "", target);
      continue;
    }

    if (sub === "push") {
      if (args.some(isForce) || args.some((a) => a.startsWith("+")))
        return "Force-pushing is not allowed (AGENTS.md, hard rules).";
      if (args.includes("--all") || args.includes("--mirror"))
        return `\`git push --all/--mirror\` would push ${PROTECTED}. Push your feature branch only.`;
      const positional = args.filter((a) => !a.startsWith("-"));
      const refspecs = positional.slice(1);
      if (refspecs.some(targetsMain))
        return `Pushing to ${PROTECTED} is not allowed. Push a feature branch and open a PR.`;
      const implicit = refspecs.length === 0;
      const head = refspecs.some((r) =>
        /^(HEAD|@)(:|$)|[$`]/.test(r.replace(/^\+/, "")),
      );
      if ((implicit || head) && onMain(dir))
        return `You are on ${PROTECTED} (or switching to it): this push would update ${PROTECTED}. Use a feature branch.`;
    }

    if (sub === "merge" && !args.includes("--abort") && onMain(dir))
      return `Merging into ${PROTECTED} is the developer's job, through a PR.`;

    if (sub === "reset" && args.includes("--hard")) {
      const branch = current(dir);
      if (onMain(dir))
        return `\`git reset --hard\` on ${PROTECTED} is not allowed.`;
      if (git.isPushed(dir, branch))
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
    // Pushed = has an upstream, or a remote-tracking branch of the same name.
    isPushed: (dir, branch) =>
      run(dir, ["rev-parse", "--abbrev-ref", `${branch}@{u}`]) !== null ||
      Boolean(
        run(dir, [
          "for-each-ref",
          "--format=%(refname)",
          `refs/remotes/*/${branch}`,
        ]),
      ),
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
