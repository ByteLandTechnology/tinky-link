/**
 * @packageDocumentation
 * @module utils/osc8
 *
 * OSC 8 hyperlink escape sequence utilities for terminal rendering.
 *
 * This module provides low-level functions for creating OSC 8 hyperlinks,
 * which are supported by modern terminal emulators to render clickable links.
 *
 * @remarks
 * OSC 8 (Operating System Command 8) is a terminal extension that allows
 * applications to embed hyperlinks in terminal output. The format uses
 * escape sequences to mark the beginning and end of a hyperlink.
 *
 * The OSC 8 format:
 * ```
 * ESC ] 8 ; params ; URI ST text ESC ] 8 ; ; ST
 * ```
 *
 * Where:
 * - `ESC ]` starts an OSC sequence (0x1B 0x5D)
 * - `8` is the OSC command for hyperlinks
 * - `params` is an optional semicolon-separated list of key=value pairs
 * - `URI` is the target URL
 * - `ST` is the String Terminator (BEL 0x07 or ESC \ 0x1B 0x5C)
 * - `text` is the visible link text
 *
 * @see {@link wrapWithOsc8} - Main function for creating hyperlinks
 */

import { normalizeHref, type LinkHref } from "./href-safety.js";

/**
 * ASCII ESC character (0x1B) - the escape character that starts all escape sequences.
 * @internal
 */
const ESC = "\u001b";

/**
 * ASCII BEL character (0x07) - used as the OSC sequence terminator.
 *
 * Most modern terminals that support OSC 8 hyperlinks accept BEL as the
 * sequence terminator. This is the preferred terminator for compatibility.
 * @internal
 */
const BEL = "\u0007";

/**
 * OSC command identifier for hyperlinks.
 * @internal
 */
const OSC_HYPERLINK_CMD = "8";

/**
 * Parameter separator in OSC sequences.
 * @internal
 */
const PARAM_SEP = ";";

/**
 * The OSC 8 hyperlink opening sequence prefix: `ESC ] 8 ; ;`
 *
 * This prefix starts a hyperlink with empty params. The href should be
 * appended after this prefix, followed by BEL, the display text, and
 * the closing sequence.
 *
 * @example
 * ```ts
 * // Full OSC 8 hyperlink format:
 * // OSC8_PREFIX + href + BEL + text + OSC8_PREFIX + BEL
 * console.log(OSC8_PREFIX); // '\x1B]8;;'
 * ```
 */
export const OSC8_PREFIX = `${ESC}]${OSC_HYPERLINK_CMD}${PARAM_SEP}${PARAM_SEP}`;

/**
 * Wraps text with OSC 8 hyperlink escape sequences to create a clickable link.
 *
 * This function produces the complete escape sequence for a terminal hyperlink.
 * The resulting string can be written to the terminal to render a clickable link
 * that opens the specified href when clicked.
 *
 * @param text - The visible text to display for the hyperlink
 * @param href - The target URL for the hyperlink (string or URL object)
 * @returns The OSC 8 formatted string containing the hyperlink escape sequences
 *
 * @remarks
 * This function does NOT perform safety validation on the href. Callers should
 * use {@link validateHref} to check the href before calling this function.
 * Unsafe hrefs can cause terminal rendering issues or enable injection attacks.
 *
 * The function uses BEL (0x07) as the sequence terminator for maximum
 * compatibility with terminals that support OSC 8 hyperlinks.
 *
 * @see {@link validateHref} - Pre-validate hrefs before wrapping
 * @see {@link OSC8_PREFIX} - The escape sequence prefix
 *
 * @example
 * ```ts
 * import { wrapWithOsc8, validateHref } from 'tinky-link';
 *
 * const href = 'https://example.com/docs';
 * const text = 'Open Documentation';
 *
 * // Validate first
 * const result = validateHref(href);
 * if (result.isSafe) {
 *   const hyperlink = wrapWithOsc8(text, result.normalizedHref);
 *   process.stdout.write(hyperlink);
 * }
 * ```
 *
 * @example
 * ```ts
 * // Direct usage (caller ensures href safety)
 * const link = wrapWithOsc8('Click here', 'https://example.com');
 * // Output: '\x1B]8;;https://example.com\x07Click here\x1B]8;;\x07'
 * ```
 */
export function wrapWithOsc8(text: string, href: LinkHref): string {
  const normalizedHref = normalizeHref(href);
  const closingSequence = `${OSC8_PREFIX}${BEL}`;

  return `${OSC8_PREFIX}${normalizedHref}${BEL}${text}${closingSequence}`;
}
