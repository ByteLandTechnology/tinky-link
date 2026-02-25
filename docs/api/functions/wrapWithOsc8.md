[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / wrapWithOsc8

# Function: wrapWithOsc8()

> **wrapWithOsc8**(`text`, `href`): `string`

Wraps text with OSC 8 hyperlink escape sequences to create a clickable link.

This function produces the complete escape sequence for a terminal hyperlink.
The resulting string can be written to the terminal to render a clickable link
that opens the specified href when clicked.

## Parameters

### text

`string`

The visible text to display for the hyperlink

### href

[`LinkHref`](../type-aliases/LinkHref.md)

The target URL for the hyperlink (string or URL object)

## Returns

`string`

The OSC 8 formatted string containing the hyperlink escape sequences

## Remarks

This function does NOT perform safety validation on the href. Callers should
use [validateHref](validateHref.md) to check the href before calling this function.
Unsafe hrefs can cause terminal rendering issues or enable injection attacks.

The function uses BEL (0x07) as the sequence terminator for maximum
compatibility with terminals that support OSC 8 hyperlinks.

## See

- [validateHref](validateHref.md) - Pre-validate hrefs before wrapping
- [OSC8_PREFIX](../variables/OSC8_PREFIX.md) - The escape sequence prefix

## Examples

```ts
import { wrapWithOsc8, validateHref } from "tinky-link";

const href = "https://example.com/docs";
const text = "Open Documentation";

// Validate first
const result = validateHref(href);
if (result.isSafe) {
  const hyperlink = wrapWithOsc8(text, result.normalizedHref);
  process.stdout.write(hyperlink);
}
```

```ts
// Direct usage (caller ensures href safety)
const link = wrapWithOsc8("Click here", "https://example.com");
// Output: '\x1B]8;;https://example.com\x07Click here\x1B]8;;\x07'
```
