[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / LinkThemeProps

# Interface: LinkThemeProps

Runtime props passed to Link theme style slot functions.

These props provide context about the current Link state, allowing
theme functions to adjust styling based on validation results.

## Example

```ts
// Inside a theme style function
const labelStyle = (props: LinkThemeProps): TextProps => {
  return {
    color: props.isUnsafe ? "yellow" : "cyan",
    underline: props.isHyperlinkEnabled,
  };
};
```

## Properties

### disabled

> `readonly` **disabled**: `boolean`

Whether link is disabled and rendered as plain text.

---

### isHyperlinkEnabled

> `readonly` **isHyperlinkEnabled**: `boolean`

Whether OSC 8 hyperlink output is active

---

### isUnsafe

> `readonly` **isUnsafe**: `boolean`

Whether the href failed safety validation

---

### showHref

> `readonly` **showHref**: `boolean`

Whether href suffix is visible in terminal output.

---

### variant

> `readonly` **variant**: [`LinkVariant`](../type-aliases/LinkVariant.md)

Visual variant selected by the caller.
