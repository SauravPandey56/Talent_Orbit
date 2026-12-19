import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { adminLoginFailureMessage } from "../../services/adminLoginDiagnostics.js";
import { adminPaths } from "../../routing/adminPaths.js";

const mocks = vi.hoisted(() => ({ post: vi.fn(), error: vi.fn(), success: vi.fn() }));
vi.mock("../../utils/api.js", () => ({ api: { post: mocks.post, defaults: { baseURL: "http://localhost:5000/api" } } }));
vi.mock("react-hot-toast", () => ({ default: { error: mocks.error, success: mocks.success } }));

import AdminLogin from "../AdminLogin.jsx";

describe("admin login error feedback", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does not report invalid credentials when the backend cannot be reached", async () => {
    mocks.post.mockRejectedValue(new Error("Network Error"));
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    render(<MemoryRouter><AdminLogin /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "admin" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in as admin" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(adminLoginFailureMessage("network_unreachable")));
    vi.unstubAllGlobals();
  });

  it.each([
    [{ response: { status: 401 } }, "invalid_credentials"],
    [{ response: { status: 429 } }, "rate_limited"],
  ])("shows the specific response message for an admin login failure", async (error, category) => {
    mocks.post.mockRejectedValue(error);
    render(<MemoryRouter><AdminLogin /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "admin" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in as admin" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(adminLoginFailureMessage(category)));
  });

  it("relies on the HttpOnly cookie and does not persist the returned token", async () => {
    mocks.post.mockResolvedValue({ data: { token: "admin-session-token", user: { role: "admin" } } });
    render(<MemoryRouter initialEntries={[adminPaths.login]}><Routes>
      <Route path={adminPaths.login} element={<AdminLogin />} />
      <Route path={adminPaths.base} element={<div>Admin home</div>} />
    </Routes></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "configured-admin" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "configured-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in as admin" }));
    expect(await screen.findByText("Admin home")).toBeInTheDocument();
    expect(localStorage.getItem("jp_admin_token")).toBeNull();
    expect(localStorage.getItem("jp_admin_user")).toBeNull();
  });
});
