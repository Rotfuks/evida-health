Square control for a single monoline icon (search, settings, back). Always pass `aria-label`.

```jsx
<IconButton aria-label="Suche" variant="soft">
  <svg width="20" height="20" /* lucide search */></svg>
</IconButton>
```

Variants: `ghost` (default), `soft` (muted fill), `outline`, `solid` (deep teal). Sizes `sm`/`md`/`lg` map to 32/40/48px — keep tap targets ≥44px on mobile (`lg`).
