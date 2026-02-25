[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / HrefValidationReason

# Type Alias: HrefValidationReason

> **HrefValidationReason** = `"empty"` \| `"contains-control-char"` \| `"contains-osc-terminator"`

Categorized reason explaining why an href was rejected during validation.

## Remarks

Each reason corresponds to a specific validation failure in the pipeline:

- `empty`: The href is empty or contains only whitespace after trimming
- `contains-control-char`: The href contains ASCII control characters (0x00-0x1F, 0x7F-0x9F)
- `contains-osc-terminator`: The href contains OSC sequence terminators (BEL or ST)

Control characters and OSC terminators can break terminal rendering or
enable injection attacks when embedded in escape sequences.
