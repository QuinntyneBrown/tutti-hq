# Project Instructions (Tutti HQ)

## UI & Design Restraint

- **Do not over-specify.** Avoid adding labels, pills, counters, subtitles, or helper copy that narrate what is already visually obvious.
- **Whitespace is good. No fillers.** Prefer open space and clear visual hierarchy over explanatory subtitles, status banners, or decorative tags.
- **No redundant meta labels.** Never add labels like `"12-col grid"`, `"12-column grid · 5 cards"`, column numbers (`1..12`), or helper sentences describing how a mode works when the interface itself makes it clear.
- **Direct manipulation over button clutter.** In editable layouts, use drag handles to move and resize elements directly instead of rows of arrow, `+`, and `-` stepper buttons.
- **Keep secondary actions quiet.** Tuck card-level management actions (such as edit or delete) behind a clean `...` overflow menu rather than scattering icon toolbars across every surface.

## Issue Tracking

- Track all work as numbered Markdown epics and slices in `docs/issues/` rather than GitHub Issues.
- Create new issues from `docs/issues/TEMPLATE.md` using `NNN-short-slug.md` numbering (starting at `001`, never reusing numbers) and follow the conventions in `docs/issues/README.md`.
- **Living journeys rule:** Every change and every issue MUST update `docs/journeys.md` to reflect verified `Completion %` (based strictly on working, tested behavior) and updated `Estimate (days)`.
- Browse issues locally with `npm run issues` (`http://127.0.0.1:4321`).
