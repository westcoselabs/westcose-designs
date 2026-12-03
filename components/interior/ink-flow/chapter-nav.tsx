"use client";

import { useEffect, useState } from "react";

const chapters = [
  ["commission", "Brief"],
  ["drawn", "Drawing"],
  ["closeup", "Details"],
  ["handoff", "Handoff"],
] as const;
export function ChapterNav() {
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    const elements = chapters.map(([id]) => document.getElementById(id));
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "";
      for (const section of elements)
        if (
          section &&
          section.getBoundingClientRect().top <= innerHeight * 0.42
        )
          current = section.id;
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <nav className="if-chapters" aria-label="Illustration chapters">
      {chapters.map(([id, label]) => (
        <a
          key={id}
          aria-current={active === id ? "location" : undefined}
          href={"#" + id}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
