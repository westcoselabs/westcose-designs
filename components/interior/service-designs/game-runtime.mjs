import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { mountStickerPile } from "./sticker-pile.mjs";
import { mountArtwork } from "./artwork-runtime.mjs";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";
import { gameDecks as DECKS } from "@/lib/interior/game-decks";
import { gamePerks } from "@/lib/interior/game-perks";
export function mountDesign(element) {
  return mountArtwork(element, (WC) => {
    const { surface, listen, delay, onCleanup, breakpoints, whenReady } = WC;
    const GAME = (() => {
      "use strict";
      const { $, $$, reduce } = WC;
      const WW = "/api/proof-media/",
        G = "/api/proof-media/service-game-";
      const ww = (dir, key, size = "") => `${WW}dead-coast-${dir}-${key}${size}.webp`;

      /* ===== the Loadout excerpt: three shirts, three decks ===== */
      const SHIRTS = [
        {
          id: "westcose-social-club",
          name: "Dead Coast Social Club",
          brand: "WestCose",
          detail: "Motel chest print · Social Club back",
        },
        {
          id: "dead-coast-gullty-as-charged",
          name: "Gullty as Charged",
          brand: "Dead Coast",
          detail: "Small left chest print · Large back print",
        },
        {
          id: "perks-kick-push",
          name: "Kick Push",
          brand: "Perks",
          detail: "Left chest perk icon · Large matching perk back print",
        },
      ].map((s) =>
        Object.assign(s, {
          front: `${G}lo-${s.id}-front.webp`,
          back: `${G}lo-${s.id}-back.webp`,
          art: `${G}lo-${s.id}-art.webp`,
        }),
      );
      const BOARDS = [
        {
          id: "westcose-collage-never-nothing",
          name: "Collage / Never Nothing",
          brand: "WestCose",
          archive: "skateboard-collage",
        },
        {
          id: "dead-coast-mascot-classic",
          name: "Mascot Classic",
          brand: "Dead Coast",
          archive: "seagull-mascot",
        },
        { id: "dead-coast-keep-out", name: "Keep Out", brand: "Dead Coast", archive: "keep-out" },
      ].map((b) => Object.assign(b, { art: `${G}lo-${b.id}.webp` }));

      const RUNTIME = {
        flat: `${WW}deck-flat.webp`,
        map: `${WW}deck-map.webp`,
        preview: `${WW}deck-preview.webp`,
      };
      const SHIRT_STUDY = {
        art: `${WW}shirt-art.webp`,
        atlas: `${WW}shirt-atlas.webp`,
        game: `${WW}shirt-game.webp`,
      };

      /* ===== sixteen stickers ===== */
      const STICKERS = [
        ["gullty-as-charged", "Gullty as Charged", "Mugshot gull · also a shirt in the Loadout"],
        ["diving-gull", "Diving Gull", "Character art · the zombie gull mid-dive"],
        ["dead-coast-lettering", "Dead Coast Lettering", "Wordmark · drip lettering"],
        ["local-menace", "Local Menace", "Badge · round lockup"],
        ["beware-of-the-locals", "Beware of the Locals", "Sign · clawed warning plate"],
        ["drunk-seagull-social-club", "Drunk Seagull Social Club", "Sign · neon bar marquee"],
        ["off-duty", "Off Duty", "Character art · float ring"],
        ["pier-pressure", "Pier Pressure", "Sign · pier plank lettering"],
        ["dead-coast-pier", "Dead Coast Pier", "Badge · pier at sunset"],
        ["fish-chips", "Fish & Chips", "Lettering · basket of bones"],
        ["fishbones", "Fishbones", "Character art · crossed fishbones"],
        ["gull-in-sunglasses", "Gull in Sunglasses", "Character art · portrait"],
        ["gull-with-a-can", "Gull with a Can", "Character art · full figure"],
        ["beach-chair", "Beach Chair", "Character art · scene"],
        ["cooler-raid", "Cooler Raid", "Character art · scene"],
        ["spilled-drink", "Spilled Drink", "Character art · full figure"],
      ].map(([key, title, note]) => ({
        key,
        title,
        note,
        src: ww("stickers", key),
        sm: ww("stickers", key, "-small"),
      }));

      const BUILDING = {
        hero: ww("building-art", "westcose-or-nothing"),
        heroFull: ww("building-art", "westcose-or-nothing", "-full"),
        banner: ww("building-art", "shop-banner"),
        stencil: ww("building-art", "graffiti-stencil"),
        graffiti: ww("building-art", "westcose-graffiti"),
        collage: ww("building-art", "graffiti-collage"),
        gallery: ww("building-art", "gallery-wall"),
        studio: ww("building-art", "studio-collage"),
      };
      const MARKS = {
        mascot: ww("logo", "seagull-mascot"),
        lockup: ww("logo", "dead-coast-mascot-lockup"),
        signpost: ww("logo", "wooden-signpost"),
        lettering: ww("stickers", "dead-coast-lettering"),
      };
      const RC = {
        badge: ww("reclamation-branding", "authority-badge"),
        sign: ww("reclamation-branding", "authority-sign"),
        horizontal: ww("reclamation-branding", "horizontal-signature"),
        stacked: ww("reclamation-branding", "stacked-signature"),
        center: ww("reclamation-branding", "reclamation-center"),
        access: ww("reclamation-branding", "plant-access"),
        stencil: ww("reclamation-branding", "plant-stencil"),
        area: ww("reclamation-branding", "process-area"),
        control: ww("reclamation-branding", "process-control"),
      };
      const POSTERS = {
        everyDrop: ww("company-posters", "every-drop-deserves-a-second-chance"),
        keepClean: ww("company-posters", "keep-the-coast-clean"),
        waves: ww("company-posters", "making-waves"),
        dirtyWork: ww("company-posters", "we-do-the-dirty-work"),
        wasteWater: ww("company-posters", "nothing-goes-to-waste-clean-water"),
        quarantine: ww("zombie-posters", "quarantine-division"),
        nightShift: ww("zombie-posters", "the-night-shift"),
        nightWorker: ww("zombie-posters", "night-shift-worker"),
        surfSkate: ww("zombie-posters", "surf-skate-zombie"),
        outfall: ww("zombie-posters", "nothing-goes-to-waste-outfall"),
        dogs: ww("zombie-posters", "good-dogs-bad-water"),
      };
      const PIER = ["artwork", "raw", "model", "assembled", "game"].reduce(
        (o, k) => ((o[k] = `${WW}pier-${k}.webp`), o),
        {},
      );
      const CITRYN = ["source", "export", "scene"].reduce((o, k) => ((o[k] = `${WW}fighter-${k}.webp`), o), {});
      const CAPTURES = [
        [
          "desk-1-open",
          "Open the counter",
          "The Loadout opens on Apparel with the current shirt and board already in the mix.",
        ],
        [
          "desk-2-boards",
          "Switch to Boards",
          "The same setup carries over. The board steps forward; the shirt stays on the skater.",
        ],
        [
          "desk-3-board-picked",
          "Pick a board",
          "Mascot Classic is marked Picked and its deck art fills the stage.",
        ],
        [
          "desk-4-apparel",
          "Back to Apparel",
          "The board pick holds in The Current Mix while the shirts come back.",
        ],
        [
          "desk-5-shirt-picked",
          "Pick a shirt",
          "Gullty as Charged goes straight onto the skater, back print first.",
        ],
        ["desk-6-front", "Front", "Front shows the small chest print."],
        ["desk-7-back", "Back", "Back shows the large print. Two placements, one tap apart."],
        ["desk-8-equipped", "Equip setup", "The button turns to Setup Equipped and the tiles read Equipped."],
      ].map(([key, t, d]) => ({ key, t, d, src: `${G}cap-${key}.webp` }));
      const CAPTURE_MOBILE = `${G}cap-mob-1-open.webp`;
      const WORLD = "https://world.westcose.com";

      /* ===== Loadout controller =====
   Markup hooks inside [data-lo]: [data-dept] buttons, [data-tiles="apparel|boards"] radio groups,
   [data-skater] img, [data-deck] img, [data-side] buttons, [data-mix="shirt|board"], [data-cap-k] [data-cap-n],
   [data-sel-b] [data-sel-n] [data-sel-d], [data-equip], [data-status]. The page ships the opening pairing in HTML. */
      function Loadout(root, { onChange, onEquip } = {}) {
        const S = { dept: "apparel", shirt: SHIRTS[0].id, board: BOARDS[0].id, side: "back", equipped: null };
        const shirt = () => SHIRTS.find((s) => s.id === S.shirt),
          board = () => BOARDS.find((b) => b.id === S.board);
        const q = (s) => $(s, root),
          qa = (s) => $$(s, root);
        // Load the chosen artwork on demand. Hidden alternatives used to compete with the hero.
        const swap = (img, src, alt, from = {}) => {
          if (!img || img.getAttribute("src") === src) {
            if (img) img.alt = alt;
            return;
          }
          if (reduce) {
            img.src = src;
            img.alt = alt;
            return;
          }
          gsap
            .timeline()
            .to(img, Object.assign({ autoAlpha: 0, duration: 0.14, ease: "power2.in" }, from.out || {}))
            .add(() => {
              img.src = src;
              img.alt = alt;
            })
            .fromTo(img, Object.assign({ autoAlpha: 0 }, from.in || { scale: 0.96 }), {
              autoAlpha: 1,
              scale: 1,
              x: 0,
              y: 0,
              rotation: 0,
              duration: 0.45,
              ease: "back.out(1.6)",
            });
        };
        function render(why) {
          const sh = shirt(),
            bd = board(),
            pending = !S.equipped || S.equipped.shirt !== S.shirt || S.equipped.board !== S.board;
          root.dataset.dept = S.dept;
          root.dataset.side = S.side;
          root.classList.toggle("is-equipped", !pending);
          qa("[data-dept]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dept === S.dept)));
          qa("[data-tiles]").forEach((g) => {
            g.hidden = g.dataset.tiles !== S.dept;
          });
          qa("[data-tiles] input").forEach((i) => {
            const kind = i.closest("[data-tiles]").dataset.tiles,
              picked = kind === "apparel" ? S.shirt : S.board,
              eq = S.equipped && (kind === "apparel" ? S.equipped.shirt : S.equipped.board);
            i.checked = i.value === picked;
            const t = i.closest(".lo-tile");
            t.classList.toggle("is-picked", i.checked);
            const st = $(".lo-tile-st", t);
            if (st)
              st.textContent =
                eq === i.value
                  ? "✓ Equipped"
                  : i.checked
                    ? "Ready to equip"
                    : (kind === "apparel" ? SHIRTS : BOARDS).find((x) => x.id === i.value).brand;
          });
          qa("[data-side]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.side === S.side)));
          swap(
            q("[data-skater]"),
            sh[S.side],
            `Skater wearing ${sh.name}, ${S.side} view`,
            why === "side" ? { out: { scaleX: 0.2 }, in: { scaleX: 0.2 } } : {},
          );
          swap(q("[data-deck]"), bd.art, `${bd.name} deck`, { in: { y: 30, rotation: 4 } });
          const ms = q('[data-mix="shirt"]'),
            mb = q('[data-mix="board"]');
          if (ms) ms.textContent = sh.name;
          if (mb) mb.textContent = bd.name;
          const ck = q("[data-cap-k]"),
            cn = q("[data-cap-n]");
          if (ck) ck.textContent = S.dept === "apparel" ? "Fit check" : "Deck check";
          if (cn) cn.textContent = S.dept === "apparel" ? sh.name : bd.name;
          const sel = S.dept === "apparel" ? sh : bd;
          const sb = q("[data-sel-b]"),
            sn = q("[data-sel-n]"),
            sd = q("[data-sel-d]");
          if (sb) sb.textContent = `${sel.brand} / ${S.dept === "apparel" ? "Original tee" : "Artist deck"}`;
          if (sn) sn.textContent = sel.name;
          if (sd)
            sd.textContent =
              S.dept === "apparel" ? sh.detail : "Original artwork. Ready for your next session.";
          const eq = q("[data-equip]");
          if (eq) {
            eq.setAttribute("aria-label", pending ? "Equip preview" : "Setup equipped in this preview");
            $("small", eq).textContent = pending ? "Your gear. Your rules." : "Looking good.";
            $("strong", eq).textContent = pending ? "Equip preview" : "Setup equipped";
          }
          const st = q("[data-status]");
          if (st) st.textContent = pending ? "Previewing changes" : "Setup equipped in this preview";
          onChange?.(Object.assign({}, S, { shirtItem: sh, boardItem: bd, pending, why }));
        }
        qa("[data-dept]").forEach((b) =>
          b.addEventListener("click", () => {
            if (S.dept === b.dataset.dept) return;
            S.dept = b.dataset.dept;
            render("dept");
          }),
        );
        qa("[data-tiles] input").forEach((i) =>
          i.addEventListener("change", () => {
            const kind = i.closest("[data-tiles]").dataset.tiles;
            if (kind === "apparel") S.shirt = i.value;
            else S.board = i.value;
            render("pick");
          }),
        );
        qa("[data-side]").forEach((b) =>
          b.addEventListener("click", () => {
            if (S.side === b.dataset.side) return;
            S.side = b.dataset.side;
            render("side");
          }),
        );
        const eqb = q("[data-equip]");
        eqb?.addEventListener("click", () => {
          const was = S.equipped;
          S.equipped = { shirt: S.shirt, board: S.board };
          if (was && was.shirt === S.shirt && was.board === S.board) return;
          render("equip");
          onEquip?.({ shirtItem: shirt(), boardItem: board() });
        });
        render("init");
        return {
          state: S,
          shirt,
          board,
          select(kind, id, side) {
            S.dept = kind;
            if (kind === "apparel") S.shirt = id;
            else S.board = id;
            if (side) S.side = side;
            render("pick");
          },
          set(k, v) {
            S[k] = v;
            render(k);
          },
        };
      }

      /* ===== lightbox: open any image large, with a title and an optional action ===== */
      function lightbox() {
        let el = $("#lbx");
        if (!el) {
          el = document.createElement("dialog");
          el.setAttribute("aria-label", "Artwork viewer");
          el.id = "lbx";
          el.className = "lbx";
          el.setAttribute("role", "dialog");
          el.setAttribute("aria-modal", "true");
          el.hidden = true;
          el.innerHTML = `<div class="lbx-bg" data-close></div><figure class="lbx-f"><div class="lbx-img"><img alt=""></div><figcaption><span class="mono lbx-k"></span><b class="lbx-t"></b><span class="lbx-d"></span><span class="lbx-a"></span></figcaption>
      <div class="lbx-nav"><button class="lbx-p" aria-label="Previous">←</button><button class="lbx-n" aria-label="Next">→</button><button class="lbx-x" data-close aria-label="Close">✕</button></div></figure>`;
          surface.appendChild(el);
        }
        let list = [],
          i = 0,
          last = null;
        const img = $("img", el);
        const show = (k) => {
          i = (k + list.length) % list.length;
          const it = list[i];
          img.src = it.src;
          img.alt = it.alt || it.t;
          el.style.setProperty("--lbx-bg", it.bg || "#14110f");
          $(".lbx-k", el).textContent = it.k || "";
          $(".lbx-t", el).textContent = it.t;
          $(".lbx-d", el).textContent = it.d || "";
          const a = $(".lbx-a", el);
          a.innerHTML = "";
          if (it.action) {
            const b = document.createElement("button");
            b.className = "btn btn-accent";
            b.textContent = it.action.label;
            b.addEventListener("click", () => {
              close();
              it.action.run();
            });
            a.appendChild(b);
          }
          $(".lbx-p", el).hidden = $(".lbx-n", el).hidden = list.length < 2;
          if (!reduce)
            gsap.fromTo(
              img,
              { scale: 0.94, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.4, ease: "power3.out" },
            );
        };
        let release;
        const close = () => {
          el.close();
          el.hidden = true;
          release?.();
          last?.focus({ preventScroll: true });
        };
        el.addEventListener("cancel", close);
        onCleanup(() => release?.());
        $$("[data-close]", el).forEach((b) => b.addEventListener("click", close));
        $(".lbx-p", el).addEventListener("click", () => show(i - 1));
        $(".lbx-n", el).addEventListener("click", () => show(i + 1));
        el.addEventListener("keydown", (e) => {
          if (e.key === "ArrowLeft") show(i - 1);
          if (e.key === "ArrowRight") show(i + 1);
        });
        return {
          open(items, k = 0) {
            list = items;
            last = document.activeElement;
            el.hidden = false;
            release = lockInteractionScroll();
            el.showModal();
            show(k);
            $(".lbx-x", el).focus();
          },
          close,
        };
      }

      return {
        WW,
        G,
        SHIRTS,
        BOARDS,
        DECKS,
        RUNTIME,
        SHIRT_STUDY,
        STICKERS,
        BUILDING,
        MARKS,
        RC,
        POSTERS,
        PIER,
        CITRYN,
        CAPTURES,
        CAPTURE_MOBILE,
        WORLD,
        Loadout,
        lightbox,
      };
    })();

    (() => {
      const { $, $$, reduce, fine, clamp, splitReveal, rise, magnets, loupe } = WC;
      const GM = GAME,
        mm = breakpoints(),
        lb = GM.lightbox();
      const DESK = "(min-width: 981px) and (prefers-reduced-motion: no-preference)";
      const PHONE = "(max-width: 980px) and (prefers-reduced-motion: no-preference)";
      const MOTION = "(prefers-reduced-motion: no-preference)";

      /* ================= 1 · the counter ================= */
      const root = $("#lo");
      let mine = "skateboard-collage";
      const toast = $("#toast");
      const lo = GM.Loadout(root, {
        onChange(s) {
          if (s.why !== "equip") root.dataset.view = "";
          $("[data-side-l]").textContent = s.side === "front" ? "Front" : "Back";
          $("[data-inv-t]").textContent = s.dept === "apparel" ? "The Threads" : "The Deck Wall";
          $("[data-inv-c]").textContent = s.dept === "apparel" ? "03 of 25 designs" : "03 of 12 designs";
          $(".deck-cut img").src = s.boardItem.art;
          mine = s.boardItem.archive;
          markMine();
        },
        onEquip({ shirtItem, boardItem }) {
          root.dataset.view = "setup";
          $("span", toast).innerHTML = `<b>Setup equipped</b> ${shirtItem.name} + ${boardItem.name}`;
          if (reduce) {
            gsap.set(toast, { autoAlpha: 1 });
            delay(() => gsap.set(toast, { autoAlpha: 0 }), 2600);
          } else
            gsap.fromTo(
              toast,
              { autoAlpha: 0, y: -14 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.4,
                ease: "back.out(2)",
                overwrite: true,
                onComplete: () => gsap.to(toast, { autoAlpha: 0, delay: 2.4, duration: 0.3 }),
              },
            );
        },
      });
      /* the opening: the counter powers up the way it does in the game */
      whenReady(() => {
        if (reduce) return;
        /* the buttons and tiles ease their own transform on hover/pick; switch that off while GSAP owns it */
        gsap.set(".lo-dept, .lo-tile", { transition: "none" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.1 });
        tl.fromTo(
          "#lo",
          { clipPath: "inset(46% 44% 46% 44% round 26px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 26px)",
            duration: 1.1,
            ease: "expo.inOut",
            clearProps: "clipPath",
          },
        )
          .from(".lo-top>*", { y: -16, autoAlpha: 0, duration: 0.7, stagger: 0.06 }, "-=.35")
          .from(".lo-h1 .s, .lo-h1 em", { xPercent: -30, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, "-=.55")
          .from(".lo-intro .lo-k, .lo-lede", { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.06 }, "<.15")
          .from(
            ".lo-dept",
            {
              x: -60,
              autoAlpha: 0,
              duration: 0.8,
              stagger: 0.08,
              ease: "back.out(1.4)",
              clearProps: "transform,transition",
            },
            "<.1",
          )
          .from(".lo-sun", { scale: 0.4, autoAlpha: 0, duration: 1.2 }, 0.55)
          .from(".lo-back", { y: 40, autoAlpha: 0, duration: 1 }, 0.7)
          .from(
            ".st-sk .lo-frame",
            { y: 80, rotation: -14, autoAlpha: 0, duration: 1, ease: "back.out(1.3)" },
            0.8,
          )
          .from(
            ".st-dk .lo-deck",
            { y: -innerHeight * 0.7, rotation: 30, duration: 1.1, ease: "bounce.out" },
            0.9,
          )
          .from(
            ".lo-tile",
            {
              y: 40,
              rotation: () => gsap.utils.random(-8, 8),
              autoAlpha: 0,
              duration: 0.7,
              stagger: 0.07,
              ease: "back.out(1.6)",
              clearProps: "transform,transition",
            },
            0.9,
          )
          .from(".lo-mix-r, .lo-status, .lo-sel>*", { autoAlpha: 0, x: 14, duration: 0.6, stagger: 0.05 }, 1)
          .from(".lo-cap, .lo-sides", { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.08 }, 1.2)
          .from(".lo-foot>*", { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.08 }, 1.2);
      });
      /* desktop: the stage leans toward the pointer */
      if (fine.matches && !reduce) {
        const st = $(".lo-stage"),
          qs = [
            [".st-sk .lo-frame", 14],
            [".st-dk .lo-deck", 26],
            [".lo-back", -10],
          ].map(([s, d]) => ({
            d,
            x: gsap.quickTo(s, "x", { duration: 0.9, ease: "power3" }),
            y: gsap.quickTo(s, "y", { duration: 0.9, ease: "power3" }),
          }));
        st.addEventListener("pointermove", (e) => {
          const r = st.getBoundingClientRect(),
            nx = (e.clientX - r.left) / r.width - 0.5,
            ny = (e.clientY - r.top) / r.height - 0.5;
          qs.forEach((q) => {
            q.x(nx * q.d);
            q.y(ny * q.d * 0.6);
          });
        });
        st.addEventListener("pointerleave", () =>
          qs.forEach((q) => {
            q.x(0);
            q.y(0);
          }),
        );
      }

      /* ================= 1b · the real one ================= */
      // These elements share a bounding box, so native image lazy loading
      // otherwise requests the entire sequence at the same time.
      function nearArtwork(target, load) {
        const observer = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          load();
        }, { rootMargin: "400px 0px" });
        observer.observe(target);
        onCleanup(() => observer.disconnect());
      }

      function real() {
        const C = GM.CAPTURES,
          fr = $("#frames"),
          ann = $("#ann");
        fr.innerHTML = C.map(
          (c, i) =>
            `<img ${i === 0 ? `src="${c.src}"` : ""} alt="${c.t}: ${c.d}" class="${i ? "" : "on"}" decoding="async">`,
        ).join("");
        $("#steps").innerHTML = C.map(
          (c, i) => `<li><i>0${i + 1}</i><b>${c.t}</b><span>${c.d}</span></li>`,
        ).join("");
        /* hand-drawn rings over the capture, in capture pixels (1440 × 900) */
        const ring = ([x0, y0, x1, y1], seed = 1) => {
          const cx = (x0 + x1) / 2,
            cy = (y0 + y1) / 2,
            rx = (x1 - x0) / 2 + 16,
            ry = (y1 - y0) / 2 + 14,
            pts = [];
          for (let k = 0; k <= 46; k++) {
            const t = (k / 40) * Math.PI * 2 - 0.6,
              j = 1 + Math.sin(k * 1.7 + seed) * 0.025 + (k / 46) * 0.06;
            pts.push([cx + Math.cos(t) * rx * j, cy + Math.sin(t) * ry * j]);
          }
          return "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L");
        };
        const A = [
          { s: [0], r: [24, 250, 276, 452], l: "Two departments", at: [300, 300] },
          { s: [1, 3], r: [24, 488, 276, 624], l: "Both picks stay in the mix", at: [300, 560] },
          { s: [2], r: [1170, 520, 1282, 752], l: "Picked", at: [1080, 500], end: "end" },
          { s: [2], r: [578, 140, 746, 704], l: "Deck steps forward", at: [770, 190] },
          { s: [4], r: [600, 240, 800, 470], l: "On the skater, instantly", at: [820, 300] },
          { s: [5], r: [556, 752, 706, 810], l: "Front", at: [760, 790] },
          { s: [5], r: [640, 250, 700, 300], l: "chest print", at: [720, 260] },
          { s: [6], r: [556, 752, 706, 810], l: "Back", at: [760, 790] },
          { s: [7], r: [1146, 822, 1410, 896], l: "Setup equipped", at: [1100, 800], end: "end" },
        ];
        ann.innerHTML = A.map(
          (a, i) =>
            `<g data-s="${a.s.join(" ")}"><path d="${ring(a.r, i)}"/><text x="${a.at[0]}" y="${a.at[1]}" text-anchor="${a.end || "start"}">${a.l}</text></g>`,
        ).join("");
        const D = [
          [
            [0, 1, 2, 3],
            "1",
            "Apparel and Boards share one setup",
            "Switch departments and both picks stay in The Current Mix.",
          ],
          [
            [4, 5, 6],
            "2",
            "Front and Back make two placements discoverable",
            "One tap shows the chest print, another the full back.",
          ],
          [
            [7],
            "3",
            "The equipped state confirms the choice",
            "Setup Equipped replaces the button and every tile says what’s on.",
          ],
        ];
        const imgs = $$("img", fr),
          lis = $$("#steps li"),
          gs = $$("g", ann);
        nearArtwork(fr, () => {
          imgs.forEach((img, i) => {
            if (!img.hasAttribute("src")) img.src = C[i].src;
          });
        });
        gs.forEach((g) => {
          const p = $("path", g),
            L = p.getTotalLength();
          p.style.strokeDasharray = L;
          p.style.strokeDashoffset = L;
          p.dataset.l = L;
        });
        let cur = -1;
        const go = (i) => {
          if (i === cur) return;
          cur = i;
          if (!imgs[i].hasAttribute("src")) imgs[i].src = C[i].src;
          imgs.forEach((im, k) => im.classList.toggle("on", k === i));
          lis.forEach((li, k) => {
            li.classList.toggle("on", k === i);
            li.classList.toggle("done", k < i);
          });
          gs.forEach((g) => {
            const on = g.dataset.s.split(" ").map(Number).includes(i),
              p = $("path", g);
            g.classList.toggle("on", on);
            if (reduce) p.style.strokeDashoffset = on ? 0 : p.dataset.l;
            else
              gsap.to(p, {
                strokeDashoffset: on ? 0 : +p.dataset.l,
                duration: on ? 0.7 : 0.2,
                ease: "power2.inOut",
                delay: on ? 0.15 : 0,
                overwrite: true,
              });
          });
          const d = D.find((x) => x[0].includes(i));
          $("#decide").innerHTML = `<i>${d[1]}</i><b>${d[2]}</b><span>${d[3]}</span>`;
          $("#realM").innerHTML = `<i>Step 0${i + 1} of 08</i><b>${C[i].t}</b><span>${C[i].d}</span>`;
        };
        go(0);
        const updateCapture = ({ progress }) => {
          go(Math.min(C.length - 1, Math.floor(progress * C.length)));
          $("#realBar").style.transform = `scaleX(${progress})`;
        };
        // The desktop counter fits one screen, so it can hold for the deck wipe.
        mm.add(DESK, () => {
          const entry = $(".real-entry");
          const distance = () => document.documentElement.clientHeight;
          const handoff = gsap.timeline({
            defaults: { ease: "none", duration: 1 },
            scrollTrigger: {
              trigger: "#real",
              start: "top bottom",
              end: "top top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          gsap.set(".real-console", {
            clipPath: "polygon(0 0, var(--seam) 0, calc(var(--seam) - 26%) 100%, 0 100%)",
          });
          gsap.set(".deck-cut", { display: "block" });
          handoff
            .fromTo("#top", { y: 0 }, { y: distance }, 0)
            .fromTo(entry, { y: () => -distance() }, { y: 0 }, 0)
            .fromTo(entry, { "--seam": "-16%" }, { "--seam": "142%", ease: "power1.inOut" }, 0)
            .to(".st-dk", { xPercent: -85, yPercent: -18, rotation: -17, opacity: 0, duration: 0.22 }, 0)
            .fromTo(".deck-cut img",
              { rotation: -16, rotationY: -58, scale: 0.85 },
              { rotation: 24, rotationY: 30, scale: 1.12 }, 0)
            .fromTo(".deck-cut", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.09 }, 0)
            .to(".deck-cut", { autoAlpha: 0, duration: 0.09 }, 0.91);
          ScrollTrigger.create({
            trigger: "#realPin",
            start: "top top",
            end: "+=290%",
            pin: true,
            invalidateOnRefresh: true,
            onUpdate: updateCapture,
          });
        });
        // On touch layouts the counter is several screens tall. Let its last
        // controls scroll past naturally, then step the sticky capture.
        mm.add(PHONE, () => {
          ScrollTrigger.create({
            trigger: $("#real"),
            start: "top top",
            end: () => "+=" + ($("#real").offsetHeight - $("#realPin").offsetHeight),
            onUpdate: updateCapture,
            onRefresh: updateCapture,
          });
        });
        mm.add("(prefers-reduced-motion: reduce)", () => {
          ScrollTrigger.create({
            trigger: "#realPin",
            start: "top 60%",
            end: "bottom 40%",
            onUpdate: (st) => go(Math.min(C.length - 1, Math.floor(st.progress * C.length))),
          });
        });
      }

      /* ================= 2 · the deck wall ================= */
      const D = GM.DECKS;
      $("#track").innerHTML = D.map(
        (d, i) =>
          `<button class="dk" data-k="${d.key}" data-i="${i}" aria-label="${d.title}, in game as ${d.game}. Open full artwork"><span class="peg"></span><img src="${d.src}" alt="${d.title} deck" loading="lazy" decoding="async"><span class="dk-tag"><b>${d.title}</b><span>In game · ${d.game}</span></span></button>`,
      ).join("");
      function markMine() {
        $$(".dk").forEach((b) => b.classList.toggle("mine", b.dataset.k === mine));
      }
      markMine();
      const deckItems = D.map((d) => ({
        src: d.full,
        t: d.title,
        k: `${d.brand} · deck ${String(D.indexOf(d) + 1).padStart(2, "0")} of 12`,
        d: `In the Loadout as ${d.game}. Original artwork from the portfolio archive.`,
        bg: "#1a1714",
      }));
      $$(".dk").forEach((b) => b.addEventListener("click", () => lb.open(deckItems, +b.dataset.i)));
      function wall() {
        const tr = $("#track"),
          dks = $$(".dk img");
        const run = (end) => {
          const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
          gsap
            .timeline({
              scrollTrigger: {
                trigger: "#wallPin",
                start: "top top",
                end,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
                onUpdate: (st) => {
                  $("#wallBar").style.transform = `scaleX(${st.progress})`;
                  const cx = innerWidth / 2;
                  let best = 0,
                    bd = 1e9;
                  dks.forEach((im, i) => {
                    const r = im.getBoundingClientRect(),
                      off = (r.left + r.width / 2 - cx) / innerWidth;
                    im.style.transform = `rotate(${clamp(off * 7, -6, 6).toFixed(2)}deg)`;
                    if (Math.abs(off) < bd) {
                      bd = Math.abs(off);
                      best = i;
                    }
                  });
                  $("#wallN").textContent = String(best + 1).padStart(2, "0");
                },
              },
            })
            .to(tr, { x: () => -dist(), ease: "none" });
        };
        mm.add(DESK, () => run(() => "+=" + Math.max(innerHeight, tr.scrollWidth - innerWidth)));
        mm.add(PHONE, () => run(() => "+=" + Math.max(innerHeight * 1.2, (tr.scrollWidth - innerWidth) * 1.1)));
        mm.add(MOTION, () => {
          gsap.from(".dk", {
            y: -80,
            rotation: () => gsap.utils.random(-14, 14),
            autoAlpha: 0,
            duration: 1,
            stagger: 0.05,
            ease: "back.out(1.4)",
            scrollTrigger: { trigger: "#decks", start: "top 70%" },
          });
        });
      }

      /* ================= 2b · close studies ================= */
      function study() {
        mm.add(MOTION, () => {
          gsap.set(".tr:nth-child(2), .tr:nth-child(3)", {
            xPercent: (i) => -100 * (i + 1) - (i + 1) * 8,
            autoAlpha: 0,
          });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: "#deckPin", start: "top top", end: "+=150%", pin: true, scrub: 0.6 },
          });
          tl.from(
            ".tr:nth-child(1) .nose-a, .tr:nth-child(1) .nose",
            { autoAlpha: 0, y: 40, duration: 0.12 },
            0.1,
          )
            .to(".tr:nth-child(2)", { xPercent: 0, autoAlpha: 1, duration: 0.25, ease: "power2.out" }, 0.2)
            .fromTo(
              ".crop",
              { strokeDashoffset: 600, autoAlpha: 0 },
              { strokeDashoffset: 0, autoAlpha: 1, duration: 0.2 },
              0.42,
            )
            .from(".tr:nth-child(2) .dim, .tr:nth-child(2) .dim-l", { autoAlpha: 0, duration: 0.08 }, 0.42)
            .to(".tr:nth-child(3)", { xPercent: 0, autoAlpha: 1, duration: 0.25, ease: "power2.out" }, 0.55)
            .to({}, { duration: 0.2 });
        });
        /* the shirt: flat → atlas (rotated into its island) → skater */
        const uv = $("#uv"),
          flat = $(".flat", uv),
          names = $$("#uvNames .chip"),
          lbl = $("#uvLbl");
        const stage = (i) => {
          names.forEach((n, k) => n.classList.toggle("on", k === i));
          lbl.textContent = [
            "Original artwork · flat",
            "Shirt texture · UV atlas",
            "In-game capture · fitted skater",
          ][i];
        };
        mm.add(MOTION, () => {
          const isle = { l: 0.592, t: 0.378, w: 0.281, h: 0.463 };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: "#shirtPin",
              start: "top top",
              end: "+=190%",
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (st) => stage(st.progress < 0.42 ? 0 : st.progress < 0.78 ? 1 : 2),
            },
          });
          const U = () => uv.offsetWidth; // the flat art box sits at 14.5% / 4%, 71% × 92% of the square
          gsap.set(".uv .atlas", { autoAlpha: 0.15 });
          tl.to(".uv .atlas", { autoAlpha: 1, duration: 0.14 }, 0.16)
            .to(
              flat,
              {
                x: () => (isle.l + isle.w / 2 - 0.5) * U(),
                y: () => (isle.t + isle.h / 2 - 0.5) * U(),
                scaleX: isle.w / 0.71,
                scaleY: isle.h / 0.92,
                rotation: 180,
                duration: 0.3,
                ease: "power2.inOut",
              },
              0.2,
            )
            .to(".uv .isle", { autoAlpha: 1, duration: 0.06 }, 0.44)
            .to(".uv .chest", { autoAlpha: 1, duration: 0.06 }, 0.5)
            .to(flat, { autoAlpha: 0, duration: 0.08 }, 0.52)
            .to([".uv .isle", ".uv .chest"], { autoAlpha: 0, duration: 0.06 }, 0.74)
            .to(".uv .skater", { autoAlpha: 1, duration: 0.12 }, 0.78)
            .fromTo(
              ".uv .skater",
              { clipPath: "circle(0% at 72% 55%)" },
              { clipPath: "circle(110% at 72% 55%)", duration: 0.14, immediateRender: false },
              0.78,
            )
            .to({}, { duration: 0.1 });
        });
      }

      /* ================= 3 · walls ================= */
      function walls() {
        const mural = $("#spray image[data-wall-art]");
        nearArtwork($("#spray"), () => mural.setAttribute("href", mural.dataset.wallArt));
        /* spray: soft dots laid along a tagger's zigzag, grown by scroll */
        const g = $("#sprayDots"),
          dots = [],
          rows = 5;
        for (let r = 0; r < rows; r++)
          for (let k = 0; k <= 22; k++) {
            const t = k / 22,
              x = (r % 2 ? 1 - t : t) * 1700 - 50,
              y = 90 + r * 180 + Math.sin(k * 1.3 + r) * 40;
            dots.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="0"/>`);
          }
        g.innerHTML = dots.join("");
        const cs = $$("circle", g);
        if (reduce) {
          cs.forEach((c) => c.setAttribute("r", 160));
        } else {
          gsap
            .timeline({ scrollTrigger: { trigger: "#spray", start: "top 85%", end: "bottom 45%", scrub: 0.5 } })
            .to(cs, { attr: { r: 150 }, duration: 0.12, stagger: 0.88 / cs.length, ease: "power2.out" });
        }
        const P = [
          ["a", GM.BUILDING.banner, "Shop banner", "Storefront · Dead Coast Society banner"],
          ["b", GM.BUILDING.stencil, "Graffiti stencil", "Exterior wall · stencil lettering"],
          ["c", GM.BUILDING.gallery, "Gallery wall", "Gallery · framed feature"],
          ["d", GM.BUILDING.graffiti, "WestCose graffiti", "Exterior wall · full-color piece"],
          ["e", GM.BUILDING.studio, "Studio collage", "Studio wall · collage"],
        ];
        $("#paste").innerHTML = P.map(
          ([c, src, t, d], i) =>
            `<button class="pp ${c}" data-i="${i}" aria-label="${t}. Open larger"><span class="tape" style="left:${30 + i * 9}%;top:-11px;rotate:${i % 2 ? 4 : -5}deg"></span><img src="${src}" alt="${t}" loading="lazy"><span class="pc"><b>${t}</b><span>${d}</span><span class="src place" style="margin-top:4px">${d.split(" · ")[0]}</span></span></button>`,
        ).join("");
        const items = P.map(([, src, t, d]) => ({
          src: src.replace(".webp", "-full.webp"),
          t,
          d,
          k: "Building art · flat original",
        }));
        $$(".pp").forEach((b) => b.addEventListener("click", () => lb.open(items, +b.dataset.i)));
        mm.add(MOTION, () => {
          $$(".pp").forEach((p, i) =>
            gsap.from(p, {
              scale: 1.25,
              rotation: i % 2 ? 12 : -12,
              autoAlpha: 0,
              y: -40,
              duration: 0.55,
              ease: "back.out(1.7)",
              scrollTrigger: { trigger: p, start: "top 88%" },
            }),
          );
        });
      }

      /* ================= 4 · stickers on grip tape ================= */
      function stickers() {
        const S = GM.STICKERS,
          items = S.map((s) => ({
            src: s.src.replace(".webp", "-full.webp"),
            t: s.title,
            d: s.note,
            k: "Dead Coast sticker",
            bg: "#151a14",
            action: s.key === "gullty-as-charged" ? { label: "Try on the shirt", run: tryOn } : null,
          }));
        const open = (k) => lb.open(items, k);
        $("#sheet").insertAdjacentHTML(
          "beforeend",
          S.map((s, i) => `<button data-i="${i}">${s.title}</button>`).join(""),
        );
        $$("#sheet button").forEach((b) => listen(b, "click", () => open(+b.dataset.i)));
        const feat = [
          [
            "diving-gull",
            "Character art. The zombie gull mid-dive, all claws and torn feathers, still readable as a silhouette.",
          ],
          ["dead-coast-lettering", "Wordmark. Drip lettering that carries the name on its own, no mascot needed."],
        ];
        $("#minis").innerHTML = feat
          .map(([k, d]) => {
            const i = S.findIndex((s) => s.key === k);
            return `<button data-i="${i}" aria-label="${S[i].title}. Open larger"><img src="${S[i].src}" alt="${S[i].title} sticker" loading="lazy"><b>${S[i].title}</b><span>${d}</span></button>`;
          })
          .join("");
        $$("#minis button").forEach((b) => listen(b, "click", () => open(+b.dataset.i)));
        listen($("#tryOn"), "click", tryOn);
        const defs = S.map((s, i) => ({ src: s.sm, label: s.title, onTap: () => open(i) }));
        const layer = $("#pile");
        if (reduce) {
          layer.classList.add("still");
          $(".mat-hint span").textContent = "Choose a sticker to open it";
          defs.forEach(({ src, label, onTap }) => {
            const button = document.createElement("button");
            const img = new Image();
            img.src = src;
            img.alt = label;
            img.loading = "lazy";
            button.append(img);
            layer.append(button);
            listen(button, "click", onTap);
          });
        } else {
          ScrollTrigger.create({
            trigger: "#mat",
            start: "top 90%",
            once: true,
            onEnter: () =>
              mountStickerPile(WC, layer, defs, {
                count: S.length,
                section: $("#stickers"),
                spinOnContact: false,
                base: () => clamp(innerWidth * 0.085, 84, 150),
              }),
          });
        }
      }
      function tryOn() {
        lo.select("apparel", "dead-coast-gullty-as-charged", "back");
        $(".lo-h1").focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
      }

      /* ================= 5 · identities ================= */
      function identity() {
        const M = [
          [GM.MARKS.mascot, "Seagull mascot", "Character mark"],
          [GM.MARKS.lettering, "Dead Coast lettering", "Wordmark"],
          [GM.MARKS.lockup, "Mascot lockup", "Mark + signboard"],
          [GM.MARKS.signpost, "Wooden signpost", "Sign lockup"],
        ];
        $("#marks").innerHTML = M.map(
          ([src, t, d], i) =>
            `<button class="mk" data-i="${i}" style="--i:${i}" aria-label="${t}. Open larger"><span class="im"><img src="${src}" alt="${t}" loading="lazy"></span><b>${t}</b><span>${d}</span></button>`,
        ).join("");
        const items = M.map(([src, t, d]) => ({
          src: src.replace(".webp", "-full.webp"),
          t,
          d,
          k: "Dead Coast mark",
          bg: "#0e1324",
        }));
        $$(".mk").forEach((b) => listen(b, "click", () => lb.open(items, +b.dataset.i)));
        ScrollTrigger.create({
          trigger: "#marks",
          start: "top 75%",
          once: true,
          onEnter: () => $("#marks").classList.add("on"),
        });
        const R = [
          [GM.RC.access, "Plant access", "Wayfinding"],
          [GM.RC.area, "Process area 01", "Area marker"],
          [GM.RC.control, "Process control", "Equipment plate"],
          [GM.RC.center, "Reclamation center", "Building sign"],
        ];
        $("#signs").innerHTML = R.map(
          ([src, t, d], i) =>
            `<button data-i="${i}" aria-label="${t}. Open larger"><img src="${src}" alt="${t} sign" loading="lazy"><b><i>RC-0${i + 1}</i>${t} · ${d}</b></button>`,
        ).join("");
        const ri = R.map(([src, t, d]) => ({
          src: src.replace(".webp", "-full.webp"),
          t,
          d,
          k: "Reclamation Authority signage",
          bg: "#0e2531",
        }));
        $$("#signs button").forEach((b) => listen(b, "click", () => lb.open(ri, +b.dataset.i)));
        ScrollTrigger.create({
          trigger: "#reclamation",
          start: "top 55%",
          once: true,
          onEnter: () => $("#reclamation").classList.add("lit"),
        });
      }

      /* ================= 5b · civic posters to outbreak ================= */
      function posterTransition() {
        const pin = $("#srPin");
        const panels = $$(".sr-c", pin);
        const buttons = $$(".sr-t button", pin);
        const outbreak = panels[1];
        let trigger;
        let activeSet;

        // A completely clipped panel doesn't trigger native lazy loading.
        ScrollTrigger.create({
          trigger: $("#outbreak"),
          start: "top 180%",
          once: true,
          onEnter: () => {
            $$("img", outbreak).forEach((image) => {
              image.loading = "eager";
            });
          },
        });

        function selectSet(index) {
          if (index === activeSet) return;
          activeSet = index;
          panels.forEach((panel, i) => {
            panel.setAttribute("aria-hidden", String(i !== index));
            buttons[i].setAttribute("aria-pressed", String(i === index));
          });
        }

        mm.add(MOTION, () => {
          let width, height, scale, count;
          const state = { progress: 0 };
          const copy = panels.flatMap((panel) =>
            $$(".sr-copy > *", panel).map((element) => ({ element, incoming: panel === outbreak })),
          );

          function measure() {
            width = pin.clientWidth;
            height = pin.clientHeight;
            scale = clamp(Math.min(width / 920, height / 800), 0.72, 1.25);
            count = Math.max(1, Math.round(width / (86 * scale)));
            for (const block of copy) {
              const { element, incoming } = block;
              block.edge = element.offsetTop + (incoming ? -86 * scale : element.offsetHeight);
            }
          }

          function paint() {
            const p = clamp((state.progress - 0.04) / 0.91);
            const level = height * (1 - p) - 170 * scale * p;
            selectSet(level < height / 2 ? 1 : 0);
            // Fade each text block as the cut crosses it so the two sets of letters never mix.
            for (const { element, incoming, edge } of copy) {
              const distance = incoming ? edge - level : level - edge;
              element.style.opacity = clamp(0.5 + distance / (44 * scale));
            }
            if (p === 0 || p === 1) {
              outbreak.style.removeProperty("clip-path");
              return;
            }

            // Trace the reveal from right to left. The panel behind it fills the cutouts.
            const step = width / count;
            let outline = `M0 ${height} H${width} V${level}`;
            let drops = "";
            for (let i = count - 1; i >= 0; i--) {
              const x = (i + 0.5 + 0.13 * Math.sin(i * 3.6)) * step;
              const radius = (11 + 3 * Math.cos(i * 2.7)) * scale;
              const neck = radius * 0.68;
              const length = 0.5 + 0.5 * Math.sin(i * 4.1 + 1.6);
              const tip = level + (33 + length * length * (73 + 18 * Math.sin(p * 9 + i))) * scale;
              const base = level + 5 * Math.sin(3.2 * i + 7 * p) * scale;
              const mid = (base + tip) / 2;
              outline += ` C${x + step * 0.3} ${base} ${x + neck} ${base} ${x + neck} ${mid}`;
              outline += ` C${x + neck} ${tip - radius} ${x + radius} ${tip - radius} ${x + radius} ${tip}`;
              outline += ` a${radius} ${radius} 0 0 1 ${-2 * radius} 0`;
              outline += ` C${x - radius} ${tip - radius} ${x - neck} ${tip - radius} ${x - neck} ${mid}`;
              outline += ` Q${x - neck} ${base} ${x - step * 0.3} ${base}`;

              // Even-odd fill punches the detached drops out of the same panel.
              if (i % 4 === 1) {
                const y = tip + (27 + 7 * Math.sin(p * 11 + i)) * scale;
                const r = radius * 0.45;
                drops += ` M${x} ${y} a${r} ${r} 0 1 0 0 ${2 * r} a${r} ${r} 0 1 0 0 ${-2 * r} Z`;
              }
            }
            outbreak.style.clipPath = `path(evenodd, "${outline} L0 ${level} Z${drops}")`;
          }

          measure();
          const wipe = gsap.to(state, {
            progress: 1,
            ease: "none",
            onUpdate: paint,
            scrollTrigger: {
              trigger: pin,
              start: "top top",
              end: "+=150%",
              pin: true,
              scrub: 0.45,
              onRefresh: () => {
                measure();
                paint();
              },
            },
          });
          trigger = wipe.scrollTrigger;
          paint();
          return () => {
            trigger = null;
            outbreak.style.removeProperty("clip-path");
            copy.forEach(({ element }) => element.style.removeProperty("opacity"));
          };
        });
        mm.add("(prefers-reduced-motion: reduce)", () => {
          selectSet(0);
        });

        buttons.forEach((button, index) => {
          listen(button, "click", () => {
            if (trigger) {
              const progress = index ? 0.97 : 0.02;
              window.scrollTo({
                top: trigger.start + (trigger.end - trigger.start) * progress,
                behavior: "smooth",
              });
            } else {
              selectSet(index);
            }
          });
        });
      }

      /* ================= 6 · perks ================= */
      function perks() {
        const choices = $$(".perk-choices button");
        const machine = $(".perk-shot img");
        const [front, back] = $$(".perk-tee img");
        const [previous, next] = $$(".perk-tee button");
        let selected = 0;
        let shirt = 0;

        function previewShirt(index) {
          shirt = (index + gamePerks.length) % gamePerks.length;
          const perk = gamePerks[shirt];
          front.src = perk.front;
          front.alt = `${perk.name} chest icon`;
          back.src = perk.back;
          back.alt = `${perk.name} back print`;
          $(".perk-tee figcaption span").textContent = `${perk.name} · Front & back`;
        }
        listen(previous, "click", () => previewShirt(shirt - 1));
        listen(next, "click", () => previewShirt(shirt + 1));

        choices.forEach((button, index) => {
          listen(button, "click", () => {
            selected = index;
            const perk = gamePerks[index];
            choices.forEach((choice) => choice.setAttribute("aria-pressed", String(choice === button)));
            machine.src = perk.machine;
            machine.alt = perk.machineAlt;
            $("[data-room]").textContent = perk.room;
            $("#perkDetail h3").textContent = perk.name;
            $("#perkDetail b").textContent = perk.price;
            $("#perkDetail p").textContent = perk.description;
            previewShirt(index);
          });
        });

        function inspect(perk, start) {
          lb.open([
            {
              src: perk.machine,
              alt: perk.machineAlt,
              k: `Reclamation · ${perk.room}`,
              t: `${perk.name} · ${perk.price}`,
              d: perk.description,
            },
            {
              src: perk.panel,
              k: "Vending machine artwork",
              t: perk.name,
              d: perk.effect,
            },
            {
              src: perk.badge,
              k: "Machine sign and HUD icon",
              t: perk.name,
              d: "The badge appears above the machine and stays on your HUD while the perk is active.",
            },
          ], start);
        }
        listen($(".perk-shot"), "click", () => inspect(gamePerks[selected], 0));
        $$(".pk").forEach((button, index) =>
          listen(button, "click", () => inspect(gamePerks[index], 1)),
        );
        const sizes = $$(".sizes [data-sz]");
        sizes.forEach((button) => {
          listen(button, "click", () => {
            $("#seven").dataset.size = button.dataset.sz;
            sizes.forEach((size) => size.setAttribute("aria-pressed", String(size === button)));
          });
        });
      }

      /* ================= 7 · production ================= */
      function production() {
        mm.add(MOTION, () => {
          gsap
            .timeline({ scrollTrigger: { trigger: "#pier", start: "top 80%", end: "bottom 50%", scrub: 0.6 } })
            .to("#pierLine", { scaleX: 1, ease: "none" }, 0)
            .from("#pier figure", { y: 50, autoAlpha: 0, stagger: 0.15, ease: "power2.out" }, 0);
        });
      }

      real();
      wall();
      study();
      walls();
      stickers();
      identity();
      posterTransition();
      perks();
      production();
      splitReveal();
      rise();
      magnets();
      loupe();
      /* header tone triggers were made before the pins: put every trigger in page order, then measure again */
      const settle = () => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      };
      whenReady(settle);
      /* lazy images change the page height after load: measure again once they settle */
      let rt = 0;
      listen(
        surface,
        "load",
        (e) => {
          if (e.target.tagName === "IMG") {
            clearTimeout(rt);
            rt = delay(() => ScrollTrigger.refresh(), 250);
          }
        },
        { capture: true },
      );
    })();
  });
}
