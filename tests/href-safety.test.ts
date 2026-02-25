/**
 * @fileoverview Unit tests for href safety validation utilities.
 *
 * This test suite validates the core safety functions that protect against
 * OSC 8 injection attacks by detecting control characters and sequence
 * terminators in href inputs.
 *
 * @module tests/href-safety.test
 */

import { describe, expect, it } from "vitest";

import {
  normalizeHref,
  validateHref,
  type HrefValidationReason,
  type HrefValidationResult,
} from "../src/utils/href-safety.js";

/**
 * Tests for the normalizeHref utility function.
 */
describe("normalizeHref", () => {
  it("trims leading and trailing whitespace from string input", () => {
    expect(normalizeHref("  https://example.com  ")).toBe(
      "https://example.com",
    );
  });

  it("returns empty string for whitespace-only input", () => {
    expect(normalizeHref("   ")).toBe("");
  });

  it("normalizes URL object input", () => {
    expect(normalizeHref(new URL("https://example.com/path"))).toBe(
      "https://example.com/path",
    );
  });
});

/**
 * Tests for the validateHref safety validation function.
 */
describe("validateHref", () => {
  /**
   * Tests for empty href rejection.
   */
  describe("empty href rejection", () => {
    it("rejects empty string", () => {
      const result = validateHref("");

      expect(result).toEqual<HrefValidationResult>({
        isSafe: false,
        normalizedHref: "",
        reason: "empty",
      });
    });

    it("rejects whitespace-only string after trimming", () => {
      const result = validateHref("   ");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>("empty");
    });
  });

  /**
   * Tests for control character detection.
   */
  describe("control character rejection", () => {
    it("rejects href containing NUL character (0x00)", () => {
      const result = validateHref("https://example.com\u0000docs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>("contains-control-char");
    });

    it("rejects href containing TAB character (0x09)", () => {
      const result = validateHref("https://example.com\tdocs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>("contains-control-char");
    });

    it("rejects href containing ESC character (0x1B)", () => {
      const result = validateHref("https://example.com\u001bdocs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>("contains-control-char");
    });

    it("rejects href containing DEL character (0x7F)", () => {
      const result = validateHref("https://example.com\u007fdocs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>("contains-control-char");
    });

    it("rejects href containing C1 control character (0x9F)", () => {
      const result = validateHref("https://example.com\u009fdocs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>("contains-control-char");
    });
  });

  /**
   * Tests for OSC terminator detection.
   */
  describe("OSC terminator rejection", () => {
    it("rejects href containing BEL character (0x07)", () => {
      const result = validateHref("https://example.com\u0007docs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>(
        "contains-osc-terminator",
      );
    });

    it("rejects href containing 7-bit ST sequence (ESC \\)", () => {
      const result = validateHref("https://example.com\u001b\\docs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>(
        "contains-osc-terminator",
      );
    });

    it("rejects href containing 8-bit ST character (0x9C)", () => {
      const result = validateHref("https://example.com\u009cdocs");

      expect(result.isSafe).toBe(false);
      expect(result.reason).toBe<HrefValidationReason>(
        "contains-osc-terminator",
      );
    });

    it("prioritizes OSC terminator detection over generic control characters", () => {
      // BEL (0x07) is both a control character and an OSC terminator
      // The validation should report it as an OSC terminator for precision
      const result = validateHref("https://example.com\u0007");

      expect(result.reason).toBe<HrefValidationReason>(
        "contains-osc-terminator",
      );
    });
  });

  /**
   * Tests for valid href acceptance.
   */
  describe("valid href acceptance", () => {
    it("accepts valid HTTP URL string", () => {
      const result = validateHref("https://example.com/docs");

      expect(result).toEqual<HrefValidationResult>({
        isSafe: true,
        normalizedHref: "https://example.com/docs",
      });
    });

    it("normalizes and accepts URL with whitespace", () => {
      const result = validateHref("  https://example.com/docs  ");

      expect(result.isSafe).toBe(true);
      expect(result.normalizedHref).toBe("https://example.com/docs");
    });

    it("accepts URL with fragment identifier", () => {
      const result = validateHref("https://example.com/docs#section-1");

      expect(result.isSafe).toBe(true);
      expect(result.normalizedHref).toBe("https://example.com/docs#section-1");
    });

    it("accepts non-HTTP schemes", () => {
      const mailto = validateHref("mailto:test@example.com");
      const ftp = validateHref("ftp://files.example.com");

      expect(mailto.isSafe).toBe(true);
      expect(ftp.isSafe).toBe(true);
    });

    it("accepts URL object input", () => {
      const result = validateHref(new URL("https://example.com/docs"));

      expect(result.isSafe).toBe(true);
      expect(result.normalizedHref).toBe("https://example.com/docs");
    });
  });

  /**
   * Tests for edge cases.
   */
  describe("edge cases", () => {
    it("handles unicode characters in URL", () => {
      const result = validateHref("https://example.com/文档");

      expect(result.isSafe).toBe(true);
      expect(result.normalizedHref).toBe("https://example.com/文档");
    });

    it("handles very long URLs", () => {
      const longPath = "a".repeat(2000);
      const result = validateHref(`https://example.com/${longPath}`);

      expect(result.isSafe).toBe(true);
      expect(result.normalizedHref).toContain(longPath);
    });

    it("handles URLs with port numbers", () => {
      const result = validateHref("https://example.com:8080/path");

      expect(result.isSafe).toBe(true);
      expect(result.normalizedHref).toBe("https://example.com:8080/path");
    });
  });
});
