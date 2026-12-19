import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ThemeProvider from "../theme/ThemeProvider.jsx";
import { adminPaths } from "../routing/adminPaths.js";
import App from "../App.jsx";

describe("configured admin route", () => {
  it("opens the admin login on direct navigation to the configured path", async () => {
    render(<ThemeProvider><MemoryRouter initialEntries={[adminPaths.login]}><App /></MemoryRouter></ThemeProvider>);
    expect(await screen.findByRole("heading", { name: "Admin Panel Login" })).toBeInTheDocument();
  });
});
