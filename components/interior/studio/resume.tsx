import { ControlLens } from "@/components/ui/control-lens";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Code, FileText, PenNib, Plus, Printer, Stack } from "@phosphor-icons/react";

const roles = [
  {
    dates: "March 2020 – Present",
    company: "Citryn Marketing",
    job: "Graphic design, web development & IT",
    story: "I joined a marketing firm here in Bakersfield as a graphic designer. I moved into web development, and today I run IT. That includes graphic design, web design and software development.",
  },
  {
    dates: "February 2018 – March 2020",
    company: "Incognito Designz",
    job: "Graphic designer",
    story: "I was the main graphic designer at a shop specializing in screen printing, embroidery and vehicle wraps. I designed apparel for businesses, clothing brands and schools, and set up the files for print.",
  },
  {
    dates: "February 2014 – March 2018",
    company: "West Cose Designs",
    job: "Founder & freelance designer",
    story: "I started my own studio. I took on branding, illustration, custom apparel and motion graphics while I figured out where I wanted to take the work.",
  },
  {
    dates: "January 2013 – February 2018",
    company: "Home Depot",
    job: "Flooring specialist",
    story: "I helped people choose flooring and worked through materials and installation options with them.",
  },
];

const stages = [
  { label: "Graphic design", icon: PenNib, note: "I started by designing brand marks and marketing materials." },
  { label: "Web development", icon: Code, note: "I moved into building the websites those pieces sent people to." },
  { label: "Running IT", icon: Stack, note: "Now I oversee the artwork, the websites and the software we develop." },
];

function Journey() {
  const [stage, setStage] = useState(2);
  const { icon: Icon, note } = stages[stage];
  return (
    <div className="journey">
      <div className="stages" role="group" aria-label="My roles at Citryn" data-wc-control="group">
        <ControlLens />
        {stages.map(({ label }, index) => (
          <button key={label} aria-pressed={stage === index} onClick={() => setStage(index)}>{label}</button>
        ))}
      </div>
      <div className="note" aria-live="polite"><Icon className="icon" /><span>{note}</span></div>
    </div>
  );
}

function expandRoles(section: HTMLElement) {
  const closed = section.querySelectorAll<HTMLDetailsElement>("details:not([open])");
  closed.forEach(role => { role.open = true; });
  return () => closed.forEach(role => { role.open = false; });
}

export function Resume({ plain, onPlain }: { plain: boolean; onPlain: (plain: boolean) => void }) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = section.current!;
    let restore: (() => void) | undefined;
    const before = () => { restore ??= expandRoles(root); };
    const after = () => { restore?.(); restore = undefined; };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  useEffect(() => {
    if (plain) return expandRoles(section.current!);
  }, [plain]);

  return (
    <section className="career" id="experience" ref={section}>
      <div className="career-intro">
        <h2>Experience</h2>
        <p>Working in a print shop meant thinking about what happened to my drawing after I sent the file. I still think about that.</p>
        <div className="actions">
          <button className="cta" data-print onClick={() => window.print()} data-wc-control="primary"><ControlLens /><Printer className="icon" /> Print résumé</button>
          <button className="link" data-text aria-pressed={plain} onClick={() => {
            onPlain(!plain);
            requestAnimationFrame(() => section.current?.scrollIntoView({ block: "start" }));
          }}>
            <FileText className="icon" /> {plain ? "Interactive view" : "Read as text"}
          </button>
        </div>
        <div className="stamp">
          <Image unoptimized src="/api/proof-media/service-identity-script-white.svg" alt="WestCose Design Company" width={300} height={120} />
        </div>
      </div>
      <div className="history">
        {roles.map(({ company, dates, job, story }, index) => (
          <details className="role" key={company} open={index === 0}>
            <summary inert={plain}>
              <span className="dates">{dates}</span>
              <strong>{company}</strong>
              <span className="job">{job}</span>
              <Plus className="icon" />
            </summary>
            <div className="role-body"><p>{story}</p>{index === 0 && <Journey />}</div>
          </details>
        ))}
        <div className="school">
          <h3>Bakersfield College</h3>
          <p>Associate degree in Graphic Design <time dateTime="2015-09">September 2015</time></p>
          <p>Digital Art certification <time dateTime="2015-12">December 2015</time></p>
        </div>
      </div>
    </section>
  );
}
