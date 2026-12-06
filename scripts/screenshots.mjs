#!/usr/bin/env node
// Screenshots and basic UI checks at 360 / 768 / 1280 px, light and dark.
// Used by the `ui-checker` subagent (.claude/agents/ui-checker.md).
//
// Usage:
//   npm run screenshots                       # starts `next dev` on port 3100, checks "/"
//   npm run screenshots -- /booking /         # several paths
//   npm run screenshots -- --url http://localhost:3000   # reuse a running server
//
// Output in .screenshots/ (gitignored): one PNG per path x width x scheme,
// and report.json with the issues found. Uses the installed Google Chrome
// (no browser download).

import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const WIDTHS = [360, 768, 1280];
const SCHEMES = ["light", "dark"];
const OUT = path.resolve(".screenshots");
const PORT = 3100;

const argv = process.argv.slice(2);
const urlIndex = argv.indexOf("--url");
const baseUrl = urlIndex === -1 ? null : argv[urlIndex + 1];
const paths = argv.filter(
  (a, i) => a.startsWith("/") && !(urlIndex !== -1 && i === urlIndex + 1),
);
if (paths.length === 0) paths.push("/");

// Starts `next dev`, or reuses the dev server already running for this
// project (Next.js allows only one per project directory).
async function startServer() {
  const server = spawn("npx", ["next", "dev", "-p", String(PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  let output = "";
  server.stdout.on("data", (d) => (output += d));
  server.stderr.on("data", (d) => (output += d));
  let exited = false;
  server.on("exit", () => (exited = true));
  const stop = () => {
    try {
      process.kill(-server.pid);
    } catch {
      // already gone
    }
  };
  const url = `http://localhost:${PORT}`;
  for (let i = 0; i < 60; i++) {
    const existing = output.match(
      /Another next dev server is already running[\s\S]*?Local:\s*(http:\/\/\S+)/,
    );
    if (existing) {
      stop();
      console.log(`Reusing the dev server already running at ${existing[1]}`);
      return { server: null, url: existing[1] };
    }
    if (exited) break;
    try {
      if ((await fetch(url)).status < 500) return { server, url };
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  stop();
  throw new Error(`next dev did not start on ${url}:\n${output}`);
}

// Runs in the page. Returns the issues found at the current viewport.
function audit() {
  const issues = [];
  const describe = (el) => {
    const text = (el.innerText || el.getAttribute("aria-label") || "")
      .trim()
      .slice(0, 40);
    const id = el.id ? `#${el.id}` : "";
    return `<${el.tagName.toLowerCase()}${id}> "${text}"`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return (
      r.width > 0 &&
      r.height > 0 &&
      s.visibility !== "hidden" &&
      s.display !== "none"
    );
  };

  // Horizontal overflow
  const overflow = document.documentElement.scrollWidth - window.innerWidth;
  if (overflow > 1)
    issues.push({
      type: "overflow",
      detail: `page is ${overflow}px wider than the viewport`,
    });

  // Tap targets (44 x 44 minimum)
  const interactive = document.querySelectorAll(
    "a[href], button, input, select, textarea, [role=button], [tabindex]:not([tabindex='-1'])",
  );
  for (const el of interactive) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 44 || r.height < 44)
      issues.push({
        type: "tap-target",
        detail: `${describe(el)} is ${Math.round(r.width)}x${Math.round(r.height)}px`,
      });
  }

  // Images without alt
  for (const img of document.querySelectorAll("img:not([alt])"))
    issues.push({ type: "alt", detail: `${img.src} has no alt attribute` });

  // Text contrast (approximate: ignores background images and gradients)
  const parse = (c) => {
    const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
    return { rgb: m.slice(0, 3), a: m[3] ?? 1 };
  };
  const lum = ([r, g, b]) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const background = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const bg = parse(getComputedStyle(e).backgroundColor);
      if (bg.a > 0.5) return bg.rgb;
    }
    // Nothing opaque: the browser canvas shows, white unless the page opts into dark.
    const dark =
      getComputedStyle(document.documentElement).colorScheme.includes("dark") &&
      matchMedia("(prefers-color-scheme: dark)").matches;
    return dark ? [18, 18, 18] : [255, 255, 255];
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || seen.has(el) || !n.textContent.trim() || !visible(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const fg = parse(s.color).rgb;
    const bg = background(el);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const size = parseFloat(s.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    const min = large ? 3 : 4.5;
    if (ratio < min)
      issues.push({
        type: "contrast",
        detail: `${describe(el)} ${ratio.toFixed(2)}:1 (needs ${min}:1, ${size}px)`,
      });
  }
  return issues;
}

// Tabs through the page and reports focused elements with no visible focus style.
async function checkFocus(page) {
  const issues = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // The Next.js dev overlay is not part of the site.
      if (el.tagName === "NEXTJS-PORTAL") return { skip: true };
      const s = getComputedStyle(el);
      const outline =
        s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
      const ring = s.boxShadow && s.boxShadow !== "none";
      return {
        key: el.outerHTML.slice(0, 80),
        label: `<${el.tagName.toLowerCase()}> "${(el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 40)}"`,
        ok: outline || ring,
      };
    });
    if (!info) break;
    if (info.skip) continue;
    if (issues.some((x) => x.key === info.key)) break;
    if (!info.ok)
      issues.push({
        type: "focus",
        key: info.key,
        detail: `${info.label} has no visible focus style`,
      });
  }
  return issues.map(({ type, detail }) => ({ type, detail }));
}

async function main() {
  let server = null;
  let url = baseUrl;
  if (!url) ({ server, url } = await startServer());
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const browser = await chromium.launch({ channel: "chrome" });
  const report = [];
  try {
    for (const p of paths) {
      for (const width of WIDTHS) {
        for (const scheme of SCHEMES) {
          const context = await browser.newContext({
            viewport: { width, height: 800 },
            colorScheme: scheme,
          });
          const page = await context.newPage();
          const consoleErrors = [];
          page.on("console", (m) => {
            if (m.type() === "error") consoleErrors.push(m.text());
          });
          page.on("pageerror", (e) => consoleErrors.push(e.message));
          const res = await page.goto(new URL(p, url).href, {
            waitUntil: "networkidle",
          });
          const name = `${p === "/" ? "home" : p.replace(/^\/|\/$/g, "").replace(/\//g, "-")}-${width}-${scheme}.png`;
          const file = path.join(OUT, name);
          await page.screenshot({ path: file, fullPage: true });
          const issues = [
            ...(await page.evaluate(audit)),
            ...(await checkFocus(page)),
            ...consoleErrors.map((e) => ({ type: "console", detail: e })),
          ];
          if (res && res.status() >= 400)
            issues.unshift({ type: "http", detail: `status ${res.status()}` });
          report.push({ path: p, width, scheme, screenshot: file, issues });
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
    if (server) {
      try {
        process.kill(-server.pid);
      } catch {
        // already gone
      }
    }
  }

  await writeFile(
    path.join(OUT, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  const total = report.reduce((n, r) => n + r.issues.length, 0);
  for (const r of report)
    console.log(
      `${r.path} ${r.width}px ${r.scheme}: ${r.issues.length} issue(s)  ${path.relative(process.cwd(), r.screenshot)}`,
    );
  console.log(
    `\n${total} issue(s) in total. Details: ${path.relative(process.cwd(), path.join(OUT, "report.json"))}`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
