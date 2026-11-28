---
name: site-design
description: Use to critique, audit, polish, typeset, lay out, animate, adapt or optimize a page or component of this site, or to write DESIGN.md. Covers the site's design system and one playbook per design command.
argument-hint: '[audit|critique · polish · typeset|layout|animate · bolder|quieter|distill · clarify|adapt|optimize · document] [target]'
license: Apache 2.0
---

Design work on this site happens inside a visual world that already shipped. Work as a design director would: a clear point of view, production-grade code, and nothing called done until it has been looked at in a browser.

This skill is a trimmed fork of [Impeccable](https://github.com/pbakaus/impeccable); see [NOTICE.md](NOTICE.md). It is markdown only: no binary, no hooks, no network calls.

## The site

A photography portfolio and blog. The visitor is inside the work itself, so the photographs lead and the interface recedes. Blog posts are the exception: there the visitor came to read, and measure, hierarchy and wayfinding come first.

- **Design system:** [src/components/site/site.module.css](../../src/components/site/site.module.css). Colour tokens (`--paper`, `--text`, `--accent`, `--accent-2`, `--thread-1..3`, `--muted`, `--rule`), spacing (`--pad`, `--gap`, `--mat`) and the type scale (`--xl`, `--lg`, `--md`, `--sm`). Pages build on these and never hard-code colours.
- **Page styles:** a CSS module next to each route in `src/app/`. Shared classes come from the `shell` import (`shell.frame`, `shell.night`, `shell.pill`, `shell.link`).
- **Type:** Geist, loaded with `next/font` in `SitePage.tsx`, weight 600, tight tracking.
- **Themes:** light and dark, switched by `data-theme` on `<html>`. Every change is checked in both.
- **Components and routes:** [docs/components.md](../../docs/components.md).
- **Legacy layer:** `src/theme.ts` and `src/styles/globals.css` hold the MUI theme and Tailwind tokens. Only `Providers` uses MUI. Do not add new MUI components or Tailwind colour utilities to public pages.

Read [DESIGN.md](../../DESIGN.md) first. Its named rules are deliberate choices and override the defaults in the playbooks. The numbered index rows on the home and blog pages are one such choice: the craft floor's caution about section numbers does not apply to them.

## How to work

1. **Resolve the target** to a route and its source files before anything else. A single section reviewed closely beats a whole page at a glance.
2. **Load the playbook** for the command from the table below. With no command, treat the request as general design work and pick the closest playbook; ask once if two fit.
3. **Read [reference/craft-floor.md](reference/craft-floor.md) immediately before any UI edit**, including small refinements. Skip it for review-only commands (`audit`, `critique`).
4. **Look at the result.** Start with Storybook (below) for a component or page in isolation, then confirm on the real site with `pnpm run dev` (http://localhost:3333). Inspect with the browser tools or [playwright-cli](../playwright-cli/SKILL.md) at 390x844 and 1440x900, in light and dark theme. Batch the checks: fix what one look shows before looking again.
5. **Finish** with `pnpm run check`.

Refinement preserves. Keep the site's identity, behaviour, copy and everything outside the named scope. If the concept itself is wrong, say so and stop rather than smuggling in a redesign.

## Storybook

`pnpm run storybook` serves every shell part and page component at http://localhost:6006 with fixture data, so nothing depends on the CMS. Stories sit next to their component as `*.stories.tsx`; config, decorators and photo fixtures are in `.storybook/`.

- **Design System / Foundations:** colour tokens, type scale, pill and links, the photo frame; each shown on paper and in a night section.
- **Shell:** `TopBar` (on paper, on night, over a photo) and `SiteFooter`.
- **Pages:** `Home`, `Collection`, `BlogIndex`, `Post`, `About`, `NotFound`, with empty, single-item and long-content states.

The toolbar switches light and dark theme and the three review viewports (390, 720, 1440). The Accessibility panel runs axe on the current story; use it as part of `audit` and `critique` evidence. To open one story without the Storybook UI, for screenshots or scripted checks, use `http://localhost:6006/iframe.html?id=<story-id>&viewMode=story&globals=theme:dark`.

When a change adds a state a component can be in (empty, long title, missing photo), add a story for it. Stories show components with fixture data; scroll-driven motion and real CMS content still need the dev server.

## Commands

| Command             | Category | What it does                                               | Playbook                                                                                                     |
| ------------------- | -------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `audit [target]`    | Review   | Technical report: a11y, performance, theming, responsive   | [reference/audit.md](reference/audit.md)                                                                     |
| `critique [target]` | Review   | Scored UX review against Nielsen's heuristics and personas | [reference/critique.md](reference/critique.md), [reference/critique-rubric.md](reference/critique-rubric.md) |
| `polish [target]`   | Finish   | Final quality pass before shipping                         | [reference/polish.md](reference/polish.md)                                                                   |
| `typeset [target]`  | Steer    | Fix type hierarchy, scale and reading measure              | [reference/typeset.md](reference/typeset.md)                                                                 |
| `layout [target]`   | Steer    | Fix spacing, rhythm and visual hierarchy                   | [reference/layout.md](reference/layout.md)                                                                   |
| `animate [target]`  | Steer    | Add or repair purposeful motion                            | [reference/animate.md](reference/animate.md)                                                                 |
| `bolder [target]`   | Steer    | Amplify a section that plays it safe                       | [reference/bolder.md](reference/bolder.md)                                                                   |
| `quieter [target]`  | Steer    | Tone down a section that shouts                            | [reference/quieter.md](reference/quieter.md)                                                                 |
| `distill [target]`  | Steer    | Strip to essence, remove what the page does not need       | [reference/distill.md](reference/distill.md)                                                                 |
| `clarify [target]`  | Fix      | Improve copy, labels and error messages                    | [reference/clarify.md](reference/clarify.md)                                                                 |
| `adapt [target]`    | Fix      | Adapt for other screen sizes and input methods             | [reference/adapt.md](reference/adapt.md)                                                                     |
| `optimize [target]` | Fix      | Diagnose and fix loading and rendering performance         | [reference/optimize.md](reference/optimize.md)                                                               |
| `document`          | Set up   | Write `DESIGN.md` from the existing code                   | [reference/document.md](reference/document.md)                                                               |

`audit` and `critique` report and do not edit. Every other command ends by handing off to `polish`.

## Modes

The playbooks adjust their advice by what the visitor's success looks like on the surface:

- **Experience:** home, collections, about. The work leads from the first viewport; ambition shows as commitment.
- **Read:** blog index and posts. Structure for comprehension, then make the reading worth staying in.
- **Persuade** and **Operate** appear in the playbooks for completeness. Nothing on this site is either today; `/studio` is Sanity's own UI and out of scope.

Choose the mode from the surface being worked on, not from the site as a whole.
