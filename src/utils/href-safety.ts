/**
 * @packageDocumentation
 * @module utils/href-safety
 *
 * Hyperlink safety validation utilities for OSC 8 escape sequences.
 *
 * This module provides validation and normalization functions to ensure that
 * hyperlink targets can be safely embedded in OSC 8 terminal escape sequences
 * without introducing security vulnerabilities or terminal control issues.
 *
 * @remarks
 * OSC 8 hyperlinks use escape sequences that can be exploited if href values
 * contain control characters or sequence terminators. This module implements
 * a validation pipeline that detects and rejects potentially dangerous input.
 *
 * @see {@link https://gist.github.com/egmontkob/eb114294efbcd5cade1936878b8ffda7 | OSC 8 specification}
 * @see {@link validateHref} - Main validation function
 * @see {@link LinkHref} - Supported input types
 *
 * @example
 * ```ts
 * import { validateHref, type HrefValidationResult } from 'tinky-link';
 *
 * const result = validateHref('https://example.com/docs');
 * if (result.isSafe) {
 *   console.log('Safe href:', result.normalizedHref);
 * } else {
 *   console.warn('Rejected:', result.reason);
 * }
 * ```
 */

export type LinkHref = string | URL;

/**
 * Categorized reason explaining why an href was rejected during validation.
 *
 * @remarks
 * Each reason corresponds to a specific validation failure in the pipeline:
 *
 * - `empty`: The href is empty or contains only whitespace after trimming
 * - `contains-control-char`: The href contains ASCII control characters (0x00-0x1F, 0x7F-0x9F)
 * - `contains-osc-terminator`: The href contains OSC sequence terminators (BEL or ST)
 *
 * Control characters and OSC terminators can break terminal rendering or
 * enable injection attacks when embedded in escape sequences.
 */
export type HrefValidationReason =
  | "empty"
  | "contains-control-char"
  | "contains-osc-terminator";

/**
 * Result object returned by {@link validateHref} containing validation status
 * and normalized href value.
 *
 * @remarks
 * The `isSafe` property determines whether the href can be safely embedded
 * in OSC 8 escape sequences. When `isSafe` is `false`, the `reason` property
 * explains why validation failed.
 *
 * @example
 * ```ts
 * const result = validateHref('https://example.com');
 *
 * if (result.isSafe) {
 *   // Safe to use in OSC 8 sequences
 *   console.log(result.normalizedHref);
 * } else {
 *   // Handle rejection
 *   console.error(`Rejected: ${result.reason}`);
 * }
 * ```
 */
export interface HrefValidationResult {
  /**
   * Indicates whether the normalized href can be safely embedded in OSC 8 sequences.
   *
   * When `true`, the href passed all safety checks and can be used for terminal
   * hyperlink rendering. When `false`, check `reason` for the rejection cause.
   */
  readonly isSafe: boolean;

  /**
   * The normalized href string after type coercion and whitespace trimming.
   *
   * This value is always a trimmed string, regardless of whether the input
   * was a string or URL object. It is safe to display this value in plain
   * text even when `isSafe` is `false`.
   */
  readonly normalizedHref: string;

  /**
   * The rejection reason when `isSafe` is `false`.
   *
   * This property is only present when validation fails. It provides
   * categorized diagnostic information for error handling and logging.
   */
  readonly reason?: HrefValidationReason;
}

/**
 * ASCII BEL character (0x07) - one of the OSC sequence terminators.
 * @internal
 */
const BEL = "\u0007";

/**
 * String Terminator (ST) in 7-bit form (ESC \) - another OSC terminator.
 * @internal
 */
const ST_7BIT = "\u001b\\";

/**
 * String Terminator (ST) in 8-bit form (0x9C) - another OSC terminator.
 * @internal
 */
const ST_8BIT = "\u009c";

import { C0_CONTROL_MAX, C1_CONTROL_MAX, C1_CONTROL_MIN } from "./constants.js";

