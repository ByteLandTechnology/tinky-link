[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / useHyperlinkSupport

# Function: useHyperlinkSupport()

> **useHyperlinkSupport**(): `boolean`

Checks if the terminal supports OSC 8 hyperlinks.

This hook uses terminal name detection from `tinky-termcap` and falls back
to checking well-known environment variables to determine support.

## Returns

`boolean`

`true` if the terminal supports hyperlinks, `false` otherwise.

## Example

```tsx
const isSupported = useHyperlinkSupport();
if (isSupported) {
  // render OSC 8 link
}
```
