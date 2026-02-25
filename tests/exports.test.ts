/**
 * @fileoverview Unit tests for public API exports.
 *
 * This test suite verifies that all expected exports are available from
 * the main package entry point and function correctly.
 *
 * @module tests/exports.test
 */

import { describe, expect, it } from "vitest";

import {
  LINK_COMPONENT_NAME,
  OSC8_PREFIX,
  defaultLinkTheme,
  normalizeHref,
  validateHref,
  wrapWithOsc8,
  type HrefValidationReason,
  type HrefValidationResult,
  type LinkComponentTheme,
  type LinkProps,
  type LinkTheme,
  type LinkThemeProps,
} from "../src/index.js";
import { Link } from "../src/index.js";

/**
 * Tests for component exports.
 */
describe("component exports", () => {
  it("exports Link component", () => {
    expect(Link).toBeDefined();
    expect(typeof Link).toBe("function");
  });

  it("exports LinkProps type", () => {
    // Type-only export, verify at compile time
    const props: LinkProps = {
      href: "https://example.com",
    };
    expect(props.href).toBe("https://example.com");
  });
});

/**
 * Tests for theme exports.
 */
describe("theme exports", () => {
  it("exports LINK_COMPONENT_NAME constant", () => {
    expect(LINK_COMPONENT_NAME).toBe("Link");
  });

  it("exports defaultLinkTheme default theme", () => {
    expect(defaultLinkTheme).toBeDefined();
    expect(defaultLinkTheme.styles).toBeDefined();
    expect(defaultLinkTheme.styles?.label).toBeDefined();
  });

  it("exports LinkTheme type", () => {
    const theme: LinkTheme = defaultLinkTheme;
    expect(theme).toBe(defaultLinkTheme);
  });

  it("exports LinkThemeProps type", () => {
    const props: LinkThemeProps = {
      variant: "primary",
      disabled: false,
      showHref: false,
      isUnsafe: false,
      isHyperlinkEnabled: true,
    };
    expect(props.isHyperlinkEnabled).toBe(true);
  });

  it("exports LinkComponentTheme type", () => {
    const customTheme: LinkComponentTheme = {
      styles: {
        label: () => ({ color: "green" }),
      },
    };
    expect(customTheme.styles?.label).toBeDefined();
  });
});

/**
 * Tests for href safety utility exports.
 */
describe("href safety exports", () => {
  it("exports normalizeHref function", () => {
    expect(normalizeHref).toBeDefined();
    expect(typeof normalizeHref).toBe("function");

    const result = normalizeHref("  https://example.com  ");
    expect(result).toBe("https://example.com");
  });

  it("exports validateHref function", () => {
    expect(validateHref).toBeDefined();
    expect(typeof validateHref).toBe("function");

    const result = validateHref("https://example.com");
    expect(result.isSafe).toBe(true);
    expect(result.normalizedHref).toBe("https://example.com");

    const urlResult = validateHref(new URL("https://example.com/url-object"));
    expect(urlResult.isSafe).toBe(true);
    expect(urlResult.normalizedHref).toBe("https://example.com/url-object");
  });

  it("exports HrefValidationReason type", () => {
    const reason: HrefValidationReason = "empty";
    expect(reason).toBe("empty");
  });

  it("exports HrefValidationResult type", () => {
    const result: HrefValidationResult = validateHref("https://example.com");
    expect(result.isSafe).toBe(true);
  });
});

/**
 * Tests for OSC 8 utility exports.
 */
describe("OSC 8 utility exports", () => {
  it("exports OSC8_PREFIX constant", () => {
    expect(OSC8_PREFIX).toBe("\u001b]8;;");
  });

  it("exports wrapWithOsc8 function", () => {
    expect(wrapWithOsc8).toBeDefined();
    expect(typeof wrapWithOsc8).toBe("function");

    const output = wrapWithOsc8("Docs", "https://example.com");
    expect(output).toContain(OSC8_PREFIX);
    expect(output).toContain("https://example.com");
    expect(output).toContain("Docs");

    const outputWithUrl = wrapWithOsc8(
      "Docs",
      new URL("https://example.com/url-object"),
    );
    expect(outputWithUrl).toContain("https://example.com/url-object");
  });
});
