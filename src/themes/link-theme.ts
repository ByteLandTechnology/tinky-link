/**
 * @packageDocumentation
 * @module themes/link-theme
 *
 * Default theme configuration for the Link component.
 *
 * This module defines the visual styling contract for Link components.
 * The theme uses the `tinky-theme` system for customization.
 *
 * @see {@link Link} - Component that consumes this theme
 * @see {@link LinkThemeProps} - Runtime props passed to theme functions
 */

import type { BoxProps, TextProps } from "tinky";
import type { ComponentTheme } from "tinky-theme";

/**
 * Theme registry key for the Link component.
 *
 * This constant is used as the lookup key when registering or retrieving
 * Link component themes from the `tinky-theme` system.
 *
 * @example
 * ```ts
 * import { LINK_COMPONENT_NAME, defaultLinkTheme } from 'tinky-link';
 * import { useComponentTheme } from 'tinky-theme';
 *
 * const { styles } = useComponentTheme(LINK_COMPONENT_NAME, defaultLinkTheme, props);
 * ```
 */
export const LINK_COMPONENT_NAME = "Link";

/**
 * Visual variants for Link rendering.
 */
export type LinkVariant = "primary" | "muted" | "danger";

/**
 * Runtime props passed to Link theme style slot functions.
 *
 * These props provide context about the current Link state, allowing
 * theme functions to adjust styling based on validation results.
 *
 * @property isUnsafe - Whether the href failed safety validation
 * @property isHyperlinkEnabled - Whether OSC 8 hyperlink output is active
 *
 * @example
 * ```ts
 * // Inside a theme style function
 * const labelStyle = (props: LinkThemeProps): TextProps => {
 *   return {
 *     color: props.isUnsafe ? 'yellow' : 'cyan',
 *     underline: props.isHyperlinkEnabled,
 *   };
 * };
 * ```
 */
export interface LinkThemeProps {
  /** Visual variant selected by the caller. */
  readonly variant: LinkVariant;

  /** Whether link is disabled and rendered as plain text. */
  readonly disabled: boolean;

  /** Whether href suffix is visible in terminal output. */
  readonly showHref: boolean;

  /** Whether the href failed safety validation. */
  readonly isUnsafe: boolean;

  /** Whether OSC 8 hyperlink escape sequences will be emitted. */
  readonly isHyperlinkEnabled: boolean;
}

/**
 * Default theme contract for the Link component.
 *
 * This object defines the default styling behavior for all Link instances.
 * It implements the `ComponentTheme` interface from `tinky-theme` and
 * provides a style slot for the label element.
 *
 * @remarks
 * The theme exposes three style slots:
 *
 * - `container`: Styles the wrapper when suffix is shown
 * - `label`: Styles the main link label
 * - `href`: Styles the optional href suffix
 *
 * The default theme implements these visual behaviors:
 * - Links are underlined when hyperlinks are enabled
 * - Unsafe links appear yellow (warning state)
 *
 * @see {@link LinkThemeProps} - Props passed to the style slot function
 * @see {@link LINK_COMPONENT_NAME} - Theme registry key
 * @see {@link LinkTheme} - Type alias for this theme object
 *
 * @example
 * ```tsx
 * // Using the default theme
 * import { Link } from 'tinky-link';
 *
 * <Link href="https://example.com">Default styled link</Link>
 *
 * // Overriding the label slot
 * import { ThemeProvider } from 'tinky-theme';
 *
 * <ThemeProvider
 *   theme={{
 *     components: {
 *       Link: {
 *         styles: {
 *           label: (props) => ({
 *             color: 'magenta',
 *             bold: true,
 *           }),
 *         },
 *       },
 *     },
 *   } as unknown as Theme}
 * >
 *   <Link href="https://example.com">Custom styled link</Link>
 * </ThemeProvider>
 * ```
 */
export const defaultLinkTheme: ComponentTheme<LinkThemeProps> = {
  styles: {
    container: (): BoxProps => ({
      flexDirection: "row",
      flexWrap: "wrap",
      flexGrow: 0,
      flexShrink: 1,
    }),
    /**
     * Style slot for the clickable label text.
     *
     * This slot styles the main link text that users interact with.
     * The color is determined by safety status. Underline is applied
     * when OSC 8 hyperlinks are enabled.
     *
     * @param props - The current Link theme props
     * @returns TextProps for the label element
     */
    label: ({ variant, disabled, isUnsafe, isHyperlinkEnabled }): TextProps => {
      let color: TextProps["color"] = "cyan";

      if (variant === "muted") {
        color = "gray";
      } else if (variant === "danger") {
        color = "red";
      }

      if (isUnsafe) {
        color = "yellow";
      }

      if (disabled) {
        color = "gray";
      }

      return {
        color,
        underline: isHyperlinkEnabled && !disabled,
        dimColor: isUnsafe || disabled,
      };
    },

    href: ({ disabled, isUnsafe }): TextProps => ({
      color: disabled ? "gray" : isUnsafe ? "yellow" : "gray",
      dimColor: true,
    }),
  },
};

/**
 * Type alias for the Link theme object.
 *
 * This type is useful for creating type-safe theme overrides and for
 * extending the default theme in application code.
 *
 * @example
 * ```ts
 * import { defaultLinkTheme, type LinkTheme } from 'tinky-link';
 *
 * // Type-safe partial override
 * const myOverride: Partial<LinkTheme> = {
 *   styles: {
 *     label: (props) => ({ color: 'green' }),
 *   },
 * };
 * ```
 */
export type LinkTheme = typeof defaultLinkTheme;

/**
 * Typed ComponentTheme interface for Link theme overrides.
 *
 * Use this type when creating theme overrides for ThemeProvider to get
 * proper type inference for style function props.
 *
 * @see {@link LinkThemeProps} - Props available in style functions
 * @see {@link ComponentTheme} - Base interface from tinky-theme
 */
export type LinkComponentTheme = ComponentTheme<LinkThemeProps>;

/**
 * Shape of the styles object returned by the Link theme.
 */
export interface LinkThemeStyles {
  readonly container?: BoxProps;
  readonly label?: TextProps;
  readonly href?: TextProps;
}
