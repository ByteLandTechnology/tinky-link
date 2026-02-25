/**
 * @fileoverview Unit tests for the useHyperlinkSupport hook.
 */

import { Text } from "tinky";
import { TermcapContext } from "tinky-termcap/lib/contexts/TermcapContext.js";
import { render } from "tinky-test";
import { describe, expect, it, beforeEach, afterEach } from "vitest";

import { useHyperlinkSupport } from "../src/hooks/use-hyperlink-support.js";

function HookTester() {
  const supported = useHyperlinkSupport();
  return <Text>{supported ? "YES" : "NO"}</Text>;
}

const termcapFallbackState = {
  isReady: true,
  backgroundColor: "#000",
  kittyProtocol: false,
  modifyOtherKeys: false,
  terminalName: undefined,
};

function renderWithTermcap(terminalName?: string) {
  return render(
    <TermcapContext.Provider
      value={{
        ...termcapFallbackState,
        ...(terminalName !== undefined ? { terminalName } : {}),
      }}
    >
      <HookTester />
    </TermcapContext.Provider>,
  );
}

describe("useHyperlinkSupport", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    // Reset environment completely
    Object.keys(process.env).forEach((key) => {
      process.env[key] = "";
    });
  });

  afterEach(() => {
    // Restore environment
    process.env = { ...originalEnv };
  });

  const expectSupported = (expected: boolean, terminalName?: string) => {
    const { lastFrame } = renderWithTermcap(terminalName);
    expect(lastFrame()).toContain(expected ? "YES" : "NO");
  };

  it("returns true if FORCE_HYPERLINK is 1", () => {
    process.env.FORCE_HYPERLINK = "1";
    expectSupported(true);
  });

  it("returns false if FORCE_HYPERLINK is 0", () => {
    process.env.FORCE_HYPERLINK = "0";
    expectSupported(false);
  });

  it("supports known terminal from termcap context", () => {
    expectSupported(true, "kitty(0.24.0)");
  });

  it("FORCE_HYPERLINK=0 overrides known terminal detection", () => {
    process.env.FORCE_HYPERLINK = "0";
    expectSupported(false, "kitty(0.24.0)");
  });

  it("FORCE_HYPERLINK=1 overrides unknown terminal detection", () => {
    process.env.FORCE_HYPERLINK = "1";
    expectSupported(true, "unknown-terminal");
  });

  it("supports known terminals from caps query", () => {
    const supportedNames = [
      "wezterm",
      "iterm2",
      "xterm",
      "alacritty",
      "ghostty",
      "contour",
      "foot",
      "vscode",
      "tabby",
      "hyper",
      "mintty",
    ];
    for (const name of supportedNames) {
      expectSupported(true, name);
    }
  });

  it("returns false for unknown terminal names from caps query", () => {
    expectSupported(false, "unknown-terminal");
  });

  it("falls back to environment variables", () => {
    process.env.WT_SESSION = "some-session";
    expectSupported(true);

    delete process.env.WT_SESSION;
    process.env.ITERM_SESSION_ID = "12345";
    expectSupported(true);

    delete process.env.ITERM_SESSION_ID;
    process.env.TERM_PROGRAM = "iTerm.app";
    expectSupported(true);

    process.env.TERM_PROGRAM = "WezTerm";
    expectSupported(true);

    process.env.TERM_PROGRAM = "vscode";
    expectSupported(true);

    process.env.TERM_PROGRAM = "Hyper";
    expectSupported(true);

    process.env.TERM_PROGRAM = "mintty";
    expectSupported(true);
  });

  it("supports VTE_VERSION >= 5000", () => {
    process.env.VTE_VERSION = "5000";
    expectSupported(true);

    process.env.VTE_VERSION = "4900";
    expectSupported(false);

    process.env.VTE_VERSION = "invalid";
    expectSupported(false);
  });

  it("returns false for unknown terminals", () => {
    process.env.TERM_PROGRAM = "unknown";
    expectSupported(false);
  });
});
