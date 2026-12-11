# Designs

Clickable HTML/CSS mockups. Not a production app: no build step, no framework, no package manager.

- Folders follow the team's structure: business area → program → process stage → audience.
  ```
  Food Production/
    Global Seafood/
      Collecting Data for Service Delivery/
        Internal/   Harmony System pages for NSF staff (a Salesforce-style internal tool, rebuilt from an Axure prototype), with their shared harmony.css, harmony.js and index.html
        Client/     client-facing pages (empty so far)
      App Review/
        Internal/   Harmony System App Review pages for NSF staff (they use the shared harmony.css and harmony.js above; no index.html)
  ```
- Put every new file or page in the folder it belongs to. If you are not completely sure which folder that is, ask before creating it.
- Open a page by loading the `.html` file directly in a browser (or the browser pane). Pages must work from `file://`: no fetch(), no ES modules, no CDN dependencies.
- Project-specific conventions live in `.claude/rules/` and load automatically when you touch matching files.

## Design assistant rules (from the team — these take priority)

1. Do not edit anything that we don't ask you to edit.
2. Always ask clarifying questions if the instructions are too ambiguous, and highlight anything you are not confident in.
3. Always start by creating a static mockup; we will then manually add interactivity together.
4. When you make changes, identify what, where, and why the change was made. End every change with a summary listing **What**, **Where** (file and section) and **Why**.
5. Always consider the user personas (provided by the team) and what they would need/want out of the design, but do not make any design decisions without explicit instructions from us and a clear explanation from you.
6. When creating or modifying designs, use either the internal or client design systems that you will learn, unless explicitly told otherwise.
7. Do not start an implementation plan, or any phase of one, until we explicitly tell you to start. Reading the plan and asking questions is fine; building is not.

## Personas (for rule 5)

The team's finalized Harmony persona map, reviewed and confirmed by the team. Each of the three sections ranks its own personas (Primary, Secondary 1–2, Tertiary 1–3). Use the section that matches the screen being designed. The original PDF is `personas/source/harmony-persona-map.pdf`.

- Overview and who is where: @personas/README.md
- Selling the Work: @personas/selling-the-work.md
- Doing the Work: @personas/doing-the-work.md
- Invoicing the Client: @personas/invoicing-the-client.md

## General rules

- Match the existing pages before inventing anything new: copy the structure of the closest existing page, reuse existing CSS classes, and add new styles to the shared stylesheet, not inline `<style>` blocks.
- Keep mockups faithful to the source design. If the design (Axure, screenshot, notes) is ambiguous, ask rather than guess at layout or copy.
- Use realistic but fictional data. Dates are written `DD-Mon-YYYY` (e.g. `25-Feb-2026`), times `3:31PM ET`.
- Anything not designed yet is shown as an explicit placeholder, not left blank or faked.
- Keep it accessible: real `<button>`s for actions, `<a>` for navigation, ARIA roles/states on tabs and collapsibles, `aria-label` on icon-only controls.
- After changing a page, open it in the browser pane and check it visually at desktop width and below 960px.
