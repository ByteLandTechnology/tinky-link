[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / normalizeHref

# Function: normalizeHref()

> **normalizeHref**(`rawHref`): `string`

Normalizes a [LinkHref](../type-aliases/LinkHref.md) input to a trimmed string.

This function removes leading/trailing whitespace from the result.
The normalized value is suitable for both validation and plain-text display.

## Parameters

### rawHref

[`LinkHref`](../type-aliases/LinkHref.md)

The raw href input from component props

## Returns

`string`

The normalized href string with whitespace trimmed

## Example

```ts
normalizeHref("  https://example.com  "); // 'https://example.com'
normalizeHref(""); // ''
```
