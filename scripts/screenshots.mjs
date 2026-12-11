#!/usr/bin/env node
// Screenshots and basic UI checks at 360 / 768 / 1280 px, light and dark.
// Used by the `ui-checker` subagent (.claude/agents/ui-checker.md).
//
// Usage:
//   npm run screenshots                       # checks "/"
//   npm run screenshots -- / /booking         # several paths
//   npm run screenshots -- --url http://localhost:3000   # a server of your choice
//
// Server: reuses the dev server already running for this project (found through
// `.next/dev/lock`, which `next dev` writes), else starts `next dev` on port 3100
// and stops it at the end. Next.js allows one dev server per project.
//
// Browser: the installed Google Chrome; falls back to Playwright's Chromium
// (`npx playwright install chromium`) where Chrome is missing, e.g. in CI.
//
// Output in .screenshots/ (gitignored): one full-page PNG per path x width x
// scheme, and report.json with the issues found. The Next.js dev overlay is
// hidden in the screenshots.

import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const WIDTHS = [360, 768, 1280];
const SCHEMES = ["light", "dark"];
const OUT = path.resolve(".screenshots");
const LOCK = path.resolve(".next/dev/lock");
const PORT = 3100;
const MAX_TABS = 80;

const argv = process.argv.slice(2);
const urlIndex = argv.indexOf("--url");
const baseUrl = urlIndex === -1 ? null : argv[urlIndex + 1];
const paths = argv
  .filter(
    (a, i) => !a.startsWith("--") && !(urlIndex !== -1 && i === urlIndex + 1),
  )
  .map((a) => (a.startsWith("/") ? a : `/${a}`));
if (paths.length === 0) paths.push("/");

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** URL of the dev server already running for this project, if any. */
function runningServer() {
  if (!existsSync(LOCK)) return null;
  try {
    const lock = JSON.parse(readFileSync(LOCK, "utf8"));
    return lock.pid && alive(lock.pid) ? lock.appUrl : null;
  } catch {
    return null;
  }
}

async function answers(url) {
  try {
    await fetch(url);
    return true;
  } catch {
    return false;
  }
}

let server = null;
const stopServer = () => {
  if (!server) return;
  try {
    process.kill(-server.pid);
  } catch {
    // already gone
  }
  server = null;
};
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    stopServer();
    process.exit(130);
  });

async function startServer() {
  const existing = runningServer();
  if (existing) {
    console.log(`Reusing the dev server already running at ${existing}`);
    return existing;
  }
  const url = `http://localhost:${PORT}`;
  if (await answers(url))
    throw new Error(
      `Port ${PORT} is used by another app. Stop it, or pass --url for this project's server.`,
    );
  server = spawn("npx", ["next", "dev", "-p", String(PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
    env: { ...process.env, NO_COLOR: "1" },
  });
  let output = "";
  server.stdout.on("data", (d) => (output += d));
  server.stderr.on("data", (d) => (output += d));
  let exited = false;
  server.on("exit", () => (exited = true));
  for (let i = 0; i < 60; i++) {
    // Lost a race with another `next dev`: use that one.
    if (exited || /already running/.test(output)) {
      stopServer();
      const other = runningServer();
      if (other) {
        console.log(`Reusing the dev server already running at ${other}`);
        return other;
      }
      break;
    }
    if (await answers(url)) return url;
    await new Promise((r) => setTimeout(r, 1000));
  }
  stopServer();
  throw new Error(`next dev did not start on ${url}:\n${output}`);
}

async function launchBrowser() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    try {
      return await chromium.launch();
    } catch {
      throw new Error(
        "No browser: install Google Chrome, or run `npx playwright install chromium`.",
      );
    }
  }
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

  // Tap targets (44 x 44). Inline links inside running text are exempt (WCAG 2.5.8).
  const interactive = document.querySelectorAll(
    "a[href], button, input, select, textarea, [role=button], [tabindex]:not([tabindex='-1'])",
  );
  for (const el of interactive) {
    if (!visible(el)) continue;
    if (
      el.tagName === "A" &&
      getComputedStyle(el).display === "inline" &&
      el.closest("p, li")
    )
      continue;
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

  // Text contrast. Approximate: ignores background images and gradients.
  // Colours are resolved to sRGB through a canvas, so oklab/oklch/color-mix work.
  const ctx = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  });
  const rgba = (css) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return { rgb: [r, g, b], a: a / 255 };
  };
  const over = (top, bottom) =>
    top.rgb.map((c, i) => c * top.a + bottom[i] * (1 - top.a));
  const canvasColour = () => {
    const dark =
      getComputedStyle(document.documentElement).colorScheme.includes("dark") &&
      matchMedia("(prefers-color-scheme: dark)").matches;
    return dark ? [18, 18, 18] : [255, 255, 255];
  };
  // Composite the background layers from the page canvas up to the element.
  const background = (el) => {
    const chain = [];
    for (let e = el; e; e = e.parentElement) chain.unshift(e);
    let colour = canvasColour();
    for (const e of chain) {
      const bg = rgba(getComputedStyle(e).backgroundColor);
      if (bg.a > 0) colour = over(bg, colour);
    }
    return colour;
  };
  const lum = ([r, g, b]) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || seen.has(el) || !n.textContent.trim() || !visible(el)) continue;
    if (el.closest("nextjs-portal")) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const bg = background(el);
    const fg = over(rgba(s.color), bg);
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

