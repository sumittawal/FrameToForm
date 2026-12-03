---
name: frame-to-form
description: Build an Angular page in this app from a Figma frame and/or a Jira ticket, mapped through the sat-prime/PrimeNG registries. Use when the user gives a figma.com link, a Jira key or link (FTF-…), or a spec doc and asks to build, implement or update a page.
---

# Frame to Form

Turn a design (Figma frame) and/or requirements (Jira ticket, doc) into one Angular page. Every design element passes through the **registries** in `design-system/`; sat-prime wins over PrimeNG. Output is local changes only: no commit, no PR, no writes to Jira or Figma.

## 1. Inputs

Collect what was given: Figma URL (file key + node id), Jira key, doc. With none of them, ask for one and stop.

Done when: each input is either read in full or named as missing.

## 2. Requirements (Jira / doc)

Read the ticket with the Atlassian connector (`getJiraIssue`, view `evidence`, cloud `sumittawal13.atlassian.net`). Extract the **scope**, every **acceptance criterion**, and every **gap**: behaviour the ticket leaves open (what a button does, what a filter applies to, paging, empty states, widths).

For each gap pick a default that matches the design and keeps logic simple; check defaults against each other for contradictions. Ask the user only when no reasonable default exists. Comment on the ticket only after the user says yes.

Done when: every acceptance criterion and every gap has a line in your working notes, gaps each with a default.

## 3. Design (Figma)

Read the frame: size, layer tree (instance names, `Show status`/`Tone`), text and sample data, a screenshot. Access routes and their gotchas are in [figma-access.md](figma-access.md); read it before the first Figma call.

Done when: every visible element of the frame is named (component instance or plain layout) and the sample data is transcribed.

## 4. Resolve through the registries

For each instance, look up `figma.component` in `design-system/component-registry.json` and use its `satPrime` entry; fall back to `primeng` only when `satPrime` is null. Map `Show status` + `Tone` per `figmaStatusDot`. For each variable, apply `figmaNaming.rule` from `design-system/token-registry.json`.

An element with no registry entry still gets built (closest sat-prime, else PrimeNG) and goes on the **flag list**. When the design or code reveals a new mapping, add it to the registry in the same change.

Done when: every element from step 3 maps to a registry entry or sits on the flag list.

## 5. Build

Load the `angular-developer` skill. Check PrimeNG APIs with the `primeng` MCP (`get_example`, `get_component`). Follow `CLAUDE.md`.

- One parent component per page, `src/app/<page>/<page>.ts` + `.html`, lazy-loaded from `app.routes.ts`. Split child components only when a piece repeats or has its own state. `src/app/invoice-dashboard/` is the reference example.
- Types and business logic as pure functions in `<entity>.ts` (e.g. `invoice.ts`), one Vitest test per acceptance criterion or gap default in `<entity>.spec.ts`.
- Mock data in `<entity>-mock-data.ts`, transcribed from the frame's sample data; extra rows only where the design implies more (e.g. paginator page count).
- Filter bars and inputs: Signal Forms `[formField]`; it binds PrimeNG components directly.
- Colours and spacing: `--sat-*` / `--p-*` tokens only.
- Every field has a visible `<label satLabel>`; `p-select` also gets `ariaLabelledBy="<label id>"` (PrimeNG otherwise names it after its placeholder).

Done when: every acceptance criterion has code and a test, and every element from step 4 is in the template.

## 6. Gates (blocking)

Run with Node 24: `export PATH="$HOME/.nvm/versions/node/v24.22.2/bin:$PATH"` (the default Node is too old for Angular CLI 22).

1. `npm test -- --watch=false`: checker self-test, `check:design`, Vitest. Fix violations in the code, not by loosening the registry.
2. `npx ng build`.
3. Run the app and compare it with the Figma screenshot at the frame's width: start `npx ng serve --port 4200` with Bash in the background, then `preview_start` the `frame-to-form` entry in `.claude/launch.json` (the preview launcher itself cannot start servers from `~/Documents`). Exercise each acceptance criterion in the browser and read the accessibility tree for unnamed controls.

Done when: all three pass, or each failure is named with its output.

## 7. Report

Tell the user: files changed; acceptance criteria met; gap defaults chosen; the flag list; anything not verified (axe is not installed, widths not checked, etc.). Leave the work uncommitted.
