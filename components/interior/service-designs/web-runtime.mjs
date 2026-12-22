// Keep the project index and build sequence available independently of WebGL.
function mountProjectIndex(root, signal) {
  const list = root.querySelector(".index ol");
  const peek = root.querySelector(".peek");
  const images = [...peek.querySelectorAll("img")];
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current,
    face = 0,
    frame = 0,
    x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;

  function glide() {
    const speed = reduced.matches ? 1 : 0.16;
    const dx = targetX - x;
    x += dx * speed;
    y += (targetY - y) * speed;
    const angle = reduced.matches ? 0 : Math.max(-7, Math.min(7, dx * 0.05));
    peek.style.transform = `translate(${x}px, ${y}px) perspective(900px) rotateY(${angle}deg)`;
    frame =
      Math.abs(dx) + Math.abs(targetY - y) > 0.5
        ? requestAnimationFrame(glide)
        : 0;
  }

  function hide() {
    peek.classList.remove("on");
    cancelAnimationFrame(frame);
    frame = 0;
    current = undefined;
  }
  list.addEventListener(
    "pointermove",
    (event) => {
      const row = event.target.closest("a");
      if (
        !fine.matches ||
        event.pointerType !== "mouse" ||
        !row?.querySelector("img")
      )
        return hide();
      const bounds = list.getBoundingClientRect();
      const name = document.createRange();
      name.selectNodeContents(row.querySelector("b"));
      targetX = Math.min(
        bounds.width - peek.offsetWidth,
        Math.max(
          event.clientX - bounds.left + 34,
          name.getBoundingClientRect().right - bounds.left + 44,
        ),
      );
      targetY = event.clientY - bounds.top - peek.offsetHeight / 2;
      if (row !== current) {
        if (!current) {
          x = targetX;
          y = targetY;
        }
        face = 1 - face;
        images[face].src = row.querySelector("img").src;
        images[face].classList.add("on");
        images[1 - face].classList.remove("on");
        peek.classList.add("on");
        current = row;
      }
      if (!frame) frame = requestAnimationFrame(glide);
    },
    { signal },
  );
  list.addEventListener("pointerleave", hide, { signal });
  signal.addEventListener("abort", hide, { once: true });
}

export function mountDesign(root) {
  const controller = new AbortController();
  const { signal } = controller;
  mountProjectIndex(root, signal);
  const steps = root.querySelector(".steps");
  const build = steps.querySelector(".build");
  const items = [...steps.querySelectorAll("li")];
  function updateStep() {
    const threshold = innerHeight * (innerWidth > 820 ? 0.52 : 0.72);
    const active = Math.max(
      0,
      items.findLastIndex(
        (item) => item.getBoundingClientRect().top < threshold,
      ),
    );
    if (build.dataset.step === String(active)) return;
    build.dataset.step = String(active);
    items.forEach((item, i) => item.classList.toggle("on", i === active));
  }
  steps.classList.add("is-active");
  updateStep();
  window.addEventListener("scroll", updateStep, { passive: true, signal });
  window.addEventListener("resize", updateStep, { signal });

  const show = root.querySelector(".show");
  const fallback = show.firstElementChild.cloneNode(true);
  const still = matchMedia(
    "(prefers-reduced-motion: reduce), (forced-colors: active)",
  );
  const compact = matchMedia("(max-width: 820px), (max-aspect-ratio: 1/1)");
  let dispose,
    generation = 0;
  function restore() {
    if (!dispose) return;
    dispose();
    dispose = undefined;
    show.classList.remove("live", "ready");
    show.style.removeProperty("height");
    // A fresh canvas can acquire a context after the old one has been released.
    // Restore native anchors, captions and focusability along with the poster.
    show.replaceChildren(fallback.cloneNode(true));
  }
  async function enhance() {
    const token = ++generation;
    restore();
    if (still.matches) return;
    try {
      const { mountGlass } = await import("./web-glass-showcase.mjs");
      // Let the browser paint the first screen before compiling the glass shaders.
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (signal.aborted || token !== generation) return;
      dispose = mountGlass(show, compact.matches, restore);
    } catch {
      restore();
    }
  }
  still.addEventListener("change", enhance, { signal });
  compact.addEventListener("change", enhance, { signal });
  enhance();
  return () => {
    controller.abort();
    restore();
  };
}