// next/image loads below-the-fold images lazily: scroll through the page so
// they start, wait until every image has loaded, then go back to the top.
async function loadLazyImages(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 100));
    }
    // A lazy image that never enters the viewport (hidden, in a closed menu)
    // never fires load or error: give up after 8 seconds rather than hang.
    const loaded = Promise.all(
      [...document.images].map((img) =>
        img.complete
          ? null
          : new Promise((r) => {
              img.addEventListener("load", r, { once: true });
              img.addEventListener("error", r, { once: true });
            }),
      ),
    );
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 8000))]);
    window.scrollTo(0, 0);
  });
}

// Tabs through the page and reports focused elements with no visible focus style.
async function checkFocus(page) {
  const issues = [];
  const visited = new Set();
  let tabs = 0;
  for (; tabs < MAX_TABS; tabs++) {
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
        key: el.outerHTML.slice(0, 120),
        label: `<${el.tagName.toLowerCase()}> "${(el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 40)}"`,
        ok: outline || ring,
      };
    });
    if (!info) break;
    if (info.skip) continue;
    if (visited.has(info.key)) break; // full cycle
    visited.add(info.key);
    if (!info.ok)
      issues.push({
        type: "focus",
        detail: `${info.label} has no visible focus style`,
      });
  }
  if (tabs === MAX_TABS)
    issues.push({
      type: "focus",
      detail: `stopped after ${MAX_TABS} tabs; later elements were not checked`,
    });
  return issues;
}

const fileName = (p, width, scheme) => {
  const slug =
    p === "/"
      ? "home"
      : p
          .replace(/^\/|\/$/g, "")
          .replace(/[^a-z0-9]+/gi, "_")
          .toLowerCase();
  return `${slug}-${width}-${scheme}.png`;
};

async function main() {
  let browser = null;
  const report = [];
  try {
    const url = baseUrl ?? (await startServer());
    await rm(OUT, { recursive: true, force: true });
    await mkdir(OUT, { recursive: true });
    browser = await launchBrowser();
    for (const p of paths) {
      for (const width of WIDTHS) {
        for (const scheme of SCHEMES) {
          const context = await browser.newContext({
            viewport: { width, height: 800 },
            colorScheme: scheme,
            // Keeps moving parts still (the review carousel starts paused),
            // so shots are repeatable.
            reducedMotion: "reduce",
          });
          // The site starts light whatever the device (PLAN.md 20d): for the
          // dark shots, store the choice the theme button would make. The
          // light shots keep the real default (nothing stored).
          if (scheme === "dark") {
            await context.addInitScript(() => {
              try {
                localStorage.setItem("theme", "dark");
              } catch {
                // No storage on this document (e.g. about:blank).
              }
            });
          }
          const page = await context.newPage();
          const consoleErrors = [];
          page.on("console", (m) => {
            if (m.type() === "error") consoleErrors.push(m.text());
          });
          page.on("pageerror", (e) => consoleErrors.push(e.message));
          const res = await page.goto(new URL(p, url).href, {
            waitUntil: "networkidle",
          });
          await page.addStyleTag({
            content: "nextjs-portal { display: none !important; }",
          });
          await loadLazyImages(page);
          const file = path.join(OUT, fileName(p, width, scheme));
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
    if (browser) await browser.close();
    stopServer();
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
  stopServer();
  console.error(e.message ?? e);
  process.exit(1);
});
