import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDoc, getDocs } from "firebase/firestore/lite";
import { clearSiteData, useProjects, useResume } from "./use-site-data";

vi.mock("./db", () => ({ db: {} }));
vi.mock("firebase/firestore/lite", () => ({
  collection: vi.fn(),
  doc: vi.fn(),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  orderBy: vi.fn(),
  query: vi.fn(),
}));

describe("useResume", () => {
  beforeEach(() => clearSiteData());

  it("uses the uploaded resume and its first-page picture", async () => {
    getDoc.mockResolvedValue({ data: () => ({ url: "https://files.example/resume.pdf", preview: "https://files.example/page-1.webp" }) });
    const { result } = renderHook(() => useResume());

    // Until Firebase answers, the built-in link is used.
    expect(result.current).toEqual({ url: "/resume.pdf", preview: "" });
    await waitFor(() => expect(result.current).toEqual({ url: "https://files.example/resume.pdf", preview: "https://files.example/page-1.webp" }));
  });

  it("falls back to the built-in link when no resume is uploaded", async () => {
    getDoc.mockResolvedValue({ data: () => undefined });
    const { result } = renderHook(() => useResume());
    await waitFor(() => expect(getDoc).toHaveBeenCalled());
    expect(result.current).toEqual({ url: "/resume.pdf", preview: "" });
  });
});

describe("useProjects", () => {
  beforeEach(() => clearSiteData());

  it("returns projects in the order set in the admin panel", async () => {
    const doc = (id, order) => ({ id, data: () => ({ title: id, order }) });
    getDocs.mockResolvedValue({ docs: [doc("c", 3), doc("a", 1), doc("b", 2)] });
    const { result } = renderHook(() => useProjects());
    await waitFor(() => expect(result.current.map((p) => p.id)).toEqual(["a", "b", "c"]));
  });

  it("shares one request between every part of the page that needs projects", async () => {
    getDocs.mockResolvedValue({ docs: [] });
    renderHook(() => [useProjects(), useProjects(), useProjects()]);
    await waitFor(() => expect(getDocs).toHaveBeenCalledTimes(1));
  });
});
