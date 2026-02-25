[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / defaultLinkTheme

# Variable: defaultLinkTheme

> `const` **defaultLinkTheme**: `ComponentTheme`\<[`LinkThemeProps`](../interfaces/LinkThemeProps.md)\>

Default theme contract for the Link component.

This object defines the default styling behavior for all Link instances.
It implements the `ComponentTheme` interface from `tinky-theme` and
provides a style slot for the label element.

## Remarks

The theme exposes three style slots:

- `container`: Styles the wrapper when suffix is shown
- `label`: Styles the main link label
- `href`: Styles the optional href suffix

The default theme implements these visual behaviors:

- Links are underlined when hyperlinks are enabled
- Unsafe links appear yellow (warning state)

## See

- [LinkThemeProps](../interfaces/LinkThemeProps.md) - Props passed to the style slot function
- [LINK_COMPONENT_NAME](LINK_COMPONENT_NAME.md) - Theme registry key
- [LinkTheme](../type-aliases/LinkTheme.md) - Type alias for this theme object

## Example

```tsx
// Using the default theme
import { Link } from "tinky-link";

<Link href="https://example.com">Default styled link</Link>;

// Overriding the label slot
import { ThemeProvider } from "tinky-theme";

<ThemeProvider
  theme={
    {
      components: {
        Link: {
          styles: {
            label: (props) => ({
              color: "magenta",
              bold: true,
            }),
          },
        },
      },
    } as unknown as Theme
  }
>
  <Link href="https://example.com">Custom styled link</Link>
</ThemeProvider>;
```
