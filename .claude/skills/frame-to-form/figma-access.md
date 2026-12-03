# Reading Figma

The kit and all app pages live in one file, key `eHXiIPeRKwk2Ko8Sdv2e54` (the user's copy of the PrimeNG UI Kit, Drafts, Starter plan). App pages sit on pages like "Invoice Dashboard"; kit components each have a page named after the component.

Pick the first route that works.

## Route A: Figma MCP

Call `whoami` first (it does not count against the limit). On a Starter plan the MCP allows about 20 calls a month, so spend them on `get_design_context` / `get_screenshot` for the target node only, after `create_session`. On a paid plan, use it freely. Load `/figma-design-to-code` before `get_design_context`.

## Route B: signed-in in-app browser

Open the node URL in the built-in browser (`https://www.figma.com/design/<key>/x?node-id=<a>-<b>`); the user stays signed in there. Wait ~15s for the file to load. Figma's canvas is pixels, but its side panels are DOM, so read them with `javascript_tool` on `document.body.innerText`:

- **Layer tree:** Option-click the frame's arrow in the Layers panel to expand all. The list is virtualized: scroll the panel (~10 ticks at a time) and read after each scroll. Instance names are the kit component names (`DatePicker`, `DataTable`, `Status dot`, `Paginator`).
- **Instance properties:** click a layer; the right panel text lists component properties (`Show status`, nested `Sat Status Dot` → `Tone`, `Scheme`) and the component description, which names the PrimeNG tag.
- **Variables:** left rail → Variables. Collections Color Scheme / Dimension / Primitive; use mode "Aura Light" / "Aura".
- **Find across pages:** `cmd+f`, type, then "See results on other pages".
- **Sample data and look:** `zoom` screenshots of the frame. Close the "Import and export variables" promo if it covers content.

## Route C: signed-out browser

Link-viewable, so screenshots work without signing in, but no panels: layout and sample data only. Map components by eye and put every element on the flag list as "unverified".
