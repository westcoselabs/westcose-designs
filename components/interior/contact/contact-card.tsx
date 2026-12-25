"use client";

import { ControlLens } from "@/components/ui/control-lens";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowsClockwise, ArrowUpRight, ChatCircleText, CopySimple, EnvelopeSimple, NotePencil, PaperPlaneTilt, Phone, VideoCamera,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useForm, useWatch } from "react-hook-form";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { emitStudioEvent } from "@/lib/analytics/events";
import { emailHref, introCallHref, studioContact } from "@/lib/contact";
import { topicById, topics, type TopicId } from "@/lib/contact-topics";
import { routes } from "@/lib/interior/routes";
import {
  CONTACT_NOTE_FIELDS, NOTE_LIMIT, REPLY_OPTIONS, contactNoteSchema, type ContactNote, type ContactNoteField,
} from "@/lib/validation/contact-note";
import { WIDE, createPostcard, type Postcard } from "./postcard";

const FORM = "contact-card";
const REPLY_LABELS = { email: "Email", text: "Text", call: "Call" } as const;
const REPLY_PROMISE = { email: "I’ll write back to", text: "I’ll text", call: "I’ll call" } as const;
const empty: ContactNote = { submissionId: "", topic: "hello", note: "", name: "", email: "", phone: "", reply: "email", website: "" };

type Receipt = { note: ContactNote; reference: string; confirmed: boolean; at: Date };
type Reply = { ok?: boolean; message?: string; reference?: string; confirmed?: boolean; fieldErrors?: Partial<Record<string, string[]>> };

const watchWide = (run: () => void) => {
  const query = matchMedia(WIDE);
  query.addEventListener("change", run);
  return () => query.removeEventListener("change", run);
};
const never = () => () => {};

/** The picture on a stamp. All eight share one image. */
function StampArt({ topic }: { topic: TopicId }) {
  const at = topics.findIndex((item) => item.id === topic);
  return <i className="stamp-art" style={{ "--col": at % 4, "--row": Math.floor(at / 4) } as CSSProperties} aria-hidden />;
}

