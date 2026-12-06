// Run with: npm run test:hooks
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "./guard-bash.mjs";

const repo = ({ branch = "feat/x", upstream = false } = {}) => ({
  branch: () => branch,
  hasUpstream: () => upstream,
});

const blocked = (cmd, git = repo()) =>
  assert.notEqual(evaluate(cmd, git), null, `should block: ${cmd}`);
const allowed = (cmd, git = repo()) =>
  assert.equal(evaluate(cmd, git), null, `should allow: ${cmd}`);

test("blocks pushes to main", () => {
  blocked("git push origin main");
  blocked("git push origin HEAD:main");
  blocked("git push origin feat/x:refs/heads/main");
  blocked("git push -u origin main");
  blocked("git push --all origin");
  blocked("git push --mirror");
  blocked("git -C ../other push origin main");
  blocked("npm run lint && git push origin main");
  blocked('bash -c "git push origin main"');
  blocked("git push", repo({ branch: "main" }));
  blocked("git push origin", repo({ branch: "main" }));
  blocked("git push origin HEAD", repo({ branch: "main" }));
});

test("blocks force pushes", () => {
  blocked("git push --force origin feat/x");
  blocked("git push -f origin feat/x");
  blocked("git push -uf origin feat/x");
  blocked("git push --force-with-lease");
  blocked("git push origin +feat/x");
});

test("blocks merging into main and gh pr merge", () => {
  blocked("git merge feat/x", repo({ branch: "main" }));
  blocked("gh pr merge 3 --squash");
  blocked("cd repo; gh pr merge");
});

test("blocks reset --hard on main or pushed branches", () => {
  blocked("git reset --hard HEAD~1", repo({ branch: "main" }));
  blocked("git reset --hard origin/feat/x", repo({ upstream: true }));
});

test("allows normal feature-branch work", () => {
  allowed("git push -u origin feat/x");
  allowed("git push");
  allowed("git push origin HEAD");
  allowed("git push origin feat/main-menu");
  allowed("git merge main");
  allowed("git merge --abort", repo({ branch: "main" }));
  allowed("git reset --hard HEAD~1");
  allowed("git reset --soft HEAD~1", repo({ upstream: true }));
  allowed("git pull --ff-only", repo({ branch: "main" }));
  allowed("git switch main && git pull");
  allowed("gh pr view 1");
  allowed('git commit -m "docs: explain why we never push to main"');
  allowed("npm run build");
});
