### Purpose

Resolve one target, run two independent assessments, synthesize a design critique, and ask the user what to improve next. The chat response is the deliverable.

### Hard Invariants

- Assessment A (design review) and Assessment B (rendered and mechanical evidence) are both required.
- Run A and B as two isolated sub-agents whenever a sub-agent tool is available. They must not see each other's output. Running both inline is a degraded run and the report's first line must say so: `⚠️ DEGRADED: single-context (<reason>)`.
- Assessment A must finish before B's findings enter the synthesis. Mechanical findings anchor judgment.
- Viewable targets require browser inspection. Any dev server started only for the critique runs in the background and is stopped before the final report unless the user asks to keep it.
- The question is the LAST thing in the response. Write the entire report first, then ask; nothing follows the question.
- A run that ends with neither the targeted questions nor a literal `Questions skipped: <reason>` line is incomplete.

### Setup

Resolve the target to a concrete route and its source files. Prefer the source path over a dev-server URL when both identify the same surface.

- "the homepage" -> `src/app/Home.tsx` and `src/app/home.module.css`
- "the blog post page" -> `src/app/blog/[slug]/Post.tsx`
- "the top bar" -> `src/components/site/TopBar.tsx`

Read DESIGN.md if it exists. Its named rules and Do's and Don'ts are deliberate choices, not findings.

### Assessment A: Design Review

Read the source files and inspect the rendered page in its own browser tab. Think like a design director. Give the sub-agent the path to [critique-rubric.md](critique-rubric.md) so it reads the rubric itself.

Evaluate:

- **Design specificity**: Is the composition, interaction, and visual language grounded in this site and its photographs, or could an unrelated product use it unchanged?
- **Holistic design**: hierarchy, IA, emotional fit, discoverability, composition, typography, color, accessibility, states, copy, and edge cases.
- **Cognitive load**: the Cognitive Load Assessment in the rubric; report checklist failures and decision points with more than 4 visible options.
- **Emotional journey**: peak-end rule, emotional valleys, reassurance at high-stakes moments.
- **Nielsen heuristics**: the Heuristics Scoring Guide in the rubric; score all 10 heuristics 0-4, marking any the mode-applicability rule allows as `n/a`.
- **Persona red flags**: select personas with the rubric's Selecting Personas table and walk each through the primary action.

Return: design-specificity verdict, heuristic scores, cognitive load, emotional journey, 2-3 strengths, 3-5 priority issues, persona red flags, minor observations, and provocative questions.

### Assessment B: Rendered and Mechanical Evidence

There is no bundled detector. B gathers evidence a reviewer's eye misses, in its own browser tab, using the browser tools or [playwright-cli](../../playwright-cli/SKILL.md) against `pnpm run dev` (http://localhost:3333):

1. Screenshot the target at 390x844 and 1440x900, in light and dark theme.
2. Sample computed styles for body text, headings, links, and controls. Compute contrast ratios; record font sizes under 12px, line lengths over 80ch, and touch targets under 44px (24px is the WCAG AA floor).
3. Check for horizontal overflow at 390px, heading-level skips, images without `alt`, icon-only controls without an accessible name, and missing `:focus-visible` styles.
4. Tab through the page once and record focus order and anything unreachable.
5. Emulate `prefers-reduced-motion: reduce` and record motion that still runs.
6. Grep the target's CSS modules for colours, font sizes, and spacing that bypass the tokens in `src/components/site/site.module.css`.
7. Run `pnpm run lint` on the target files and record console errors from the page.

Return: findings with counts and file or selector locations, what was checked and found clean, and any step that was skipped with the concrete reason. Report an empty result with what was scanned, never simply as "clean".

### Generate Combined Critique Report

Synthesize both assessments into a single report. Do not simply concatenate. Weave the findings together, noting where the design review and the evidence pass agree, where the evidence pass caught issues the review missed, and where its findings are false positives or deliberate DESIGN.md choices.

The chat response is the primary user-facing deliverable. Present the full structured critique below in chat; do not replace it with a summary and a link.

Structure your feedback as a design director would:

#### Report header provenance

The report's first line MUST declare how the assessments were run, so a degraded run is never silent:

- Dual-agent: `Method: dual-agent (A: <agent-id> · B: <agent-id>)`
- Degraded: `⚠️ DEGRADED: single-context (<reason, e.g. no sub-agent tool exposed>)`

#### Design Health Score

> _Use Assessment A's scores; the bands are under [Scoring the report](#scoring-the-report) below._

Present the Nielsen's 10 heuristics scores as a table:

