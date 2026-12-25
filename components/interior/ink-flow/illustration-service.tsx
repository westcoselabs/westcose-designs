import { ControlLens } from "@/components/ui/control-lens";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import Image from "next/image";
import type { ContentService } from "@/lib/content/model";
import { briefUrl, projectUrl, serviceRoutes } from "@/lib/interior/routes";
import { contentStructuredData } from "@/lib/seo/structured-data";
import { StructuredData } from "../structured-data";
import { ArtInspector } from "./art-inspector";
import { CommissionTicket } from "./commission-ticket";
import { InkLens, LiquidInk } from "./ink-lens";
import { InkStage } from "./ink-stage";
import { ChapterNav } from "./chapter-nav";
import type { InkMedia } from "./ink-data";
import "./ink-flow.css";

const inquiry = briefUrl("illustration");
const faq = [
  [
    "What should I bring?",
    "Send the idea, the elements you want combined, where the drawing will appear, and the final dimensions. Sketches, photos and references all help.",
  ],
  [
    "Can one drawing go on a shirt and a poster?",
    "Yes. Tell us every place it needs to work. We size the composition for each agreed application and match the files to each printer.",
  ],
  [
    "How long does it take, and how many changes?",
    "Your individual quote sets the timing, pricing and number of revision rounds.",
  ],
  [
    "Can I send references?",
    "Yes. They help establish the pose, composition and the details that matter to you.",
  ],
];
export async function IllustrationService({
  service,
  media,
  hasMnt,
  hasStudioPortfolio,
}: {
  service: ContentService;
  media: InkMedia;
  hasMnt: boolean;
  hasStudioPortfolio: boolean;
}) {
  const galleries = service.sections.filter(section => section.type === "gallery" && section.id !== "workshop");
  return (
    <article className="ink-flow" data-nav-surface="dark">
      <noscript>
        <style>{`
        .ink-flow .if-drawn {height:auto}
        .ink-flow .if-stage-layout {position:static;height:auto;display:block}
        .ink-flow .if-stage,.ink-flow .if-steps,.ink-flow .if-stage-mobile,.ink-flow .if-tools,.ink-flow .if-detail-frame {display:none}
        .ink-flow .if-stage-layout a {text-decoration:underline}
      `}</style>
      </noscript>
      <StructuredData data={contentStructuredData(service)} />
      <section className="if-hero" aria-labelledby="if-title">
        <div className="if-hero-copy">
          <h1 id="if-title" tabIndex={-1} className="if-kicker">Custom illustration &amp; apparel artwork</h1>
          <div className="if-display">
            Your idea,
            <br className="if-wide-break" /> drawn{" "}
            <br className="if-phone-break" />
            <em>line</em>
            <br className="if-wide-break" /> by line.
          </div>
          <p className="if-lede">
            Custom illustration for shirts, posters and merch. Bring the idea
            and the pieces you want in it. We compose it, ink it, color it and
            size it for print.
          </p>
          <div className="if-actions">
            <Link className="if-primary" href={inquiry} data-wc-control="primary">
              <ControlLens />
              Commission an illustration <span aria-hidden="true">→</span>
            </Link>
            <a className="if-secondary" href="#drawn" data-wc-control="secondary">
              <ControlLens />
              Watch one get drawn
            </a>
          </div>
        </div>
        <InkLens art={media.final} />
      </section>
      <div className="if-workspace">
        <ChapterNav />
        <CommissionTicket art={media.final} />
        <InkStage media={media} />
        <ArtInspector art={media.final} />
        <section id="handoff" className="if-section if-handoff">
          <div className="if-section-head">
            <div>
              <p className="if-kicker">What you take home</p>
              <h2>
                Drawn once.
                <br />
                <em>Ready</em> to print.
              </h2>
            </div>
            <p className="if-lede">
              Your quote covers the final size, printing method and placements.
              Here’s what the handoff looks like for a shirt back.
            </p>
          </div>
          <div className="if-kit">
            <div>
              <div className="if-kit-art">
                <Image
                  unoptimized
                  width={501}
                  height={640}
                  src={media.final.smallSrc ?? media.final.src}
                  loading="lazy"
                  alt="Finished Golfing Bear illustration"
                />
              </div>
              <h3>The finished illustration</h3>
              <p>
                The approved composition at the agreed size, including a
                print-size export.
              </p>
            </div>
            <div>
              <div className="if-print">
                <span className="if-swatches" aria-hidden="true" />
                <Image
                  unoptimized
                  width={501}
                  height={640}
                  src={media.final.smallSrc ?? media.final.src}
                  loading="lazy"
                  alt="Golfing Bear aligned inside a print area"
                />
                <small>Print area · per printer</small>
              </div>
              <h3>Production artwork</h3>
              <p>
                Colors, separations and export format prepared to your printer’s
                specifications.
              </p>
            </div>
            <div>
              <div
                className="if-kit-proof"
                style={{ backgroundImage: "url(" + media.tee.src + ")" }}
                role="img"
                aria-label="Golfing Bear at its placement on the back of a black tee"
              />
              <h3>Placement proof</h3>
              <p>
                A scaled garment or poster proof you can approve before
                printing.
              </p>
            </div>
          </div>
          {hasMnt && (
            <Link className="if-more" href={projectUrl("mnt")}>
              <span className="if-story-art" aria-hidden="true">
                {["surf", "hockey", "pumpkin", "horseman"].map((piece) => (
                  <Image
                    unoptimized
                    key={piece}
                    width={64}
                    height={64}
                    loading="lazy"
                    alt=""
                    src={"/api/proof-media/mnt-" + piece + "-small.webp"}
                  />
                ))}
              </span>
              <span>
                <strong>More from MNT</strong> Surf, hockey and Halloween
                artwork from the same collection.
              </span>
              <b>See the MNT story ↗</b>
            </Link>
          )}
        </section>
      </div>
      {galleries.map(gallery => gallery.type === "gallery" && (
        <section key={gallery.id} className="if-section" id={gallery.id} aria-labelledby={gallery.id + "-title"}>
          <div className="if-section-head">
            <h2 id={gallery.id + "-title"}>{gallery.title}</h2>
            {gallery.description && <p className="if-lede">{gallery.description}</p>}
            {gallery.id === "studio-portfolio" && hasStudioPortfolio && (
              <Link className="if-secondary" href={projectUrl("westcose-illustration")} data-wc-control="secondary"><ControlLens />See the full collection</Link>
            )}
          </div>
          <div className="if-marks">
            {gallery.items.map(({ artwork }) => (
              <figure key={artwork.src}>
                <a href={artwork.fullSrc ?? artwork.src}>
                  <picture>
                    {artwork.smallSrc && <source media="(max-width: 760px)" srcSet={artwork.smallSrc} />}
                    <Image unoptimized src={artwork.src} width={artwork.width} height={artwork.height}
                      alt={artwork.alt} loading="lazy" />
                  </picture>
                </a>
                <figcaption>{artwork.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
      <section className="if-section if-faq">
        <div>
          <p className="if-kicker">Questions</p>
          <h2>
            Before you
            <br />
            <em>commission.</em>
          </h2>
        </div>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <details>
            <summary>Can you print the shirts too?</summary>
            <p>
              We offer garment sourcing, bulk tees and in-house direct-to-film
              printing through{" "}
              <Link href={serviceRoutes["apparel-merchandise"]}>
                Apparel &amp; Merch
              </Link>
              .
            </p>
          </details>
        </div>
      </section>
      <section className="if-finale">
        <LiquidInk />
        <div>
          <p className="if-kicker">Illustration commissions</p>
          <h2>
            Got an idea?
            <br />
            <em>Let’s ink it.</em>
          </h2>
          <p>
            Tell us the idea, where it’s going and how big. The first thing
            you’ll see is a composition you can react to.
          </p>
          <Link className="if-primary" href={inquiry} data-wc-control="primary">
            <ControlLens />
            Commission an illustration <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </article>
  );
}
