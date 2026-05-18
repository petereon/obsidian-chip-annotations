# Chip Annotations

An [Obsidian](https://obsidian.md) plugin that replaces regex-matched text with inline styled chips — entirely config-driven, no hard-coded patterns.

## Features

- **Config-only rules** — define any number of regex patterns; each gets its own chip style and color
- **Live Preview** — chips render in the editor; cursor on a line reveals the raw text
- **Reading mode** — chips render in published/preview HTML via a Markdown post-processor
- **Click to reveal** — clicking a chip moves the cursor to the match position
- **JS transform** — a small arrow function maps the match (and capture groups) to chip display text
- **First-match-wins** — overlapping rules don't stack; earliest enabled rule takes the position

## Installation

### From a release

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](../../releases/latest)
2. Create `<vault>/.obsidian/plugins/obsidian-chip-annotations/` and place the three files inside
3. In Obsidian: **Settings → Community plugins → enable Chip Annotations**

### For development

```sh
git clone https://github.com/petervyboch/obsidian-chip-annotations
cd obsidian-chip-annotations
bun install
bun run build
```

Then symlink or copy the folder into your vault's plugins directory and enable the plugin.

## Usage

Open **Settings → Chip Annotations** to manage rules. Each rule has four fields:

| Field | Description |
|---|---|
| **Regex** | Pattern source (no flags). Capture groups become transform arguments. |
| **Transform** | JS arrow function: `(fullMatch, ...captureGroups) => string` |
| **Color** | Any CSS value: `var(--color-orange)`, `#ff6b6b`, `rgba(255, 107, 107, 0.8)` |
| **Enabled** | Toggle to disable a rule without deleting it |

Rules are evaluated in order; the first rule whose pattern matches a position wins.

### Transform function

The transform receives the full match as the first argument, then each capture group:

```js
// Strip wrapping brackets, show only the date
(_, date) => `📅 ${date}`

// Reformat to locale string
(_, date) => `📅 ${new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`

// Show priority badge
(_, level) => level === "high" ? "🔴 high" : "🟡 " + level
```

Transform errors are caught silently; the raw text is left unchanged and a warning is logged to the console.

### Color values

Any valid CSS color works:

```
var(--color-orange)        # Obsidian theme variable
var(--interactive-accent)  # follows accent color setting
#e06c75                    # hex
rgba(224, 108, 117, 0.9)   # rgba
```

### Example rules

```json
[
  {
    "name": "Due date",
    "regex": "\\[due::\\s*(\\d{4}-\\d{2}-\\d{2})\\]",
    "transform": "(_, date) => `📅 ${date}`",
    "color": "var(--color-orange)"
  },
  {
    "name": "Priority",
    "regex": "\\[priority::\\s*(high|medium|low)\\]",
    "transform": "(_, p) => p === 'high' ? '🔴 high' : p === 'medium' ? '🟡 medium' : '🟢 low'",
    "color": "var(--interactive-accent)"
  },
  {
    "name": "Status tag",
    "regex": "#(in-progress|blocked|done)",
    "transform": "(_, s) => s",
    "color": "var(--color-blue)"
  }
]
```

## Development

```sh
bun install
bun run dev      # watch + rebuild
bun run build    # production build
bun run test     # jest test suite
```

Requires Obsidian ≥ 1.4.0.

## License

MIT
