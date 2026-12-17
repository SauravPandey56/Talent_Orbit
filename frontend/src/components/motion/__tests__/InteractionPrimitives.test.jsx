import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { Modal } from "../../ui/index.jsx";
import ThemeProvider from "../../../theme/ThemeProvider.jsx";
import { SuccessButton } from "../InteractionPrimitives.jsx";
import RouteMotion from "../RouteMotion.jsx";
import { MOTION, motionPreference } from "../motionTokens.js";

describe("interaction motion primitives", () => {
  it("uses zero-duration transforms when reduced motion is requested", () => {
    expect(MOTION).toMatchObject({ fast: 0.12, standard: 0.18, page: 0.2, max: 0.25 });
    expect(motionPreference(true).duration).toBe(0);
    expect(motionPreference(false).duration).toBe(MOTION.standard);
  });

  it("traps focus, closes on Escape, and restores focus", () => {
    function Host() {
      const [open, setOpen] = useState(false);
      return <><button type="button" onClick={() => setOpen(true)}>Open modal</button><Modal open={open} title="Confirm" onClose={() => setOpen(false)}><button type="button">Continue</button></Modal></>;
    }
    render(<Host />);
    const opener = screen.getByRole("button", { name: "Open modal" });
    opener.focus();
    fireEvent.click(opener);
    const first = screen.getByRole("button", { name: "Close dialog" });
    const last = screen.getByRole("button", { name: "Continue" });
    expect(first).toHaveFocus();
    last.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(window, { key: "Escape" });
    return waitFor(() => expect(opener).toHaveFocus());
  });

  it("shows pending, success, then idle button states", async () => {
    const { rerender } = render(<ThemeProvider><SuccessButton status="pending">Apply</SuccessButton></ThemeProvider>);
    expect(screen.getByRole("button", { name: /Apply/ })).toHaveAttribute("aria-busy", "true");
    rerender(<ThemeProvider><SuccessButton status="success">Apply</SuccessButton></ThemeProvider>);
    expect(screen.getByRole("img", { name: "Success" })).toBeInTheDocument();
    rerender(<ThemeProvider><SuccessButton status="idle">Apply</SuccessButton></ThemeProvider>);
    await waitFor(() => expect(screen.queryByRole("img", { name: "Success" })).not.toBeInTheDocument());
  });

  it("renders the next route without throwing", () => {
    function OpenJobs() { const navigate = useNavigate(); return <button type="button" onClick={() => navigate("/jobs")}>Open jobs</button>; }
    function AnimatedRoutes() { const location = useLocation(); const navigationType = useNavigationType(); return <RouteMotion routeKey={location.pathname} navigationType={navigationType}><Routes location={location}><Route path="/" element={<OpenJobs />} /><Route path="/jobs" element={<h1>Browse jobs</h1>} /></Routes></RouteMotion>; }
    render(<MemoryRouter initialEntries={["/"]}><AnimatedRoutes /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Open jobs" }));
    expect(screen.getByRole("heading", { name: "Browse jobs" })).toBeInTheDocument();
  });
});
