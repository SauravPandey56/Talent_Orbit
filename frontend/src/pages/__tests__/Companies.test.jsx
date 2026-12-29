import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { api } from "../../utils/api.js";
import Companies from "../Companies.jsx";

const company = (id, openJobs = 1) => ({ _id: id, name: `Company ${id}`, openJobs });
const show = () => render(<MemoryRouter><Companies /></MemoryRouter>);

describe("Companies", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows a skeleton, then says when no company is listed", async () => {
    vi.spyOn(api, "get").mockResolvedValue({ data: { page: 1, pages: 0, total: 0, items: [] } });
    show();
    expect(screen.getByRole("status", { name: "Loading companies" })).toBeInTheDocument();
    expect(await screen.findByText("No companies listed yet")).toBeInTheDocument();
  });

  it("links companies that are hiring and adds the next page without repeats", async () => {
    vi.spyOn(api, "get")
      .mockResolvedValueOnce({ data: { page: 1, pages: 2, total: 3, items: [company("a"), company("b", 0)] } })
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ data: { page: 2, pages: 2, total: 3, items: [company("b", 0), company("c")] } });
    show();
    expect(await screen.findByRole("link", { name: "Company a" })).toHaveAttribute("href", "/jobs?company=a");
    expect(screen.queryByRole("link", { name: "Company b" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show more companies" }));
    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Company c")).toBeInTheDocument();
    expect(screen.getAllByText("Company b")).toHaveLength(1);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
