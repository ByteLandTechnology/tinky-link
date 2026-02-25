[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / LinkProps

# Interface: LinkProps

Props for the [Link](../functions/Link.md) component.

## Remarks

The Link component accepts a href destination and optional children for
the visible label. If children is omitted, the normalized href is used
as the label text.

## Properties

### aria-hidden?

> `readonly` `optional` **aria-hidden**: `boolean`

Whether to hide from screen readers

---

### aria-label?

> `readonly` `optional` **aria-label**: `string`

Accessibility label for screen readers

---

### children?

> `readonly` `optional` **children**: `ReactNode`

Visible label text (defaults to normalized href)

---

### disabled?

> `readonly` `optional` **disabled**: `boolean`

Whether hyperlink behavior is disabled

---

### href

> `readonly` **href**: [`LinkHref`](../type-aliases/LinkHref.md)

The hyperlink destination

---

### showHref?

> `readonly` `optional` **showHref**: `boolean`

Whether to append visible href suffix text

---

### unsafeHrefBehavior?

> `readonly` `optional` **unsafeHrefBehavior**: `"render-text"` \| `"throw"`

Strategy for unsafe href values

---

### variant?

> `readonly` `optional` **variant**: [`LinkVariant`](../type-aliases/LinkVariant.md)

Visual variant for theme styling

---

### wrap?

> `readonly` `optional` **wrap**: `"wrap"` \| `"end"` \| `"middle"` \| `"truncate-end"` \| `"truncate"` \| `"truncate-middle"` \| `"truncate-start"`

Text wrapping strategy
