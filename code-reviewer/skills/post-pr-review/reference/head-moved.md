# Head moved while reviewing

A review is pinned to `reviewBaseline.headCommit` (the reviewed head). Authors
often keep pushing while a long review runs. Those findings are still something
the author can act on, so a moved head is **never** a reason to discard a
finished review or to re-pin it to the new head. Only a PR that was merged,
closed or turned into a draft gets no post.

## Detect

Compare the live head with the reviewed head:

```
gh pr view <prNumber> --json headRefOid -q .headRefOid
```

They differ and the PR is still open: follow the rules below.

## Publish on the reviewed commit

- **GitHub, reviewed commit still in the PR** (listed by
  `gh api --paginate repos/<owner>/<repo>/pulls/<prNumber>/commits -q '.[].sha'`):
  submit the single batched review with `commit_id` = the reviewed head. The
  anchors come from that commit's diff, so they are valid. GitHub shows a
  comment as outdated where a later commit changed its line; that is expected.
- **Reviewed commit no longer in the PR** (rebase or force-push), or **Azure
  DevOps**: do not post inline. List each finding in the summary under
  `Findings at <short reviewed sha>` as `path:line` plus the formatted comment.
- **Summary:** start the summary update with one line:
  `Reviewed at <short reviewed sha>; <N> newer commits were pushed while the
  review ran. Some items may already be fixed; the next round checks them
  against the new commits.`
- Record the **reviewed** head in `code-reviewer:lastCompletedReview`, so the
  next round reviews only `<reviewed head>..<new head>` and closes the findings
  the new commits fixed.
- Never approve or merge in this round.

## Review daemon mode

The daemon backend validates the expected head. A rejection only because the
PR head moved past it is not a review failure. Report it in `FinalizeRound` as
head-moved, with the reviewed head and every unpublished action intact, so the
daemon can publish them on the reviewed commit instead of dropping the round.
Do not retarget the actions yourself.
