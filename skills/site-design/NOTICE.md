# Notice

The files under `reference/` are derived from [Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, version 4.11.1 (commit `2fc5e14`), used under the Apache License 2.0. A copy of the license is in [LICENSE](LICENSE).

## Changes from the original

- Kept 15 of the reference playbooks: `adapt`, `animate`, `audit`, `bolder`, `clarify`, `craft-floor`, `critique`, `critique-rubric`, `distill`, `document`, `layout`, `optimize`, `polish`, `quieter`, `typeset`. Everything else was dropped, including the engine binary, scripts, hooks, sub-agent definitions, live mode, and the native iOS and Android references.
- Removed every call to the `impeccable` launcher (context loading, the detector, screenshots, motion capture, critique and audit storage) and replaced it with this repository's own tools: the browser, `playwright-cli`, and `pnpm run lint` / `pnpm run check`.
- `critique.md`: rewrote Setup, Assessment Orchestration and Assessment B, and removed snapshot persistence.
- `document.md`: removed the `.impeccable/design.json` sidecar and seed mode.
- `animate.md`, `layout.md`, `typeset.md`, `polish.md`, `audit.md`: rewrote the verification and mechanical-scan steps; removed live-mode parameters.
- Removed references to `PRODUCT.md` and to commands that were not kept.
- `SKILL.md` is new and specific to this site.
