import { ControlLens } from "@/components/ui/control-lens";
import Image from "next/image";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { useWatch, type UseFormReturn } from "react-hook-form";
import {
  ArrowUpRight, GameController, Globe, Package, PencilSimple, PenNib,
  Phone, Plus, Printer, Shapes, Sparkle, TShirt, X,
} from "@phosphor-icons/react";
import { emailHref, introCallHref, studioContact } from "@/lib/contact";
import { routes } from "@/lib/interior/routes";
import type { ProjectInquiry } from "@/lib/validation/project-inquiry";

export type ProjectReference = {
  slug: string;
  title: string;
  image: string;
  surface: string;
};

const types = {
  "Not Sure Yet": {
    label: "Not sure yet", Icon: Sparkle,
    example: "We’re opening a coffee shop this spring. We have a name and a few sketches, and we’d love a logo for our sign and cups.",
    hint: "Share where the work will appear or any sizes you already know.",
  },
  "Brand Identity": {
    label: "Brand identity", Icon: Shapes,
    example: "We’re opening a record store in July. We need a logo, a color palette and graphics for the bags.",
    hint: "Which pieces do you need first? Mention any colors or marks you want to keep.",
  },
  "Logo Design": {
    label: "Logo design", Icon: PenNib,
    example: "Our coffee shop needs a logo for the front window, takeaway cups and staff aprons.",
    hint: "Where will the mark appear? Mention embroidery, signage or small print.",
  },
  Illustration: {
    label: "Illustration", Icon: PencilSimple,
    example: "I’d like a desert scene for a shirt, with a rattlesnake in front and Joshua trees in the distance.",
    hint: "What should the artwork show? Add the final size and printing method if known.",
  },
  "Apparel Design": {
    label: "Apparel & merch", Icon: TShirt,
    example: "We’re printing 50 black tees for our golf club. We need a small chest mark and a larger graphic for the back.",
    hint: "Include garment types, colors, quantities and print locations if you have them.",
  },
  "Packaging & Labels": {
    label: "Packaging & labels", Icon: Package,
    example: "We’re launching three hot sauces and need a label for each flavor. We have a bottle template.",
    hint: "Share dimensions, materials or a link to your vendor’s template if available.",
  },
  "Business Cards, Flyers & Signs": {
    label: "Print design", Icon: Printer,
    example: "We’re running a summer night market and need a street poster and a smaller flyer.",
    hint: "Add finished sizes, stock and quantities, or a link to your printer’s specs.",
  },
  "Web Design": {
    label: "Web design", Icon: Globe,
    example: "We need a three-page site for our bakery with a menu and a way to request custom cakes.",
    hint: "Mention key pages, your preferred platform or an existing website.",
  },
  "Game Artwork": {
    label: "Game artwork", Icon: GameController,
    example: "We need storefront signs and stickers for a coastal town in our skateboarding game.",
    hint: "Share the engine, target resolution and any texture or sprite limits.",
  },
} satisfies Record<ProjectInquiry["projectType"], {
  label: string; Icon: typeof PenNib; example: string; hint: string;
}>;
const choices = Object.keys(types) as ProjectInquiry["projectType"][];

type Props = {
  form: UseFormReturn<ProjectInquiry>;
  project?: ProjectReference;
  removeReference: () => void;
  attribution: string;
  enhanced: boolean;
  serverMessage: string | null;
};

