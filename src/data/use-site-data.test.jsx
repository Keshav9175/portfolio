import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getDoc } from "firebase/firestore/lite";
import { useResume } from "./use-site-data";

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