function StampSheet({ value, pick, disabled }: { value: TopicId; pick: (id: TopicId, from: HTMLElement) => void; disabled: boolean }) {
  return (
    <fieldset className="sheet" disabled={disabled}>
      <legend>Pick a stamp <span>What’s it about?</span></legend>
      <div className="sheet-row">
        {topics.map((topic) => (
          <label key={topic.id} className="stamp">
            <input type="radio" name="topic" form={FORM} value={topic.id} checked={value === topic.id}
              onChange={(event) => pick(topic.id, event.currentTarget.parentElement!)} />
            <span className="stamp-paper"><StampArt topic={topic.id} /><b>{topic.label}</b></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Bakersfield's own landmark, nodding away in the background. */
function Pumpjack({ className }: { className: string }) {
  return (
    <svg className={`jack ${className}`} viewBox="0 0 200 150" aria-hidden>
      <path d="M8 146h184v5H8zM84 146 104 52l20 94h-7l-13-66-13 66zM92 104h24v4H92z" />
      <path d="M22 78v68h3V78z" />
      <g className="jack-crank"><path d="M154 114h9l5 26a11 11 0 0 1-19 0z" /></g>
      <circle cx="158" cy="116" r="8" />
      <path d="M140 120h38v28h-38z" opacity=".96" />
      <g className="jack-beam">
        <path d="M34 47h132v9H34zM160 50h5l-5 66h-4z" />
        <path d="M44 34c-17 8-23 26-19 46l9-2c-2-9 0-17 10-20z" />
        <circle cx="104" cy="52" r="7" />
      </g>
    </svg>
  );
}

function Copy({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");
  return (
    <button type="button" className="copy" aria-label={`${label} ${text}`} onClick={async () => {
      try { await navigator.clipboard.writeText(text); setLabel("Copied"); }
      catch { setLabel("Couldn’t copy"); }
      window.setTimeout(() => setLabel("Copy"), 2200);
    }}><CopySimple aria-hidden /><span aria-live="polite">{label}</span></button>
  );
}

function Way({ href, icon, title, detail, children }: { href: string; icon: ReactNode; title: string; detail: string; children?: ReactNode }) {
  const body = <>{icon}<span><b>{title}</b><small>{detail}</small></span></>;
  return <li>{href.startsWith("/") ? <Link href={href}>{body}</Link> : <a href={href}>{body}</a>}{children}</li>;
}

export function ContactCard() {
  const root = useRef<HTMLDivElement>(null);
  const placed = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const card = useRef<Postcard | null>(null);
  const attempt = useRef({ id: "", content: "" });
  const [side, setSide] = useState<"front" | "back">("front");
  const [status, setStatus] = useState<"writing" | "sending" | "returned" | "mailing" | "mailed">("writing");
  const [problem, setProblem] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const wide = useSyncExternalStore(watchWide, () => matchMedia(WIDE).matches, () => false);
  const enhanced = useSyncExternalStore(never, () => true, () => false);

  const { control, register, handleSubmit, setValue, setError, getValues, reset, setFocus, formState: { errors } } = useForm<ContactNote>({
    // The id is added when the card is sent, so it is left out of the live checks.
    resolver: (values, context, options) =>
      zodResolver(contactNoteSchema)({ ...values, submissionId: "00000000-0000-4000-8000-000000000000" }, context, options),
    mode: "onTouched",
    shouldFocusError: false,
    defaultValues: empty,
  });
  const [topic, replyBy, note] = useWatch({ control, name: ["topic", "reply", "note"] });
  const busy = status === "sending" || status === "mailing";

  useEffect(() => {
    const engine = createPostcard(root.current!, setSide);
    card.current = engine;
    return () => { engine.dispose(); card.current = null; };
  }, []);

  useLayoutEffect(() => {
    // Wait for React to remove inert from the receipt before moving keyboard focus.
    if (status === "mailed") thanks.current?.focus({ preventScroll: true });
    if (status === "writing" || status === "returned") card.current?.refit();
  }, [status]);

  const pickStamp = useCallback((id: TopicId, from: HTMLElement) => {
    setValue("topic", id);
    const to = placed.current;
    if (!to || matchMedia("(prefers-reduced-motion: reduce)").matches || !root.current?.hasAttribute("data-landed")) return;
    // The stamp travels from the sheet to its corner of the card and is pressed down.
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    to.getAnimations().forEach((animation) => animation.cancel());
    to.animate([
      { translate: `${a.left + a.width / 2 - b.left - b.width / 2}px ${a.top + a.height / 2 - b.top - b.height / 2}px`, scale: a.width / b.width, rotate: "-7deg" },
      { translate: "0 -6px", scale: 1.16, rotate: "5deg", offset: .74, easing: "ease-in" },
      { translate: "0 0", scale: 1, rotate: "3deg" },
    ], { duration: 560, easing: "cubic-bezier(.3,.7,.2,1)" });
  }, [setValue]);

  const point = (field: ContactNoteField) => requestAnimationFrame(() => setFocus(field));

  const send = handleSubmit(async (values) => {
    setStatus("sending");
    setProblem("");
    // Trying again with the same words keeps the same id. Any change makes it a new card.
    const content = JSON.stringify({ ...values, submissionId: "" });
    if (attempt.current.content !== content) attempt.current = { id: crypto.randomUUID(), content };
    const body: ContactNote = { ...values, submissionId: attempt.current.id };
    let result: Reply = {};
    let accepted = false;
    try {
      const response = await fetch("/api/note/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(40_000),
      });
      result = await response.json().catch(() => ({}));
      accepted = response.ok && result.ok === true && Boolean(result.reference);
    } catch {
      result = { message: "The connection dropped." };
    }

    if (!accepted) {
      const wrong = CONTACT_NOTE_FIELDS.filter((field) => result.fieldErrors?.[field]?.[0]);
      wrong.forEach((field) => setError(field, { type: "server", message: result.fieldErrors![field]![0] }));
      if (wrong.length) { setStatus("writing"); point(wrong[0]); return; }
      setProblem(result.message ?? "That didn’t go through.");
      setStatus("returned");
      return;
    }

    emitStudioEvent("inquiry_accepted");
    // The receipt has to be on the page before the card is aimed at the slot above it.
    flushSync(() => {
      setReceipt({ note: body, reference: result.reference!, confirmed: Boolean(result.confirmed), at: new Date() });
      setStatus("mailing");
    });
    await card.current?.mail();
    setStatus("mailed");
  }, (invalid) => {
    const first = CONTACT_NOTE_FIELDS.find((field) => invalid[field]);
    if (first) point(first);
  });

  function writeAnother() {
    attempt.current = { id: "", content: "" };
    const { name, email, phone, reply } = getValues();
    reset({ ...empty, name, email, phone, reply });
    flushSync(() => { setStatus("writing"); setReceipt(null); });
    card.current?.restart();
  }

  function draft() {
    const { note, name, email, phone } = getValues();
    const body = [note, "", name, email, phone].filter((line) => line !== undefined).join("\r\n");
    location.href = `mailto:${studioContact.email}?subject=${encodeURIComponent(topicById(topic).subject)}&body=${encodeURIComponent(body)}`;
  }

  const label = (field: ContactNoteField, text: string, optional = false) => (
    <div className="label">
      <label htmlFor={`card-${field}`}>{text}{optional && <span> · optional</span>}</label>
      {errors[field] && <em id={`card-${field}-error`}>{errors[field]?.message}</em>}
    </div>
  );
  const checks = (field: ContactNoteField) => ({
    id: `card-${field}`,
    readOnly: busy,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `card-${field}-error` : undefined,
    ...register(field),
  });
  const sheet = <StampSheet value={topic} pick={pickStamp} disabled={busy} />;
  const sent = receipt?.note;

  return (
    <div className="wc-contact" ref={root} data-nav-surface="dark" data-status={status}>
      <noscript><style>{`.wc-contact .post,.wc-contact .pin{height:auto!important}.wc-contact .pin,.wc-contact .head,.wc-contact .stage,.wc-contact .card,.wc-contact .back{position:relative!important;inset:auto!important}.wc-contact .card{height:auto!important;opacity:1!important;margin:0 auto!important}.wc-contact .front,.wc-contact .turn,.wc-contact .shadow,.wc-contact .done,.wc-contact .jack{display:none!important}.wc-contact .back{transform:none!important;pointer-events:auto!important}.wc-contact .head{padding-top:200px!important}.wc-contact .stage{padding:28px 14px;pointer-events:auto}`}</style></noscript>

      <section className="post" aria-label="Write a card">
        <div className="probe" aria-hidden />
        <div className="pin">
          <canvas className="dusk" aria-hidden />
          <Pumpjack className="jack-near" />
          <Pumpjack className="jack-far" />

          <header className="head" inert={status === "mailing" || status === "mailed"}>
            <h1 className="kicker" tabIndex={-1}>Contact WestCose Designs</h1>
            <p className="shout">Drop me<br /> a line<span>.</span></p>
            <div className="intro">
              <p className="lede">Turn the card over, write a few words and put it in the mail. I reply within one business day.</p>
              <div className="ctas">
                <button type="button" className="ember" onClick={() => card.current?.show("back", matchMedia("(pointer: fine)").matches)} data-wc-control="primary">
                  <ControlLens />
                  <NotePencil weight="bold" aria-hidden />Write your card
                </button>
                <a href={`sms:${studioContact.dial}`} data-wc-control="secondary"><ControlLens /><ChatCircleText aria-hidden />Text me</a>
              </div>
            </div>
            {wide && <div className="sheet-side">{sheet}</div>}
          </header>

          <div className="stage" inert={status === "mailing" || status === "mailed"}>
            <div className="shadow" aria-hidden />
            <div className="card">
              <div className="face front">
                <canvas aria-hidden />
                <p className="wc-sr-only">The front of the card reads “Greetings from WestCose, Bakersfield, California”. Each letter is filled with a piece of my work.</p>
              </div>

              <form id={FORM} className="face back" method="post" action="/api/note/" noValidate aria-label="Your card to Brandon" aria-busy={busy}
                onSubmit={(event) => { if (busy) event.preventDefault(); else void send(event); }}>
                <div className="address">
                  <p className="title">Post card</p>
                  <p className="to"><small>To</small><b>Brandon Francis<br /><span>WestCose Designs</span></b></p>
                </div>
                <div className="corner" aria-hidden>
                  <div className="placed" ref={placed}><StampArt topic={topic} /><b>{topicById(topic).label}<i>27¢</i></b></div>
                  <svg className="postmark" viewBox="0 0 200 110">
                    <defs><path id="postmark-ring" d="M24 55a34 34 0 1 1 0 .01" /></defs>
                    <g fill="none" stroke="currentColor" strokeWidth="2.4">
                      <circle cx="58" cy="55" r="44" /><circle cx="58" cy="55" r="27" />
                      <path d="M108 30c12-6 24 6 36 0s24 6 36 0M108 46c12-6 24 6 36 0s24 6 36 0M108 62c12-6 24 6 36 0s24 6 36 0M108 78c12-6 24 6 36 0s24 6 36 0" />
                    </g>
                    <text fontSize="10.5" letterSpacing="2.2"><textPath href="#postmark-ring" startOffset="2%">BAKERSFIELD · CALIF ·</textPath></text>
                    <text x="58" y="59" fontSize="12" textAnchor="middle">{receipt?.at.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}</text>
                  </svg>
                </div>

                {!wide && sheet}

                <div className="write">
                  {label("note", "Your note")}
                  <textarea rows={5} maxLength={NOTE_LIMIT} required placeholder={topicById(topic).example} {...checks("note")}
                    onKeyDown={(event) => { if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) event.currentTarget.form?.requestSubmit(); }} />
                  {(note?.length ?? 0) > NOTE_LIMIT - 300 && <p className="count">{NOTE_LIMIT - note.length} characters left</p>}
                </div>

                <div className="who">
                  <div className="line">{label("name", "Your name")}<input type="text" autoComplete="name" maxLength={100} required {...checks("name")} /></div>
                  <div className="line">{label("email", "Email")}<input type="email" inputMode="email" autoComplete="email" maxLength={254} required {...checks("email")} /></div>
                  <div className="line">{label("phone", "Phone", replyBy === "email")}<input type="tel" inputMode="tel" autoComplete="tel" maxLength={40} required={replyBy !== "email"} {...checks("phone")} /></div>
                  <fieldset className="reply" disabled={busy}>
                    <legend>Reply by</legend>
                    {REPLY_OPTIONS.map((option) => (
                      <label key={option}>
                        <input type="radio" name="reply" value={option} checked={replyBy === option}
                          onChange={() => setValue("reply", option, { shouldValidate: Boolean(errors.phone) })} />
                        <span>{REPLY_LABELS[option]}</span>
                      </label>
                    ))}
                  </fieldset>
                </div>

                <div className="trap" aria-hidden><label>Leave this empty<input type="text" tabIndex={-1} autoComplete="off" {...register("website")} /></label></div>

                <div className="send">
                  <button type="submit" className="ember" disabled={!enhanced} aria-disabled={busy} data-wc-control="primary">
                    <ControlLens />
                    <PaperPlaneTilt weight="bold" aria-hidden />{busy ? "Mailing…" : status === "returned" ? "Try again" : "Mail it"}
                  </button>
                  <p>{enhanced
                    ? <>Goes straight to my inbox. Leave out passwords and payment details. <Link href={routes.privacy}>Privacy</Link></>
                    : <>Sending needs JavaScript. <a href={emailHref}>Email {studioContact.email}</a> instead.</>}</p>
                </div>

                {status === "returned" && (
                  <div className="returned" role="alert">
                    <b aria-hidden>Return to sender</b>
                    <p><strong>{problem}</strong> Your card is still filled in. Try again, or <button type="button" onClick={draft}>open it as an email</button>.</p>
                  </div>
                )}
              </form>
            </div>
            <button className="turn" type="button" onClick={() => card.current?.show(side === "back" ? "front" : "back", matchMedia("(pointer: fine)").matches)}>
              <ArrowsClockwise aria-hidden />{side === "back" ? "See the front" : "Turn it over"}
            </button>
          </div>

          <div className="done" inert={status !== "mailed"}>
            <div className="thanks">
              <h2 ref={thanks} tabIndex={-1} className="shout">It’s in<br /> the mail<span>.</span></h2>
            </div>
            <div className="box">
              <div className="plate" aria-hidden><div className="mouth"><i className="flap" /></div><b>Letters</b></div>
              <div className="chute">
                {sent && (
                  <div className="receipt">
                    <p className="receipt-head"><b>WestCose</b><span>Bakersfield, California</span></p>
                    <dl>
                      <div><dt>From</dt><dd>{sent.name}</dd></div>
                      <div><dt>About</dt><dd>{topicById(sent.topic).subject}</dd></div>
                      <div><dt>Mailed</dt><dd>{receipt.at.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</dd></div>
                      <div><dt>Reference</dt><dd>{receipt.reference}</dd></div>
                    </dl>
                    <p className="receipt-next">{REPLY_PROMISE[sent.reply]} <b>{sent.reply === "email" ? sent.email : sent.phone}</b> within one business day.</p>
                  </div>
                )}
              </div>
            </div>
            <div className="after">
              <p>{receipt?.confirmed
                ? <>A confirmation is on its way to {sent?.email}.</>
                : <>Your card reached me, but the confirmation email didn’t send. Keep the reference in case you need it.</>}</p>
              <div className="ctas">
                <Link className="ember" href={routes.work} data-wc-control="primary"><ControlLens />See the work<ArrowUpRight weight="bold" aria-hidden /></Link>
                <button type="button" onClick={writeAnother}>Write another</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ways" aria-labelledby="ways-title">
        <h2 id="ways-title">Or reach me <em>directly.</em></h2>
        <div>
          <ul>
            <Way href={emailHref} icon={<EnvelopeSimple aria-hidden />} title="Email Brandon" detail={studioContact.email}><Copy text={studioContact.email} /></Way>
            <Way href={`tel:${studioContact.dial}`} icon={<Phone aria-hidden />} title="Call" detail={studioContact.phone} />
            <Way href={`sms:${studioContact.dial}`} icon={<ChatCircleText aria-hidden />} title="Text" detail={studioContact.phone} />
            <Way href={introCallHref} icon={<VideoCamera aria-hidden />} title={studioContact.bookingUrl ? "Book an intro call" : "Request an intro call"}
              detail={studioContact.bookingUrl ? "Pick a 20-minute slot" : "Opens an email to set up 20 minutes"} />
            <Way href={routes.brief} icon={<NotePencil aria-hidden />} title="Start a project" detail="Have the details? Send the full brief." />
          </ul>
          <p className="facts"><span>Bakersfield, California</span><span>Working with teams across the US</span></p>
        </div>
      </section>
    </div>
  );
}
