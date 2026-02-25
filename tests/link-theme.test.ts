/**
 * @fileoverview Unit tests for the Link component theme contract.
 *
 * This file validates theme slot behavior for variant-specific and state-driven
 * style resolution, with emphasis on branch coverage.
 *
 * @module tests/link-theme.test
 */

import { describe, expect, it } from "vitest";

import type { TextProps } from "tinky";
import { defaultLinkTheme, LinkThemeProps } from "../src/themes/link-theme.js";
import { StyleFunction } from "tinky-theme";

/**
 * Tests for default link theme behavior.
 */
describe("link theme", () => {
  it("uses muted and danger variants in label style", () => {
    const labelFunction = defaultLinkTheme.styles
      ?.label as unknown as StyleFunction<LinkThemeProps>;
    const mutedLabel = labelFunction({
      variant: "muted",
      disabled: false,
      showHref: false,
      isUnsafe: false,
      isHyperlinkEnabled: false,
    }) as unknown as TextProps;

    const dangerLabel = labelFunction({
      variant: "danger",
      disabled: false,
      showHref: false,
      isUnsafe: false,
      isHyperlinkEnabled: false,
    }) as unknown as TextProps;

    expect(mutedLabel.color).toBe("gray");
    expect(dangerLabel.color).toBe("red");
  });

  it("prioritizes unsafe color over muted variant", () => {
    const labelFunction = defaultLinkTheme.styles
      ?.label as unknown as StyleFunction<LinkThemeProps>;
    const unsafeMutedLabel = labelFunction({
      variant: "muted",
      disabled: false,
      showHref: false,
      isUnsafe: true,
      isHyperlinkEnabled: false,
    }) as unknown as TextProps;

    expect(unsafeMutedLabel.color).toBe("yellow");
  });
});
