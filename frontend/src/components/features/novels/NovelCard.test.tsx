// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import NovelCard from "./NovelCard";
import type { Novel } from "@/core/clients/novels";

const sampleNovel: Novel = {
  id: "nov-test-1",
  slug: "test-novel",
  title: "Chronicles of the Open Web",
  title_original: "Web Chronicles",
  author: "Alice Writer",
  license: "Public Domain",
  license_type: "PUBLIC_DOMAIN",
  status: "COMPLETED",
  chapter_count: 42,
  genres: ["Fantasy", "Adventure"],
  vibe: "Epic, Heroic",
  synopsis: "A wondrous journey across the open domain.",
  cover_gradient: "from-cyan-900 to-blue-900",
  rating: 4.95,
  view_count: 5000,
};

describe("NovelCard Component", () => {
  afterEach(() => {
    cleanup();
  });
  it("renders title, author, and license type correctly", () => {
    render(<NovelCard novel={sampleNovel} />);

    expect(screen.getByText("Chronicles of the Open Web")).toBeDefined();
    expect(screen.getByText("By Alice Writer")).toBeDefined();
    expect(screen.getByText("PUBLIC DOMAIN")).toBeDefined();
    expect(screen.getByText("42 Ch")).toBeDefined();
    expect(screen.getByText("4.95")).toBeDefined();
  });

  it("contains links to overview and chapter reader", () => {
    render(<NovelCard novel={sampleNovel} />);

    const overviewLink = screen.getByRole("link", { name: "Overview" });
    expect(overviewLink.getAttribute("href")).toBe("/novels/test-novel");

    const readLink = screen.getByRole("link", { name: /Read Ch. 1/i });
    expect(readLink.getAttribute("href")).toBe("/novels/test-novel/read");
  });
});
