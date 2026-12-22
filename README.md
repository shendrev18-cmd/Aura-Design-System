# Aura

**A soft, friendly design system.** Rounded surfaces, gentle shadows, calm neutral canvases, and just enough colour — muted accents used sparingly, never as chrome. Every component is live, accessible, and one click from your clipboard.

Aura ships as plain HTML, CSS, and a single JavaScript file. No build step. No framework. No dependencies. Inter throughout.

## Preview

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

The site is the documentation: a bento-style showcase up top, then the full component library — browse by category in the sidebar, and toggle light/dark in the top bar.

## Install

```html
<link rel="stylesheet" href="css/aura.css">
<script src="js/aura.js" defer></script>

<!-- then use any component -->
<button class="btn btn--primary">Get started</button>
```

## Theming

Aura is driven entirely by CSS custom properties. Light and dark are the **same components reading a different token set**, so anything you build works in both automatically. Set the theme on the root element — it persists in `localStorage` and falls back to the system preference:

```html
<html data-theme="light"> <!-- or "dark" -->
```

```css
/* light (default) */
--bg:#f1f1ef; --card:#fff; --inset:#f0f0ee;
--text:#17181a; --text-2:#6a6c70;
--accent:#17181a; --accent-ink:#fff;        /* primary pill */

/* dark */
--bg:#0e0e0f; --card:#1a1a1c; --inset:#141416;
--text:#f4f4f5; --text-2:#a2a3a8;
--accent:#f4f4f5; --accent-ink:#141416;

/* muted accents, used sparingly */
--a-green:#5cb27a; --a-blue:#5b8def; --a-coral:#d9694d; --a-amber:#e4bd59;
```

Any element with `[data-theme-toggle]` flips the theme on click.

## What's inside

**Bento showcase** — a live grid of product widgets built entirely from Aura + CSS/SVG: thermostat dial, delivery tracker, product card, split-bill, savings chart, upload progress, OTP input, star rating, flight card, language card, and an audio waveform.

**Component library**

| Group | Components |
|------|------------|
| **Actions** | Button (primary / secondary / ghost / loading), Button group, Icon button |
| **Forms** | Text field, Textarea, Select, Search, Checkbox, Radio, Switch |
| **Navigation** | Tabs, Segmented control, Breadcrumb, Pagination, Dropdown menu |
| **Feedback** | Badge, Alert, Toast, Progress, Tooltip, Skeleton |
| **Overlays** | Modal dialog |
| **Data display** | Card, Stat, Avatar, List, Table, Accordion |

Interactive behavior (tabs, switches, accordion, dropdown, modal, toast, copy, dial, waveform, stars, OTP) is wired automatically from `data-*` attributes — no per-component JavaScript to write.

## Principles

1. **Soft, not loud.** Rounded corners, gentle shadows, generous whitespace.
2. **Neutral base, sparing colour.** The chrome stays calm; muted accents mark state (a green switch, a blue bar), never decorate.
3. **Type and space rank things.** Weight and whitespace create hierarchy.
4. **Accessible by default.** Roles, `aria-*` state, focus rings, and keyboard paths are built in.

## Project structure

```
aura-design-system/
├── index.html      # the showcase + component library
├── css/aura.css    # tokens + every component + bento widgets
├── js/aura.js      # interactions
├── README.md
└── LICENSE
```

## Note on imagery

The product shot (enamel kettle) and the avatars in the bento showcase are lightweight CSS/SVG and emoji stand-ins. They're intended to be swapped for rendered 3D art (e.g. generated with a 3D tool) without touching layout.

## License

[MIT](LICENSE). Use it in anything, forever.
