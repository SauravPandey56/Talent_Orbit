import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ThemeProvider, { ThemeToggle, useReducedMotion } from "../../theme/ThemeProvider.jsx";
import { adminRoutePaths } from "../../routing/adminPaths.js";
import fs from "node:fs";
import path from "node:path";

function MotionProbe() {
  const reduced = useReducedMotion();
  return <div data-testid="motion-probe" data-reduced={String(reduced)} className={reduced ? "motion-reduce" : "motion-enabled"} />;
}

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe("theme and motion preferences", () => {
  it("persists the selected color scheme", () => {
    render(<ThemeProvider><ThemeToggle /><div data-testid="theme-state" /></ThemeProvider>);
    const toggle = screen.getByRole("button", { name: /switch to dark mode/i });
    fireEvent.click(toggle);
    expect(localStorage.getItem("talent-orbit-theme")).toBe("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("respects reduced-motion preferences", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<ThemeProvider><MotionProbe /></ThemeProvider>);
    expect(screen.getByTestId("motion-probe")).toHaveAttribute("data-reduced", "true");
  });

  it("keeps all literal hex colors in the one theme file", () => {
    const root = path.resolve(process.cwd(), "src");
    const files = [];
    const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).forEach((entry) => {
      if (entry.isDirectory()) { if (entry.name !== "__tests__") walk(path.join(directory, entry.name)); }
      else if (/\.(css|js|jsx|svg)$/.test(entry.name) && entry.name !== "theme.css") files.push(path.join(directory, entry.name));
    });
    walk(root);
    const offenders = files.filter((file) => /#[\da-f]{3,8}\b/i.test(fs.readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });

  it("uses a configured secret base for the admin UI routes", () => {
    expect(adminRoutePaths("/ops-random-secret-segment-123")).toEqual({
      base: "/ops-random-secret-segment-123",
      login: "/ops-random-secret-segment-123/login",
    });
  });

  it("does not link the admin UI from public navigation", () => {
    const root = path.resolve(process.cwd(), "src/components");
    const navFiles = ["Navbar.jsx", "ProfileMenu.jsx", "../components/Footer.jsx"];
    const text = navFiles.map((file) => fs.readFileSync(path.resolve(root, file), "utf8")).join("\n");
    expect(text).not.toMatch(/(?:to|href)=['"]\/admin(?:['"/])/);
  });
});
