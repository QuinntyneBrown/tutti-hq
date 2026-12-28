# Tutti HQ Issues

All work in Tutti HQ is tracked as numbered Markdown epics and slices in `docs/issues/` rather than GitHub Issues. Copy [TEMPLATE.md](TEMPLATE.md) when opening a new issue.

## Browsing Issues Locally

Start the zero-dependency Issues Viewer from the repository root:

```sh
npm run issues
```

Then open **http://127.0.0.1:4321**. Override the port when needed:

```sh
# bash / zsh
PORT=5000 npm run issues

# PowerShell
$env:PORT=5000; npm run issues
```

You can also open `tools/issues-viewer/index.html` directly from disk and choose the repository folder (or its `docs/` folder) to browse in local folder mode.

## Conventions

- **File naming:** `NNN-short-slug.md`, zero-padded from `001` without gaps. Issue numbers are permanent identities and are never reused. `TEMPLATE.md` is ignored by the viewer; this `README.md` is shown as the overview page.
- **Title:** First `# ` heading formatted as `# NNN — Title`.
- **Metadata line:** First line containing `**Status:**`, with fields separated by `·`:

  ```markdown
  **Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days · **Depends on:** #001
  ```

  - **Status:** `Open`, `In progress`, or `Completed` (`Done` and `Closed` also count as completed).
  - **Type:** `Slice` or `Epic`. Epics track child slices and are excluded from slice completion and effort metrics.
  - **Journey:** Journey code from [journeys.md](../journeys.md) (`J01`–`J13`) when applicable, or `n/a`.
  - **Effort:** Estimated effort in days (e.g. `0.5 days`, `2 days`).
  - **Depends on:** Optional prerequisite issue numbers (e.g. `#001, #002`) or `None`.
- **Living journeys rule:** Every change and every issue MUST update [docs/journeys.md](../journeys.md) to reflect verified `Completion %` (based strictly on working, tested behavior) and updated `Estimate (days)`.
- **Dependencies:** List prerequisite issues in `**Depends on:**` and/or under a `## Dependencies` heading using `#NNN` references or relative Markdown links (for example, `[001 — Workspace scaffold](001-workspace-scaffold.md)`). Unresolved dependencies surface in the viewer rail and render as clickable status links at the top of the issue detail pane.
- **Checklists:** Standard `- [ ]` and `- [x]` task items are counted per issue and aggregated across slices.
- **Linked documentation:** Relative links to `.md` files under `docs/` (such as [project-brief.md](../project-brief.md), [journeys.md](../journeys.md), [designs.md](../designs.md), [L1.md](../specs/L1.md), and [L2.md](../specs/L2.md)) open in place inside the viewer.

## Backlog

No numbered epics or slices have been filed yet. Start with `001-<slug>.md` using [TEMPLATE.md](TEMPLATE.md).