| #         | Heuristic                       | Score                   | Key Issue                            |
| --------- | ------------------------------- | ----------------------- | ------------------------------------ |
| 1         | Visibility of System Status     | ?                       | [specific finding or "n/a" if solid] |
| 2         | Match System / Real World       | ?                       |                                      |
| 3         | User Control and Freedom        | ?                       |                                      |
| 4         | Consistency and Standards       | ?                       |                                      |
| 5         | Error Prevention                | ?                       |                                      |
| 6         | Recognition Rather Than Recall  | ?                       |                                      |
| 7         | Flexibility and Efficiency      | ?                       |                                      |
| 8         | Aesthetic and Minimalist Design | ?                       |                                      |
| 9         | Error Recovery                  | ?                       |                                      |
| 10        | Help and Documentation          | ?                       |                                      |
| **Total** |                                 | **??/[applicable max]** | **[Rating band]**                    |

The applicable maximum is 4 times the number of heuristics you actually scored: **/40** when all ten apply, **/32** when two are `n/a`. Never print `/40` over a partial set.

Be honest with scores. A 4 means genuinely excellent. Most real interfaces score 20-32 out of 40.

**Mode applicability**: heuristics 7 (Flexibility and Efficiency) and 10 (Help and Documentation) may be scored `n/a` on Persuade and Experience surfaces (landing pages, campaigns, portfolios, bodies of work), as may any other heuristic that genuinely cannot apply to the surface under review. Write `n/a` in the Score cell with a one-line reason, and renormalize the total to the applicable maximum (e.g. **24/32** when two heuristics are n/a) so the rating band stays proportional.

#### Design Specificity Verdict

**Start here.** Does the result feel authored for this product, or category-interchangeable?

**Design review**: Your unanchored evaluation of design specificity. Cover overall coherence, structural sameness, category-interchangeable choices, and missed opportunities for product character.

**Evidence pass**: Summarize what Assessment B found, with counts and file or selector locations. Note issues it caught that the review missed, and flag false positives.

#### Overall Impression

A brief gut reaction: what works, what doesn't, and the single biggest opportunity.

#### What's Working

Highlight 2-3 things done well. Be specific about why they work.

#### Priority Issues

The 3-5 most impactful design problems, ordered by importance.

