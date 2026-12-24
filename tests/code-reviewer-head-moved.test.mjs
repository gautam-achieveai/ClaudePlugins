import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const reviewer = path.resolve(here, "..", "code-reviewer");
const read = (relativePath) =>
  readFileSync(path.join(reviewer, relativePath), "utf8").replaceAll("\r\n", "\n");

// A PR that keeps receiving commits must still get the finished review
// (AWB#329 lost several rounds to the old "updated while the review ran" rule).
test("a moved head does not discard a finished review", () => {
  const gate = read("skills/pr-review/reference/review-modes.md");
  assert.doesNotMatch(gate, /merged or updated while the review ran should not receive/);
  assert.match(gate, /Still open, but the head moved/);
  assert.match(gate, /\*\*post\s+anyway\.\*\*/);
  assert.match(gate, /Merged, closed or turned into a draft/);
  assert.match(read("skills/pr-review/SKILL.md"), /stop only if merged, closed or draft/);
});

test("the review is published on the reviewed commit, never re-pinned", () => {
  const post = read("skills/post-pr-review/SKILL.md");
  assert.match(post, /commit_id = the REVIEWED head \(`reviewBaseline\.headCommit`\)/);
  assert.match(post, /"commit_id": "<reviewedHead>"/);
  assert.doesNotMatch(post, /commit_id = PR head SHA/);
  assert.match(post, /\[head-moved\.md\]\(reference\/head-moved\.md\)/);

  const moved = read("skills/post-pr-review/reference/head-moved.md");
  assert.match(moved, /`commit_id` = the reviewed head/);
  assert.match(moved, /Findings at <short reviewed sha>/);
  assert.match(moved, /Reviewed at <short reviewed sha>; <N> newer commits/);
  assert.match(moved, /Record the \*\*reviewed\*\* head in `code-reviewer:lastCompletedReview`/);
  assert.match(moved, /not a review failure/);
});

test("a round whose head moved never approves", () => {
  const post = read("skills/post-pr-review/SKILL.md");
  const step7 = post.slice(post.indexOf("### Step 7: Approve / Merge"));
  assert.match(step7, /7\. The live head equals the reviewed head/);
  assert.match(read("skills/post-pr-review/reference/head-moved.md"), /Never approve or merge in this round/);
});
