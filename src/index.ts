/**
 * @packageDocumentation
 * @module tinky-link
 *
 * OSC 8 hyperlink component for Tinky terminal UIs.
 *
 * Tinky-Link provides a React component for rendering clickable hyperlinks
 * in terminal applications built with Tinky. It supports the OSC 8 hyperlink
 * protocol, which is widely supported by modern terminal emulators.
 *
 * @remarks
 * ## Features
 *
 * - **OSC 8 Hyperlinks**: Renders clickable links in supporting terminals
 * - **Safety Validation**: Automatic protection against injection attacks
 * - **Fallback Control**: Configurable visible href suffix and strict unsafe handling
 * - **Themeable**: Integration with the `tinky-theme` system
 * - **Type-Safe**: Comprehensive TypeScript type definitions
 *
 * ## Quick Start
 *
 * ```tsx
 * import { Link } from 'tinky-link';
 *
 * export function App() {
 *   return (
 *     <Link href="https://example.com">
 *       Visit Example
 *     </Link>
 *   );
 * }
 * ```
 *
 * ## Fallback and strict mode
 *
 * When OSC 8 is not available (e.g., unsafe href, unsupported terminal),
 * the component uses unsafe fallback by default. Use `unsafeHrefBehavior`
 * to choose fallback behavior, or set `showHref` to render a visible suffix.
 *
 * ```tsx
 * <Link href="https://sindresorhus.com" showHref>
 *   My Website
 * </Link>
 * ```
 *
 * ## Safety
 *
 * All hrefs are validated before being embedded in OSC 8 escape sequences.
 * This prevents potential injection attacks via control characters or
 * OSC terminators. Unsafe hrefs apply unsafe fallback by default, but
 * can be configured to throw errors in strict mode (`unsafeHrefBehavior="throw"`).
 *
 * @see {@link Link} - The main hyperlink component
 * @see {@link validateHref} - Href validation function
 * @see {@link defaultLinkTheme} - Default theme configuration
 * @see {@link https://gist.github.com/egmontkob/eb114294efbcd5cade1936878b8ffda7 | OSC 8 specification}
 *
 * @example
 * ```tsx
 * import {
 *   Link,
 *   validateHref,
 *   type LinkProps,
 * } from 'tinky-link';
 *
 * // Basic usage
 * <Link href="https://example.com">Click here</Link>
 *
 * // With visible href suffix
 * <Link
 *   href="https://example.com"
 *   showHref
 * >
 *   Click here
 * </Link>
 *
 * // Manual validation
 * const result = validateHref(userInput);
 * if (result.isSafe) {
 *   console.log('Safe:', result.normalizedHref);
 * } else {
 *   console.warn('Rejected:', result.reason);
 * }
 * ```
 */

// Component exports
export { Link, type LinkProps } from "./components/Link.js";

// Theme exports
export {
  LINK_COMPONENT_NAME,
  defaultLinkTheme,
  type LinkComponentTheme,
  type LinkTheme,
  type LinkThemeProps,
  type LinkVariant,
} from "./themes/link-theme.js";

// Utility exports
export {
  normalizeHref,
  validateHref,
  type HrefValidationReason,
  type HrefValidationResult,
  type LinkHref,
} from "./utils/href-safety.js";

export { useHyperlinkSupport } from "./hooks/use-hyperlink-support.js";

export { OSC8_PREFIX, wrapWithOsc8 } from "./utils/osc8.js";
