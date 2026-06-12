Selectable neutral chip for goals and filters — not for status (use `Badge`).

```jsx
<Tag selected onClick={toggle}>Herz</Tag>
<Tag onClick={toggle}>Schlaf</Tag>
```

`selected` gives a sage border + soft-mist fill. Provide `onClick` to make it interactive; `iconLeft` for an optional leading icon.
