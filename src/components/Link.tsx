/**
 * @packageDocumentation
 * @module components/Link
 *
 * Terminal hyperlink component with OSC 8 support and safety validation.
 *
 * The Link component renders clickable hyperlinks in terminal emulators that
 * support the OSC 8 hyperlink protocol. It includes built-in safety validation
 * to prevent injection attacks and explicit unsafe fallback for unsafe input or
 * unsupported terminals.
 *
 * @remarks
 * OSC 8 is a terminal extension that allows applications to embed hyperlinks
 * in terminal output. When a terminal supports OSC 8, users can click on
 * rendered links to open URLs in their default browser or application.
 *
 * The Link component automatically:
 * - Detects terminal capability for OSC 8 hyperlinks using `tinky-termcap`
 * - Validates href input for safety (control characters, OSC terminators)
 * - Normalizes URL definitions and trims whitespace
 * - Supports visible href suffix rendering in plain-text mode
 * - Provides accessible alternatives for screen readers
 *
 * @see {@link LinkProps} - Component props interface
 * @see {@link https://gist.github.com/egmontkob/eb114294efbcd5cade1936878b8ffda7 | OSC 8 specification}
 *
 * @example
 * ```tsx
 * import { Link } from 'tinky-link';
 *
 * // Basic hyperlink
 * <Link href="https://example.com">Visit Example</Link>
 *
 * // Render plain label with optional visible href suffix
 * <Link href="https://sindresorhus.com" showHref>
 *   My Website
 * </Link>
 * ```
 */

import { type ReactNode } from "react";
import {
  Box,
  Text,
  Transform,
  useIsScreenReaderEnabled,
  type TextProps,
} from "tinky";
import { useComponentTheme } from "tinky-theme";

import { useHyperlinkSupport } from "../hooks/use-hyperlink-support.js";
import {
  LINK_COMPONENT_NAME,
  defaultLinkTheme,
  type LinkThemeProps,
  type LinkVariant,
} from "../themes/link-theme.js";
import {
  C0_CONTROL_MAX,
  C1_CONTROL_MAX,
  C1_CONTROL_MIN,
} from "../utils/constants.js";
import {
  type HrefValidationReason,
  type LinkHref,
  validateHref,
} from "../utils/href-safety.js";
import { wrapWithOsc8 } from "../utils/osc8.js";

/**
 * Computed runtime state for the Link component.
 *
 * @remarks
 * This state is derived from props and href validation results.
 * It determines whether OSC 8 sequences should be emitted.
 *
 * @internal
 */
interface LinkState {
  /** The normalized href string after validation. */
  readonly normalizedHref: string;

  /** Whether the href failed safety validation. */
  readonly isUnsafe: boolean;

  /** Whether OSC 8 hyperlink escape sequences should be emitted. */
  readonly isHyperlinkEnabled: boolean;

  /** The reason for validation failure, if applicable. */
  readonly reason: HrefValidationReason | "unknown";
}

/**
 * Props for the {@link Link} component.
 *
 * @remarks
 * The Link component accepts a href destination and optional children for
 * the visible label. If children is omitted, the normalized href is used
 * as the label text.
 *
 * @property href - The hyperlink destination
 * @property children - Visible label text (defaults to normalized href)
 * @property variant - Visual variant for theme styling
 * @property disabled - Whether hyperlink behavior is disabled
 * @property showHref - Whether to append visible href suffix text
 * @property unsafeHrefBehavior - Strategy for unsafe href values
 * @property wrap - Text wrapping strategy
 * @property aria-label - Accessibility label for screen readers
 * @property aria-hidden - Whether to hide from screen readers
 */
export interface LinkProps {
  /**
   * The hyperlink destination URL string.
   *
   * The value is normalized (trimmed, URL serialized) and validated
   * for safety before being embedded in OSC 8 escape sequences.
   *
   * @see {@link validateHref} - Validation logic
   */
  readonly href: LinkHref;

  /**
   * The visible label text for the hyperlink.
   *
   * When omitted, the normalized href string is used as the label.
   * React nodes are supported for rich text formatting.
   */
  readonly children?: ReactNode;

  /**
   * Visual styling variant.
   *
   * @default "primary"
   */
  readonly variant?: LinkVariant;

  /**
   * Whether to disable hyperlink behavior and render as plain text.
   *
   * @default false
   */
  readonly disabled?: boolean;

