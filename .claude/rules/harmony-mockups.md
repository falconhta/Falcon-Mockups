---
paths:
  - "Food Production/**"
---

# Harmony System mockups (everything under Food Production/)

## What this is (confirmed by the team)

- Harmony System is NSF's **internal experience site** for NSF staff, not the client portal.
- It uses the **internal Harmony design system** (Design assistant rule 6).
- **The design system source of truth is the team's "Harmony Design System" artifact** (https://claude.ai/artifact/1PEFGFyUQWkqFpPe57ZbTz, slug `031a86a9-95f7-4191-9705-b51d51e7c005`), unless the team says otherwise. Read it (tokens, component CSS and component READMEs) before choosing colors, fonts or component styles.
- **Do not edit the Harmony Design System artifact without explicit permission from the team.** Only read it.
- `harmony.css` follows the artifact: where the artifact defines a value, `harmony.css` uses it under the artifact's token name. If the two disagree, the artifact wins; update `harmony.css` to match (with permission, per Design assistant rule 1), never the other way round. If the artifact does not define something, ask rather than invent a value.

## Page skeleton

There is **one shared copy of `harmony.css` and `harmony.js`**, in `Food Production/Global Seafood/Collecting Data for Service Delivery/Internal/`. Pages in other folders link those copies with a relative path (e.g. `../../Collecting Data for Service Delivery/Internal/harmony.css`); never make a second copy.

Every page links `harmony.css` in `<head>` and loads `harmony.js` as the last thing in `<body>`. Do not hand-write the global header, app nav or project record header: `harmony.js` injects them from `<body>` data attributes:

| Attribute | Meaning |
|---|---|
| `data-nav` | Active top-nav item (`Home`, `Opportunities`, `Quotes`, `Projects`, `Invoicing`, `Dashboards`, `Products`) |
| `data-standard` | Service/Standard in the record header; omit it for pages without a project record header |
| `data-entity-label` | Label for the account field (default `Account Name`) |
| `data-home` | Target of the Home nav item and back links (default `index.html`) |

Page content goes in `<main>`. Project ID/name/account come from the `PROJECT` constant in `harmony.js`; change them there, never per page.

## Naming

- Files: `<scheme>-<page-or-state>.html`, kebab-case, e.g. `asc-farm-collecting-data-in-progress.html`, `msc-collecting-data-in-progress.html`.
- Page `<title>`: `Seafood (<SCHEME>) – <Page/State> · Harmony System`.
- When a page exists for several schemes (ASC FARM, MSC…), keep the variants structurally identical and only change scheme-specific text, so they can be diffed.

## Components (reuse these classes)

- **Stage path**: `.card.path-card` with `<ol class="path">`; stages get `.done`, `.current` (with `aria-current="step"`) or `.current-outline` (wrap the label in a `<span>`).
- **Two-column layout**: `.columns` > `.card.panel`.
- **Tabs**: container `.tabs[role=tablist][data-tabs]`, buttons `role="tab"` with `aria-selected` and `aria-controls`; panels `.tab-panel[role=tabpanel]`, non-active ones `hidden`.
- **Collapsible section**: `.section` > `button.section-head[aria-expanded][aria-controls]` with `<span class="chev"></span>`, then `.section-body`.
- **Tables**: `table.grid` for bordered data tables, `table.kv` for key/value details; status cells use `td.status-progress`, `td.status-sent`, `td.status-complete`.
- **Buttons**: `.pill` (secondary) and `.pill.brand` (primary), grouped in `.btn-row`; header actions use `.btn-group`.
- **Badges**: `.status-badge.ok` / `.status-badge.bad`. Timestamps/notes under a table: `.meta`.
- **Tasks**: `.task-card` with an `h3` + `.task-icon`, followed by `a.view-all`. In the Assigned column, use the persona's full name (e.g. `Paula Wolfe`), not "Me". Do not change existing pages that still say "Me" unless asked.

## Behaviour

- **New pages follow Design assistant rule 3 (in CLAUDE.md): build a static mockup only.** Do not add pop-up messages (`data-toast`), click behaviour, working tabs or collapsibles, or any new JavaScript. The team adds interactivity together afterwards.
- The existing pages (`asc-farm-collecting-data-in-progress.html`, `msc-collecting-data-in-progress.html`) and `harmony.js` already have some interactivity: pop-up messages on buttons, switchable tabs and collapsible sections. Leave them as they are. This is described here so you recognise it, not so you copy it into new pages.
- Tabs or areas not designed yet get `<div class="empty">X — not designed in this prototype.</div>`.
- Links to other mockup pages use relative filenames; links with no destination use `href="#"`.

## Styling

- Colors come from the CSS variables in `:root` of `harmony.css`. Prefer the Harmony Design System token variables (e.g. `--primary-indigo`, `--nsf-blue`); add a new variable instead of hard-coding a new hex value, and only add a token the artifact defines, with its name and value.
- Avoid inline `style=""` except for one-off table column widths/heights carried over from the source design.
- Keep the `@media (max-width: 960px)` behaviour working when adding layout.
- Changes to `harmony.css` or `harmony.js` affect every page: check at least two pages after editing them.
