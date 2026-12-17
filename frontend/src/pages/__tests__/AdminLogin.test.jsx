import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { adminLoginFailureMessage } from "../../services/adminLoginDiagnostics.js";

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
});
