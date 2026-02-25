/* eslint-disable no-control-regex */
/**
 * @fileoverview Behavior tests for the Link component.
 *
 * This test suite validates the runtime behavior of the Link component,
 * including unsafe href handling modes, error throwing, and edge cases.
 *
 * @module tests/link.behavior.test
 */

import { type ReactElement } from "react";
import { AccessibilityContext } from "tinky/lib/contexts/AccessibilityContext.js";
import { render } from "tinky-test";
import { TermcapProvider } from "tinky-termcap";
import { ThemeProvider, type Theme } from "tinky-theme";
import { describe, expect, it } from "vitest";

import {
  Link,
  type LinkComponentTheme,
  type LinkThemeProps,
} from "../src/index.js";

/**
 * OSC 8 hyperlink sequence prefix.
 */
const OSC8_PREFIX = "\u001b]8;;";

/**
 * Removes ANSI escape codes from a string for clean text comparison.
 */
function stripAnsiCodes(text: string): string {
  return text
    .replace(/\x1b\[[0-9;]*m/g, "")
    .replace(/\x1b\][0-9;]*;[^\x07]*\x07/g, "")
    .replace(/\x1b\\.*?\x1b\\/g, "");
}

function renderWithTermcap(element: ReactElement) {
  return render(
    <TermcapProvider
      initialCapabilities={{
        isReady: true,
        backgroundColor: "#000000",
        terminalName: "xterm",
        kittyProtocol: false,
        modifyOtherKeys: false,
      }}
    >
      {element}
    </TermcapProvider>,
  );
}

/**
 * Tests for Link component behavior.
 */
