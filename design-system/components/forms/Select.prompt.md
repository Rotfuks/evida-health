Styled native select with a monoline chevron.

```jsx
<Select label="Sortieren nach" value={sort} onChange={e => setSort(e.target.value)}
  options={[{value:"score",label:"Evidenz-Score"},{value:"name",label:"Name"}]} />
```

`options` accepts plain strings or `{value,label}` objects.
