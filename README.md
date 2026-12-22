# Aura

**A clean, monochrome design system.** Black, white, and the grays between — no accent colors, no gradients, no shadows, no glow. Hierarchy comes from type, space, and 1px borders. Every component is live, accessible, and one click from your clipboard.

Aura ships as plain HTML, CSS, and a single JavaScript file. No build step. No framework. No dependencies.

## Preview

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

The site is the documentation: browse components in the sidebar, toggle light/dark in the top bar, and copy any component's code from its card.

## Install

Drop the two files into your project and reference them:

```html
<link rel="stylesheet" href="css/aura.css">
<script src="js/aura.js" defer></script>

<!-- then use any component -->
<button class="btn btn--primary">Get started</button>
```

## Theming

Aura is driven entirely by CSS custom properties. Light and dark are the **same components reading a different token set** — so anything built with the tokens works in both automatically.

```css
/* dark (default) */
--bg:#000; --surface:#111; --surface-2:#171717;
--border:#242424; --text:#fff; --text-2:#a1a1a1;
--accent:#fff; --accent-ink:#000;

/* light */
--bg:#fff; --surface:#fafafa; --surface-2:#f2f2f2;
--border:#e8e8e8; --text:#111; --text-2:#5c5c5c;
--accent:#111; --accent-ink:#fff;
```

Set the theme on the root element; it persists in `localStorage` and falls back to the user's system preference:

```html
<html data-theme="dark"> <!-- or "light" -->
```

Any element with `[data-theme-toggle]` flips the theme on click.

## Components

| Group | Components |
|------|------------|
| **Actions** | Button (primary / secondary / ghost / sizes / loading / disabled), Button group, Icon button |
| **Forms** | Text field, Textarea, Select, Search, Checkbox, Radio, Switch |
| **Navigation** | Tabs, Segmented control, Breadcrumb, Pagination, Dropdown menu |
| **Feedback** | Badge, Alert, Toast, Progress, Tooltip, Skeleton, Spinner |
| **Overlays** | Modal dialog |
| **Data display** | Card, Stat, Avatar, List, Table, Accordion, Divider |

Interactive behavior (tabs, switches, accordion, dropdown, modal, toast, copy) is wired automatically from `data-*` attributes — no per-component JavaScript to write.

## Principles

1. **Monochrome.** The interface is neutral. Color, if any, belongs to your content, not the chrome.
2. **Borders over shadows.** Grouping is done with hairlines, not elevation.
3. **Type and space do the ranking.** Weight and whitespace create hierarchy where others reach for color.
4. **Accessible by default.** Roles, `aria-*` state, focus rings, and keyboard paths are built in.

## Project structure

```
aura-design-system/
├── index.html      # the component library site / docs
├── css/aura.css    # tokens + every component
├── js/aura.js      # interactions (theme, tabs, modal, copy, …)
├── README.md
└── LICENSE
```

## License

[MIT](LICENSE). Use it in anything, forever.
