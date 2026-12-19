import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAdminSession } from "../../state/AdminSessionContext.jsx";
import { adminPaths } from "../../routing/adminPaths.js";

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("../../utils/api.js", () => ({ api: mocks }));

import AdminProtectedRoute from "../AdminProtectedRoute.jsx";

function ProtectedContent() {
  const { user, logout } = useAdminSession();
  return <><p>Welcome {user.name}</p><button onClick={logout}>Sign out</button></>;
}

function renderAdminRoute() {
  return render(<MemoryRouter initialEntries={[adminPaths.base]}><Routes>
    <Route path={`${adminPaths.base}/*`} element={<AdminProtectedRoute loginPath={adminPaths.login}><ProtectedContent /></AdminProtectedRoute>} />
    <Route path={adminPaths.login} element={<p>Admin login page</p>} />
  </Routes></MemoryRouter>);
}

describe("AdminProtectedRoute cookie session", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("restores a session from the server on direct navigation and refresh", async () => {
    mocks.get.mockResolvedValue({ data: { user: { id: "1", role: "admin", name: "Site Admin" } } });
    const view = renderAdminRoute();
    expect(await screen.findByText("Welcome Site Admin")).toBeInTheDocument();
    view.unmount();
    renderAdminRoute();
    expect(await screen.findByText("Welcome Site Admin")).toBeInTheDocument();
    expect(mocks.get).toHaveBeenCalledWith("/admin-auth/me");
    expect(mocks.get).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem("jp_admin_token")).toBeNull();
  });

  it("sends logout to the backend and returns to login", async () => {
    mocks.get.mockResolvedValue({ data: { user: { id: "1", role: "admin", name: "Site Admin" } } });
    mocks.post.mockResolvedValue({ data: { message: "Admin session ended" } });
    renderAdminRoute();
    fireEvent.click(await screen.findByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(mocks.post).toHaveBeenCalledWith("/admin-auth/logout"));
    expect(await screen.findByText("Admin login page")).toBeInTheDocument();
  });

  it("redirects expired or unauthorized sessions to the secret login route", async () => {
    mocks.get.mockRejectedValue({ response: { status: 401 } });
    renderAdminRoute();
    expect(await screen.findByText("Admin login page")).toBeInTheDocument();
    expect(localStorage.getItem("jp_admin_token")).toBeNull();
  });

  it("keeps the current session visible when the server cannot confirm logout", async () => {
    mocks.get.mockResolvedValue({ data: { user: { id: "1", role: "admin", name: "Site Admin" } } });
    mocks.post.mockRejectedValue(new Error("Network unavailable"));
    renderAdminRoute();
    fireEvent.click(await screen.findByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(mocks.post).toHaveBeenCalledWith("/admin-auth/logout"));
    expect(screen.getByText("Welcome Site Admin")).toBeInTheDocument();
  });
});