For each issue, tag with **P0-P3 severity** (see [Issue Severity below](#issue-severity-p0p3) for definitions):

- **[P?] What**: Name the problem clearly
- **Why it matters**: How this hurts users or undermines goals
- **Fix**: What to do about it (be concrete)
- **Suggested command**: Which command could address this (from: `adapt`, `animate`, `audit`, `bolder`, `clarify`, `critique`, `distill`, `document`, `layout`, `optimize`, `polish`, `quieter`, `typeset`)

#### Persona Red Flags

> _Use Assessment A's persona red flags; it selected the personas from [critique-rubric.md](critique-rubric.md)._

Assessment A selected 2-3 personas most relevant to this interface type (the selection table in critique-rubric.md).

For each selected persona, walk through the primary user action and list specific red flags found:

**Alex (Power User)**: No keyboard shortcuts detected. Form requires 8 clicks for primary action. Forced modal onboarding. High abandonment risk.

**Jordan (First-Timer)**: Icon-only nav in sidebar. Technical jargon in error messages ("404 Not Found"). No visible help. Will abandon at step 2.

Be specific. Name the exact elements and interactions that fail each persona. Don't write generic persona descriptions; write what broke for them.

#### Minor Observations

Quick notes on smaller issues worth addressing.

#### Questions to Consider

Provocative questions that might unlock better solutions:

- "What if the primary action were more prominent?"
- "Does this need to feel this complex?"
- "What would a confident version of this look like?"

**Remember**:

- Be direct. Vague feedback wastes everyone's time.
- Be specific. "The submit button," not "some elements."
- Say what's wrong AND why it matters to users.
- Give concrete suggestions. Cut "consider exploring..." entirely.
- Prioritize ruthlessly. If everything is important, nothing is.
- Don't soften criticism. Developers need honest feedback to ship great design.

### Deliver the Report

Write the full report into the chat response, then go straight to Ask the User in the same message. Nothing is persisted to disk; if the user wants a record, offer to save the report under `docs/`.

### Ask the User

**After presenting findings**, use targeted questions based on what was actually found. Ask with the AskUserQuestion tool and wait for the answer before continuing. These answers will shape the action plan.

Ask in the same message that carries the report, with the report written out first and the question last. Do not split the two across turns: a turn that ends on the report is a turn that ends, and the questions never arrive. Order within the message is what matters, because prose emitted after a structured question is withheld until the user answers.

Ask questions along these lines (adapt to the specific findings; do not ask generic questions):

1. **Priority direction**: Based on the issues found, ask which category matters most to the user right now. For example: "I found problems with visual hierarchy, color usage, and information overload. Which area should we tackle first?" Offer the top 2-3 issue categories as options.

2. **Design intent**: If the critique found a tonal mismatch, ask whether it was intentional. For example: "The interface feels clinical and corporate. Is that the intended tone, or should it feel warmer/bolder/more playful?" Offer 2-3 tonal directions as options based on what would fix the issues found.

3. **Scope**: Ask how much the user wants to take on. For example: "I found N issues. Want to address everything, or focus on the top 3?" Offer scope options like "Top 3 only", "All issues", "Critical issues only".

4. **Constraints** (optional; only ask if relevant): If the findings touch many areas, ask if anything is off-limits. For example: "Should any sections stay as-is?" This prevents the plan from touching things the user considers done.

**Rules for questions**:

- Every question must reference specific findings from the report. Never ask generic "who is your audience?" questions.
- Keep it to 2-4 questions maximum. Respect the user's time.
- Offer concrete options, not open-ended prompts.
- Skipping is allowed only when the report listed **fewer than 3 Priority Issues**. Count them; do not judge the findings "straightforward" by feel. At 3 or more on an interactive run, the questions are required.

**Final-question gate.** The user-visible response must either include the targeted questions or carry the literal line `Questions skipped: <reason>` naming the count that permitted the skip. Each question must include 2-3 concrete answer options tied to the actual critique findings. Do not end with only open-ended questions, and do not end with neither: stopping after the report, having asked nothing and printed no skip line, is the most common way this command fails.

### Recommended Actions

**After receiving the user's answers**, present a prioritized action summary reflecting the user's priorities and scope from Ask the User.

#### Action Summary

List recommended commands in priority order, based on the user's answers:

1. **`/command-name`**: Brief description of what to fix (specific context from critique findings)
2. **`/command-name`**: Brief description (specific context)
   ...

**Rules for recommendations**:

- Only recommend commands from: `adapt`, `animate`, `audit`, `bolder`, `clarify`, `critique`, `distill`, `document`, `layout`, `optimize`, `polish`, `quieter`, `typeset`
- Order by the user's stated priorities first, then by impact
- Each item's description should carry enough context that the command knows what to focus on
- Map each Priority Issue to the appropriate command
- Skip commands that would address zero issues
- If the user chose a limited scope, only include items within that scope
- If the user marked areas as off-limits, exclude commands that would touch those areas
- End with `polish` as the final step if any fixes were recommended

After presenting the summary, tell the user:

> You can ask me to run these one at a time, all at once, or in any order you prefer.
>
> Re-run `critique` after fixes to see your score improve.

---

## Reference Material

Assessment A scores against [critique-rubric.md](critique-rubric.md): the cognitive load checklist, the heuristic scoring guide, and the personas. The report uses the bands and severities below.

### Scoring the report

#### Score Summary

**Total possible**: 40 points (10 heuristics × 4 max)

| Score Range | Rating     | What It Means                                          |
| ----------- | ---------- | ------------------------------------------------------ |
| 36–40       | Excellent  | Minor polish only; ship it                             |
| 28–35       | Good       | Address weak areas, solid foundation                   |
| 20–27       | Acceptable | Significant improvements needed before users are happy |
| 12–19       | Poor       | Major UX overhaul required; core experience broken     |
| 0–11        | Critical   | Redesign needed; unusable in current state             |

When heuristics were scored `n/a`, the maximum is lower than 40; read the band off the percentage instead of the raw number (90%+ Excellent, 70%+ Good, 50%+ Acceptable, 30%+ Poor, below that Critical). 24/32 is 75%, so Good.

---

#### Issue Severity (P0–P3)

Tag each individual issue found during scoring with a priority level:

| Priority | Name     | Description                                | Action                                 |
| -------- | -------- | ------------------------------------------ | -------------------------------------- |
| **P0**   | Blocking | Prevents task completion entirely          | Fix immediately; this is a showstopper |
| **P1**   | Major    | Causes significant difficulty or confusion | Fix before release                     |
| **P2**   | Minor    | Annoyance, but workaround exists           | Fix in next pass                       |
| **P3**   | Polish   | Nice-to-fix, no real user impact           | Fix if time permits                    |

**Tip**: If you're unsure between two levels, ask: "Would a user contact support about this?" If yes, it's at least P1.
