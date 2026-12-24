export function mountViewer(show, catalog, initialSlug, onDismiss, onProject) {
  const { projects, media: files } = catalog;
  // A related story can be outside the current search. Arrow navigation
  // always returns to the directory sequence instead of changing the filter.
  const sequence = projects.slice();
  const scope = new AbortController();
  const timers = new Set();
  function listen(target, event, handler, options = {}) {
    target.addEventListener(event, handler, {
      ...(typeof options === "boolean" ? { capture: options } : options),
      signal: scope.signal,
    });
  }
  function later(callback, delay) {
    if (scope.signal.aborted) return;
    const id = window.setTimeout(() => {
      timers.delete(id);
      callback();
    }, delay);
    timers.add(id);
    return id;
  }
  function cancelLater(id) {
    window.clearTimeout(id);
    timers.delete(id);
  }
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const wide = matchMedia(
    "(min-width:860px),(min-width:560px) and (max-height:520px)",
  ); // same query as the popup styles
  const page = document.querySelector(".pf-shell");
  const veil = $(".veil", show),
    sheet = $(".sheet", show),
    scroller = $(".scroller", show),
    story = $(".story", show);
  const over = $(".over", show),
    foot = $(".foot", show),
    dock = $(".dock", show),
    closer = $(".closer", show),
    fly = $(".fly", show);
  const zoom = $(".zoom", show),
    zoomImg = $("img", zoom),
    tag = $(".tag", zoom),
    lenses = $(".lenses", zoom);
  const PAD = 0.06; // room around a cut-out inside its canvas, for the baked shadow
  const el = (t, cls, html) => {
    const n = document.createElement(t);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const safe = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const paint = (n, room) => {
    n.style.setProperty("--wall", room[0]);
    n.style.setProperty("--light", room[1]);
    n.classList.toggle("flat", room[0] === room[1]);
    return n;
  };

  const media = (id) => files[id];
  const cardOf = (i) =>
    page?.querySelector(
      `.brand-card[data-brand="${CSS.escape(projects[i].slug)}"]`,
    );
  const tileOf = (i) => cardOf(i)?.querySelector(".pf-tile img");

  /* A little grain keeps the wall gradients from banding on phones. */
  {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d"),
      d = x.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 9;
    }
    x.putImageData(d, 0, 0);
    show.style.setProperty("--grain", `url(${c.toDataURL()})`);
  }

  /* ---------- springs ---------- */
  class Spring {
    constructor(v, k = 300, c = 32) {
      this.v = v;
      this.to = v;
      this.s = 0;
      this.k = k;
      this.c = c;
      this.on = false;
      this.done = null;
    }
    set(v) {
      this.v = this.to = v;
      this.s = 0;
      this.on = false;
    }
    go(to, s = this.s, done = null) {
      this.to = to;
      this.s = s;
      this.done = done;
      this.on = true;
      if (calm) {
        this.v = to;
        this.s = 0;
      }
      wake();
    }
    step(dt) {
      if (!this.on) return;
      for (let n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; n--;) {
        this.s += (-this.k * (this.v - this.to) - this.c * this.s) * h;
        this.v += this.s * h;
      }
      const unit = Math.abs(this.to) > 2 || Math.abs(this.v) > 2 ? 0.4 : 0.002;
      if (Math.abs(this.v - this.to) < unit && Math.abs(this.s) < unit * 14) {
        this.v = this.to;
        this.s = 0;
        this.on = false;
        const f = this.done;
        this.done = null;
        f?.();
      }
    }
  }
  const D = new Spring(0, 290, 32); // drawer
  const F = new Spring(1, 210, 27); // artwork flying between its tile and the drawer
  const X = new Spring(0, 260, 31); // sideways step to another project
  const O = new Spring(0, 260, 31); // desktop popup opening
  const T = new Spring(0, 130, 22.5); // title arriving
  const Y = new Spring(0, 150, 24.5); // keyboard and thumbnail travel on desktop
  const springs = [D, F, X, O, T, Y];
  let turns = []; // one per shirt or linework piece

  let phone = true,
    W = 0,
    H = 0,
    Hs = 0,
    dPeek = 0,
    topGap = 8;
  let state = "shut"; // shut · open · closing
  let cur = 0,
    stage = null,
    side = null,
    secs = [],
    end = null,
    active = 0,
    coast = 0,
    home = null,
    origin = null,
    tones = "";
  let tiltX = 0,
    tiltY = 0,
    aimX = 0,
    aimY = 0;

  async function load(src) {
    if (self.createImageBitmap) {
      try {
        const response = await fetch(src, { signal: scope.signal });
        if (response.ok) return await createImageBitmap(await response.blob());
      } catch {
        /* Native images also support formats the bitmap decoder cannot read. */
      }
    }
    if (scope.signal.aborted)
      throw new DOMException("Viewer closed", "AbortError");
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }
  /* Scale so the drawing, not the empty margin of its file, fills the frame. x and y are the file's corner. */
  function fitIn(m, f) {
    const [a, b, c, e] = m.box,
      k = Math.max(
        0.01,
        Math.min(f.w / ((c - a) * m.w), f.h / ((e - b) * m.h)),
      );
    return {
      k,
      x: f.x + f.w / 2 - ((a + c) / 2) * m.w * k,
      y: f.y + f.h / 2 - ((b + e) / 2) * m.h * k,
    };
  }

  /* On desktop, art that would run under the buttons in the corner starts below them (or stops beside them when the screen is low). */
  function fitClear(m, f, left = 0) {
    const r = fitIn(m, f),
      low = H < 520,
      bar = low ? 184 : 204,
      down = low ? 64 : 84;
    if (
      phone ||
      left + r.x + m.box[2] * m.w * r.k < W - bar ||
      r.y + m.box[1] * m.h * r.k > down
    )
      return r;
    return fitIn(
      m,
      low
        ? { ...f, w: Math.max(80, W - bar - left - f.x) }
        : { ...f, y: down, h: f.y + f.h - down },
    );
  }

  /* ---------- a stage: the lead artwork, its wall and title, laid out for any drawer height ---------- */
  class Stage {
    constructor(i) {
      const p = (this.p = projects[i]),
        q = p.lead;
      this.i = i;
      this.m = media(q.id);
      this.el = el("div", "stage" + (q.room[2] ? " light" : ""));
      this.room = paint(el("div", "room"), q.room);
      this.art = el("div", "art");
      this.canvas = null; // the div stays put under the finger: removing a touched element ends the touch
      this.art.setAttribute("role", "img");
      this.art.setAttribute("aria-label", this.m.alt || q.title || p.title);
      this.art.dataset.artwork = this.m.src;
      this.soft = q.kind === "bleed";
      this.pad = this.soft || q.kind === "scene" ? 0 : PAD;
      this.tilt = el("div", "tilt");
      this.tilt.append(this.art);
      this.ttl = el(
        "div",
        "ttl",
        `<div class="main"><p class="who">${safe(p.client)} <span>${safe(p.role)}</span></p><h2 class="name">${safe(p.title)}</h2></div><p class="more">${safe(p.summary)}</p>`,
      );
      this.el.append(this.room, this.tilt, this.ttl);
      this.start();
    }
    start() {
      return (this.ready ||= this.draw(this.m.small).then(wake));
    }
    sharpen() {
      return (this.sharp ||= this.start().then(() => this.draw(this.m.src)));
    }
    /* The art lives in a canvas so scaling it is pure compositing: a big <img> re-rasters on every frame. */
    async draw(src) {
      let img;
      try {
        img = await load(src);
      } catch {
        return;
      }
      if (this.gone) {
        img.close?.();
        return;
      }
      const nw = img.naturalWidth || img.width,
        nh = img.naturalHeight || img.height;
      const { w, h } = this.m,
        k = Math.min(1, 2300 / (Math.max(nw, nh) * (1 + 2 * this.pad)));
      const iw = Math.round(nw * k),
        ih = Math.round((iw * h) / w),
        px = Math.round(iw * this.pad),
        py = Math.round(ih * this.pad);
      if (this.canvas && this.canvas.width > iw + 2 * px) {
        img.close?.();
        return;
      }
      /* Draw off to the side and swap, so the artwork is never blank while it sharpens. */
      const old = this.canvas,
        art = el("canvas");
      art.width = iw + 2 * px;
      art.height = ih + 2 * py;
      const x = art.getContext("2d");
      x.imageSmoothingQuality = "high";
      if (this.pad) {
        // the soft shadow is blurred at an eighth of the size, which costs almost nothing
        const c = document.createElement("canvas"),
          q = 1 / 8,
          far = 4000;
        c.width = Math.ceil(art.width * q);
        c.height = Math.ceil(art.height * q);
        const y = c.getContext("2d");
        y.shadowColor = "rgba(0,0,0,.42)";
        y.shadowBlur = iw * q * 0.028;
        y.shadowOffsetX = far;
        y.shadowOffsetY = iw * q * 0.016;
        y.drawImage(img, px * q - far, py * q, iw * q, ih * q);
        x.drawImage(c, 0, 0, art.width, art.height);
      }
      x.drawImage(img, px, py, iw, ih);
      if (this.soft) {
        // art on its own flat color: feather the file's edge into the wall
        x.globalCompositeOperation = "destination-in";
        [
          [iw, 0],
          [0, ih],
        ].forEach(([gx, gy]) => {
          const g = x.createLinearGradient(0, 0, gx, gy);
          [
            [0, 0],
            [0.025, 1],
            [0.975, 1],
            [1, 0],
          ].forEach(([t, a]) => g.addColorStop(t, `rgba(0,0,0,${a})`));
          x.fillStyle = g;
          x.fillRect(0, 0, iw, ih);
        });
      }
      img.close?.();
      this.art.append(art);
      this.canvas = art;
      if (old) later(() => old.remove(), 220);
      wake();
    }
    measure() {
      const long = Math.max(...this.p.title.split(" ").map((w) => w.length)),
        n = this.p.title.length;
      const fs = phone
        ? clamp(
            Math.min((W - 44) / (long * 0.5), n > 26 ? 34 : n > 18 ? 40 : 54),
            28,
            54,
          )
        : clamp(
            Math.min(
              (W * 0.37) / (long * 0.5),
              n > 26 ? W * 0.044 : n > 18 ? W * 0.058 : W * 0.074,
            ),
            30,
            118,
          );
      this.ttl.style.setProperty("--fs", fs + "px");
      // Match the actual display font, including long school and mascot names.
      if (this.p.related) {
        const heading = $(".name",this.ttl);
        if (heading.scrollWidth > heading.clientWidth && heading.clientWidth)
          this.ttl.style.setProperty("--fs", (fs * heading.clientWidth / heading.scrollWidth * 0.97) + "px");
      }
      this.mainH = this.ttl.firstChild.offsetHeight;
      this.moreH = this.ttl.lastChild.offsetHeight;
      this.base = 0;
    }
    /* d: how much of the bottom is hidden · D0: the d at which only the title shows */
    fit(d, D0) {
      const t = 1 - clamp(d / (D0 || 1)),
        dc = Math.min(d, D0),
        low = H < 520;
      const rest = lerp(
          phone ? 24 : 40,
          (phone ? 98 : low ? 78 : 128) + this.moreH,
          t,
        ),
        textTop = Hs - dc - rest - this.mainH;
      const m = phone ? 18 : 0,
        top = phone ? 62 : Hs * 0.055;
      const f = fitClear(
        this.m,
        phone
          ? { x: m, y: top, w: W - m * 2, h: Math.max(40, textTop - top - 18) }
          : this.p.related
            ? { x: W * 0.465, y: top, w: W * 0.49, h: Hs - dc - top * 2 }
            : { x: W * 0.43, y: top, w: W * 0.53, h: Hs - dc - top * 2 },
      );
      return { t, textY: -(dc + rest), ...f };
    }
    layout({ d = 0, D0 = dPeek, x = 0, alpha = 1, text = 1, art = 1 }) {
      const f = this.fit(d, D0),
        { w, h } = this.m,
        pad = this.pad;
      if (!this.base) {
        this.base = f.k;
        this.art.style.width = w * f.k * (1 + 2 * pad) + "px";
        this.art.style.height = h * f.k * (1 + 2 * pad) + "px";
      }
      this.art.style.transform = `translate3d(${f.x - pad * w * f.k + x}px,${f.y - pad * h * f.k}px,0) scale(${f.k / this.base})`;
      this.art.style.opacity = art;
      this.room.style.opacity = alpha;
      this.ttl.style.transform = `translate3d(${x * 1.12}px,${f.textY + this.moreH + (1 - text) * 34}px,0)`;
      this.ttl.style.opacity = text;
      this.ttl.lastChild.style.opacity = clamp(f.t * 1.7 - 0.7);
      this.rect = { x: f.x + x, y: f.y, k: f.k };
    }
  }

  /* Heavier artwork loads in the pauses, never while a finger or a spring is moving the page. */
  let chores = [],
    choreTimer = 0,
    stirred = 0;
  function tend() {
    cancelLater(choreTimer);
    if (chores.length)
      choreTimer = later(async () => {
        if (state !== "open") return;
        if (!g.on && !raf && performance.now() - stirred > 180)
          await chores.shift()();
        tend();
      }, 130);
  }

  /* ---------- the pieces after the lead ---------- */
  function pic(id, alt) {
    // small file first, the sharp one when it is about to be seen
    const i = new Image(),
      m = media(id);
    i.decoding = "async";
    i.draggable = false;
    i.src = m.small;
    i.alt = m.alt || alt || "";
    i.m = m;
    i.sharpen = async () => {
      if (i.sharp || m.small === m.src) return;
      i.sharp = true;
      const b = new Image();
      b.src = m.src;
      try {
        await b.decode();
      } catch {
        return;
      }
      i.src = m.src;
    };
    return i;
  }
  /* A photo's own colors, blurred, to carry it past its edges. Repeated halving works in every browser.
   Beside the photo (desktop) only its left strip is used, so the colors meet where the photo begins. */
  function ambient(id) {
    const c = el("canvas", "amb");
    c.width = c.height = 160;
    const src = load(media(id).small);
    c.fill = (beside) =>
      src.then(
        (img) => {
          if (c.beside === beside) return;
          c.beside = beside;
          const w = img.naturalWidth || img.width,
            h = img.naturalHeight || img.height,
            x = c.getContext("2d");
          let from = img;
          for (const n of [40, 9, 20, 44, 90]) {
            const t = document.createElement("canvas");
            t.width = t.height = n;
            const y = t.getContext("2d");
            y.imageSmoothingQuality = "high";
            if (from === img)
              y.drawImage(img, 0, 0, beside ? w * 0.3 : w, h, 0, 0, n, n);
            else y.drawImage(from, 0, 0, n, n);
            from = t;
          }
          x.imageSmoothingQuality = "high";
          x.clearRect(0, 0, 160, 160);
          x.drawImage(from, 0, 0, 160, 160);
        },
        () => {},
      );
    return c;
  }
  const wordy = (q) => (q.title || "").length > 44; // a sentence reads as a sentence, not as a headline
  const words = (q) =>
    `<div class="words">${wordy(q) ? `<p class="line">${safe(q.title)}.</p>` : `<b>${safe(q.title || "")}</b>`}${q.back ? `<b>${safe(q.back)}</b>` : ""}</div>`;
  function chapter(q, index) {
    const section = el("section", "sec wc-chapter");
    const pin = el("div", "pin");
    const dim = el("div", "dim");
    section.setAttribute("aria-label", q.title);
    section.dataset.chapter = q.at;
    section.append(pin, dim);
    const info = el("div", "wc-chapter-copy");
    info.innerHTML = `<small>${String(index+1).padStart(2, "0")} / ${String(stage.p.plates.length).padStart(2, "0")}</small><h3>${safe(q.title)}</h3><p>${safe(q.text || "")}</p>`;
    const grid = el("div", "wc-chapter-grid");
    grid.dataset.count = q.items.length;
    const hosts = q.items.map(o => {
      const box = el("button");
      box.type = "button";
      box.setAttribute("aria-label", "Enlarge " + o.title);
      const image = pic(o.id, o.title);
      const label = el("span", "", safe(o.title));
      box.append(image, label);
      box.addEventListener("click", () => {
        if (state !== "open" || !zoom.hidden) return;
        if (phone && D.v > 4) return D.go(0);
        openZoom(view(box));
      });
      grid.append(box);
      return {box, o, imgs:[image]};
    });
    pin.append(info, grid);
    return {el:section, pin, dim, q, kind:q.kind, hosts, tone:"dark", pcs:[]};
  }

  function plate(q, index) {
    if (q.kind === "chapter") return chapter(q, index);
    const kind = q.kind,
      s = el("section", `sec k-${kind}${q.edge ? " edge" : ""}`),
      pin = el("div", "pin"),
      sec = { el: s, pin, q, kind, hosts: [] };
    const host = (box, o, ids) => {
      if (o.room && kind !== "scene")
        box.append(paint(el("div", "room"), o.room));
      if (o.room && o.room[2] && kind !== "scene") box.classList.add("light");
      const pc = el("div", "pc"),
        holder = kind === "tee" ? el("div", "rot") : pc,
        imgs = ids.map((id, n) => pic(id, n ? o.back : o.title)),
        cap = el("div", "cap", words(o));
      holder.append(...imgs);
      if (holder !== pc) pc.append(holder);
      box.append(pc, cap);
      sec.hosts.push({ box, pc, holder, imgs, cap, o });
    };
    if (kind === "duo")
      q.items.forEach((o) => {
        const h = el("div", "half k-" + o.kind);
        host(h, o, [o.id]);
        pin.append(h);
      });
    else host(pin, q, q.ids || [q.id]);
    const h = sec.hosts[0],
      first = q.items ? q.items[0] : q;
    s.setAttribute(
      "aria-label",
      q.items ? q.items.map((i) => i.title).join(" and ") : q.title,
    );
    if (kind === "scene") pin.prepend(ambient(q.id));
    if (q.text && kind !== "duo")
      $(".words", h.cap).append(el("p", "", safe(q.text)));
    if (q.back) {
      // a shirt that turns, or linework that fills with color
      sec.spin = new Spring(
        0,
        kind === "tee" ? 95 : 70,
        kind === "tee" ? 16.5 : 16,
      );
      sec.spin.sec = sec;
      turns.push(sec.spin);
      const names = kind === "tee" ? ["Front", "Back"] : [q.title, q.back];
      sec.turn = el(
        "div",
        "turn",
        `<i></i>${names.map((n) => `<button type="button">${safe(n)}</button>`).join("")}`,
      );
      h.cap.append(sec.turn);
      [...sec.turn.querySelectorAll("button")].forEach((b, n) =>
        b.addEventListener("click", () => {
          sec.seen = true;
          face(sec, n);
        }),
      );
      if (kind === "wipe") h.pc.append((sec.line = el("i", "wipeline")));
      else h.pc.prepend((sec.glow = el("i", "glow")));
    }
    sec.dim = el("div", "dim");
    s.append(pin, sec.dim);
    sec.pcs = sec.hosts.map((o) => o.pc);
    sec.names = [...s.querySelectorAll(".words b")];
    sec.tone = kind !== "scene" && (first.room || [])[2] ? "light" : "dark";
    return sec;
  }
  /* Turn to a side the short way round. */
  function face(s, side) {
    if (s.kind === "wipe") return s.spin.go(side);
    const n = Math.round(s.spin.v);
    s.spin.go(
      ((n % 2) + 2) % 2 === side
        ? n
        : s.spin.v > n
          ? n + 1
          : side
            ? n + 1
            : n - 1,
    );
  }
  const shown = (s) =>
    s.kind === "wipe"
      ? +(s.spin.v > 0.5)
      : ((Math.round(s.spin.v) % 2) + 2) % 2;
  /* On phones a landscape photo keeps its shape. On desktop a portrait one does. The rest melts into its own colors. */
  function placeScene(h, hw, hh) {
    const { m } = h.imgs[0],
      cover = Math.max(hw / m.w, hh / m.h),
      at = (h.o.at || "50% 50%").split(" ").map((v) => parseFloat(v) / 100);
    let k = cover,
      x,
      y;
    if (phone) {
      if (!h.o.at) k = Math.min(cover, (hw * 1.34) / m.w);
      x = (hw - m.w * k) * at[0];
      y =
        k < cover ? Math.max(0, (hh - m.h * k) * 0.36) : (hh - m.h * k) * at[1];
    } else {
      if (m.w / m.h < (hw / hh) * 0.82) k = hh / m.h;
      x = k < cover ? hw - m.w * k : (hw - m.w * k) * at[0];
      y = (hh - m.h * k) * at[1];
    }
    h.box.classList.toggle("melt", k < cover * 0.99);
    $(".amb", h.box).fill(!phone && k < cover * 0.99);
    return { k, x, y };
  }
  function place(s) {
    if (s.kind === "chapter") return;
    const low = H < 520,
      n = s.hosts.length,
      hw = n > 1 && !phone ? W / 2 : W,
      hh = n > 1 && phone ? Hs / 2 : Hs;
    s.hosts.forEach((h, i) => {
      const capH = h.cap.offsetHeight;
      let f;
      if (n > 1) {
        const lastRow = i && phone,
          top = phone ? (i ? 22 : 62) : hh * 0.075;
        f = {
          x: hw * (phone ? 0.07 : 0.1),
          y: top,
          w: hw * (phone ? 0.86 : 0.8),
          h:
            hh -
            top -
            capH -
            (phone ? (lastRow ? 98 : 16) + 16 : low ? 84 : 140),
        };
      } else if (phone)
        f = { x: 20, y: 64, w: W - 40, h: Hs - 64 - 98 - capH - 22 };
      else f = { x: W * 0.36, y: Hs * 0.055, w: W * 0.59, h: Hs * 0.89 };
      if (s.kind === "tee") {
        const gw = Math.min(f.w * 1.1, f.h);
        Object.assign(s.glow.style, {
          left: f.x + f.w / 2 - gw / 2 + "px",
          top: f.y + f.h * 0.08 + "px",
          width: gw + "px",
          height: f.h * 0.98 + "px",
        });
        Object.assign(h.holder.style, {
          left: f.x + "px",
          top: f.y + "px",
          width: f.w + "px",
          height: f.h + "px",
        });
        f = { ...f, x: 0, y: 0 };
      }
      let r;
      h.imgs.forEach((img, k) => {
        if (s.kind === "scene") r = placeScene(h, hw, hh);
        else if (s.kind === "tee") r = fitIn(img.m, f);
        else if (!k) r = fitClear(img.m, f, n > 1 && !phone && i ? W / 2 : 0);
        Object.assign(img.style, {
          left: r.x + "px",
          top: r.y + "px",
          width: img.m.w * r.k + "px",
          height: img.m.h * r.k + "px",
        });
      });
      if (s.line) {
        s.wipe = { x: r.x, w: h.imgs[0].m.w * r.k };
        Object.assign(s.line.style, {
          left: r.x + "px",
          top: f.y + "px",
          height: f.h + "px",
        });
      }
    });
  }

  /* Phones are strict about canvas memory, so a project hands its artwork back when it goes. */
  function release(keep) {
    [stage, side].forEach((s) => {
      if (s && s !== keep) {
        s.gone = true;
        s.art.querySelectorAll("canvas").forEach((c) => {
          c.width = c.height = 0;
        });
      }
    });
  }
  function build(i, ready) {
    release(ready);
    cur = i;
    const p = projects[i];
    stage = ready || new Stage(i);
    sheet.dataset.study = p.related ? p.slug : "";
    side = null;
    X.set(0);
    Y.set(0);
    coast = 0;
    active = 0;
    turns = [];
    dock.at = -1;
    story.textContent = "";
    over.textContent = "";
    const hero = el("section", "sec hero"),
      pin = el("div", "pin"),
      dim = el("div", "dim");
    pin.append(stage.el);
    hero.append(pin, dim);
    secs = [
      {
        el: hero,
        pin,
        dim,
        kind: "hero",
        pcs: [],
        hosts: [],
        tone: p.lead.room[2] ? "light" : "dark",
      },
      ...p.plates.map(plate),
    ];
    secs.forEach((s, k) => {
      s.el.style.zIndex = k + 1;
      story.append(s.el);
    });

    const facts = [
      [/^WestCose/.test(p.client) ? "Studio" : "Client", p.client],
      ["Work", p.deliverables.join(", ") || p.role],
    ];
    end = el(
      "section",
      "end",
      `<div class="ask"><p>Got something to make?</p><a >${safe(p.action)}</a></div>
    <div class="facts"><dl>${facts.map((f) => `<dt>${f[0]}</dt><dd>${safe(f[1])}</dd>`).join("")}</dl>${p.story.map((s) => `<h3>${safe(s.title)}</h3>${s.text.map((t) => `<p>${safe(t)}</p>`).join("")}`).join("")}</div>
    <div class="hop"><button type="button" data-hop="-1"><svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>Previous project</button><button type="button" data-hop="1">Next project<svg viewBox="0 0 24 24"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button></div>`,
    );
    end.querySelector(".ask a").href = p.href;
    if (p.related?.length) {
      const links = el("nav", "wc-siblings");
      links.setAttribute("aria-label", "Related Greenfield projects");
      links.append(el("h3", "", "More from Greenfield"));
      for (const slug of p.related) {
        const item = catalog.siblings?.find(other => other.slug === slug);
        if (!item) continue;
        const link = el("a", "", safe(item.title) + " ↗");
        link.href = "/portfolio/" + encodeURIComponent(slug) + "/";
        link.addEventListener("click", e => {
          if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
          e.preventDefault();
          e.stopPropagation();
          if (side) return;
          const pos = sequence.findIndex(other => other.slug === slug);
          projects[cur] = sequence[cur];
          const next = pos < 0 ? cur : pos;
          projects[next] = item;
          build(next);
          onProject(slug);
          scroller.focus({preventScroll:true});
        });
        links.append(link);
      }
      if (links.children.length > 1) end.querySelector(".facts").append(links);
    }
    end.style.zIndex = secs.length + 1;
    story.append(end);
    show
      .querySelectorAll("[data-step],[data-hop]")
      .forEach((button) => (button.disabled = projects.length < 2));
    end
      .querySelectorAll("[data-hop]")
      .forEach((b) => b.addEventListener("click", () => hop(+b.dataset.hop)));

    dock.textContent = "";
    dock.hidden = !p.plates.length;
    if (p.plates.length)
      secs.forEach((s, k) => {
        const q = k ? (s.q.items ? s.q.items[0] : s.q) : p.lead,
          b = paint(
            el("button", s.kind === "scene" ? "fill" : ""),
            q.room || ["#222", "#222"],
          ),
          t = new Image();
        t.src = media(q.ids ? q.ids[1] : q.id).small;
        t.alt = "";
        t.draggable = false;
        b.type = "button";
        b.setAttribute(
          "aria-label",
          (k ? s.q.kind === "chapter" ? s.q.title : q.title : p.title) || "Piece " + (k + 1),
        );
        b.append(t);
        b.addEventListener("click", (e) => {
          if (e.detail === 0 || !phone) travel(k);
        });
        dock.append(b);
      });
    show.setAttribute("aria-label", p.title + " showcase");
    const now = stage;
    chores = [() => now.sharpen()];
    ready_(0);
    measure();
    scroller.scrollTop = 0;
    tones = "";
    wake();
  }
  /* Sharpen this piece and its neighbours. */
  function ready_(at) {
    [at, at + 1, at - 1].forEach(
      (k) =>
        secs[k] &&
        secs[k].hosts.forEach((h) =>
          h.imgs.forEach((i) => {
            if (!i.sharp) chores.push(i.sharpen);
          }),
        ),
    );
    secs.forEach((s, k) => s.el.classList.toggle("near", Math.abs(k - at) < 2));
    tend();
  }

  function measure() {
    phone = !wide.matches;
    H = show.clientHeight || innerHeight;
    W = sheet.clientWidth;
    Hs = sheet.clientHeight;
    topGap = phone ? 8 : 0;
    dPeek = phone && H > 540 ? Math.round(Hs * 0.33) : 0;
    sheet.style.setProperty("--hs", Hs + "px");
    if (!stage) return;
    secs.forEach((s, k) => {
      s.at = k * Hs;
      if (k) place(s);
    });
    stage.measure();
    if (side) side.measure();
    /* thumbnails shrink like a filmstrip so they always fit beside the button */
    const n = secs.length,
      gap = n > 9 ? 2 : 4,
      big = phone ? 56 : 72,
      room = phone ? W - 24 : W * 0.36;
    const spare = (r) => (r - 12 - big - gap * (n - 1)) / (n - 1),
      small = n > 1 && spare(room - (phone ? 126 : 150)) < (phone ? 34 : 24),
      t = Math.min(
        phone ? 44 : 50,
        spare(room - (small ? 74 : phone ? 126 : 150)),
      );
    dock.style.setProperty("--gap", gap + "px");
    dock.style.setProperty("--t", t + "px");
    dock.classList.toggle("tight", t < 34);
    closer.classList.toggle("small", small);
  }
  const farthest = () => scroller.scrollHeight - Hs;

  /* ---------- one frame ---------- */
  let raf = 0,
    last = 0;
  function wake() {
    if (!raf && state !== "shut") {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const gliding = Y.on;
    springs.forEach((s) => s.step(dt));
    turns.forEach((s) => s.step(dt));
    if (state === "closing" && phone && D.v >= H && !(F.on && F.v > 0.03))
      finishClose(true);
    if (state === "shut") return;
    if (coast) {
      // the scroll that carries on when a pull runs past the top
      scroller.scrollTop += coast * dt;
      coast *= Math.exp(-dt / 0.34);
      if (Math.abs(coast) < 12 || scroller.scrollTop >= farthest()) coast = 0;
    }
    if (gliding) scroller.scrollTop = Y.v; // includes the last step, so it lands exactly
    if (!phone && fine) {
      tiltX += (aimX - tiltX) * 0.09;
      tiltY += (aimY - tiltY) * 0.09;
    }
    draw();
    if (
      !raf &&
      (springs.some((s) => s.on) ||
        turns.some((s) => s.on) ||
        coast ||
        Math.abs(aimX - tiltX) + Math.abs(aimY - tiltY) > 0.002)
    )
      raf = requestAnimationFrame(frame);
  }

  const upOnly = CSS.supports("touch-action", "pan-down");
  function draw() {
    const d = phone ? D.v : 0,
      top = scroller.scrollTop,
      open = phone ? clamp((H - d) / (H - dPeek)) : clamp(O.v);
    veil.style.opacity = open * (phone ? 0.66 : 0.8);
    if (phone) {
      sheet.style.transform = `translate3d(0,${d}px,0)`;
      sheet.style.opacity = 1;
    } else {
      sheet.style.transform = `translate3d(0,${(1 - O.v) * 34}px,0) scale(${lerp(0.955, 1, O.v)})`;
      sheet.style.opacity = clamp(O.v * 1.6);
    }
    /* Until the drawer is fully up the browser may not scroll at all: every move belongs to the drawer.
     At the very top it may only scroll on, so a pull down always reaches the drawer ("pan-down" is a finger moving up). */
    show.dataset.expanded = String(!phone || d <= 0.5);
    const pan = d > 0.5 ? "none" : top <= 0 && upOnly ? "pan-down" : "pan-y";
    if (draw.pan !== pan) scroller.style.touchAction = draw.pan = pan;
    const ps = calm ? 1 : 1 - (phone ? 0.075 : 0.03) * open;
    if (page) page.style.transform = open > 0.001 ? `scale(${ps})` : "";

    const text = clamp(T.v),
      flying = !fly.hidden,
      art = flying && !landing ? 0 : 1,
      tilting = !phone && fine && !calm;
    if (top < Hs) stage.layout({ d, x: X.v, text, art });
    if (side)
      side.layout({
        d,
        x: X.v + side.dir * W,
        alpha: clamp(Math.abs(X.v) / W),
      });
    stage.tilt.style.transform =
      tilting && top < Hs * 0.05
        ? `perspective(1400px) rotateX(${-tiltY * 5}deg) rotateY(${tiltX * 7}deg)`
        : "";

    const ends = clamp((top - (secs.length - 1) * Hs) / Hs);
    let now = 0,
      tone = "dark";
    secs.forEach((s, i) => {
      const p = i ? clamp((top - s.at + Hs) / Hs) : 1,
        c = i < secs.length - 1 ? clamp((top - s.at) / Hs) : ends,
        vis = p > 0 && c < 1;
      if (s.vis !== vis) {
        s.vis = vis;
        s.el.style.visibility = vis ? "" : "hidden";
      }
      if (p > 0.5) now = i;
      if (p > 0.97) tone = s.tone;
      if (!vis) return;
      s.pin.style.transform = c && !calm ? `scale(${1 - 0.07 * c})` : "";
      s.dim.style.opacity = c * 0.55;
      const e = calm ? 1 : 1 - Math.pow(1 - p, 2);
      s.pcs.forEach((pc, n) => {
        if (s.kind === "scene")
          pc.style.transform = `scale(${lerp(1.12, 1, e)})`;
        else
          pc.style.transform = `translate3d(0,${(1 - e) * (16 + n * 8)}%,0) scale(${lerp(0.86, 1, e)})${tilting && (s.kind === "cut" || s.kind === "print") ? ` perspective(1400px) rotateX(${-tiltY * 4}deg) rotateY(${tiltX * 6}deg)` : ""}`;
      });
      if (s.spin) {
        if (p > 0.985 && !s.seen) {
          s.seen = true;
          const mine = s.spin;
          later(() => {
            if (turns.includes(mine) && !mine.held && mine.v === 0)
              mine.go(1, 0);
          }, 480);
        } // shown once, then it is yours
        const v = s.spin.v,
          h = s.hosts[0],
          r = s.kind === "tee" ? (1 - Math.cos(v * Math.PI)) / 2 : clamp(v);
        if (s.kind === "tee") {
          const back = Math.cos(v * Math.PI) < 0;
          if (s.back !== back) {
            s.back = back;
            h.imgs.forEach((i, n) => {
              i.style.visibility = back === !!n ? "" : "hidden";
            });
          }
        } // not left to backface-visibility: Safari can show both sides
        if (s.kind === "tee")
          h.holder.style.transform = `rotateY(${v * 180}deg) scale(${1 - Math.abs(Math.sin(v * Math.PI)) * 0.08})`;
        else {
          h.imgs[1].style.clipPath = `inset(0 ${(1 - r) * 100}% 0 0)`;
          s.line.style.transform = `translate3d(${r * s.wipe.w}px,0,0)`;
          s.line.style.opacity = clamp(Math.min(r, 1 - r) * 12);
        }
        s.names[0].style.opacity = 1 - clamp((r - 0.3) / 0.18);
        s.names[1].style.opacity = clamp((r - 0.52) / 0.18);
        s.turn.firstChild.style.transform = `translate3d(${r * 100}%,0,0)`;
        const on = +(r > 0.5);
        if (s.face !== on) {
          s.face = on;
          [...s.turn.querySelectorAll("button")].forEach((b, n) =>
            b.setAttribute("aria-pressed", n === on),
          );
        }
      }
    });
    if (ends * Hs > Hs - 20) tone = "dark";
    if (tone !== tones) {
      sheet.dataset.tone = tone;
      tones = tone;
    }
    if (now !== active) {
      active = now;
      ready_(now);
    }
    foot.dataset.off =
      (phone && d > dPeek * 0.5) ||
      ends > 0.1 ||
      !!side ||
      state === "closing" ||
      text < 0.5;
    if (dock.at !== active) {
      dock.at = active;
      [...dock.children].forEach((b, i) =>
        i === active
          ? b.setAttribute("aria-current", "true")
          : b.removeAttribute("aria-current"),
      );
      closer.hidden = secs[active].kind === "chapter";
      closer.lastChild.textContent =
        !active && stage.p.dive.length ? "Close-ups" : "Zoom in";
    }

    if (flying && home) {
      // the artwork leaves its tile and lands in the drawer
      const r = stage.rect,
        box = phone
          ? { x: 0, y: topGap + d }
          : { x: (show.clientWidth - W) / 2, y: (H - Hs) / 2 },
        q = F.v;
      const k = Math.exp(lerp(Math.log(home.k), Math.log(r.k), q));
      fly.style.transform = `translate3d(${lerp(home.x, box.x + r.x, q)}px,${lerp(home.y, box.y + r.y, q)}px,0) scale(${k / home.k0})`;
    }
  }

  /* ---------- open and close ---------- */
  /* Where the artwork sits on the page, read as if the page were not pushed back. */
  function tileRect(i) {
    const img = tileOf(i),
      m = stage.m,
      keep = page.style.transform;
    page.style.transform = "";
    img.style.transition = "none";
    img.style.transform = "none";
    const r = img.getBoundingClientRect();
    page.style.transform = keep;
    img.style.transform = "";
    img.style.transition = "";
    const k = Math.min(r.width / m.w, r.height / m.h);
    return {
      k,
      x: r.left + (r.width - m.w * k) / 2,
      y: r.top + (r.height - m.h * k) / 2,
      seen: r.bottom > 0 && r.top < innerHeight,
    };
  }
  function startFly(i) {
    landing = false;
    const m = stage.m;
    home = tileRect(i);
    home.k0 = state === "closing" ? stage.rect.k : stage.fit(dPeek, dPeek).k;
    fly.decoding = "sync";
    fly.src = m.small;
    fly.style.width = m.w * home.k0 + "px";
    fly.style.height = m.h * home.k0 + "px";
    fly.hidden = calm || !home.seen;
    tileOf(i).style.opacity = fly.hidden ? "" : 0;
  }
  /* The real artwork appears underneath first, then the flying copy goes, so there is never a gap. */
  let landing = false;
  function landFly() {
    const st = stage;
    st.ready.then(() => {
      if (state !== "open" || st !== stage) return;
      landing = true;
      wake();
      later(
        () => {
          if (state === "open" && landing) {
            landing = false;
            fly.hidden = true;
            wake();
          }
        },
        calm ? 0 : 140,
      );
    });
  }
  function open(i, { from = true, full = false, by = null } = {}) {
    if (state === "closing") finishClose(true);
    if (state !== "shut") return;
    origin = by || cardOf(i);
    if (page)
      page.style.transformOrigin =
        "50% " + (innerHeight / 2 - page.getBoundingClientRect().top) + "px";
    state = "open";
    show.showModal();
    show.scrollTop = sheet.scrollTop = 0;
    build(i);
    D.set(phone ? H : 0);
    O.set(0);
    T.set(0);
    F.set(0);
    if (from && tileOf(i)) startFly(i);
    else fly.hidden = true;
    draw();
    D.go(full ? 0 : dPeek, 0);
    O.go(1, 0);
    later(() => T.go(1, 0), calm ? 0 : 130);
    F.go(1, 0, landFly);
    scroller.tabIndex = -1;
    scroller.focus({ preventScroll: true });
  }
  function close(v = 0) {
    if (state !== "open") return;
    zoom.hidden = true;
    state = "closing";
    if (
      origin === cardOf(cur) &&
      tileOf(cur) &&
      scroller.scrollTop < Hs * 0.12 &&
      !side
    ) {
      startFly(cur);
      F.v = 1;
      F.go(0, 0);
    }
    T.go(0, 0);
    if (phone) D.go(H + 30, Math.max(v, 0), () => finishClose());
    else O.go(0, 0, () => finishClose());
  }
  const tilesBack = () =>
    page
      ?.querySelectorAll(".pf-tile img[style*=opacity]")
      .forEach((img) => (img.style.opacity = ""));
  function finishClose(now) {
    if (state !== "closing") return;
    if (!now && F.on && F.v > 0.03) {
      D.done = O.done = null;
      F.done = () => finishClose();
      return;
    }
    state = "shut";
    onDismiss();
  }

  /* ---------- step to another project: only by its buttons, the arrow keys or a deliberate sideways swipe on the lead ---------- */
  function neighbour(dir) {
    if (side && side.dir === dir) return;
    over.textContent = "";
    side = new Stage((cur + dir + projects.length) % projects.length);
    side.dir = dir;
    over.append(side.el);
    side.measure();
  }
  function adopt(st) {
    // the arriving stage becomes the project, without a redraw
    const i = st.i;
    fly.hidden = true;
    F.set(1);
    tilesBack();
    projects[cur] = sequence[cur];
    build(i, st);
    onProject(projects[i].slug);
    draw();
  }
  function step(dir, v = 0) {
    if (projects.length < 2) return;
    neighbour(dir);
    const st = side;
    X.go(-dir * W, v, () => adopt(st));
  }
  function hop(dir) {
    // from the end panel: the next lead slides in over it
    if (side) return;
    neighbour(dir);
    const st = side;
    X.set(0);
    X.go(-dir * W, 0, () => adopt(st));
  }
  function travel(k) {
    coast = 0;
    Y.v = scroller.scrollTop;
    Y.go(Math.min(clamp(k, 0, secs.length) * Hs, farthest()), 0);
  }

  /* ---------- the finger ---------- */
  const g = { on: false, mode: "", moved: false };
  let quiet = 0; // swallow the click that ends a drag
  /* Times come from the touch itself, so a busy phone still reads a flick as a flick. */
  function grab(x, y, mouse, at, turnOnly) {
    if (state !== "open" || (side && X.on)) return false;
    g.on = true;
    g.mode = "";
    g.moved = false;
    g.mouse = mouse;
    g.turnOnly = turnOnly;
    g.x = x;
    g.y = y;
    g.trail = [[at, x, y]];
    g.d = D.v;
    g.top = scroller.scrollTop;
    g.caught = !turnOnly && (D.on || !!coast);
    if (D.on) D.set(D.v);
    coast = 0;
    Y.on = false;
    return true;
  }
  function drag(x, y, now) {
    // returns true when the drawer owns this move
    if (!g.on) return false;
    const dx = x - g.x,
      dy = y - g.y,
      ax = Math.abs(dx),
      ay = Math.abs(dy);
    g.trail.push([now, x, y]);
    while (g.trail.length > 2 && now - g.trail[0][0] > 90) g.trail.shift();
    if (!g.mode) {
      if (ax + ay < 6) return D.v > 0;
      const top = scroller.scrollTop,
        s = secs[active],
        turning = s.spin && Math.abs(top - s.at) < Hs * 0.3;
      if (turning && ax > ay * 1.15) {
        g.mode = "turn";
        g.spin = s.spin;
        g.spin.held = s.seen = true;
        g.v0 = g.spin.v;
        g.spin.set(g.v0);
      } else if (g.turnOnly) g.mode = "none";
      else if (projects.length > 1 && ax > ay * 1.8 && top < 6)
        g.mode = "side"; // clearly sideways, or it does not count
      else if (D.v > 0.5 || (top <= 0 && dy > 0)) g.mode = "sheet";
      else g.mode = g.mouse ? "sheet" : "native";
      g.moved = true;
      g.x = x;
      g.y = y; // count from here, so nothing jumps
      if (g.mode === "sheet" && !fly.hidden) {
        F.set(1);
        landFly();
      }
      return g.mode !== "native" && g.mode !== "none";
    }
    if (g.mode === "sheet") {
      const want = g.d + (y - g.y) - g.top; // one line of travel: scroll above, drawer below
      if (want < 0) {
        D.set(0);
        scroller.scrollTop = -want;
      } else {
        D.set(want);
        if (scroller.scrollTop) scroller.scrollTop = 0;
      }
    } else if (g.mode === "side") {
      const v = x - g.x;
      if (v) neighbour(v < 0 ? 1 : -1);
      X.set(clamp(v, -W, W));
    } else if (g.mode === "turn") {
      const s = g.spin.sec,
        v =
          g.v0 +
          (x - g.x) / (s.kind === "tee" ? Math.min(W, 620) * 0.8 : s.wipe.w);
      g.spin.set(s.kind === "tee" ? v : clamp(v));
    } else return false;
    wake();
    return true;
  }
  function drop(e) {
    if (!g.on) return;
    g.on = false;
    if (g.moved && g.mode !== "native") quiet = performance.now();
    const [t0, x0, y0] = g.trail[0],
      [t1, x1, y1] = g.trail[g.trail.length - 1],
      dt = Math.max(8, t1 - t0) / 1000;
    const idle = e.timeStamp - t1 > 70,
      vx = idle ? 0 : (x1 - x0) / dt,
      vy = idle ? 0 : (y1 - y0) / dt;
    if (g.mode === "sheet") {
      if (D.v <= 0) {
        D.set(0);
        if (scroller.scrollTop > 0) {
          coast = clamp(-vy, -4200, 4200);
          wake();
        }
      } else settle(Math.abs(vy) > Math.abs(vx) ? vy : 0); // a slanted, mostly sideways flick must not throw it shut
    } else if (g.mode === "side" && side) {
      const go =
        Math.abs(X.v + vx * 0.18) > W * 0.4 && Math.sign(X.v) === -side.dir;
      if (go) step(side.dir, vx);
      else
        X.go(0, vx, () => {
          over.textContent = "";
          side = null;
          wake();
        });
    } else if (g.mode === "turn") {
      const s = g.spin.sec,
        v = vx / (Math.min(W, 620) * 0.8);
      if (s.kind === "tee")
        g.spin.go(
          clamp(
            Math.round(g.spin.v + v * 0.16),
            Math.floor(g.v0) - 1,
            Math.ceil(g.v0) + 1,
          ),
          clamp(v, -9, 9),
        );
      else if (Math.abs(v) > 1.2) g.spin.go(v > 0 ? 1 : 0, v); // a flick finishes it, otherwise the line stays where you left it
    } else if (!g.mode && g.caught) settle(0);
  }
  /* Land where the throw is heading, not where the finger let go. */
  function settle(v) {
    if (D.v <= 0 && !D.on) return;
    const aim = D.v + v * 0.17;
    let to = [0, dPeek, H].reduce((a, b) =>
      Math.abs(b - aim) < Math.abs(a - aim) ? b : a,
    );
    if (v > 280 && D.v > dPeek + 6) to = H; // a relaxed thumb flick is about 450; a pause before letting go is 0
    if (v < -280 && D.v < dPeek + 6) to = 0;
    if (to > 0) scroller.scrollTop = 0;
    if (to === H) close(v);
    else D.go(to, v);
  }
  const ours = (t) => !t.closest(".foot,.zoom,.close,.steps,.turn,.hop");
  /* Two fingers on a piece open the closer look right there, already under those fingers. */
  let pinch = null;
  const spread = (t) => ({
    d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY),
    x: (t[0].clientX + t[1].clientX) / 2,
    y: (t[0].clientY + t[1].clientY) / 2,
  });
  listen(
    sheet,
    "touchstart",
    (e) => {
      if (
        e.touches.length === 2 &&
        state === "open" &&
        phone &&
        D.v < 1 &&
        !side &&
        zoom.hidden &&
        g.mode !== "sheet"
      ) {
        g.on = false;
        pinch = { ...spread(e.touches), on: false };
        return;
      }
      if (e.touches.length === 1 && phone && ours(e.target))
        grab(e.touches[0].clientX, e.touches[0].clientY, false, e.timeStamp);
      else g.on = false;
    },
    { passive: true },
  );
  listen(
    sheet,
    "touchmove",
    (e) => {
      if (pinch) {
        if (e.cancelable) e.preventDefault();
        if (e.touches.length < 2) return;
        const s = spread(e.touches);
        if (!pinch.on) {
          if (s.d - pinch.d < 10) return;
          const shot = view(document.elementFromPoint(pinch.x, pinch.y));
          pinch.on = true;
          openZoom(shot, true);
        }
        z.x += s.x - pinch.x;
        z.y += s.y - pinch.y;
        zAt(s.x, s.y, (z.k * s.d) / (pinch.d || 1));
        zPut();
        Object.assign(pinch, s);
        return;
      }
      if (
        e.touches.length === 1 &&
        drag(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp) &&
        e.cancelable
      )
        e.preventDefault();
    },
    { passive: false },
  );
  const lift = (e) => {
    if (pinch) {
      if (e.touches.length < 2) {
        if (pinch.on) {
          zBound(260);
          quiet = performance.now();
        }
        pinch = null;
      }
      return;
    }
    drop(e);
  };
  listen(sheet, "touchend", lift);
  listen(sheet, "touchcancel", lift);
  listen(sheet, "pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !ours(e.target)) return;
    if (phone) grab(e.clientX, e.clientY, true, e.timeStamp);
    else if (secs[active] && secs[active].spin)
      grab(e.clientX, e.clientY, true, e.timeStamp, true);
  });
  listen(window, "pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (g.on && g.mouse) drag(e.clientX, e.clientY, e.timeStamp);
    if (!phone && state === "open") {
      aimX = (e.clientX / innerWidth) * 2 - 1;
      aimY = (e.clientY / innerHeight) * 2 - 1;
      wake();
    }
  });
  listen(window, "pointerup", (e) => {
    if (e.pointerType === "mouse" && g.mouse) drop(e);
  });
  listen(
    scroller,
    "wheel",
    (e) => {
      Y.on = false;
      coast = 0;
      if (phone && D.v > 0.5) {
        e.preventDefault();
        if (e.deltaY > 0 && D.to !== 0) D.go(0);
      }
    },
    { passive: false },
  );
  listen(
    scroller,
    "scroll",
    () => {
      stirred = performance.now();
      wake();
    },
    { passive: true },
  );

  /* thumbnails: slide along them to flip through the pieces */
  let scrub = -1;
  function pick(x) {
    let best = 0,
      gap = 1e9;
    [...dock.children].forEach((b, i) => {
      const r = b.getBoundingClientRect(),
        v = Math.abs(x - r.left - r.width / 2);
      if (v < gap) {
        gap = v;
        best = i;
      }
    });
    if (best === scrub) return;
    scrub = best;
    coast = 0;
    Y.on = false;
    scroller.scrollTop = best * Hs;
    if (navigator.vibrate && phone) navigator.vibrate(6);
    wake();
  }
  listen(dock, "pointerdown", (e) => {
    if (!phone) return;
    scrub = -1;
    dock.setPointerCapture(e.pointerId);
    pick(e.clientX);
  });
  listen(dock, "pointermove", (e) => {
    if (phone && dock.hasPointerCapture(e.pointerId)) pick(e.clientX);
  });

  /* ---------- taps ---------- */
  /* Chrome drops the click of a tap that follows a flick, even after the scroll has stopped. The tap itself still
   arrives, so if no click comes with it, stand in for it. A tap that only stops a moving scroll stays just that. */
  const press = { t: null, x: 0, y: 0, timer: 0, at: -1e4 };
  listen(
    show,
    "pointerdown",
    (e) => {
      const b =
        e.target.closest("button,a") ||
        (performance.now() - stirred > 250 && e.target.closest(".art,.pc img"));
      Object.assign(press, {
        t: (e.pointerType !== "mouse" && e.isPrimary && b) || null,
        x: e.clientX,
        y: e.clientY,
      });
    },
    true,
  );
  listen(
    show,
    "pointerup",
    (e) => {
      const t = press.t;
      press.t = null;
      if (t && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) {
        cancelLater(press.timer);
        press.timer = later(() => {
          press.at = performance.now();
          if (t.isConnected) t.click();
        }, 90);
      }
    },
    true,
  );
  listen(
    show,
    "click",
    (e) => {
      if (!e.isTrusted) return;
      cancelLater(press.timer);
      if (performance.now() - press.at < 500) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  let veilAt = null; // read from the pointer: Chrome drops the click of a tap that follows a quick swipe
  listen(veil, "pointerdown", (e) => {
    veilAt = [e.clientX, e.clientY];
  });
  listen(veil, "pointerup", (e) => {
    if (veilAt && Math.hypot(e.clientX - veilAt[0], e.clientY - veilAt[1]) < 12)
      close();
    veilAt = null;
  });
  listen(show, "cancel", (e) => {
    e.preventDefault();
    if (zoom.hidden) close();
    else closeZoom();
  });
  listen($(".bar .close", show), "click", () => close());
  show.querySelectorAll("[data-step]").forEach((b) =>
    listen(b, "click", () => {
      if (!side) step(+b.dataset.step);
    }),
  );
  listen(
    sheet,
    "click",
    (e) => {
      if (performance.now() - quiet < 80) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  listen(sheet, "click", (e) => {
    if (!ours(e.target) || e.target.closest("a")) return;
    if (phone && D.v > 4) return D.go(0);
    if (e.target.closest(".art,.pc img")) openZoom(view(e.target));
  });
  listen(closer, "click", () => openZoom(view()));
  listen(window, "keydown", (e) => {
    if (state !== "open" || !zoom.hidden) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowLeft") {
      e.preventDefault();
      if (!side) {
        if (phone) D.go(0);
        step(k === "ArrowRight" ? 1 : -1);
      }
    } else if (
      k === "ArrowDown" ||
      k === "PageDown" ||
      (k === " " && e.target === scroller)
    ) {
      e.preventDefault();
      if (D.v > 1) D.go(0);
      else travel(Math.floor(scroller.scrollTop / Hs + 0.02) + 1);
    } else if (k === "ArrowUp" || k === "PageUp") {
      e.preventDefault();
      travel(Math.ceil(scroller.scrollTop / Hs - 0.02) - 1);
    }
  });

  /* ---------- closer look: opened by the button, a tap or a pinch. Pinch, double-tap, drag, wheel, or pick a detail ---------- */
  const z = { k: 1, x: 0, y: 0, pts: new Map(), tap: 0 };
  /* What is on screen: the piece under the finger, or the main one. */
  function view(target) {
    const s = (target && secs.find(sec => sec.kind === "chapter" && sec.el.contains(target))) || secs[active],
      b = sheet.getBoundingClientRect();
    if (s.kind === "hero")
      return {
        m: stage.m,
        x: b.left + stage.rect.x,
        y: b.top + stage.rect.y,
        k: stage.rect.k * stage.m.w,
        room: stage.p.lead.room,
        spots: stage.p.dive,
      };
    const h =
        (target &&
          target.closest &&
          s.hosts.find((o) => o.box.contains(target))) ||
        s.hosts[0],
      img = h.imgs[s.spin ? shown(s) : 0] || h.imgs[0],
      r = img.getBoundingClientRect();
    // Match the visible drawing inside an object-fit: contain comparison panel.
    const fit = s.kind === "chapter" && fitIn(img.m, {
      x: r.left, y: r.top, w: r.width, h: r.height,
    });
    return {
      trigger: fit ? h.box : undefined,
      m: img.m,
      x: fit ? fit.x : r.left,
      y: fit ? fit.y : r.top,
      k: fit ? fit.k * img.m.w : r.width,
      room: h.o.room || ["#000000", "#000000"],
      spots: [],
    };
  }
  const zPut = (ms = 0, ease = ".2,.8,.2,1") => {
    zoomImg.style.transition =
      ms && !calm ? `transform ${ms}ms cubic-bezier(${ease})` : "none";
    zoomImg.style.transform = `translate3d(${z.x}px,${z.y}px,0) scale(${z.k / z.base})`;
  };
  function say(text, hold) {
    cancelLater(z.hush);
    if (text) tag.textContent = text;
    tag.classList.toggle("on", !!text);
    if (hold) z.hush = later(() => tag.classList.remove("on"), hold);
  }
  function openZoom(v, held) {
    const { m } = v,
      vw = show.clientWidth,
      has = v.spots.length > 0,
      low = has ? (phone ? 104 : H < 520 ? 76 : 112) : 0,
      ratio = m.h / m.w;
    sheet.inert = true;
    zoomImg.alt =
      v.m.alt || secs[active].el.getAttribute("aria-label") || stage.p.title;
    zoom.hidden = false;
    zoom.style.opacity = 1;
    paint(zoom, v.room);
    zoom.classList.toggle("has", has);
    z.leaving = false;
    const f = fitIn(m, {
      x: vw * 0.03,
      y: phone ? 62 : H * 0.03,
      w: vw * 0.94,
      h: H - low - (phone ? 62 + (has ? 60 : 24) : H * 0.06),
    });
    Object.assign(z, {
      m,
      ratio,
      from: v,
      spots: v.spots,
      room: H - low,
      fit: { k: f.k * m.w, x: f.x, y: f.y },
    });
    z.base = z.fit.k * 1.5;
    z.pts.clear();
    zoomImg.src = m.src;
    zoomImg.style.width = z.base + "px";
    zoomImg.style.height = z.base * ratio + "px";
    Object.assign(z, { k: v.k, x: v.x, y: v.y });
    zPut();
    zoomImg.getBoundingClientRect();
    if (!held) {
      Object.assign(z, z.fit);
      zPut(440);
    }
    lenses.textContent = "";
    if (has)
      [null, ...v.spots].forEach((s, n) => {
        const b = paint(el("button"), v.room),
          size = phone ? 62 : H < 520 ? 52 : 76,
          across = s ? size / s[2] : Math.min(size * 0.8, (size * 0.8) / ratio);
        b.type = "button";
        b.setAttribute(
          "aria-label",
          s ? s[3] || "Close-up " + n : "Whole piece",
        );
        b.style.backgroundImage = `url("${m.small}")`;
        b.style.backgroundSize = `${across}px ${across * ratio}px`;
        b.style.backgroundPosition = s
          ? `${size / 2 - s[0] * across}px ${size / 2 - s[1] * across * ratio}px`
          : "center";
        b.addEventListener("click", () => look(n - 1));
        lenses.append(b);
      });
    mark(held ? -2 : -1);
    say(
      fine && !phone
        ? "Click or scroll to zoom in"
        : "Pinch or double-tap to zoom in",
      2400,
    );
    if (m.full !== m.src) {
      const big = new Image();
      big.src = m.full;
      big.decode().then(
        () => {
          if (!zoom.hidden && z.m === m) zoomImg.src = m.full;
        },
        () => {},
      );
    }
    $(".close", zoom).focus({ preventScroll: true });
  }
  function mark(n) {
    z.at = n;
    [...lenses.children].forEach((b, i) =>
      b.setAttribute("aria-pressed", i === n + 1),
    );
  }
  /* Fly to a detail. Picking the same one again goes back to the whole piece. */
  function look(n) {
    const s = n === z.at ? null : z.spots[n];
    mark(s ? n : -1);
    if (s) {
      const vw = show.clientWidth;
      z.k = Math.min(vw, z.room * (phone ? 1 : 1.15)) / s[2];
      z.x = vw / 2 - s[0] * z.k;
      z.y = z.room / 2 - s[1] * z.k * z.ratio;
    } else Object.assign(z, z.fit);
    zPut(720, ".45,.05,.1,1");
    say(s && s[3]);
  }
  function closeZoom() {
    if (zoom.hidden || z.leaving) return;
    z.leaving = true;
    say("");
    Object.assign(z, { k: z.from.k, x: z.from.x, y: z.from.y });
    zPut(300);
    zoom.style.transition = "opacity .16s .16s";
    zoom.style.opacity = 0;
    later(
      () => {
        if (z.leaving) {
          zoom.hidden = true;
          sheet.inert = false;
        }
        zoom.style.transition = "";
        z.leaving = false;
        if (state === "open") (z.from.trigger || scroller).focus({ preventScroll: true });
      },
      calm ? 0 : 320,
    );
  }
  function zAt(px, py, k) {
    k = clamp(k, z.fit.k * 0.6, z.fit.k * 7);
    z.x = px - ((px - z.x) * k) / z.k;
    z.y = py - ((py - z.y) * k) / z.k;
    z.k = k;
    if (z.at !== -2 && k > z.fit.k * 1.05) {
      mark(-2);
      say("");
    }
  }
  /* Keep the drawing on screen after a throw or a pinch. */
  function zBound(ms) {
    if (z.k <= z.fit.k * 1.02) {
      Object.assign(z, z.fit);
      mark(-1);
    } else {
      const vw = show.clientWidth,
        [a, b, c, e] = z.m.box,
        kh = z.k * z.ratio,
        w = (c - a) * z.k,
        h = (e - b) * kh;
      z.x =
        w < vw ? (vw - w) / 2 - a * z.k : clamp(z.x, vw - c * z.k, -a * z.k);
      z.y = h < H ? (H - h) / 2 - b * kh : clamp(z.y, H - e * kh, -b * kh);
    }
    zPut(ms);
  }
  listen(zoom, "pointerdown", (e) => {
    if (e.target.closest("button")) return;
    zoom.setPointerCapture(e.pointerId);
    z.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    z.sx = e.clientX;
    z.sy = e.clientY;
    z.multi = z.pts.size > 1;
  });
  listen(zoom, "pointermove", (e) => {
    const p = z.pts.get(e.pointerId);
    if (!p) return;
    const all = [...z.pts.values()];
    if (all.length === 2) {
      const o = all.find((q) => q !== p),
        was = Math.hypot(p.x - o.x, p.y - o.y),
        is = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      z.x += (e.clientX - p.x) / 2;
      z.y += (e.clientY - p.y) / 2;
      zAt(
        (e.clientX + o.x) / 2,
        (e.clientY + o.y) / 2,
        (z.k * is) / (was || 1),
      );
    } else {
      z.y += e.clientY - p.y;
      if (z.k > z.fit.k * 1.02) z.x += e.clientX - p.x;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    zPut();
  });
  function zUp(e) {
    if (!z.pts.delete(e.pointerId) || z.pts.size) return;
    const dy = e.clientY - z.sy,
      still = Math.hypot(e.clientX - z.sx, dy) < 8;
    if (!z.multi && still) {
      if (performance.now() - z.tap < 320 || e.pointerType === "mouse") {
        z.tap = 0;
        if (z.k > z.fit.k * 1.3) {
          Object.assign(z, z.fit);
          say("");
        } else zAt(e.clientX, e.clientY, z.fit.k * 2.6);
        return zBound(340);
      }
      z.tap = performance.now();
      return;
    }
    if (!z.multi && z.k <= z.fit.k * 1.02 && Math.abs(dy) > 90)
      return closeZoom();
    zBound(260);
  }
  listen(zoom, "pointerup", zUp);
  listen(zoom, "pointercancel", zUp);
  listen(
    zoom,
    "wheel",
    (e) => {
      e.preventDefault();
      zAt(e.clientX, e.clientY, z.k * Math.exp(-e.deltaY * 0.0016));
      zPut();
      cancelLater(z.w);
      z.w = later(() => zBound(220), 160);
    },
    { passive: false },
  );
  listen($(".close", zoom), "click", closeZoom);

  listen(window, "resize", () => {
    if (state === "shut") return;
    const was = phone,
      at = scroller.scrollTop / (Hs || 1);
    zoom.hidden = true;
    sheet.inert = false;
    measure();
    if (was !== phone) {
      fly.hidden = true;
      D.set(0);
      O.set(1);
      T.set(1);
    } else if (phone && D.to > 0 && D.to < H - 60) D.set(dPeek);
    scroller.scrollTop = at * Hs;
    wake();
  });

  const initial = projects.findIndex((project) => project.slug === initialSlug);
  const opener = document.querySelector("[data-showcase-origin]");
  open(Math.max(0, initial), {
    by: opener,
    from: Boolean(opener?.dataset.brand),
    full: opener?.dataset.showcaseOrigin === "keyboard",
  });
  return () => {
    scope.abort();
    state = "shut";
    cancelAnimationFrame(raf);
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
    chores = [];
    release();
    tilesBack();
    if (page) {
      page.style.removeProperty("transform");
      page.style.removeProperty("transform-origin");
    }
    show.close();
    sheet.inert = false;
    zoom.hidden = fly.hidden = true;
    story.replaceChildren();
    over.replaceChildren();
    dock.replaceChildren();
    lenses.replaceChildren();
    if (origin?.isConnected) origin.focus({ preventScroll: true });
  };
}
