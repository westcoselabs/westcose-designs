import { gsap } from "@/lib/motion/gsap";
import { createDesignScope } from "./design-scope";

// The site owns scrolling. Each service owns only its animations, listeners and observers.
export function mountArtwork(surface, setup) {
  const scope = createDesignScope(surface);
  const { $, $$, run, listen, onCleanup } = scope;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  function whenReady(callback) {
    (document.fonts?.ready ?? Promise.resolve()).then(run(callback));
  }
  function watch(Observer, callback, options) {
    const instance = new Observer(run(callback), options);
    onCleanup(() => instance.disconnect());
    return instance;
  }
  function breakpoints() {
    const media = gsap.matchMedia(surface);
    onCleanup(() => media.revert());
    return media;
  }
  function heroIntro(scope = surface) {
    whenReady(() => {
      if (reduce) return;
      gsap.from($$(".h1 .ln>span", scope), {
        yPercent: 110,
        duration: 1.3,
        stagger: 0.1,
        ease: "expo.out",
        delay: 0.15,
      });
      gsap.from($$("[data-intro]", scope), {
        y: 22,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.08,
        ease: "power3.out",
        delay: 0.5,
      });
    });
  }
  function rise(sel = "[data-rise]") {
    if (reduce) return;
    $$(sel).forEach((el) =>
      gsap.from(el.dataset.rise === "kids" ? el.children : el, {
        y: 46,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.07,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%" },
      }),
    );
  }
  function split(el) {
    // words in masks, for scroll reveals
    if (el.dataset.done) return $$(".w>span", el);
    el.dataset.done = 1;
    const walk = (n) =>
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) frag.append(w);
            else {
              const s = document.createElement("span");
              s.className = "w";
              s.innerHTML = `<span>${w}</span>`;
              frag.append(s);
            }
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && !c.classList.contains("w")) walk(c);
      });
    walk(el);
    return $$(".w>span", el);
  }
  function splitReveal(sel = "[data-split]") {
    $$(sel).forEach((el) => {
      const w = split(el);
      if (reduce) return;
      gsap.from(w, {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.035,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 82%" },
      });
    });
  }
  function magnets(sel = ".btn") {
    if (reduce || !fine.matches) return;
    $$(sel).forEach((b) => {
      const x = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }),
        y = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.18);
        y((e.clientY - r.top - r.height / 2) * 0.3);
      });
      b.addEventListener("pointerleave", () => {
        x(0);
        y(0);
      });
    });
  }
  /* ===== loupe: hover any [data-loupe] element ===== */
  function loupe() {
    let lp = $("#loupe");
    if (!lp) {
      lp = document.createElement("div");
      lp.className = "loupe";
      lp.id = "loupe";
      lp.innerHTML = "<b></b>";
      surface.appendChild(lp);
    }
    let on = null;
    const Z = 2.6,
      D = 250,
      lab = lp.querySelector("b");
    listen(
      document,
      "pointermove",
      (e) => {
        const el = e.target.closest && e.target.closest("[data-loupe]");
        if (!el || e.pointerType === "touch") {
          if (on) {
            lp.classList.remove("on");
            on = null;
          }
          return;
        }
        if (on !== el) {
          on = el;
          lp.style.backgroundImage = `url("${el.dataset.loupe}")`;
          lp.style.backgroundColor = el.dataset.loupeBg || "#fff";
          lp.classList.add("on");
          lab.textContent = el.dataset.loupeLabel || "";
        }
        const r = el.getBoundingClientRect(),
          Zz = +el.dataset.loupeZoom || Z;
        lp.style.left = e.clientX + "px";
        lp.style.top = e.clientY + "px";
        lp.style.backgroundSize = `${r.width * Zz}px ${r.height * Zz}px`;
        lp.style.backgroundPosition = `${-((e.clientX - r.left) * Zz - D / 2)}px ${-((e.clientY - r.top) * Zz - D / 2)}px`;
      },
      { passive: true },
    );
    listen(
      window,
      "scroll",
      () => {
        if (on) {
          lp.classList.remove("on");
          on = null;
        }
      },
      { passive: true },
    );
  }

  try {
    run(() => {
      setup({
        ...scope,
        surface,
        watch,
        breakpoints,
        whenReady,
        reduce,
        fine,
        clamp,
        lerp,
        heroIntro,
        rise,
        splitReveal,
        magnets,
        loupe,
      });
      surface.classList.add("is-enhanced");
    })();
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return scope.dispose;
}
