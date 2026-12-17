import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AdminSessionProvider } from "../../state/AdminSessionContext.jsx";
import { adminPaths, adminRoutePaths } from "../../routing/adminPaths.js";
import ThemeProvider from "../../theme/ThemeProvider.jsx";

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("../../utils/api.js", () => ({ api: { get: mocks.get } }));
vi.mock("../../components/admin/SimpleBarChart.jsx", () => ({ default: () => <div data-testid="jobs-chart" /> }));

import AdminLayout from "../AdminLayout.jsx";
import AdminDashboard from "../../pages/AdminDashboard.jsx";

const base = "/INLE-secure-TJP-panel-test-path";

describe("AdminLayout and dashboard", () => {
  beforeEach(() => {
    mocks.get.mockImplementation((url) => url.endsWith("analytics")
      ? Promise.resolve({ data: { totals: { totalUsers: 4 }, jobsPerWeek: [], topCompanies: [], mostAppliedJobs: [] } })
      : Promise.resolve({ data: { flaggedJobs: [], pendingRecruiters: [], flaggedUsers: [] } }));
  });

  it("renders the admin layout and dashboard without throwing", async () => {
    render(<ThemeProvider><AdminSessionProvider value={{ user: { name: "Admin" }, logout: vi.fn() }}><MemoryRouter initialEntries={[base]}><Routes><Route path={`${base}/*`} element={<AdminLayout />}><Route index element={<AdminDashboard />} /></Route></Routes></MemoryRouter></AdminSessionProvider></ThemeProvider>);
    expect(await screen.findByRole("heading", { name: "Admin dashboard" })).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("builds valid paths for every admin navigation item", () => {
    const paths = adminRoutePaths(base);
    expect(paths.base).toBe(base);
    expect(paths.login).toBe(`${base}/login`);
    render(<ThemeProvider><AdminSessionProvider value={{ user: { name: "Admin" }, logout: vi.fn() }}><MemoryRouter initialEntries={[adminPaths.base]}><AdminLayout /></MemoryRouter></AdminSessionProvider></ThemeProvider>);
    const links = screen.getByRole("navigation", { name: "Admin navigation" }).querySelectorAll("a");
    expect(links.length).toBeGreaterThan(1);
    for (const link of links) expect(link.getAttribute("href")).toMatch(new RegExp(`^${adminPaths.base}(?:/.*)?$`));
    expect([...links].some((link) => link.getAttribute("href") === "undefined")).toBe(false);
  });
});