describe("Link behavior", () => {
  /**
   * Tests for unsafe href handling modes.
   */
  describe("unsafe href handling", () => {
    it("uses unsafe fallback for unsafe href by default", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com\u001b[31m"}>Unsafe</Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain("Unsafe");
      expect(frame).not.toContain("https://example.com\\u001b[31m");
      expect(frame).not.toContain(OSC8_PREFIX);
    });

    it("can disable unsafe fallback for unsafe link", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com\u001b[31m"} showHref={false}>
          Unsafe
        </Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain("Unsafe");
      expect(frame).not.toContain("https://example.com");
      expect(frame).not.toContain(OSC8_PREFIX);
    });

    it("throws in strict unsafe mode", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com\u001b[31m"} unsafeHrefBehavior="throw">
          Unsafe
        </Link>,
      );

      expect(lastFrame()).toContain("Unsafe href rejected");
    });

    it("does not throw in strict mode for safe hrefs", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com" unsafeHrefBehavior="throw">
          Safe
        </Link>,
      );

      expect(lastFrame()).toContain("Safe");
    });
  });

  /**
   * Tests for href normalization behavior.
   */
  describe("href normalization", () => {
    it("uses normalized href as default label", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="  https://example.com/path  " />,
      );

      const frame = lastFrame();

      expect(frame).toContain("https://example.com/path");
      expect(frame).not.toContain("  ");
    });
  });

  /**
   * Tests for theme integration behavior.
   */
  describe("theme integration", () => {
    it("theme functions can branch on isUnsafe prop", () => {
      const linkOverride: LinkComponentTheme = {
        styles: {
          label: (props: LinkThemeProps) => ({
            color: props.isUnsafe ? "red" : "green",
          }),
        },
      };

      const theme = {
        components: {
          Link: linkOverride,
        },
      } as unknown as Theme;

      const { lastFrame: safeFrame } = renderWithTermcap(
        <ThemeProvider theme={theme}>
          <Link href="https://example.com">Safe</Link>
        </ThemeProvider>,
      );

      const { lastFrame: unsafeFrame } = renderWithTermcap(
        <ThemeProvider theme={theme}>
          <Link href={"https://example.com\u0007"}>Unsafe</Link>
        </ThemeProvider>,
      );

      expect(safeFrame()).toContain("Safe");
      expect(unsafeFrame()).toContain("Unsafe");
    });

    it("theme functions receive isHyperlinkEnabled state", () => {
      const linkOverride: LinkComponentTheme = {
        styles: {
          label: (props: LinkThemeProps) => ({
            underline: props.isHyperlinkEnabled,
          }),
        },
      };

      const theme = {
        components: {
          Link: linkOverride,
        },
      } as unknown as Theme;

      // Note: isHyperlinkEnabled is only true if BOTH safe AND termSupported
      // Assuming tests run without `FORCE_HYPERLINK`, term cap detection might return false.
      // But we can check behavior conditionally here... actually we usually test this via mocks or env
      process.env.FORCE_HYPERLINK = "1";
      const { lastFrame: enabledFrame } = renderWithTermcap(
        <ThemeProvider theme={theme}>
          <Link href="https://example.com">Enabled</Link>
        </ThemeProvider>,
      );

      const { lastFrame: disabledFrame } = renderWithTermcap(
        <ThemeProvider theme={theme}>
          <Link href={"https://example.com\u0007"}>Disabled</Link>
        </ThemeProvider>,
      );

      delete process.env.FORCE_HYPERLINK;

      expect(enabledFrame()).toContain("Enabled");
      expect(disabledFrame()).toContain("Disabled");
    });

    it("theme functions receive variant/disabled/showHref state", () => {
      const linkOverride: LinkComponentTheme = {
        styles: {
          label: (props: LinkThemeProps) => ({
            color: props.disabled
              ? "gray"
              : props.variant === "danger"
                ? "red"
                : "green",
          }),
          href: (props: LinkThemeProps) => ({
            dimColor: props.showHref,
          }),
        },
      };

      const theme = {
        components: {
          Link: linkOverride,
        },
      } as unknown as Theme;

      process.env.FORCE_HYPERLINK = "0";

      const { lastFrame } = renderWithTermcap(
        <ThemeProvider theme={theme}>
          <Link
            href="https://example.com"
            variant="danger"
            disabled={false}
            showHref
          >
            Danger
          </Link>
        </ThemeProvider>,
      );

      delete process.env.FORCE_HYPERLINK;
      const frame = lastFrame();
      // Use stripAnsiCodes to compare clean text, but also verify the href is present
      expect(stripAnsiCodes(frame)).toContain("Danger (https://example.com)");
      expect(frame).toContain("https://example.com");
    });

    it("uses fallback styles when theme slots are null", () => {
      const linkOverride = {
        styles: {
          container: null,
          label: null,
          href: null,
        },
      } as unknown as LinkComponentTheme;

      const theme = {
        components: {
          Link: linkOverride,
        },
      } as unknown as Theme;

      process.env.FORCE_HYPERLINK = "0";

      const { lastFrame } = renderWithTermcap(
        <ThemeProvider theme={theme}>
          <Link href="https://example.com" showHref>
            Null Style
          </Link>
        </ThemeProvider>,
      );

      delete process.env.FORCE_HYPERLINK;
      const frame = lastFrame();

      expect(stripAnsiCodes(frame)).toContain(
        "Null Style (https://example.com)",
      );
    });
  });

  /**
   * Tests for accessibility props.
   */
  describe("accessibility props", () => {
    it("keeps output when aria-label is provided", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com" aria-label="Example link">
          With aria
        </Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain("With aria");
    });

    it("accepts aria-hidden prop", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com" aria-hidden>
          Hidden
        </Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain("Hidden");
    });

    it("accepts both aria-label and aria-hidden", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com" aria-label="Hidden link" aria-hidden>
          Both
        </Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain("Both");
    });

    it("honors aria-hidden even when aria-label is set in screen reader mode", () => {
      const { lastFrame } = renderWithTermcap(
        <AccessibilityContext.Provider value={{ isScreenReaderEnabled: true }}>
          <Link href="https://example.com" aria-label="Hidden link" aria-hidden>
            Hidden content
          </Link>
        </AccessibilityContext.Provider>,
      );

      expect(lastFrame()).toBe("");
    });

    it("falls back to plain text when screen reader is enabled", () => {
      process.env.FORCE_HYPERLINK = "1";

      const { lastFrame } = renderWithTermcap(
        <AccessibilityContext.Provider value={{ isScreenReaderEnabled: true }}>
          <Link href="https://example.com" showHref>
            Screen Reader
          </Link>
        </AccessibilityContext.Provider>,
      );

      delete process.env.FORCE_HYPERLINK;

      const frame = lastFrame();

      expect(frame).not.toContain(OSC8_PREFIX);
      expect(stripAnsiCodes(frame)).toContain("Screen Reader");
    });
  });

  /**
   * Tests for wrap prop forwarding.
   */
  describe("wrap prop", () => {
    it("accepts wrap='wrap' (default)", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com" wrap="wrap">
          Wrapped
        </Link>,
      );

      expect(lastFrame()).toContain("Wrapped");
    });

    it("accepts wrap='truncate'", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com" wrap="truncate">
          Truncated
        </Link>,
      );

      expect(lastFrame()).toContain("Truncated");
    });
  });
});
