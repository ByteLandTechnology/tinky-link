[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / LINK_COMPONENT_NAME

# Variable: LINK_COMPONENT_NAME

> `const` **LINK_COMPONENT_NAME**: `"Link"` = `"Link"`

Theme registry key for the Link component.

This constant is used as the lookup key when registering or retrieving
Link component themes from the `tinky-theme` system.

## Example

```ts
import { LINK_COMPONENT_NAME, defaultLinkTheme } from "tinky-link";
import { useComponentTheme } from "tinky-theme";

const { styles } = useComponentTheme(
  LINK_COMPONENT_NAME,
  defaultLinkTheme,
  props,
);
```