  /**
   * Whether to append visible href suffix text: `(<href>)`.
   *
   * @default false
   */
  readonly showHref?: boolean;

  /**
   * Behavior when href fails validation.
   *
   * - `render-text`: apply unsafe fallback to plain text output
   * - `throw`: throw an error during render
   *
   * @default "render-text"
   */
  readonly unsafeHrefBehavior?: "render-text" | "throw";

  /**
   * Text wrapping strategy, forwarded to the underlying Text component.
   *
   * @default 'wrap'
   */
  readonly wrap?: TextProps["wrap"];

  /**
   * Accessibility label for screen readers.
   *
   * When provided, this text is used by assistive technologies instead
   * of the visible label. Useful when the visible text doesn't fully
   * describe the link destination.
   */
  readonly "aria-label"?: string;

  /**
   * Whether to hide the link from screen readers.
   *
   * When true, assistive technologies will not announce this element.
   * Useful for decorative or redundant links.
   */
  readonly "aria-hidden"?: boolean;
}

/**
 * Escapes control characters for safe plain-text display.
 *
 * Control characters (C0: 0x00-0x1F, C1: 0x7F-0x9F) are converted to
 * Unicode escape notation (e.g., `\u0000`) to prevent terminal control
 * side effects when displaying unsafe hrefs.
 *
 * @param value - The string to escape
 * @returns The string with control characters replaced by escape notation
 *
 * @internal
 */
function escapeControlCharsForDisplay(value: string): string {
  let escaped = "";

  for (const char of value) {
    const codePoint = char.charCodeAt(0);

    const isC0Control = codePoint <= C0_CONTROL_MAX;
    const isC1Control =
      codePoint >= C1_CONTROL_MIN && codePoint <= C1_CONTROL_MAX;

    if (isC0Control || isC1Control) {
      escaped += `\\u${codePoint.toString(16).padStart(4, "0")}`;
    } else {
      escaped += char;
    }
  }

  return escaped;
}

/**
 * Extracts plain text from a ReactNode.
 *
 * @param node - The React node to extract text from
 * @returns The concatenated text content
 *
 * @internal
 */
function extractTextFromNode(node: ReactNode): string {
  if (typeof node === "string") {
    return node;
  }

  if (typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(extractTextFromNode).join("");
  }

  if (node && typeof node === "object" && "props" in node) {
    return extractTextFromNode(
      (node as { props: { children?: ReactNode } }).props.children,
    );
  }

  return "";
}

/**
 * Derives the visible label content.
 *
 * If no explicit children are provided, unsafe href text is escaped before display.
 *
 * @param children - Explicit label from props
 * @param state - Runtime state with safety flags
 * @returns Safe label node
 *
 * @internal
 */
function buildLabelContent(
  children: ReactNode | undefined,
  state: LinkState,
): ReactNode {
  if (children !== undefined && children !== null) {
    return children;
  }

  return buildDisplayHref(state);
}

/**
 * Throws for unsafe href when strict mode is requested.
 *
 * @param state - Runtime link state
 * @param behavior - Unsafe href behavior
 *
 * @internal
 */
function assertUnsafeHrefBehavior(
  state: LinkState,
  behavior: NonNullable<LinkProps["unsafeHrefBehavior"]>,
): void {
  if (state.isUnsafe && behavior === "throw") {
    throw new Error(`Unsafe href rejected (${state.reason})`);
  }
}

/**
 * Builds runtime state with disabled override.
 *
 * @param href - Raw href
 * @param termSupported - Terminal support flag
 * @param disabled - Whether link is disabled
 * @returns Runtime state
 *
 * @internal
 */
function resolveLinkState(
  href: LinkHref,
  termSupported: boolean,
  disabled: boolean,
): LinkState {
  const validation = validateHref(href);

  return {
    normalizedHref: validation.normalizedHref,
    isUnsafe: !validation.isSafe,
    isHyperlinkEnabled: validation.isSafe && termSupported && !disabled,
    reason: validation.reason ?? "unknown",
  };
}

/**
 * Builds the display href string, escaping unsafe characters.
 *
 * Unsafe hrefs are escaped to prevent control character injection
 * in the terminal output. Empty hrefs return an empty string.
 *
 * @param state - The Link state containing the normalized href
 * @returns The href string safe for plain-text display
 *
 * @internal
 */
