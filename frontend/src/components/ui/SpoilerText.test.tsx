// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import React from "react";
import SpoilerText from "./SpoilerText";

describe("SpoilerText Markdown Masking", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders plain text without spoiler tags", () => {
    render(<SpoilerText text="This is an awesome anime." />);
    expect(screen.getByText("This is an awesome anime.")).toBeInTheDocument();
    expect(screen.queryByTestId("spoiler-hidden")).not.toBeInTheDocument();
  });

  it("masks spoiler text inside ||...|| tags", () => {
    render(
      <SpoilerText text="Great episode! But ||Lelouch dies at the end|| was so sad." />
    );

    expect(screen.getByText(/Great episode! But/)).toBeInTheDocument();
    expect(screen.getByText(/was so sad./)).toBeInTheDocument();

    const hiddenSpoiler = screen.getByTestId("spoiler-hidden");
    expect(hiddenSpoiler).toBeInTheDocument();
    expect(hiddenSpoiler).toHaveTextContent("Spoiler");
    expect(hiddenSpoiler).toHaveTextContent("Lelouch dies at the end");
  });

  it("reveals spoiler text on click, and allows re-hiding", () => {
    render(
      <SpoilerText text="Watch out: ||Gojo gets sealed|| in Shibuya!" />
    );

    const hiddenButton = screen.getByTestId("spoiler-hidden");
    expect(hiddenButton).toBeInTheDocument();

    // Click to reveal
    fireEvent.click(hiddenButton);

    const revealedSpan = screen.getByTestId("spoiler-revealed");
    expect(revealedSpan).toBeInTheDocument();
    expect(revealedSpan).toHaveTextContent("Gojo gets sealed");

    // Click to re-hide
    fireEvent.click(revealedSpan);
    expect(screen.getByTestId("spoiler-hidden")).toBeInTheDocument();
  });

  it("handles multiple spoiler blocks correctly", () => {
    render(
      <SpoilerText text="First ||spoiler one|| and second ||spoiler two|| here." />
    );

    const hiddenSpoilers = screen.getAllByTestId("spoiler-hidden");
    expect(hiddenSpoilers).toHaveLength(2);
    expect(hiddenSpoilers[0]).toHaveTextContent("spoiler one");
    expect(hiddenSpoilers[1]).toHaveTextContent("spoiler two");
  });
});
