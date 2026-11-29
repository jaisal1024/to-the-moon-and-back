---
name: To the Moon and Back
description: Photography portfolio and blog, set like a printed monograph.
colors:
  darkroom-paper: '#f9f4ec'
  mat-black: '#000000'
  cyanotype-blue: '#1d3db8'
  violet-thread: '#5a33a8'
  magenta-dusk: '#8e2a8c'
  night-blue: '#7d95ff'
  carbon: '#242424'
  cyanotype-blue-dark: '#8da2ff'
  violet-thread-dark: '#b494f2'
  magenta-dusk-dark: '#d993d6'
typography:
  display:
    fontFamily: 'Geist, Arial, sans-serif'
    fontSize: 'clamp(46px, 7.47vw, 132px)'
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.068em'
  headline:
    fontFamily: 'Geist, Arial, sans-serif'
    fontSize: 'clamp(30px, 4.3vw, 76px)'
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.07em'
  title:
    fontFamily: 'Geist, Arial, sans-serif'
    fontSize: 'clamp(18px, 1.95vw, 28px)'
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.05em'
  body:
    fontFamily: 'Geist, Arial, sans-serif'
    fontSize: 'clamp(17px, 1.05vw + 5px, 21px)'
    fontWeight: 500
    lineHeight: 1.62
    letterSpacing: '-0.012em'
  label:
    fontFamily: 'Geist, Arial, sans-serif'
    fontSize: 'clamp(13px, 1.37vw, 19px)'
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.05em'
rounded:
  pill: '0.42em'
spacing:
  pad: 'clamp(14px, 1.95vw, 28px)'
  gap: 'clamp(8px, 1.17vw, 16px)'
  mat: 'clamp(8px, 1.4vw, 22px)'
components:
  pill:
    backgroundColor: 'rgba(0, 0, 0, 0.06)'
    typography: '{typography.label}'
    rounded: '{rounded.pill}'
    padding: '0.32em 0.5em'
  nav-link-active:
    backgroundColor: '#ffffff'
    textColor: '#000000'
    rounded: '{rounded.pill}'
    padding: '0.32em 0.5em'
  photo-frame:
    backgroundColor: '{colors.mat-black}'
    padding: '{spacing.mat}'
  night-section:
    backgroundColor: '{colors.mat-black}'
    textColor: '{colors.darkroom-paper}'
---

# Design System: To the Moon and Back

The tokens above are a readable copy. The source of truth is [src/components/site/site.module.css](src/components/site/site.module.css); when the two disagree, the CSS wins and this file is stale.

## Overview

**Creative North Star: "The Printed Monograph"**

The site is a photo book. Pages are paper stock, photographs are plates set in black mats, and the type is what a book designer would put around them: oversized, tightly tracked headlines, small quiet captions, and numerals in the margin. Nothing floats, glows or lifts off the page. Depth comes from two things only: the black mat around every photograph, and the turn from cream day pages to black night pages.

The photographs lead. The interface is one typeface at two weights, one paper colour, black, and a single thread of colour that runs from blue through violet to magenta. That thread is the one flourish: it is drawn as a line across heroes, down the margin of a blog post as reading progress, and through the about page.

Essays are part of the same book. A blog post keeps the display headline and the margin numerals but gives the body a real reading column, real leading and near-normal tracking.

**Key Characteristics:**

- Every photograph sits in a black mat; nothing is cropped to a card.
- One typeface, Geist, at weights 500 and 600.
- Display type is very large and very tight (-0.068em), with line-height at or below 1.
- Numbered rows with hairline rules are the index pattern on every page.
- Flat surfaces: no shadows anywhere in the public pages.
- Fluid sizing with `clamp()`; one breakpoint at 720px.
- Light and dark themes, plus black "night" sections that appear in both.

## Colors

Paper and black carry almost everything. Colour is a single thread, used sparingly.

### Primary

