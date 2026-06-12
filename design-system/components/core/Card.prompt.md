The central Evida surface. Rounded 20px, soft shadow, lots of padding, one main statement.

```jsx
<Card eyebrow="Supplement" title="Omega-3" trailing={<Badge tone="strong" dot>Gut belegt</Badge>}>
  <p className="prose">Zielbezug: Herz, Entzündungsbalance, Gehirn.</p>
</Card>
```

Header is optional — pass `eyebrow`, `title`, and/or `trailing` (badge, score, icon). Set `interactive` for a hover lift on clickable cards. Don't overload: evidence, risk and goal-relevance belong in separate rows, not crammed into one line.
