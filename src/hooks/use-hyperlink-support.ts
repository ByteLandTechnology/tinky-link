/**
 * @packageDocumentation
 * @module hooks/use-hyperlink-support
 *
 * Hook for detecting terminal OSC 8 hyperlink capability.
 */

import { useMemo } from "react";
import { useApp } from "tinky";
import { useTermcap } from "tinky-termcap";

/**
 * Checks if the terminal supports OSC 8 hyperlinks.
 *
 * This hook uses terminal name detection from `tinky-termcap` and falls back
 * to checking well-known environment variables to determine support.
 *
 * @returns `true` if the terminal supports hyperlinks, `false` otherwise.
 *
 * @example
 * ```tsx
 * const isSupported = useHyperlinkSupport();
 * if (isSupported) {
 *   // render OSC 8 link
 * }
 * ```
 */
export function useHyperlinkSupport(): boolean {
  const caps = useTermcap();
  const { env = {} } = useApp();

  return useMemo(() => {
    // Explicit override has highest priority
    if (env.FORCE_HYPERLINK === "1") return true;
    if (env.FORCE_HYPERLINK === "0") return false;

    // Check terminal name from tinky-termcap query
    if (caps?.terminalName) {
      const name = caps.terminalName.toLowerCase();
      // Well-known terminals with OSC 8 support
      if (
        name.includes("kitty") ||
        name.includes("wezterm") ||
        name.includes("iterm") ||
        name.includes("xterm") ||
        name.includes("alacritty") ||
        name.includes("ghostty") ||
        name.includes("contour") ||
        name.includes("foot") ||
        name.includes("vscode") ||
        name.includes("tabby") ||
        name.includes("hyper") ||
        name.includes("mintty")
      ) {
        return true;
      }
    }

    // Fallback to Environment Variables check
    // Specific terminal indicators
    if (env.WT_SESSION) return true; // Windows Terminal
    if (env.ITERM_SESSION_ID) return true;
    if (env.TERM_PROGRAM === "iTerm.app") return true;
    if (env.TERM_PROGRAM === "WezTerm") return true;
    if (env.TERM_PROGRAM === "vscode") return true;
    if (env.TERM_PROGRAM === "Hyper") return true;
    if (env.TERM_PROGRAM === "mintty") return true;

    // VTE-based terminals (GNOME Terminal, Terminator, etc.) version 0.50+ support OSC 8
    if (env.VTE_VERSION) {
      const version = parseInt(env.VTE_VERSION, 10);
      if (!isNaN(version) && version >= 5000) {
        return true;
      }
    }

    // Default to false to prevent raw escape sequences from leaking into the console
    return false;
  }, [caps?.terminalName]);
}
