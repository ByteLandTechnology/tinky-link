[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / validateHref

# Function: validateHref()

> **validateHref**(`rawHref`): [`HrefValidationResult`](../interfaces/HrefValidationResult.md)

Validates whether an href can be safely embedded in OSC 8 escape sequences.

This function performs a multi-stage validation pipeline:

1. **Normalization**: Converts URL objects to strings and trims whitespace
2. **Empty check**: Rejects empty or whitespace-only values
3. **OSC terminator check**: Rejects values containing BEL or ST characters
4. **Control character check**: Rejects values containing C0/C1 control characters

The validation order is intentionally designed to provide precise diagnostic
information. OSC terminator detection takes precedence over generic control
character detection because it represents a more specific security risk.

## Parameters

### rawHref

[`LinkHref`](../type-aliases/LinkHref.md)

The href input to validate (string or URL object)

## Returns

[`HrefValidationResult`](../interfaces/HrefValidationResult.md)

A [HrefValidationResult](../interfaces/HrefValidationResult.md) with validation status and reason

## See

- [HrefValidationResult](../interfaces/HrefValidationResult.md) - Return type documentation
- [HrefValidationReason](../type-aliases/HrefValidationReason.md) - Possible rejection reasons
- [normalizeHref](normalizeHref.md) - Normalization logic

## Example

```ts
// Valid href
const valid = validateHref("https://example.com/docs");
console.log(valid.isSafe); // true
console.log(valid.normalizedHref); // 'https://example.com/docs'

// Empty href
const empty = validateHref("   ");
console.log(empty.isSafe); // false
console.log(empty.reason); // 'empty'

// Unsafe href with control character
const unsafe = validateHref("https://evil.com\u0000");
console.log(unsafe.isSafe); // false
console.log(unsafe.reason); // 'contains-control-char'
```
