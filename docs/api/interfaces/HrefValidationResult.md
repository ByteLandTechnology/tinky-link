[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / HrefValidationResult

# Interface: HrefValidationResult

Result object returned by [validateHref](../functions/validateHref.md) containing validation status
and normalized href value.

## Remarks

The `isSafe` property determines whether the href can be safely embedded
in OSC 8 escape sequences. When `isSafe` is `false`, the `reason` property
explains why validation failed.

## Example

```ts
const result = validateHref("https://example.com");

if (result.isSafe) {
  // Safe to use in OSC 8 sequences
  console.log(result.normalizedHref);
} else {
  // Handle rejection
  console.error(`Rejected: ${result.reason}`);
}
```

## Properties

### isSafe

> `readonly` **isSafe**: `boolean`

Indicates whether the normalized href can be safely embedded in OSC 8 sequences.

When `true`, the href passed all safety checks and can be used for terminal
hyperlink rendering. When `false`, check `reason` for the rejection cause.

---

### normalizedHref

> `readonly` **normalizedHref**: `string`

The normalized href string after type coercion and whitespace trimming.

This value is always a trimmed string, regardless of whether the input
was a string or URL object. It is safe to display this value in plain
text even when `isSafe` is `false`.

---

### reason?

> `readonly` `optional` **reason**: [`HrefValidationReason`](../type-aliases/HrefValidationReason.md)

The rejection reason when `isSafe` is `false`.

This property is only present when validation fails. It provides
categorized diagnostic information for error handling and logging.
