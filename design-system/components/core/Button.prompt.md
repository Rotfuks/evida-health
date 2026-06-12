Primary action control — deep-teal solid by default; use for the one key action per screen.

```jsx
<Button variant="primary" size="md" onClick={start}>Kostenlos starten</Button>
<Button variant="secondary">Mehr zur Methodik</Button>
<Button variant="ghost" size="sm">Abbrechen</Button>
```

Variants: `primary` (deep teal), `secondary` (outline on white), `ghost` (quiet, fills muted on hover), `danger` (risk red). Sizes: `sm` / `md` / `lg`. Props: `fullWidth`, `disabled`, `iconLeft`, `iconRight`. Hover darkens the primary surface; focus uses the sage ring. Keep labels short and in sentence case.
