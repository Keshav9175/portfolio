import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDocs } from "firebase/firestore/lite";
import CaseStudy from "./case-study";

// Firestore is faked; no request leaves the test.
vi.mock("../data/db", () => ({ db: {} }));
vi.mock("firebase/firestore/lite", () => ({ collection: vi.fn(), getDocs: vi.fn() }));

const docs = (...projects) => ({ docs: projects.map(({ id, ...data }) => ({ id, data: () => data })) });

const visit = (id) =>
  render(
    <MemoryRouter initialEntries={[`/single-project/${id}`]}>
      <Routes>
        <Route path="/single-project/:id" element={<CaseStudy />} />
      </Routes>
    </MemoryRouter>,
  );

describe("CaseStudy", () => {
  beforeEach(() => {
    getDocs.mockResolvedValue(docs(
      { id: "pay", title: "PalmPay", tag: "PRODUCT DESIGN", order: 1, shortDesc: "End-to-end product design", liveUrl: "https://www.figma.com/design/abc", techStack: ["Figma", " React "], mainDiscription: "First paragraph.\nSecond paragraph." },
      { id: "kool", title: "KoolWorld", tag: "MOBILE APP", order: 2, liveUrl: "https://koolworld.vercel.app" },
    ));
  });

  it("shows the project with its link, tools, story and the next project", async () => {
    visit("pay");
    expect(await screen.findByRole("heading", { level: 1, name: "PalmPay" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view in figma/i })).toHaveAttribute("href", "https://www.figma.com/design/abc");
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("Second paragraph.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next project: KoolWorld" })).toHaveAttribute("href", "/single-project/kool");
  });

  it("calls a non-Figma link a live site", async () => {
    visit("kool");
    expect(await screen.findByRole("link", { name: /visit live site/i })).toHaveAttribute("href", "https://koolworld.vercel.app");
  });

  it("explains when the project doesn't exist", async () => {
    visit("missing");
    expect(await screen.findByRole("heading", { name: /this project isn't here/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /see all work/i })).toHaveAttribute("href", "/project");
  });

  it("offers a retry when the projects can't be loaded", async () => {
    getDocs.mockRejectedValueOnce(new Error("offline"));
    visit("pay");
    expect(await screen.findByRole("heading", { name: /didn't load/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
  });
});