/**
 * Checks whether the href contains OSC sequence terminators.
 *
 * OSC 8 sequences are terminated by either BEL (0x07) or ST (ESC \ or 0x9C).
 * Including these characters in the href payload would prematurely terminate
 * the hyperlink sequence, potentially allowing injection of arbitrary control
 * sequences.
 *
 * @param value - The href string to check
 * @returns `true` if the value contains OSC terminators, `false` otherwise
 *
 * @internal
 */
function hasOscTerminator(value: string): boolean {
  return (
    value.includes(BEL) || value.includes(ST_8BIT) || value.includes(ST_7BIT)
  );
}

/**
 * Checks whether the href contains ASCII control characters.
 *
 * Control characters (C0: 0x00-0x1F, C1: 0x7F-0x9F) can interfere with
 * terminal rendering or enable escape sequence injection attacks when
 * embedded in OSC 8 payloads.
 *
 * @param value - The href string to check
 * @returns `true` if the value contains control characters, `false` otherwise
 *
 * @internal
 */
function hasControlCharacter(value: string): boolean {
  for (const char of value) {
    const codePoint = char.charCodeAt(0);

    const isC0Control = codePoint <= C0_CONTROL_MAX;
    const isC1Control =
      codePoint >= C1_CONTROL_MIN && codePoint <= C1_CONTROL_MAX;

    if (isC0Control || isC1Control) {
      return true;
    }
  }

  return false;
}

/**
 * Normalizes a {@link LinkHref} input to a trimmed string.
 *
 * This function removes leading/trailing whitespace from the result.
 * The normalized value is suitable for both validation and plain-text display.
 *
 * @param rawHref - The raw href input from component props
 * @returns The normalized href string with whitespace trimmed
 *
 * @example
 * ```ts
 * normalizeHref('  https://example.com  '); // 'https://example.com'
 * normalizeHref(''); // ''
 * ```
 */
export function normalizeHref(rawHref: LinkHref): string {
  if (typeof rawHref === "string") {
    return rawHref.trim();
  }

  return rawHref.toString().trim();
}

/**
 * Validates whether an href can be safely embedded in OSC 8 escape sequences.
 *
 * This function performs a multi-stage validation pipeline:
 *
 * 1. **Normalization**: Converts URL objects to strings and trims whitespace
 * 2. **Empty check**: Rejects empty or whitespace-only values
 * 3. **OSC terminator check**: Rejects values containing BEL or ST characters
 * 4. **Control character check**: Rejects values containing C0/C1 control characters
 *
 * The validation order is intentionally designed to provide precise diagnostic
 * information. OSC terminator detection takes precedence over generic control
 * character detection because it represents a more specific security risk.
 *
 * @param rawHref - The href input to validate (string or URL object)
 * @returns A {@link HrefValidationResult} with validation status and reason
 *
 * @see {@link HrefValidationResult} - Return type documentation
 * @see {@link HrefValidationReason} - Possible rejection reasons
 * @see {@link normalizeHref} - Normalization logic
 *
 * @example
 * ```ts
 * // Valid href
 * const valid = validateHref('https://example.com/docs');
 * console.log(valid.isSafe); // true
 * console.log(valid.normalizedHref); // 'https://example.com/docs'
 *
 * // Empty href
 * const empty = validateHref('   ');
 * console.log(empty.isSafe); // false
 * console.log(empty.reason); // 'empty'
 *
 * // Unsafe href with control character
 * const unsafe = validateHref('https://evil.com\u0000');
 * console.log(unsafe.isSafe); // false
 * console.log(unsafe.reason); // 'contains-control-char'
 * ```
 */
export function validateHref(rawHref: LinkHref): HrefValidationResult {
  const normalizedHref = normalizeHref(rawHref);

  if (normalizedHref.length === 0) {
    return {
      isSafe: false,
      normalizedHref,
      reason: "empty",
    };
  }

  if (hasOscTerminator(normalizedHref)) {
    return {
      isSafe: false,
      normalizedHref,
      reason: "contains-osc-terminator",
    };
  }

  if (hasControlCharacter(normalizedHref)) {
    return {
      isSafe: false,
      normalizedHref,
      reason: "contains-control-char",
    };
  }

  return {
    isSafe: true,
    normalizedHref,
  };
}
