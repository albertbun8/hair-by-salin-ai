// Run with: npm run test:hooks
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "./guard-bash.mjs";

const repo = ({ branch = "feat/x", pushed = [] } = {}) => ({
  branch: () => branch,
  isPushed: (_dir, b) => pushed.includes(b),
});

const blocked = (cmd, git = repo()) =>
  assert.notEqual(evaluate(cmd, git), null, `should block: ${cmd}`);
const allowed = (cmd, git = repo()) =>
  assert.equal(evaluate(cmd, git), null, `should allow: ${cmd}`);

const onMain = repo({ branch: "main" });

test("blocks pushes to main", () => {
  blocked("git push origin main");
  blocked("git push origin HEAD:main");
  blocked("git push origin feat/x:refs/heads/main");
  blocked("git push -u origin main");
  blocked("git push origin main>/dev/null");
  blocked("git push --all origin");
  blocked("git push --mirror");
  blocked("git -C ../other push origin main");
  blocked("npm run lint && git push origin main");
  blocked('bash -c "git push origin main"');
  blocked("timeout 60 git push origin main");
  blocked("nice -n 5 git push origin main");
  blocked("git push", onMain);
  blocked("git push origin", onMain);
  blocked("git push origin HEAD", onMain);
  blocked("git push origin @", onMain);
  blocked('git push origin "$(git branch --show-current)"', onMain);
});

test("follows a branch switch earlier in the same command", () => {
  blocked("git switch main && git merge feat/x");
  blocked("git checkout main && git push");
  blocked("git checkout main && git push origin HEAD");
  blocked("git switch main && git reset --hard origin/main");
  blocked("git switch - && git push");
  allowed("git switch -c feat/y && git push -u origin feat/y", onMain);
  allowed("git switch feat/y && git merge main", onMain);
});

test("blocks force pushes", () => {
  blocked("git push --force origin feat/x");
  blocked("git push -f origin feat/x");
  blocked("git push -uf origin feat/x");
  blocked("git push origin feat/x --force");
  blocked("git push --force-with-lease");
  blocked("git push origin +feat/x");
});

test("blocks merging into main and PR merges", () => {
  blocked("git merge feat/x", onMain);
  blocked("gh pr merge 3 --squash");
  blocked("gh -R owner/repo pr merge 3");
  blocked("gh api -X PUT repos/o/r/pulls/1/merge");
  blocked("cd repo; gh pr merge");
});

test("blocks reset --hard on main or pushed branches", () => {
  blocked("git reset --hard HEAD~1", onMain);
  blocked("git reset --hard origin/feat/x", repo({ pushed: ["feat/x"] }));
});

test("blocks shell access to .env files", () => {
  blocked("cat .env");
  blocked("cat .env.local");
  blocked("grep KEY ./config/.env.production");
  blocked('echo "X=1" >> .env.local');
  allowed("cat .env.example");
  allowed("ls -a");
});

test("heredoc bodies are data, not commands", () => {
  allowed(
    "gh pr create --title t --body-file - <<'EOF'\n- now blocks `gh pr merge`\ngit push origin main is blocked\nEOF",
  );
  allowed("cat > notes.md <<EOF\nnever run gh pr merge\nEOF\ngit status");
  blocked(
    "git commit -F - <<'EOF'\nchore: it's done\nEOF\ngit push origin main",
  );
  blocked("cat <<-EOF\n\tbody\n\tEOF\ngit push origin main");
});

test("allows normal feature-branch work", () => {
  allowed("git push -u origin feat/x");
  allowed("git push");
  allowed("git push origin HEAD");
  allowed("git push origin feat/main-menu");
  allowed("git push -u origin feat/x 2>&1 | tail -2");
  allowed("git merge main");
  allowed("git merge-base main HEAD");
  allowed("git merge --abort", onMain);
  allowed("git reset --hard HEAD~1");
  allowed("git reset --soft HEAD~1", repo({ pushed: ["feat/x"] }));
  allowed("git pull --ff-only", onMain);
  allowed("git switch main && git pull --ff-only");
  allowed("git checkout -- src/app/page.tsx", onMain);
  allowed("gh pr view 1");
  allowed('git commit -m "docs: explain why we never push to main"');
  allowed(`git commit -m "$(cat <<'EOF'\nfix: no gh pr merge here\nEOF\n)"`);
  allowed("npm run build");
});
