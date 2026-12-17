import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Input from "../ui/Input.jsx";
import AvatarUpload from "../ui/AvatarUpload.jsx";
import Avatar from "../ui/Avatar.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Navbar from "../Navbar.jsx";
import ThemeProvider from "../../theme/ThemeProvider.jsx";

vi.mock("../../state/AuthContext.jsx", () => ({
  useAuth: () => ({
    isAuthed: true,
    logout: vi.fn(),
    user: { name: "Maya Chen", role: globalThis.__testRole || "candidate" },
  }),
}));

describe("shared UI", () => {
  it("shows an inline field error and links it to the input", () => {
    render(<Input label="Email" name="email" error="Enter a valid email" />);
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("rejects oversized and executable avatar files", async () => {
    const onChange = vi.fn();
    const { container } = render(<AvatarUpload onChange={onChange} />);
    const input = container.querySelector('input[type="file"]');
    fireEvent.change(input, { target: { files: [new File([new Uint8Array(2 * 1024 * 1024)], "large.png", { type: "image/png" })] } });
    expect(await screen.findByText(/1 MB/i)).toBeInTheDocument();
    fireEvent.change(input, { target: { files: [new File(["bad"], "script.exe", { type: "application/x-msdownload" })] } });
    expect(await screen.findByText(/PNG, JPG, or WebP/i)).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("shows initials when avatar has no image", () => {
    render(<Avatar name="Maya Chen" />);
    expect(screen.getByText("MC")).toBeInTheDocument();
  });

  it("renders an empty state action", () => {
    render(<EmptyState title="No jobs yet" actionLabel="Browse jobs" onAction={() => {}} />);
    expect(screen.getByRole("button", { name: "Browse jobs" })).toBeInTheDocument();
  });

  it.each([
    ["candidate", "My Applications", "My Jobs"],
    ["recruiter", "My Jobs", "My Applications"],
    ["admin", "Settings", "Admin Panel"],
  ])("shows role links for %s", (role, visible, hidden) => {
    globalThis.__testRole = role;
    render(<ThemeProvider><MemoryRouter><Navbar /></MemoryRouter></ThemeProvider>);
    fireEvent.click(screen.getAllByRole("button", { name: "Account menu" })[0]);
    expect(screen.getAllByText(visible).length).toBeGreaterThan(0);
    expect(screen.queryByText(hidden)).not.toBeInTheDocument();
    delete globalThis.__testRole;
  });
});
