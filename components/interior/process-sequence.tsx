"use client";
import { useEffect, useRef, useState } from "react";

export function ProcessSequence({ id, items }: { id: string; items: { title: string; description: string }[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const label = (title: string) => title.replace(/^\d+\s*\/\s*/, "");
  useEffect(() => {
    const rows = root.current?.querySelectorAll<HTMLElement>("[data-process-step]");
    if (!rows) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.processStep)); });
    }, { rootMargin: "-20% 0px -55% 0px" });
    rows.forEach(row => observer.observe(row));
    return () => observer.disconnect();
  }, []);
  return <div className="wi-process-sequence" ref={root}>
    <nav aria-label="Project checkpoints" className="wi-process-sequence__rail"><p className="wi-eyebrow">From brief to handoff</p>{items.map((item, index) => <a key={item.title} href={`#${id}-${index + 1}`} aria-current={active === index ? "step" : undefined}><span aria-hidden="true">0{index + 1}</span>{label(item.title)}</a>)}</nav>
    <ol className="wi-process-sequence__steps">{items.map((item, index) => <li id={`${id}-${index + 1}`} key={item.title} data-process-step={index}><span className="wi-process-sequence__number" aria-hidden="true">0{index + 1}</span><div><h3>{label(item.title)}</h3><p>{item.description}</p></div></li>)}</ol>
  </div>;
}