- **Cyanotype Blue** (#1d3db8, `--accent` and `--thread-1`): hover colour for links, arrows on index rows, focus outlines, and the start of the thread. In dark theme it lightens to #8da2ff; inside night sections it becomes Night Blue (#7d95ff, `--night-accent`) so it holds contrast on black.

### Secondary

- **Magenta Dusk** (#8e2a8c, `--accent-2` and `--thread-3`): the end of the thread and the second accent. Dark theme: #d993d6.

### Tertiary

- **Violet Thread** (#5a33a8, `--thread-2`): the midpoint of the thread gradient only. It is never used alone. Dark theme: #b494f2.

### Neutral

- **Darkroom Paper** (#f9f4ec, `--paper` and `--cream`): the page in light theme, and the text colour inside night sections.
- **Mat Black** (#000, `--ink`): photo mats, night sections, and text in light theme.
- **Carbon** (#242424): the page in dark theme. Text becomes white.
- **Muted** (`--muted`, text colour at 55% opacity; 50% in dark theme and night sections): captions, counters, dates and secondary links. These are the lowest values that keep small text at 4.5:1 on each ground; do not lower them.
- **Rule** (`--rule`, text colour at 14% to 18% opacity): the 1px hairlines between index rows.
- **Pill ground** (`--pill-bg`, text colour at 6% to 12% opacity): the tint behind pills.

### Named Rules

**The One Thread Rule.** Blue, violet and magenta appear together only as the thread: a single drawn line, in that order. They are not used as fills, backgrounds or text gradients.

**The Tokens Only Rule.** Page styles use the tokens and never hard-code a colour. This is what makes dark theme and night sections work without per-page overrides.

## Typography

**Display Font:** Geist (with Arial, sans-serif)
**Body Font:** Geist (same family)
**Label/Mono Font:** system monospace (`ui-monospace, SFMono-Regular, Menlo, monospace`), in blog code plates only

**Character:** One grotesque doing every job. Headlines get their voice from size and compression, not from a second typeface; body text relaxes the same face into something readable.

### Hierarchy

- **Display** (600, `--xl` clamp(46px, 7.47vw, 132px), line-height 1, tracking -0.068em): page headlines. Heroes go larger still, sized from the viewport (for example `calc((100vw - 2 * var(--pad)) / 6.3)` on the blog index) with line-height down to 0.86.
- **Headline** (600, `--lg` clamp(30px, 4.3vw, 76px), line-height 1, tracking -0.07em): statements, row titles, section openers. Fixed at 26px below 720px.
- **Title** (600, `--md` clamp(18px, 1.95vw, 28px), line-height 1, tracking -0.05em): the default text size of the site shell.
- **Body** (500, clamp(17px, 1.05vw + 5px, 21px), line-height 1.62, tracking -0.012em): blog prose only, in a column capped at 34em. `strong` steps up to 600.
- **Label** (600, `--sm` clamp(13px, 1.37vw, 19px)): navigation, pills, captions, counters and dates. Counters and dates use tabular numerals and the muted colour.

### Named Rules

**The One Family Rule.** Geist only, at 500 and 600, with system monospace for code. No serif, display or second sans is added.

**The Two Trackings Rule.** Display type is tight (-0.05em to -0.07em) with line-height near 1. Anything meant to be read for more than a line gets near-normal tracking (-0.012em) and line-height 1.62. Do not set paragraphs in display tracking.

## Layout

Pages run edge to edge with a single fluid margin, `--pad` (clamp(14px, 1.95vw, 28px)). `--gap` (clamp(8px, 1.17vw, 16px)) separates items in a grid; `--mat` (clamp(8px, 1.4vw, 22px)) is the width of the black border around a photograph. Vertical rhythm is set in viewport units (`svh`), so sections breathe with the screen.

Layouts are CSS grids with named or fractional columns, not a 12-column system. Recurring structures:

- **Index rows:** a narrow counter column, the title, and a right-hand cell (`2.6em 1fr auto`), divided by hairlines.
- **Photo rows:** photographs in a row share one height; each one's flex share is its aspect ratio, so nothing is cropped or stretched.
- **Reading column:** on blog posts, a centred 34em text column with a left band for the thread and section numerals. Code plates break out of the column equally on both sides.
- **Pinned index:** on the home page, covers scroll on the right while a numbered index stays pinned on the left and tracks the active row.

There is one breakpoint, `max-width: 720px`, where grids collapse to a single column and `--lg` becomes a fixed 26px. Everything else adapts through `clamp()`.

## Elevation & Depth

The system is flat. There are no box-shadows in the public pages. Depth is conveyed in two ways:

- **The mat.** A photograph is always inset in a Mat Black frame, which lifts it off the paper the way a print sits in a mount.
- **Day and night.** Sections switch between Darkroom Paper and Mat Black. A night section re-points `--accent`, `--muted`, `--rule` and `--pill-bg` so everything inside it keeps working.

The top bar is the one layered element: it is fixed above the page and uses `mix-blend-mode: difference` so it stays legible over paper, black and photographs without a background of its own.

## Shapes

Edges are square. Photographs, mats, sections and code plates all have sharp corners. The single radius in the system is the pill's 0.42em, shared by pills and top-bar links. The only borders are 1px hairlines in `--rule` between rows. The thread is the one organic form: a round-capped stroke, clamp(5px, 0.6vw, 10px) wide.

## Components

### Photo frame (`shell.frame` + `shell.inner`)

The signature component. A Mat Black box with the image inset by `--mat` on every side and `object-fit: cover` inside. On collection pages the mat is sized to the photograph so nothing is cropped.

### Night section (`shell.night`)

A Mat Black section with Darkroom Paper text and Night Blue as the accent. Used for the footer, the end of a blog post, the "next collection" row, blog code plates and the about page's night chapter.

### Pill (`shell.pill`)

- **Shape:** softly rounded tag (0.42em radius), padding 0.32em 0.5em.
- **Style:** label size on a 6% tint of the text colour. Informational, not a button.

### Links

- **Quiet link (`shell.link`):** muted, turning Cyanotype Blue on hover over 0.2s.
- **Inline link (`shell.u`):** underlined at 0.07em thickness with a 0.14em offset, turning blue on hover.
- **Focus:** a 2px Cyanotype Blue outline, offset 4px.

### Index row

Counter, title and a right-hand cell, with hairlines above and below and generous vertical padding (clamp(22px, 3.4vw, 52px)). On the blog index and about page, hovering one row fades the other titles to 35% opacity while the pointer is there, and a blue arrow takes the date's place. The home page's pinned index is different: its inactive titles stay dimmed at rest, so they sit at 55%, the lowest opacity that keeps them at 4.5:1 on paper; do not lower it. The numbers are deliberate: they are the book's plate and chapter numbers.

### Top bar

Fixed at `--pad` from the edges, label size, white under a difference blend. The current section and hovered links invert to a white pill with black text. It slides away while scrolling down and returns on scroll up (0.35s). Keyboard focus also brings it back, so focus never lands on a hidden link. Its focus ring is the standard 2px outline at a 4px offset, but white rather than Cyanotype Blue, so the difference blend keeps it legible on any ground.

### Footer

A night section: site map, contact links and the copyright line on a three-column grid (`1.6fr 2fr 5.4fr`).

### The thread

An SVG path with a three-stop gradient (Cyanotype Blue, Violet Thread, Magenta Dusk) that draws itself by animating `stroke-dashoffset` over 1.8s. On blog posts it becomes reading progress down the left band, and a 2px bar along the top on mobile.

### Motion

- Colour and opacity changes: 0.2s to 0.3s, `ease`.
- Movement (top bar, reveals): 0.35s to 0.6s, `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- The thread: 1.8s, `cubic-bezier(0.45, 0.05, 0.2, 1)`.
- The shell and every page stylesheet except the 404 page's carry a `prefers-reduced-motion: reduce` block.

## Do's and Don'ts

### Do:

- **Do** put every photograph in a `shell.frame` mat.
- **Do** build page styles on the shared tokens (`--paper`, `--text`, `--accent`, `--pad`, `--gap`, `--mat`, `--xl` to `--sm`).
- **Do** check every change in light theme, dark theme and inside a night section.
- **Do** use the numbered row with hairlines for any list of collections, posts or sections.
- **Do** give body text its own tracking and leading (The Two Trackings Rule).
- **Do** add a `prefers-reduced-motion` path for any new animation.

### Don't:

- **Don't** add a typeface. Geist at 500 and 600, plus system monospace for code, is the whole type system.
- **Don't** hard-code colours in page styles.
- **Don't** use MUI components or Tailwind colour utilities on public pages; `src/theme.ts` and `src/styles/globals.css` are a legacy layer.
