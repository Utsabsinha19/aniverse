"use client";

import React, { useState } from "react";

interface SpoilerTextProps {
  text: string;
  className?: string;
}

interface SpoilerSegmentProps {
  content: string;
}

function SpoilerSegment({ content }: SpoilerSegmentProps) {
  const [revealed, setRevealed] = useState(false);

  if (revealed) {
    return (
      <span
        onClick={() => setRevealed(false)}
        className="inline-block rounded px-1.5 py-0.5 text-xs bg-panel2 text-pink-300 border border-pink/30 cursor-pointer hover:border-pink/60 transition-colors mx-0.5"
        title="Spoiler revealed — click to hide"
        data-testid="spoiler-revealed"
      >
        {content}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs bg-panel3 border border-pink/40 hover:border-pink/80 transition-all mx-0.5 group cursor-pointer"
      title="Click to reveal spoiler"
      data-testid="spoiler-hidden"
    >
      <span className="font-mono text-[9px] uppercase tracking-wider text-pink font-semibold">
        Spoiler
      </span>
      <span className="filter blur-[3px] select-none opacity-30 group-hover:opacity-50 transition-opacity">
        {content}
      </span>
    </button>
  );
}

/**
 * Parses markdown-style `||spoiler||` syntax and renders interactive,
 * click-to-reveal masked elements to prevent plot spoilers in discussions.
 */
export default function SpoilerText({ text, className = "" }: SpoilerTextProps) {
  if (!text) return null;

  // Split text by ||...|| tokens
  const parts = text.split(/(\|\|[\s\S]*?\|\|)/g);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith("||") && part.endsWith("||") && part.length >= 4) {
          const spoilerContent = part.slice(2, -2);
          return <SpoilerSegment key={index} content={spoilerContent} />;
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
}
