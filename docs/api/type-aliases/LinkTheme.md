[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / LinkTheme

# Type Alias: LinkTheme

> **LinkTheme** = _typeof_ [`defaultLinkTheme`](../variables/defaultLinkTheme.md)

Type alias for the Link theme object.

This type is useful for creating type-safe theme overrides and for
extending the default theme in application code.

## Example

```ts
import { defaultLinkTheme, type LinkTheme } from "tinky-link";

// Type-safe partial override
const myOverride: Partial<LinkTheme> = {
  styles: {
    label: (props) => ({ color: "green" }),
  },
};
```
