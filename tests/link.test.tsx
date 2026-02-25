/* eslint-disable no-control-regex */
/**
 * @fileoverview Core rendering tests for the Link component.
 *
 * This test suite validates the basic rendering functionality of the Link
 * component, including OSC 8 hyperlink output, unsafe fallback behavior and detection.
 *
 * @module tests/link.test
 */

import { type ReactElement } from "react";
import { render } from "tinky-test";
import { TermcapProvider } from "tinky-termcap";
import { describe, expect, it, beforeEach, afterEach } from "vitest";

import { Link } from "../src/index.js";

/**
 * OSC 8 hyperlink sequence prefix.
 */
const OSC8_PREFIX = "\u001b]8;;";

/**
 * OSC 8 sequence terminator (BEL character).
 */
const OSC8_BEL = "\u0007";

/**
 * Count the number of OSC 8 sequences in a string.
 */
function countOsc8Sequences(text: string): number {
  return text.split(OSC8_PREFIX).length - 1;
}

/**
 * Removes ANSI escape codes from a string for clean text comparison.
 */
function stripAnsiCodes(text: string): string {
  // Remove ANSI escape sequences (OSC, CSI, etc.)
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
 * Tests for core Link component rendering.
 */
describe("Link core rendering", () => {
  beforeEach(() => {
    // Force hyperlink support for tests
    process.env.FORCE_HYPERLINK = "1";
  });

  afterEach(() => {
    delete process.env.FORCE_HYPERLINK;
  });

  /**
   * Tests for OSC 8 hyperlink output.
   */
  describe("OSC 8 hyperlink output", () => {
    it("renders OSC 8 hyperlink by default for safe href", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com">Docs</Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain(`${OSC8_PREFIX}https://example.com${OSC8_BEL}`);
      expect(frame).toContain("Docs");
      expect(countOsc8Sequences(frame)).toBe(2);
    });

    it("appends visible href in OSC 8 mode when showHref is enabled", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com/resource" showHref>
          Resource
        </Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain(
        `${OSC8_PREFIX}https://example.com/resource${OSC8_BEL}`,
      );
      expect(stripAnsiCodes(frame)).toContain(
        "Resource (https://example.com/resource)",
      );
    });

    it("includes correct href in OSC 8 sequence", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://docs.example.com/api/v2">API Docs</Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain(
        `${OSC8_PREFIX}https://docs.example.com/api/v2${OSC8_BEL}`,
      );
    });

    it("respects lack of terminal support", () => {
      process.env.FORCE_HYPERLINK = "0";

      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com">Docs</Link>,
      );
      const frame = lastFrame();

      expect(frame).not.toContain(OSC8_PREFIX);
      expect(frame).toContain("Docs");
      expect(frame).not.toContain("https://example.com");
    });

    it("renders plain text when disabled", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com" disabled>
          Docs
        </Link>,
      );

      const frame = lastFrame();
      expect(frame).toContain("Docs");
      expect(frame).not.toContain(OSC8_PREFIX);
    });
  });

  /**
   * Tests for unsafe fallback behavior.
   */
  describe("unsafe fallback behavior", () => {
    it("uses unsafe fallback for unsafe href", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com\u0000x"}>Unsafe Link</Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain("Unsafe Link");
      expect(frame).not.toContain("https://example.com\\u0000x");
      expect(frame).not.toContain(OSC8_PREFIX);
    });

    it("escapes C1 control characters in unsafe href fallback", () => {
      process.env.FORCE_HYPERLINK = "0";

      const { lastFrame } = renderWithTermcap(
        <Link href={`https://example.com${"\u009f"}docs`} showHref>
          Unsafe C1
        </Link>,
      );

      const frame = lastFrame();

      const stripped = stripAnsiCodes(frame);

      expect(stripped).toContain("Unsafe C1 (https://example.com\\u009fdocs)");
      expect(frame).not.toContain(OSC8_PREFIX);
    });

    it("uses unsafe fallback when href is empty", () => {
      const { lastFrame } = renderWithTermcap(<Link href="   ">Empty</Link>);

      const frame = lastFrame();

      expect(frame).toContain("Empty");
      expect(frame).not.toContain("()");
    });

    it("renders plain text when showHref is false", () => {
      renderWithTermcap(
        <Link href={"https://example.com"} showHref={false}>
          Plain Link
        </Link>,
      );

      // Simulate no term support
      process.env.FORCE_HYPERLINK = "0";
      const { lastFrame: noTermFrame } = renderWithTermcap(
        <Link href={"https://example.com"} showHref={false}>
          Plain Link
        </Link>,
      );

      expect(noTermFrame()).toContain("Plain Link");
      expect(noTermFrame()).not.toContain("https://example.com");
    });

    it("showHref appends normalized href in plain-text mode", () => {
      process.env.FORCE_HYPERLINK = "0";
      const { lastFrame } = renderWithTermcap(
        <Link href="https://example.com/resource" showHref>
          Resource
        </Link>,
      );
      const frame = lastFrame();
      // Check that the stripped output contains the expected text
      expect(stripAnsiCodes(frame)).toContain(
        "Resource (https://example.com/resource)",
      );
      // Also verify the actual output contains the href
      expect(frame).toContain("https://example.com/resource");
    });

    it("showHref still appends href", () => {
      process.env.FORCE_HYPERLINK = "0";
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com"} showHref>
          Alias
        </Link>,
      );
      const frame = lastFrame();
      expect(stripAnsiCodes(frame)).toContain("Alias (https://example.com)");
      expect(frame).toContain("https://example.com");
    });

    it("showHref extracts text from number children", () => {
      process.env.FORCE_HYPERLINK = "0";
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com"} showHref>
          {42}
        </Link>,
      );
      const frame = lastFrame();
      expect(stripAnsiCodes(frame)).toContain("42 (https://example.com)");
      expect(frame).toContain("https://example.com");
    });

    it("showHref extracts text from array children", () => {
      process.env.FORCE_HYPERLINK = "0";
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com"} showHref>
          {["Hello", " ", "World"]}
        </Link>,
      );
      const frame = lastFrame();
      expect(stripAnsiCodes(frame)).toContain(
        "Hello World (https://example.com)",
      );
      expect(frame).toContain("https://example.com");
    });

    it("showHref extracts text from nested React elements", () => {
      process.env.FORCE_HYPERLINK = "0";
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com"} showHref>
          <span>Nested Text</span>
        </Link>,
      );
      const frame = lastFrame();
      expect(stripAnsiCodes(frame)).toContain(
        "Nested Text (https://example.com)",
      );
      expect(frame).toContain("https://example.com");
    });

    it("showHref handles null/undefined/boolean children gracefully", () => {
      process.env.FORCE_HYPERLINK = "0";
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com"} showHref>
          {null}
          {undefined}
          {true}
          {false}
        </Link>,
      );
      expect(lastFrame()).toContain("(https://example.com)");
    });

    it("throws when unsafeHrefBehavior is throw", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href={"https://example.com\u0007x"} unsafeHrefBehavior="throw">
          Unsafe
        </Link>,
      );

      expect(lastFrame()).toContain("Unsafe href rejected");
    });
  });

  /**
   * Tests for href normalization.
   */
  describe("href normalization", () => {
    it("uses normalized href as default label when children omitted", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="  https://example.com/path  " />,
      );

      const frame = lastFrame();

      expect(frame).toContain("https://example.com/path");
    });

    it("trims whitespace from href", () => {
      const { lastFrame } = renderWithTermcap(
        <Link href="  https://example.com/resource  ">Resource</Link>,
      );

      const frame = lastFrame();

      expect(frame).toContain(
        `${OSC8_PREFIX}https://example.com/resource${OSC8_BEL}`,
      );
    });

    it("accepts URL object href", () => {
      const href = new URL("https://example.com/url-object");
      const { lastFrame } = renderWithTermcap(
        <Link href={href}>URL Object</Link>,
      );
      const frame = lastFrame();

      expect(frame).toContain(
        `${OSC8_PREFIX}https://example.com/url-object${OSC8_BEL}`,
      );
    });
  });
});
