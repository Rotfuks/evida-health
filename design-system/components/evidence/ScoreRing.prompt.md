The signature Evida evidence-score ring. Number in IBM Plex Mono; ring color auto-derives from the value (≥66 strong/green, ≥40 limited/amber, else weak/red).

```jsx
<ScoreRing value={82} label="Evidenz-Score" />
<ScoreRing value={48} size={72} level="limited" />
```

Override `level` to force a color, `animate={false}` to skip the sweep (e.g. in print).
