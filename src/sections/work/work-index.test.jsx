import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import WorkIndex from "./work-index";

vi.mock("../../data/use-site-data", () => ({
  useProjects: () => [
    { id: "b", title: "KoolWorld", tag: "MOBILE APP", order: 2, thumbnail: "/b.webp", techStack: ["React"] },
    { id: "a", title: "Snakiy", tag: "WEBSITE", order: 1, thumbnail: "/a.webp", shortDesc: "E-commerce website" },
    { id: "c", title: "EZ Mix", tag: "WEBSITE", order: 3, thumbnail: "/c.webp" },
  ],
}));

const renderPage = () => render(<WorkIndex />, { wrapper: MemoryRouter });
const tileTitles = () => [...document.querySelectorAll(".hl-tile__title")].map((el) => el.textContent);

describe("WorkIndex", () => {
  it("shows every project as a grid, in the admin's order, linking to its case study", () => {
    renderPage();
    expect(tileTitles()).toEqual(["Snakiy", "KoolWorld", "EZ Mix"]);
    expect(screen.getByRole("link", { name: /snakiy/i })).toHaveAttribute("href", "/single-project/a");
  });

  it("builds one filter per project type and filters the grid", async () => {
    const user = userEvent.setup();
    renderPage();
    const filters = screen.getByRole("group", { name: /show projects by type/i });
    expect(within(filters).getAllByRole("button").map((b) => b.textContent)).toEqual(["All", "Website", "Mobile app"]);

    await user.click(within(filters).getByRole("button", { name: "Website" }));
    expect(tileTitles()).toEqual(["Snakiy", "EZ Mix"]);
    expect(within(filters).getByRole("button", { name: "Website" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(filters).getByRole("button", { name: "All" }));
    expect(tileTitles()).toHaveLength(3);
  });

  it("switches to the list layout", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "List" }));
    const rows = document.querySelectorAll(".hl-row");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveAttribute("href", "/single-project/a");
    expect(screen.getByRole("button", { name: "List" })).toHaveAttribute("aria-pressed", "true");
  });
});
