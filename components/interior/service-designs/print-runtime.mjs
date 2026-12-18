import { mountArtwork } from "./artwork-runtime.mjs";
import stickerData from "./apparel-sticker-data.json";

export function mountDesign(element) {
  return mountArtwork(element, ({ $, $$, clamp, reduce, listen, watch, onCleanup }) => {
    // Pier Pressure uses the clipped edge from the print proof.
    const cuts = {
      ...stickerData.cuts,
      "pier-pressure": { vb: [1000, 755], d: $("#pier-edge path").getAttribute("d") },
    };

    function stickerWall() {
      const wall = $(".wall"),
        field = $(".fall-zone"),
        landing = $(".landing");
      const logos = "/api/proof-media/";
      const west = [
        ["service-identity-patch.svg", "badge", 1],
        ["service-identity-script.svg", "wordmark", 2.35],
        ["service-identity-mono-gold.svg", "outlined", 0.96],
        ["service-identity-arrow-badge.svg", "outlined", 1.67],
        ["service-game-lo-crest.svg", "badge", 1],
        ["studio-never-nothing.svg", "dark", 1.48],
      ].map(([file, style, ratio]) => ({ src: logos + file, style, ratio }));
      const dead = $$("#rack [data-sticker]").map((link) => {
        const key = link.dataset.sticker;
        const [w, h] = cuts[key]?.vb || [1, 1];
        const style =
          key === "diving-gull" ? "outlined" : key === "dead-coast-lettering" ? "lettering" : "";
        return { src: $("img", link).src, style, ratio: w / h };
      });

      // Coordinates are CSS pixels. The contact radius allows paper edges to overlap.
      const dt = 1 / 120;
      const bodies = [];
      const phone = { count: 9, coastCount: 6, stride: 2, spacing: 1.89, delay: 0.11 };
      const tablet = { count: 14, coastCount: 9, stride: 6, spacing: 1.75, delay: 0.085 };
      const desktop = { count: 20, coastCount: 14, stride: 6, spacing: 1.7, delay: 0.065 };
      let W = 0,
        H = 0,
        band = 0,
        batch,
        edition = 0,
        extra = 0;
      let raf = 0,
        last = 0,
        elapsed = 0,
        visible = true,
        held = null;
      const render = (b) => {
        b.el.style.transform =
          "translate3d(" +
          (b.x - b.w / 2).toFixed(2) +
          "px," +
          (b.y - b.h / 2).toFixed(2) +
          "px,0) rotate(" +
          b.angle.toFixed(3) +
          "rad)";
      };
      function place(b, x) {
        const unit = Math.min(band * 0.68, (W / batch.count) * batch.spacing);
        const ratio = b.art.ratio;
        b.w = Math.round(unit * b.scale * Math.min(1.36, Math.sqrt(ratio)));
        b.h = Math.round(b.w / ratio);
        b.r = Math.min(b.w, b.h) * 0.43;
        b.edge = b.w * 0.49;
        b.x = clamp(x, b.edge, W - b.edge);
        b.el.style.width = b.w + "px";
        b.el.style.height = b.h + "px";
      }
      function make(art, x, index) {
        const el = document.createElement("div");
        el.className = "decal " + art.style;
        const img = new Image();
        img.alt = "";
        img.draggable = false;
        img.src = art.src;
        el.append(img);
        field.append(el);
        const b = {
          el,
          art,
          scale: [0.98, 1.09, 0.92, 1, 1.06][index % 5],
          angle: [-0.28, 0.15, -0.12, 0.31, -0.21, 0.09, 0.24][index % 7],
          y: -band,
          vx: 0,
          vy: 0,
          spin: 0,
          delay: 0,
          bounces: 0,
          asleep: false,
          thrown: false,
          support: null,
        };
        place(b, x);
        bodies.push(b);
        return b;
      }

      // Solve the upper contact surface, allowing extra stickers to overlap once the
      // reserved band fills. A resting contact never creates a new rotational impulse.
      function surface(b) {
        let floor = H - b.h * 0.49;
        // Leave space for tilted wordmarks above the pile.
        const limit = H - band * 0.91 + b.h * 0.5 + Math.abs(Math.sin(b.angle)) * b.w * 0.3;
        b.support = null;
        for (const other of bodies) {
          if (other === b || !other.asleep) continue;
          const dx = b.x - other.x,
            distance = b.r + other.r;
          if (Math.abs(dx) >= distance) continue;
          const top = Math.max(limit, other.y - Math.sqrt(distance * distance - dx * dx));
          if (top < floor && top < other.y - 1) {
            floor = top;
            b.support = other;
          }
        }
        return floor;
      }
      function rest(b, y = surface(b)) {
        b.y = y;
        b.vx = b.vy = b.spin = b.delay = 0;
        b.thrown = false;
        b.asleep = true;
        render(b);
      }
      function wake(b, vx, vy) {
        b.asleep = false;
        b.support = null;
        b.vx = vx;
        b.vy = vy;
        b.spin = clamp(vx / 500, -1.4, 1.4);
        b.bounces = b.delay = 0;
        if (reduce) return;
        for (const upper of bodies) {
          if (upper.asleep && upper.support === b) wake(upper, 0, 0);
        }
      }
      function step(b) {
        if (b.delay > 0) {
          b.delay -= dt;
          return;
        }
        b.vy += Math.max(1700, 4.8 * H) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle = clamp(b.angle + b.spin * dt, -0.47, 0.47);
        b.spin *= 0.977;
        if (b.x < b.edge || b.x > W - b.edge) {
          b.x = clamp(b.x, b.edge, W - b.edge);
          b.vx *= -0.28;
          b.spin *= -0.35;
        }
        if (b.y < b.h / 2 && b.vy < 0) {
          b.y = b.h / 2;
          b.vy *= -0.22;
        }
        if (b.vy <= 0 || b.y < H - band) return;
        const floor = surface(b);
        if (b.y < floor) return;
        b.y = floor;
        if (b.bounces >= 2 || b.vy < 105 || reduce) {
          rest(b, floor);
          return;
        }
        if (b.thrown && b.support && b.vy > 270) {
          const other = b.support;
          wake(other, (other.x < b.x ? -1 : 1) * 110, -Math.min(240, b.vy * 0.22));
        }
        b.thrown = false;
        b.bounces++;
        b.spin = 0.16 * b.spin + clamp(b.vx / 520, -0.48, 0.48);
        b.vx *= 0.26;
        b.vy *= -0.18;
      }
      function frame(now) {
        raf = 0;
        elapsed += Math.min((now - last) / 1000, 0.05);
        last = now;
        while (elapsed >= dt) {
          for (const b of bodies) if (!b.asleep && b !== held) step(b);
          elapsed -= dt;
        }
        let moving = false;
        for (const b of bodies) {
          if (b.asleep || b === held) continue;
          render(b);
          moving = true;
        }
        if (moving) raf = requestAnimationFrame(frame);
      }
      function start() {
        if (reduce || raf || !visible || !bodies.some((b) => !b.asleep && b !== held)) return;
        last = performance.now();
        elapsed = 0;
        raf = requestAnimationFrame(frame);
      }

      function clearHold() {
        if (!held) return;
        held.el.removeAttribute("data-held");
        held = null;
      }
      // Clicks continue each collection from where the last drop left off.
      let westIndex, coastIndex;
      function nextDesign(useWest) {
        return useWest ? west[westIndex++ % west.length] : dead[coastIndex++ % dead.length];
      }
      function drop(still) {
        clearHold();
        for (const b of bodies) b.el.remove();
        bodies.length = 0;
        extra = 0;
        const { count, coastCount, stride, delay } = batch;
        westIndex = edition;
        coastIndex = edition * coastCount;
        // Drop into the even slots first, then fill the gaps. An odd count
        // crosses into the odd slots automatically when its stride wraps.
        for (let i = 0; i < count; i++) {
          const slot = ((i * stride) % count) + (count % 2 === 0 && i >= count / 2 ? 1 : 0);
          const useWest =
            Math.floor(((i + 1) * coastCount) / count) === Math.floor((i * coastCount) / count);
          const b = make(nextDesign(useWest), ((slot + 0.5) * W) / count, i);
          if (still || reduce) {
            rest(b);
            continue;
          }
          b.delay = 0.14 + i * delay;
          const direction = slot === 0 ? -1 : slot === count - 1 || i % 2 ? 1 : -1;
          const drift = direction * Math.min(50, W * 0.045);
          b.x -= drift;
          b.vx = drift * 1.6;
          b.y = -b.h;
          b.spin = (i % 2 ? -1 : 1) * 0.74;
          b.angle -= b.spin * 0.31;
          render(b);
        }
        start();
      }
      function layout() {
        const width = field.clientWidth,
          height = field.clientHeight,
          depth = landing.offsetHeight;
        if (!width || !height || (W === width && H === height && depth === band)) return;
        const oldWidth = W,
          oldBatch = batch;
        W = width;
        H = height;
        band = depth;
        batch = W < 700 ? phone : W < 1100 ? tablet : desktop;
        if (batch !== oldBatch) {
          drop(!!oldWidth);
          return;
        }
        clearHold();
        for (const b of bodies) b.asleep = false;
        for (const b of bodies) {
          place(b, (b.x * W) / oldWidth);
          rest(b);
        }
      }
      listen($(".replay"), "click", () => {
        edition++;
        drop(false);
      });
      listen(wall, "click", (e) => {
        if (held || e.target.closest("button, .decal")) return;
        const box = field.getBoundingClientRect();
        const { count } = batch;
        if (bodies.length >= count + Math.ceil(count / 2)) {
          const oldest = bodies.splice(count, 1)[0];
          oldest.el.remove();
          for (const b of bodies)
            if (b.support === oldest) {
              if (reduce) rest(b);
              else wake(b, 0, 0);
            }
        }
        const b = make(nextDesign(extra % 3 === 2), e.clientX - box.left, extra++);
        if (reduce) {
          rest(b);
          return;
        }
        b.y = clamp(e.clientY - box.top, b.h / 2, H - band);
        b.vy = -260;
        b.spin = 0.64;
        render(b);
        start();
      });

      // Pointer capture keeps mouse throws continuous. Native vertical pans cancel a touch drag.
      let grab;
      listen(field, "pointerdown", (e) => {
        if (!e.isPrimary || e.button !== 0 || held) return;
        const b = bodies.find((item) => item.el === e.target);
        if (!b) return;
        held = b;
        grab = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp };
        wake(b, 0, 0);
        b.el.setAttribute("data-held", "");
        field.append(b.el);
        b.el.setPointerCapture(e.pointerId);
        start();
      });
      listen(field, "pointermove", (e) => {
        if (!held || e.pointerId !== grab.id) return;
        const dx = e.clientX - grab.x,
          dy = e.clientY - grab.y;
        const seconds = Math.max(0.008, (e.timeStamp - grab.time) / 1000);
        held.x = clamp(held.x + dx, held.edge, W - held.edge);
        held.y = clamp(held.y + dy, held.h / 2, H - held.h / 2);
        held.vx = 0.45 * held.vx + (0.55 * dx) / seconds;
        held.vy = 0.45 * held.vy + (0.55 * dy) / seconds;
        grab.x = e.clientX;
        grab.y = e.clientY;
        grab.time = e.timeStamp;
        render(held);
      });
      function release(e) {
        if (!held || e.pointerId !== grab.id) return;
        const b = held;
        clearHold();
        if (reduce) {
          rest(b);
          return;
        }
        const toss = e.type === "pointerup" && e.timeStamp - grab.time < 90;
        const vx = toss ? clamp(b.vx, -1300, 1300) : 0;
        let vy = toss ? clamp(b.vy, -1400, 1100) : 0;
        // A horizontal flick near the bottom needs enough lift to clear the pile.
        if (b.y > H - band && Math.abs(vx) > 130 && Math.abs(vy) < 100) {
          vy = -Math.min(Math.abs(vx) * 0.8, H * 1.35);
        }
        wake(b, vx, vy);
        b.thrown = Math.hypot(vx, vy) > 120;
        start();
      }
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
        listen(field, event, release);
      onCleanup(() => cancelAnimationFrame(raf));
      watch(IntersectionObserver, ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }).observe(field);
      layout();
      watch(ResizeObserver, layout).observe(field);
    }
    stickerWall();

    const formats = $$(".options button");
    for (const button of formats) {
      listen(button, "click", () => {
        const key = button.dataset.format;
        if (button.getAttribute("aria-pressed") === "true") return;
        formats.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
        for (const art of $$(".artboard [data-piece]")) {
          const selected = art.dataset.piece === key;
          art.setAttribute("aria-hidden", String(!selected));
          if (selected && !reduce)
            art.animate(
              [
                { opacity: 0.2, transform: "translateY(8px) rotate(-2deg)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 320, easing: "ease-out" },
            );
        }
        for (const text of $$("[data-info]")) text.hidden = text.dataset.info !== key;
      });
    }

    const proof = $(".proof");
    const showSide = () => {
      const back = proof.classList.contains("back");
      $(".side").textContent = back ? "Back" : "Front";
      $(".turn .card-front").setAttribute("aria-hidden", String(back));
      $(".turn .card-back").setAttribute("aria-hidden", String(!back));
    };
    showSide();
    listen($("#flip"), "click", () => {
      proof.classList.toggle("back");
      showSide();
    });
    listen($("#guides"), "click", (event) => {
      const on = proof.classList.toggle("guides");
      event.currentTarget.setAttribute("aria-pressed", String(on));
      event.currentTarget.textContent = on ? "Hide guides" : "Show guides";
      $("#example").hidden = on;
      $("#setup").hidden = !on;
    });

    // Native swipe and keyboard navigation, with full artwork in a modal.
    const rack = $("#rack");
    const modal = $("dialog");
    const large = $("img", modal);
    const trace = $(".trace-button", modal);
    const art = $(".art", modal);
    const caption = $("figcaption", modal);
    const collection = $$(".work-filter button");
    const pieces = $$("figure", rack);
    onCleanup(() => {
      if (modal.open) modal.close();
    });
    for (const button of collection) {
      listen(button, "click", () => {
        collection.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        const stickers = button.dataset.collection === "stickers";
        for (const piece of pieces) piece.hidden = piece.classList.contains("sticker") !== stickers;
        rack.scrollLeft = 0;
        updateButtons();
      });
    }
    function showPath(on) {
      trace.setAttribute("aria-pressed", String(on));
      trace.textContent = on ? "Hide cut path" : "Show cut path";
      art.classList.toggle("trace", on);
    }
    listen(trace, "click", () => showPath(!art.classList.contains("trace")));
    const [prev, next] = $$(".work-nav button");
    function updateButtons() {
      prev.disabled = rack.scrollLeft < 2;
      next.disabled = rack.scrollLeft >= rack.scrollWidth - rack.clientWidth - 2;
    }
    for (const button of [prev, next]) {
      listen(button, "click", () => {
        const [first, second] = $$("figure:not([hidden])", rack);
        const step = second.offsetLeft - first.offsetLeft;
        rack.scrollBy({
          left: button === prev ? -step : step,
          behavior: reduce ? "instant" : "smooth",
        });
      });
    }
    updateButtons();
    listen(rack, "scroll", updateButtons, { passive: true });
    watch(ResizeObserver, updateButtons).observe(rack);
    listen(rack, "click", (event) => {
      const link = event.target.closest("a");
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const key = link.dataset.sticker;
      const cut = cuts[key];
      trace.hidden = caption.hidden = !cut;
      art.classList.toggle("sticker", !!cut);
      showPath(false);
      if (cut) {
        const [w, h] = cut.vb;
        art.style.setProperty("--ratio", w / h);
        $("svg", art).setAttribute("viewBox", "0 0 " + w + " " + h);
        for (const path of $$("path", art)) path.setAttribute("d", cut.d);
        $("b", caption).textContent = $("b", link.closest("figure")).textContent;
      }
      large.src = link.href;
      large.alt = $("img", link).alt;
      modal.showModal();
    });
    listen(modal, "click", (event) => {
      if (event.target === modal) modal.close();
    });

    for (const tab of $$(".tabs button")) {
      listen(tab, "click", () => {
        tab.disabled = true;
        if (reduce) tab.style.visibility = "hidden";
        else
          tab.animate(
            [{ transform: "rotate(0)" }, { transform: "translateY(80px) rotate(16deg)", opacity: 0 }],
            { duration: 420, easing: "ease-in", fill: "forwards" },
          );
      });
    }
  });
}
