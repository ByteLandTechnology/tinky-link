[**tinky-link**](README.md)

---

# tinky-link

## Remarks

## Features

- **OSC 8 Hyperlinks**: Renders clickable links in supporting terminals
- **Safety Validation**: Automatic protection against injection attacks
- **Fallback Control**: Configurable visible href suffix and strict unsafe handling
- **Themeable**: Integration with the `tinky-theme` system
- **Type-Safe**: Comprehensive TypeScript type definitions

## Quick Start

```tsx
import { Link } from "tinky-link";

export function App() {
  return <Link href="https://example.com">Visit Example</Link>;
}
```

## Fallback and strict mode

When OSC 8 is not available (e.g., unsafe href, unsupported terminal),
the component uses unsafe fallback by default. Use `unsafeHrefBehavior`
to choose fallback behavior, or set `showHref` to render a visible suffix.

```tsx
<Link href="https://sindresorhus.com" showHref>
  My Website
</Link>
```

## Safety

All hrefs are validated before being embedded in OSC 8 escape sequences.
This prevents potential injection attacks via control characters or
OSC terminators. Unsafe hrefs apply unsafe fallback by default, but
can be configured to throw errors in strict mode (`unsafeHrefBehavior="throw"`).

## See

- [Link](functions/Link.md) - The main hyperlink component
- [validateHref](functions/validateHref.md) - Href validation function
- [defaultLinkTheme](variables/defaultLinkTheme.md) - Default theme configuration
- [OSC 8 specification](https://gist.github.com/egmontkob/eb114294efbcd5cade1936878b8ffda7)

## Example

```tsx
import {
  Link,
  validateHref,
  type LinkProps,
} from 'tinky-link';

// Basic usage
<Link href="https://example.com">Click here</Link>

// With visible href suffix
<Link
  href="https://example.com"
  showHref
>
  Click here
</Link>

// Manual validation
const result = validateHref(userInput);
if (result.isSafe) {
  console.log('Safe:', result.normalizedHref);
} else {
  console.warn('Rejected:', result.reason);
}
```

## Interfaces

- [HrefValidationResult](interfaces/HrefValidationResult.md)
- [LinkProps](interfaces/LinkProps.md)
- [LinkThemeProps](interfaces/LinkThemeProps.md)

## Type Aliases

- [HrefValidationReason](type-aliases/HrefValidationReason.md)
- [LinkComponentTheme](type-aliases/LinkComponentTheme.md)
- [LinkHref](type-aliases/LinkHref.md)
- [LinkTheme](type-aliases/LinkTheme.md)
- [LinkVariant](type-aliases/LinkVariant.md)

## Variables

- [defaultLinkTheme](variables/defaultLinkTheme.md)
- [LINK_COMPONENT_NAME](variables/LINK_COMPONENT_NAME.md)
- [OSC8_PREFIX](variables/OSC8_PREFIX.md)

## Functions

- [Link](functions/Link.md)
- [normalizeHref](functions/normalizeHref.md)
- [useHyperlinkSupport](functions/useHyperlinkSupport.md)
- [validateHref](functions/validateHref.md)
- [wrapWithOsc8](functions/wrapWithOsc8.md)
