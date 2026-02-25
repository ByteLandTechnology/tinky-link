[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / Link

# Function: Link()

> **Link**(`props`): `ReactNode`

A terminal hyperlink component with OSC 8 support and safety validation.

The Link component renders clickable hyperlinks in terminal emulators
that support the OSC 8 protocol. It automatically validates href input
to prevent injection attacks and provides explicit unsafe fallback controls.

## Parameters

### props

[`LinkProps`](../interfaces/LinkProps.md)

The component props

## Returns

`ReactNode`

A React node for terminal rendering

## Remarks

The component follows a rendering pipeline:

1. **Detection**: The terminal is checked for OSC 8 capability via tinky-termcap.
2. **Validation**: The href is normalized and validated for safety
3. **State resolution**: Runtime state determines hyperlink behavior
4. **Theming**: Styles are resolved from the theme system
5. **Rendering**: Text is rendered with OSC 8 wrapping or plain text mode

When href is unsafe or OSC 8 is unsupported, the component can either apply
unsafe fallback to plain text or throw based on `unsafeHrefBehavior`.

## See

[LinkProps](../interfaces/LinkProps.md) - Full props documentation

## Example

```tsx
// Basic hyperlink
<Link href="https://example.com">Visit Example</Link>

// Show href suffix in plain-text mode
<Link href="https://example.com" showHref>
  Tinky-Link
</Link>
```
