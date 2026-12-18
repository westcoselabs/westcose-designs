// Studio I shares the deck artwork and cylinder geometry with Game Artwork D.
(() => {
  const section = document.querySelector("#never");
  const scene = section.querySelector(".nn-scene");
  const stage = section.querySelector(".nn-stage");
  const wheel = stage.querySelector(".nn-wheel");
  const decks = Array.from(wheel.children);
  const inspect = section.querySelector(".nn-inspect");
  const count = inspect.querySelector(".nn-count");
  const title = inspect.querySelector("strong");
  const viewer = section.querySelector("dialog");
  const original = viewer.querySelector("img");
  const caption = viewer.querySelector("strong");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const total = decks.length;
  const step = 360 / total;
  const wrap = n => (n % total + total) % total;
  const pad = n => String(n).padStart(2, "0");
  let radius, travel, drag, frame, settle;
  let position = 0, target = 0, current = -1, progress = 0, scrollAngle = 0;

  function showOriginal() {
    original.src = decks[current].href;
    original.alt = title.textContent + " skateboard artwork";
    caption.textContent = title.textContent;
  }

  function draw() {
    wheel.style.transform = `translateZ(${-radius}px) rotateY(${-position * step}deg)`;
    const front = wrap(Math.round(position));
    decks.forEach((deck, i) => {
      const face = Math.cos((i - position) * step * Math.PI / 180);
      const light = face > 0 ? .3 + .7 * face ** 1.6 : .3 + .12 * face;
      deck.style.setProperty("--light", light.toFixed(2));
      deck.inert = face < .3;
      if (current !== front) {
        if (i === front) deck.setAttribute("aria-current", "true");
        else deck.removeAttribute("aria-current");
      }
    });
    if (front === current) return;
    current = front;
    title.textContent = decks[current].firstElementChild.alt;
    count.textContent = pad(current + 1) + " / " + pad(total);
    if (viewer.open) showOriginal();
  }

  function animate() {
    frame = 0;
    const delta = target - position;
    if (Math.abs(delta) < .002 || !motion.matches || drag?.moved || viewer.open) {
      position = target;
    } else {
      position += delta * .18;
      frame = requestAnimationFrame(animate);
    }
    draw();
  }

  function turn(to) {
    target = to;
    if (!frame) animate();
  }

  function select(index) {
    clearTimeout(settle);
    scrollAngle = Math.round(index);
    turn(scrollAngle);
  }

  function scrollProgress() {
    if (!travel) return 0;
    const top = section.getBoundingClientRect().top;
    return Math.min(1, Math.max(0, -top / travel)) * (total - 1);
  }

  // Keep fractional scroll distance when snapping to a deck. Even very small
  // wheel ticks add up, and dragging never has to move the page.
  function scrollRack() {
    const next = scrollProgress();
    const change = next - progress;
    progress = next;
    if (!change || drag?.moved || viewer.open) return;
    clearTimeout(settle);
    scrollAngle += change;
    turn(scrollAngle);
    settle = setTimeout(() => turn(Math.round(scrollAngle)), 160);
  }

  function layout() {
    const interactive = motion.matches && !document.body.classList.contains("plain");
    section.classList.toggle("pinned", interactive);
    if (scene.offsetHeight > innerHeight + 1) section.classList.remove("pinned");
    travel = section.classList.contains("pinned") ? section.clientHeight - scene.offsetHeight : 0;
    progress = scrollProgress();
    radius = Math.round(decks[0].offsetHeight * .42 * total / (2 * Math.PI));
    decks.forEach((deck, i) => {
      deck.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
    });
    draw();
  }

  function openDeck() {
    select(position);
    showOriginal();
    viewer.showModal();
  }

  inspect.onclick = openDeck;
  viewer.querySelector(".nn-close").onclick = () => viewer.close();
  viewer.onclick = e => {
    if (e.target === viewer || e.target === original) viewer.close();
  };
  section.querySelectorAll("[data-step]").forEach(button => {
    button.onclick = () => select(target + Number(button.dataset.step));
  });
  section.onkeydown = e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    select(target + (e.key === "ArrowRight" ? 1 : -1));
  };

  let suppressClick = false;
  stage.ondragstart = e => e.preventDefault();
  stage.onpointerdown = e => {
    if (e.button || !e.isPrimary) return;
    suppressClick = false;
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, start:position, per:decks[0].offsetWidth * 1.4};
  };
  stage.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
      clearTimeout(settle);
      drag.moved = suppressClick = true;
    }
    turn(drag.start - dx / drag.per);
  };
  function endDrag(e) {
    if (drag?.id !== e.pointerId) return;
    const moved = drag.moved;
    drag = null;
    stage.classList.remove("is-dragging");
    if (moved) select(position);
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  decks.forEach((deck, i) => {
    deck.tabIndex = -1; // The controls provide keyboard access to every deck.
    deck.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (suppressClick && e.detail) return;
      inspect.focus({preventScroll:true});
      if (i === current) openDeck();
      else select(position + wrap(i - position + total / 2) - total / 2);
    };
  });

  section.classList.add("ready");
  section.style.setProperty("--travel", (total - 1) * 25 + "svh");
  section.querySelector(".nn-controls").hidden = false;
  layout();
  document.fonts.ready.then(layout);
  addEventListener("resize", layout);
  addEventListener("scroll", scrollRack, {passive:true});
  motion.addEventListener("change", layout);
  new MutationObserver(layout).observe(document.body, {attributes:true, attributeFilter:["class"]});
})();
