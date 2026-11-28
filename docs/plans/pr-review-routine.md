# PR review with proofs and QA

Written 2026-11-28. Status: live once this is on `main` and the routine under "The routine's prompt" exists.

## Motivation

The goal is a reviewer that reads every ready pull request against `REVIEW.md`, runs the proofs the review asks for, and exercises the changed pages in a running app, so that what reaches the maintainer is a verdict with evidence behind it.

Most PRs here are written by agents and merged by one person, so review, not authorship, is the queue. CI proves the build, lint, types, unit tests and the Playwright suite; nothing checks what they cannot see: an unguarded CMS field, the second theme, a test that cannot fail, a workflow change that widens what deploys unattended.

The competing priority is cost. Each review counts against the routine owner's Claude subscription usage, and a review with proofs and QA is several times longer than a read-only one. That is why a review is asked for, not run on every push.

The design is a copy of the routine Saturn's Orb repository runs, cut down to what a static photography site needs: no database proofs, no roles, no patient data.

## Design

One routine, one rubric, no new infrastructure.

- **The procedure lives in the repository.** The routine's stored prompt says "follow `.agents/skills/pr-review/SKILL.md` on `main`". A stored prompt is visible to one account and is not reviewed; the skill and `REVIEW.md` are.
- **The output is one `COMMENT` review per head**, in the format `REVIEW.md` section 9 fixes. Its summary opens with the verdict. It never approves, requests changes, pushes or merges.
- **Two events start a review**: `pull_request.ready_for_review`, and `pull_request.labeled` with the label `needs_review`. A later head is reviewed by moving the PR to draft and back, or by removing and re-adding the label.
- **Fixing the findings** is `address-feedback`, run by whoever owns the branch.

### The reviewer runs main's rules against the PR's code

A GitHub-triggered session starts on the PR head. The skill moves the checkout to `origin/main` before reading `AGENTS.md`, `REVIEW.md` or any skill, and puts the PR head in a separate worktree as the thing under review. A PR cannot rewrite its own reviewer; a change to the rubric takes effect once merged.

### The routine runs the PR's code

The proofs and the QA pass install the PR's dependencies and run its dev server, so the session holds as little as possible:

- repository: this one only;
- connectors: none. It runs PR code, so it carries no PostHog, Vercel or mail connector;
- environment: a cloud environment whose only variables are the four public Sanity values CI uses (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET=development`, `NEXT_PUBLIC_SANITY_API_VERSION`, `NEXT_PUBLIC_SANITY_GRAPHQL_SCHEMA_URL`), with network access to `api.sanity.io` and `cdn.sanity.io`. No Sanity token, no webhook secret, no Vercel or Neon credential;
- PRs from forks and from bots are never reviewed.

Without the Sanity values the review still runs; the build and QA parts are listed under "Not verified".

### Where it stops

- With usage exhausted, a run is rejected and the PR has no review.
- Sanity Studio, draft preview, the Sanity webhook, production content and the Vercel preview cannot be exercised in the container. The review names them under "Manual verification remaining".
- Screenshots are not uploaded; the review describes each state in words.

## Ruled out

- **A hosted review product.** A per-seat bill for a rubric that would still have to be `REVIEW.md`.
- **A review on every push.** Usage cost; most pushes do not change the verdict.
- **A commit status for the verdict.** A routine posts as its owner and cannot create a check, and a model's verdict should not be able to block a hotfix.
- **`anthropics/claude-code-action` on a GitHub runner.** It would put a long-lived token for one person's Claude account on a runner that executes PR code.
- **A second rubric for the routine.** `REVIEW.md` stays the only statement of what a finding is; the skill adds only the mechanics.

## The routine's prompt

The "Adversarial review of ready PRs (to-the-moon-and-back)" routine at claude.ai/code/routines has one GitHub trigger on this repository and this prompt. The prompt is stored in the routine, not read from the repository, so a change here has to be pasted there.

```
You review one pull request on jaisal1024/to-the-moon-and-back and post one
review.

1. Run: git fetch origin main && git checkout --detach origin/main
2. Read .agents/skills/pr-review/SKILL.md from that checkout and follow it
   exactly. It is the whole procedure.
3. The pull request is the one in the GitHub event that started this
   session. Review it only if the event's action is "ready_for_review",
   or "labeled" with the label "needs_review". For any other action,
   reply "skipped: <action>" and stop.

Submit your findings as a single pull request review with event COMMENT:
one inline comment per finding, on the exact line it concerns, plus the
summary. Do not post separate PR comments or reply in existing threads.

End with one line: the PR number, the verdict, and the finding counts.
```

"A single review" is one submission, not one comment. A GitHub review carries any number of inline comments, each on its own line of the diff. Submitting them together gives one notification and one verdict per commit.
