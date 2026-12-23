# Aura

**A black & white component library.** Just `#000` and `#fff` with a neutral grey scale — no hues, no gradients-of-colour, no decoration. Soft shapes and gentle shadows carry the warmth instead. Every component is live, accessible, and one click from your clipboard.

Aura ships as plain HTML, CSS, and a single JavaScript file. No build step. No framework. No dependencies. Inter throughout.

## Pages

A focused homepage plus a shared **library shell** (persistent sidebar + search) across the element categories:

| Page | What's there |
|------|--------------|
| `index.html` | Homepage — hero and a small set of live demos, with links into the library |
| `components.html` | The full component collection, each in a **Preview / Code** viewer with copy |
| `icons.html` | The 24px line-icon set — click any icon to copy its SVG |
| `gradients.html` | Monochrome gradients (black / white / grey) with copy-ready CSS |
| `foundations.html` | Tokens — colour scale, shadows, radii, spacing, type |

The navbar links every page and highlights the current one; on mobile it collapses into a menu, and the library sidebar becomes a scrollable row.

## Preview

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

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
--bg:#fff; --card:#fff; --inset:#f3f3f3;
--text:#000; --text-2:#595959;
--accent:#000; --accent-ink:#fff;        /* primary pill */

/* dark */
--bg:#000; --card:#111; --inset:#0b0b0b;
--text:#fff; --text-2:#a0a0a0;
--accent:#fff; --accent-ink:#000;
```

There are no colour accents — state (a switch, a progress bar, a rating) renders in the ink `--accent`, so the whole system stays black & white. Any element with `[data-theme-toggle]` flips the theme on click.

## What's inside

Each demo sits in a **Preview / Code** viewer: see it live, flip to Code, hit Copy. The sidebar search filters by name (⌘K).

| Group | Components |
|------|------------|
| **Actions** | Button (primary / secondary / ghost / loading), Button group, Icon button |
| **Forms** | Text field, Textarea, Select, Search, Checkbox, Radio, Switch |
| **Navigation** | Tabs, Segmented control, Breadcrumb, Pagination, Dropdown menu |
| **Feedback** | Badge, Alert, Toast, Progress, Tooltip, Skeleton |
| **Overlays** | Modal dialog |
| **Data display** | Card, Stat, Avatar, List, Table, Accordion |

Interactive behavior (tabs, switches, accordion, dropdown, modal, toast, copy, Preview/Code viewer, star rating, OTP) is wired automatically from `data-*` attributes — no per-component JavaScript to write.

## References

Homepage layout takes cues from [bencho.dev](https://bencho.dev); the library's browse-and-organise model from [affectui.com](https://www.affectui.com). No code or assets from either site are used — only Aura's own components and styles.

## Principles

1. **Black & white only.** `#000`, `#fff`, and neutral greys. No hues.
2. **Soft, not loud.** Rounded corners, gentle shadows, generous whitespace do the work colour usually does.
3. **Type and space rank things.** Weight and whitespace create hierarchy.
4. **Accessible by default.** Roles, `aria-*` state, focus rings, and keyboard paths are built in.

## Project structure

```
aura-design-system/
├── index.html         # homepage — hero + a few live demos
├── components.html    # full component library (Preview / Code)
├── icons.html         # line-icon set
├── gradients.html     # monochrome gradients
├── foundations.html   # tokens
├── css/aura.css       # tokens + every component + layout
├── js/aura.js         # interactions
├── README.md
└── LICENSE
```

## License

[MIT](LICENSE). Use it in anything, forever.
