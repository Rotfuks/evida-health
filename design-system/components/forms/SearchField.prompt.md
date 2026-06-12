Pill search input — the supplement library's primary entry point.

```jsx
<SearchField value={q} onChange={e => setQ(e.target.value)} onClear={() => setQ("")}
  placeholder="Suche Supplements nach Ziel, Evidenz oder Risiko" />
```

Leading magnifier is built in; pass `onClear` to show the clear button when there's a value.