export function StudioBriefFields({
  form, project, removeReference, attribution, enhanced, serverMessage,
}: Props) {
  const { control, register, setValue, getValues, formState: { errors, isSubmitting } } = form;
  const [type, summary] = useWatch({ control, name: ["projectType", "projectSummary"] });
  const selected = types[type] ?? types["Not Sure Yet"];
  const limit = 4000 - attribution.length;

  function openDraft() {
    const answers = getValues();
    const lines = [
      "Hi Brandon,", "", answers.projectSummary + attribution, "",
      "Project type: " + selected.label,
      answers.company && "Company: " + answers.company,
      answers.timeline && "Timing: " + answers.timeline,
      answers.budget && "Budget: " + answers.budget,
      answers.production && "Production: " + answers.production,
      "", answers.name, answers.email,
    ];
    const body = lines.filter(line => typeof line === "string").join("\n");
    window.location.href = emailHref + "?subject=New%20project%20brief&body=" + encodeURIComponent(body);
  }

  function field(name: "name" | "email" | "company" | "timeline" | "budget" | "production",
    label: string, placeholder: string, maxLength = 160) {
    const id = "project-brief-" + name;
    const error = errors[name]?.message;
    return (
      <div className="sb-field">
        <label htmlFor={id}>{label}</label>
        <input id={id} type={name === "email" ? "email" : "text"}
          autoComplete={name === "company" ? "organization" : name === "email" || name === "name" ? name : undefined}
          required={name === "name" || name === "email"}
          maxLength={maxLength} placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : name === "production" ? "production-hint" : undefined}
          {...register(name)} />
        {error && <p className="sb-error" id={id + "-error"}>{error}</p>}
      </div>
    );
  }

  return (
    <>
      <header className="sb-title">
        <h2 id="project-brief-form-title">Your project brief</h2>
        <a href={introCallHref}><Phone aria-hidden />{studioContact.bookingUrl ? "Book an intro call" : "Request an intro call"}</a>
      </header>
      {project && (
        <div className="wc-project-brief__reference">
          <Image src={project.image} alt="" width={54} height={50} style={{ background: project.surface }} unoptimized />
          <span><small>Reference</small><strong>{project.title}</strong></span>
          <button type="button" aria-label="Remove reference" disabled={isSubmitting}
            onClick={() => { removeReference(); form.setFocus("projectSummary"); }}>
            <X aria-hidden />
          </button>
        </div>
      )}
      <div className="sb-field">
        <label htmlFor="project-brief-summary">What are you making?</label>
        <div className="sb-writing">
          <textarea id="project-brief-summary" rows={4} required maxLength={limit}
            placeholder={selected.example}
            aria-invalid={!!errors.projectSummary}
            aria-describedby={errors.projectSummary ? "summary-error project-brief-summary-help" : "project-brief-summary-help"}
            {...register("projectSummary")} />
          <span aria-hidden>{summary?.length ?? 0} / {limit}</span>
        </div>
        {errors.projectSummary && <p id="summary-error" className="sb-error">{errors.projectSummary.message}</p>}
        <p id="project-brief-summary-help">Include a reference link if you have one.</p>
      </div>
      <fieldset className="sb-types" disabled={isSubmitting}>
        <legend>Project type</legend>
        <select aria-label="Project type" id="project-brief-project-type"
          defaultValue={type} {...register("projectType")}>
          {choices.map(value => <option key={value} value={value}>{types[value].label}</option>)}
        </select>
        <div data-wc-control="group">
          <ControlLens />
          {choices.map(value => {
            const { label, Icon } = types[value];
            return (
              <button key={value} type="button" aria-pressed={value === type}
                onClick={() => setValue("projectType", value, { shouldDirty: true, shouldValidate: true })}>
                <Icon aria-hidden />{label}
              </button>
            );
          })}
        </div>
        {errors.projectType && <p className="sb-error" role="alert">{errors.projectType.message}</p>}
      </fieldset>
      <div className="sb-pair">
        {field("name", "Your name", "Full name", 100)}
        {field("email", "Email address", "you@company.com", 254)}
      </div>
      <details className="sb-extra">
        <summary><Plus aria-hidden />Optional details <span>Company, timing, budget &amp; more</span></summary>
        <div>
          {field("company", "Company", "Studio or brand name", 120)}
          <div className="sb-pair">
            {field("timeline", "Timing", "Target date or season")}
            {field("budget", "Budget range", "Approximate is fine")}
          </div>
          {field("production", "Production details", "Specs, quantities or requirements")}
          <p id="production-hint">{selected.hint}</p>
        </div>
      </details>
      <div className="sb-actions">
        {!enhanced && <p>The brief needs JavaScript to send. <a href={emailHref}>Email Brandon</a> directly.</p>}
        {serverMessage && (
          <div className="sb-failure">
            <p role="alert">{serverMessage}</p>
            <button type="button" onClick={openDraft}>Open email draft <ArrowUpRight aria-hidden /></button>
          </div>
        )}
        <button type="submit" disabled={!enhanced || isSubmitting} data-wc-control="primary">
          <ControlLens />
          {isSubmitting ? "Sending brief…" : "Send project brief"} <ArrowUpRight aria-hidden />
        </button>
        <p>I’ll use these details to reply to your inquiry. <Link href={routes.privacy}>Privacy policy</Link></p>
      </div>
    </>
  );
}