function buildDisplayHref(state: LinkState): string {
  if (state.normalizedHref.length === 0) {
    return "";
  }

  return state.isUnsafe
    ? escapeControlCharsForDisplay(state.normalizedHref)
    : state.normalizedHref;
}

/**
 * A terminal hyperlink component with OSC 8 support and safety validation.
 *
 * The Link component renders clickable hyperlinks in terminal emulators
 * that support the OSC 8 protocol. It automatically validates href input
 * to prevent injection attacks and provides explicit unsafe fallback controls.
 *
 * @remarks
 * The component follows a rendering pipeline:
 *
 * 1. **Detection**: The terminal is checked for OSC 8 capability via tinky-termcap.
 * 2. **Validation**: The href is normalized and validated for safety
 * 3. **State resolution**: Runtime state determines hyperlink behavior
 * 4. **Theming**: Styles are resolved from the theme system
 * 5. **Rendering**: Text is rendered with OSC 8 wrapping or plain text mode
 *
 * When href is unsafe or OSC 8 is unsupported, the component can either apply
 * unsafe fallback to plain text or throw based on `unsafeHrefBehavior`.
 *
 * @param props - The component props
 * @returns A React node for terminal rendering
 *
 * @see {@link LinkProps} - Full props documentation
 *
 * @example
 * ```tsx
 * // Basic hyperlink
 * <Link href="https://example.com">Visit Example</Link>
 *
 * // Show href suffix in plain-text mode
 * <Link href="https://example.com" showHref>
 *   Tinky-Link
 * </Link>
 * ```
 */
export function Link({
  href,
  children,
  variant = "primary",
  disabled = false,
  showHref = false,
  unsafeHrefBehavior = "render-text",
  wrap = "wrap",
  "aria-label": ariaLabel,
  "aria-hidden": ariaHidden,
}: LinkProps): ReactNode {
  const isTermSupported = useHyperlinkSupport();
  const isScreenReaderEnabled = useIsScreenReaderEnabled();
  const state = resolveLinkState(href, isTermSupported, disabled);
  assertUnsafeHrefBehavior(state, unsafeHrefBehavior);
  const displayHref = buildDisplayHref(state);
  const textContent = buildLabelContent(children, state);
  const extractedText =
    typeof textContent === "string"
      ? textContent
      : extractTextFromNode(textContent);

  const textAccessibilityProps = {
    ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
    ...(ariaHidden !== undefined ? { "aria-hidden": ariaHidden } : {}),
  };

  // Get theme styles
  const themeProps: LinkThemeProps = {
    variant,
    disabled,
    showHref,
    isHyperlinkEnabled: state.isHyperlinkEnabled,
    isUnsafe: state.isUnsafe,
  };
  const { styles } = useComponentTheme(
    LINK_COMPONENT_NAME,
    defaultLinkTheme,
    themeProps,
  );
  const containerStyle = styles.container ?? {};
  const labelStyle = styles.label ?? {};
  const hrefStyle = styles.href ?? {};
  const suffixText =
    showHref && displayHref.length > 0 && extractedText !== displayHref
      ? ` (${displayHref})`
      : "";

  // OSC 8 hyperlink is enabled - render clickable link
  if (state.isHyperlinkEnabled && !isScreenReaderEnabled) {
    const textNode = (
      <Text {...labelStyle} {...textAccessibilityProps} wrap={wrap}>
        {textContent}
      </Text>
    );

    const linkedLabel = (
      <Transform
        transform={(output) => wrapWithOsc8(output, state.normalizedHref)}
      >
        {textNode}
      </Transform>
    );

    if (suffixText.length > 0) {
      return (
        <Box {...containerStyle} {...textAccessibilityProps}>
          {linkedLabel}
          <Text {...hrefStyle} aria-hidden wrap={wrap}>
            {suffixText}
          </Text>
        </Box>
      );
    }

    return linkedLabel;
  }

  const labelNode = (
    <Text {...labelStyle} {...textAccessibilityProps} wrap={wrap}>
      {textContent}
    </Text>
  );

  if (suffixText.length > 0) {
    const plainLabelText = extractedText;

    return (
      <Box {...containerStyle} {...textAccessibilityProps}>
        <Text {...labelStyle} {...textAccessibilityProps} wrap={wrap}>
          {plainLabelText}
        </Text>
        <Text {...hrefStyle} aria-hidden wrap={wrap}>
          {suffixText}
        </Text>
      </Box>
    );
  }

  return labelNode;
}
