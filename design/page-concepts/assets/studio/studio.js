// Same biography and navigation, two distinct scroll compositions.
(() => {
  const $ = (s, parent = document) => parent.querySelector(s);
  const all = (s, parent = document) => [...parent.querySelectorAll(s)];
  const row = document.body.classList.contains("row");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const desktop = matchMedia("(min-width: 821px)");
  const canMove = () => motion.matches && !document.body.classList.contains("plain");
  const press = (el, yes) => el.setAttribute("aria-pressed", String(yes));
  const on = el => el.getAttribute("aria-pressed") === "true";
  const toggle = el => {
    const active = !on(el);
    press(el, active);
    return active;
  };
  const clamp = x => Math.max(0, Math.min(x, 1));
  const ease = x => x * x * (3 - 2 * x);
  const bar = $(".bar"), menu = $("#menu"), burger = $(".hamb"), drop = $(".dropdown");
  const palette = $("#backgrounds"), wallButton = $(".wall-control");
  const mobileMenu = show => {
    menu.classList.toggle("show", show);
    burger.setAttribute("aria-expanded", String(show));
    if (!show) drop.open = false;
  };
  const wallpaperMenu = show => {
    if (!palette) return;
    wallButton.setAttribute("aria-expanded", String(show));
    palette.hidden = !show;
  };
  burger.onclick = () => mobileMenu(!menu.classList.contains("show"));
  function dismiss(e) {
    if (!e.target.closest(".bar") || e.target.closest(".bar a")) mobileMenu(false);
    if (!e.target.closest(".dock")) wallpaperMenu(false);
  }
  document.addEventListener("click", dismiss);
  document.addEventListener("focusin", e => {
    if (!bar.contains(e.target)) mobileMenu(false);
    if (!e.target.closest(".dock")) wallpaperMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (drop.open) {
      drop.open = false;
      $("summary", drop).focus();
    } else if (menu.classList.contains("show")) {
      mobileMenu(false);
      burger.focus();
    } else if (palette && !palette.hidden) {
      wallpaperMenu(false);
      wallButton.focus();
    } else if (row && $(".studios").hasAttribute("data-selected")) {
      const door = $(".directory [aria-pressed=true]");
      selectRoom(null);
      door?.focus();
    }
  });

  const studios = $(".studios"), rooms = all(".room"), doors = all("[data-door]");
  const wide = $("[data-wide]");
  function selectRoom(id, animate = true) {
    if (id === null) delete studios.dataset.selected;
    else studios.dataset.selected = id;
    rooms.forEach((room, i) => {
      room.hidden = id !== i;
      if (animate && !room.hidden && canMove()) room.animate(
        [{transform:"translateY(12px)"},{transform:"none"}],
        {duration:370,easing:"cubic-bezier(.19,1,.22,1)"}
      );
    });
    doors.forEach(b => press(b, id === Number(b.dataset.door)));
    if (wide) {
      wide.hidden = id === null;
      // Keep the chosen storefront centered while preserving the adjacent shop fronts.
      studios.style.setProperty("--focus", (id === null ? 50 : [0,50,100][id]) + "%");
      studios.style.setProperty("--mobile-focus", (id === null ? 0 : [-3,0,3][id]) + "%");
    }
  }
  selectRoom(row ? null : 0, false);
  doors.forEach(b => b.onclick = () => {
    const id = row && on(b) ? null : Number(b.dataset.door);
    selectRoom(id);
    if (row && id !== null) {
      const room = rooms[id].getBoundingClientRect();
      if (room.bottom > innerHeight - 18) {
        const y = desktop.matches ? room.bottom - innerHeight + 30 : room.top - Math.min(innerHeight * .5, 430);
        window.scrollBy({top:Math.max(y,0),behavior:canMove()?"smooth":"instant"});
      }
    }
  });
  if (wide) wide.onclick = () => {
    const prev = $(".pin[aria-pressed=true]");
    selectRoom(null);
    prev?.focus({preventScroll:true});
  };

  const stages = [
    "I started by designing brand marks and marketing materials.",
    "I moved into building the websites those pieces sent people to.",
    "Now I oversee the artwork, the websites and the software we develop."
  ];
  const tabs = all("[data-stage]");
  tabs.forEach((b, i) => b.onclick = () => {
    tabs.forEach(t => press(t, t === b));
    $(".note span").textContent = stages[i];
    $(".note use").setAttribute("href", "#i-" + ["PenNib","Code","Stack"][i]);
  });
  const roles = all(".role");
  function expandHistory() {
    const before = roles.map(r => r.open);
    roles.forEach(r => r.open = true);
    return () => roles.forEach((r, i) => r.open = before[i]);
  }
  let restorePrint, restoreText;
  addEventListener("beforeprint", () => { restorePrint ??= expandHistory(); });
  addEventListener("afterprint", () => { restorePrint?.(); restorePrint = null; });
  all("[data-print]").forEach(b => b.onclick = () => print());
  const textButton = $("[data-text]");
  textButton.onclick = () => {
    const active = toggle(textButton);
    document.body.classList.toggle("plain", active);
    if (active) restoreText = expandHistory();
    else restoreText?.();
    roles.forEach(r => $("summary", r).inert = active);
    $("span", textButton).textContent = active ? "Interactive view" : "Read as text";
    $("#experience").scrollIntoView({block:"start"});
    schedule();
  };
  const view = $("[data-view]"), zoom = $("[data-zoom]"), deck = $(".deck-paper");
  view.onclick = () => {
    const street = toggle(view);
    $(".world-picture").classList.toggle("close-up", street);
    $("span", view).textContent = street ? "Island view" : "Street view";
    all(".world-picture img").forEach((im,i) => im.setAttribute("aria-hidden", String(street !== !!i)));
  };
  $(".street").setAttribute("aria-hidden","true");
  if (deck && zoom) {
    zoom.onclick = () => {
      const big = toggle(zoom);
      deck.classList.toggle("zoomed", big);
      $("span", zoom).textContent = big ? "Whole deck" : "Inspect deck";
      if (deck.getBoundingClientRect().top < -55) deck.scrollIntoView({block:"center",behavior:canMove()?"smooth":"instant"});
    };
    deck.addEventListener("click", () => zoom.click());
  }

  const origin = $("#origin"), word = $(".word"), never = $("#never"), street = $(".streetscape");
  const lead = $(row ? ".paste-up" : ".file"), windows = all(".window");
  const art = $(".name-art");
  let replayed = false;
  if (row) {
    $("[data-replay]").onclick = () => {
      if (!canMove()) return;
      replayed = true;
      schedule();
      word.getAnimations({subtree:true}).forEach(a => a.cancel());
      const opts = {duration:1250,easing:"cubic-bezier(.25,.85,.18,1)"};
      word.animate([{transform:"translateX(-24%)"},{transform:"translateX(0%)"}],opts);
      $("span",word).animate([{transform:"translateX(-145%)"},{transform:"translateX(0%)"}],opts);
    };
  } else {
    const portrait = $(".snapshot");
    portrait.onclick = () => {
      const back = toggle(portrait);
      portrait.setAttribute("aria-label",back ? "Founder, Brandon Francis. Flip to portrait" : "Brandon Francis. Flip portrait");
    };
    $(".terminal").onclick = e => {
      const output = $("#identity");
      output.hidden = !output.hidden;
      e.currentTarget.setAttribute("aria-expanded",String(!output.hidden));
    };
    all("[data-open]").forEach(b => b.onclick = () => {
      selectRoom(Number(b.dataset.open));
      setWallpaper(b.dataset.open);
      wallpaperMenu(false);
      if (location.hash === "#studios") studios.scrollIntoView();
    });
    wallButton.onclick = () => wallpaperMenu(palette.hidden);
    const backgrounds = all("[data-bg]");
    function setWallpaper(index) {
      document.body.dataset.wall = index;
      backgrounds.forEach(t => press(t,t.dataset.bg === index));
    }
    backgrounds.forEach(b => b.onclick = () => {
      setWallpaper(b.dataset.bg);
      wallpaperMenu(false);
      wallButton.focus({preventScroll:true});
    });
    const local = new Intl.DateTimeFormat("en-US", {timeZone:"America/Los_Angeles",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
    function tick() { $("#clock").textContent = local.format(new Date()); }
    tick();
    setInterval(tick,15000);
  }

  // Read all the scene positions before writing styles. No scroll interception.
  let frame = 0, last = scrollY, directionY = scrollY;
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  function paint() {
    frame = 0;
    const h = innerHeight, y = scrollY, moving = canMove(), large = moving && desktop.matches;
    const start = origin.getBoundingClientRect(), end = deck && never.getBoundingClientRect();
    const streetBox = street?.getBoundingClientRect();
    const top = windows.map(w => w.offsetTop - y);
    if (Math.abs(y - directionY) > 18 || y < 110) {
      bar.classList.toggle("away", y > 110 && y > last && !menu.classList.contains("show"));
      directionY = y;
    }
    last = y;
    const intro = moving ? clamp(y / h) : 0;
    if (!moving) {
      lead.style.removeProperty("--px");
      lead.style.removeProperty("--tx");
    }
    if (row) {
      lead.style.setProperty("--drift", intro * -120 + "px");
      lead.style.setProperty("--lift", intro * 80 + "px");
      if (start.top > h || start.bottom < 0) replayed = false;
      const appear = !moving || replayed ? 1 : large ? ease(clamp((.47*h-start.top)/(.77*h))) : ease(clamp((.84*h-start.top)/(.45*h)));
      word.style.setProperty("--shift", (appear - 1)*24+"%");
      word.style.setProperty("--slide", (appear - 1)*145+"%");
      if (street) street.style.setProperty("--trim",large ? 10*ease(clamp((streetBox.top/h-.2)*1.5))+"%" : "0%");
    } else {
      lead.style.setProperty("--fall",intro*80+"px");
      lead.style.setProperty("--photo-drop",intro*-155+"px");
      lead.style.setProperty("--tilt",intro*18+"deg");
      art.style.setProperty("--move",moving ? (clamp((h-start.top)/(h+start.height))-.5)*18+"%" : "0%");
      windows.forEach((w,i) => {
        const enter = moving ? ease(clamp((top[i]/h - .32)/.65)) : 0;
        w.style.setProperty("--window-angle",enter * (i%2 ? -2.6 : 2.6) + "deg");
        w.style.setProperty("--enter",enter*50+"px");
        w.style.setProperty("--scale",1-enter*.09);
      });
    }
    if (deck) {
      const reveal = !moving ? 1 : large && row ? ease(clamp((.44*h-end.top)/(1.04*h))) : ease(clamp((.91*h-end.top)/(.72*h)));
      deck.style.setProperty("--zoom",1+(1-reveal)*1.25);
      deck.style.setProperty("--deck-y",-39*(1-reveal)+"%");
      deck.style.setProperty("--turn",(row ? -1 : 1)*(14*reveal)+"deg");
    }
  }
  [window,motion,desktop].forEach(t => t.addEventListener(t === window ? "resize":"change",schedule));
  window.addEventListener("scroll",schedule,{passive:true});
  new ResizeObserver(schedule).observe(document.body);
  addEventListener("load",schedule);
  schedule();
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.addEventListener("pointermove", e => {
      if (!canMove() || scrollY > innerHeight) return;
      const x = e.clientX/innerWidth - .5;
      lead.style.setProperty("--px",x * 15 + "px");
      lead.style.setProperty("--tx",x * -28 + "px");
    },{passive:true});
  }
})();
