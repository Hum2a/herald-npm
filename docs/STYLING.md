# Styling Herald

Herald React components are **unstyled by design**. Layout and appearance are controlled with `data-herald-*` attributes and `data-variant` on the widget root — style them with your own CSS.

## Attribute reference

| Attribute | Element | Purpose |
|---|---|---|
| `data-herald-widget` | Root container | Wraps trigger + panel |
| `data-variant` | On widget root | `modal`, `drawer`, `popover`, `banner`, or `inline` |
| `data-herald-trigger` | Button | Opens the panel |
| `data-herald-badge` | Span inside trigger | Unread count |
| `data-herald-panel` | Panel container | Entry list shell |
| `data-herald-panel-header` | Header row | Title + actions in `HeraldWidget` |
| `data-herald-list` | List | Entry container |
| `data-herald-item` | List item | Single entry; `data-unread="true"` when unread |
| `data-herald-title` | Heading | Entry title |
| `data-herald-body` | Div | Entry body |
| `data-herald-date` | Paragraph | Formatted date |
| `data-herald-version` | Span | Semver when present |
| `data-herald-loading` | Div | Loading indicator |

Variants do **not** change JavaScript behaviour — only the `data-variant` value for CSS selectors.

## Minimal example

```css
[data-herald-trigger] {
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  cursor: pointer;
}

[data-herald-badge] {
  background: #ef4444;
  border-radius: 999px;
  padding: 0 0.35rem;
  font-size: 0.75rem;
}

[data-herald-panel] {
  margin-top: 0.5rem;
  border: 1px solid #e4e4e7;
  border-radius: 12px;
  padding: 0.75rem;
  max-width: 24rem;
}

[data-herald-item][data-unread="true"] {
  border-left: 3px solid #3b82f6;
}
```

## Variant positioning

Use attribute selectors for layout differences:

```css
[data-variant="modal"] [data-herald-panel],
[data-variant="drawer"] [data-herald-panel] {
  position: fixed;
  z-index: 50;
  bottom: 1rem;
  right: 1rem;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

[data-variant="banner"] [data-herald-panel] {
  width: 100%;
  max-width: none;
}
```

## Reference implementation

See `apps/playground/src/styles.css` for a complete working stylesheet used in the consumer test app.
