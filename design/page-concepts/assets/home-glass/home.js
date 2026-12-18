(() => {
  "use strict";
  const { icons, shaders } = window.wcGlassSources;
  const root = document.documentElement;
  const $ = (selector, node = document) => node.querySelector(selector);
  const all = (selector, node = document) => [...node.querySelectorAll(selector)];
  const motion = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const names = { crystal: "Crystal", obsidian: "Obsidian", mercury: "Mercury" };
  const finishes = Object.keys(names);
  const params = new URLSearchParams(location.search);
  const concept = root.dataset.concept;
  const site = "http://localhost:3000";
  const media = "../../public/experience";
  const services = [
    ["Brand Identity", "Logos & visual systems", "Shapes", "/services/brand-identity/"],
    ["Illustration", "Custom artwork", "PenNib", "/illustration-design/"],
    ["Apparel & Merch", "Graphics for print", "TShirt", "/services/apparel-merchandise/"],
    ["Web Design", "Sites & interfaces", "Browser", "/website-design/"],
  ];
  const menu = {
    Services: [
      ["Logo Design", "/logo-design/"], ...services.map(([name,,, path]) => [name, path]),
      ["Game Artwork", "/services/game-artwork/"], ["Packaging & Labels", "/services/packaging-labels/"],
      ["Cards, Flyers, Signs & Stickers", "/services/print-design/"], ["All services", "/services/"]
    ],
    Studio: [
      ["About Brandon", "/studio/"], ["Capabilities", "/capabilities/"], ["Contact", "/contact-us/"],
      ["WestCose Labs", "https://westcoselabs.com"], ["WestCose Shop", "https://shop.westcose.com"],
      ["WestCose World", "https://world.westcose.com"]
    ]
  };
  const art = [
    ["60s Chevy", "Automotive illustration", "Olive vintage Chevrolet pickup under hand-drawn WestCose lettering."],
    ["Fire Water", "Apparel illustration", "Skeleton rider bursting through fire and water."],
    ["Low Tide High Risk", "Brand illustration", "A coastal sunset with palms, a motel and a woman in sunglasses."],
    ["Sunshine Shadows", "Apparel illustration", "Golden skull among sunflowers."],
  ];
  const icon = (name, cls = "") => `<svg class="${cls}" aria-hidden="true" viewBox="0 0 256 256" fill="currentColor">${icons[name]}</svg>`;
  const join = (items, fn) => items.map(fn).join("");
  const lens = '<wc-menu-lens aria-hidden="true"></wc-menu-lens>';
  const iconLayers = {
    // Clip the original glyph into independently moving parts without changing its outlines.
    Shapes: [
      "polygon(0 0,39% 0,39% 53%,45% 53%,45% 100%,0 100%)",
      "inset(0 0 47% 39%)", "inset(53% 0 0 45%)"
    ],
    PenNib: ["none"],
    TShirt: ["inset(0 77% 0 0)", "inset(0 23% 0 23%)", "inset(0 0 0 77%)"],
    Browser: ["none"],
  };
  function serviceIcon(name) {
    return `<span class="glyph ${name}" aria-hidden="true">
      ${join(iconLayers[name], clip => `<span class="piece" style="clip-path:${clip}">${icon(name)}</span>`)}
      ${name === "PenNib" ? '<i class="stroke"></i>' : ""}
      ${name === "Browser" ? '<i class="pane"></i><i class="pane"></i>' : ""}
    </span>`;
  }
  function action(material, primary = true) {
    return `<a class="action optic ${primary ? "primary" : "secondary"}" data-finish="${material}"
      href="${primary ? "#illustration" : site + "/start-a-project/"}">
      <span class="face" aria-hidden="true"></span>
      ${primary ? icon("Stack") : ""}<span>${primary ? "View our work" : "Start a Project"}</span>
    </a>`;
  }
  function links(group) {
    return join(menu[group], ([label, href]) => `<a href="${href.startsWith("/") ? site + href : href}">${label}</a>`);
  }
  const initialFinish = finishes.includes(params.get("buttons")) ? params.get("buttons") : concept;
  const shader = document.createElement("script");
  shader.type = "text/plain";
  shader.id = "wc-menu-shader";
  shader.textContent = shaders["liquid-glass-2"];
  document.head.append(shader);

  document.body.insertAdjacentHTML("beforeend", `
    <aside class="review" aria-label="Prototype controls">
      <span class="study-name">Hero studies</span>
      <nav aria-label="Hero concepts">${join(finishes, (name, i) => `
        <a data-choice="${name}" href="home-${"abc"[i]}.html" ${name === concept ? 'aria-current="page"' : ""}>
          <i class="sample ${name}"></i>${names[name]}</a>`)}</nav>
      <div class="tools">
        <button class="loop" role="switch" aria-checked="true" aria-label="Loop icons">
          <span>Loop icons</span><i></i>
        </button>
        <a class="compare" href="#buttons">${icon("SquaresFour")}Buttons</a>
        <button class="hide-tools" title="Hide preview controls" aria-label="Hide preview controls">${icon("CornersOut")}</button>
      </div>
      <button class="options" aria-label="Preview options" aria-expanded="false">${icon("SlidersHorizontal")}</button>
    </aside>
    <button class="show-tools" title="Show preview controls" aria-label="Show preview controls">${icon("CornersIn")}</button>
    <header class="wc-site-header wc-glass-menu">
      <div class="scrim" data-open="false" aria-hidden="true"></div>
      <div class="dock">
        <div class="bar">
          ${lens}
          <a class="brand" href="#hero" aria-label="WestCose Designs, home">
            <img src="../../public/brand/westcose-monogram-reversed.svg" width="32" height="33" alt=""><span>WestCose</span>
          </a>
          <a class="work-direct tab" href="${site}/portfolio/">Work</a>
          <nav class="tabs" aria-label="Primary">
            <a class="tab" href="${site}/portfolio/">Work</a>
            ${join(Object.keys(menu), group => `<button class="tab" data-menu="${group}" aria-expanded="false" aria-controls="flyout">${group}${icon("CaretDown","caret")}</button>`)}
          </nav>
          <div class="actions">
            <a class="brief" href="${site}/start-a-project/">Start a Project ${icon("ArrowUpRight","arrow")}</a>
            <button class="sheet-toggle" aria-label="Menu" aria-expanded="false" aria-controls="flyout" data-menu="Mobile">${icon("List")}</button>
          </div>
        </div>
        <nav id="flyout" aria-label="Site directory" hidden></nav>
      </div>
    </header>

    <main>
      <div class="sequence">
        <div class="field" aria-hidden="true"><canvas></canvas></div>
        <section id="hero" aria-labelledby="headline">
          <div class="stage">
            <picture class="coast">
              <source media="(max-aspect-ratio: 1/1)" srcset="${media}/hero/coastal-hero-mobile.webp">
              <img fetchpriority="high" src="${media}/hero/coastal-hero-desktop.png" alt="WestCose coastal illustration with a tattooed woman, a breaking wave and the WestCose Motel at sunset.">
            </picture>
            <div class="veil"></div>
            <div class="hero-content">
              <div class="pitch">
                <p class="kicker">${icon("Sparkle")}Coastal misfits. Creative engines.</p>
                <h1 id="headline"><span>We build</span><span>Things people</span><span>Remember.</span></h1>
                <p class="lead">Branding, illustration, apparel and web design, crafted in the WestCose style.</p>
                ${action(initialFinish)}
              </div>
              <nav class="services" aria-label="Explore our services">
                <div class="tray optic" aria-hidden="true"><span class="face"></span><i></i></div>
                ${join(services, ([title, detail, name, path]) => `
                  <a class="service optic" href="${site}${path}" aria-label="${title}">
                    <span class="face" aria-hidden="true"></span>
                    ${serviceIcon(name)}
                    <span class="words"><strong>${title}</strong><span>${detail}</span></span>
                  </a>`)}
              </nav>
            </div>
          </div>
        </section>
        <section id="illustration" aria-labelledby="art-title">
          <div class="gallery">
            <h2 id="art-title" tabindex="-1">Illustration in motion<span>.</span></h2>
            <div class="prints">
              ${join(art, ([title, category, alt], i) => `<figure>
                <img src="${media}/illustrations/illustration-0${i+1}.webp" alt="${alt}" width="1080" height="1350" decoding="async">
                <figcaption><strong>${title}</strong><span>${category}</span></figcaption>
              </figure>`)}
            </div>
          </div>
        </section>
      </div>
      <section id="buttons" aria-labelledby="button-title">
        <header>
          <h2 id="button-title" tabindex="-1">Button finishes<span>.</span></h2>
          <a href="#hero">${icon("ArrowCounterClockwise")}Back to hero</a>
        </header>
        <div class="finishes">
          ${join(finishes, finish => `
            <article>
              <div class="finish-title">
                <h3><i class="sample ${finish}"></i>${names[finish]}</h3>
                <button data-try="${finish}" aria-pressed="false">Try on hero</button>
              </div>
              ${join(["night","day"], bg => `<div class="test ${bg}">${action(finish)}${action(finish,false)}</div>`)}
            </article>`)}
        </div>
      </section>
    </main>`);

  const tools = $(".review");
  const options = $(".options");
  const loop = $(".loop");
  const dock = $(".dock");
  const flyout = $("#flyout");
  const servicesEl = $(".services");
  const cards = all(".service");
  const hero = $("#hero");
  const pitch = $(".pitch");
  const illustration = $("#illustration");
  const gallery = $(".gallery");
  const prints = $(".prints");
  const figures = all("figure", prints);
  const field = $(".field");
  const coast = $(".coast");
  const veil = $(".veil");
  const tray = $(".tray");
  let loopWanted = params.get("loop") !== "off";
  let activeMenu;
  let menuTimer;
  const clamp = t => Math.max(0, Math.min(1, t));
  const phase = (v, a, b) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  function closeMenu() {
    clearTimeout(menuTimer);
    if (!activeMenu) return;
    activeMenu.setAttribute("aria-expanded", "false");
    $(".sheet-toggle").innerHTML = icon("List");
    flyout.hidden = true;
    $(".scrim").dataset.open = "false";
    activeMenu = null;
  }
  function openMenu(button) {
    closeMenu();
    const group = button.dataset.menu;
    activeMenu = button;
    button.setAttribute("aria-expanded", "true");
    const mobile = group === "Mobile";
    if (mobile) $(".sheet-toggle").innerHTML = icon("X");
    $(".scrim").dataset.open = "true";
    flyout.className = mobile ? "sheet" : "panel";
    flyout.innerHTML = mobile ? join(Object.keys(menu), name =>
      `<details ${name === "Services" ? "open" : ""}><summary>${name}${icon("CaretDown","caret")}</summary>${links(name)}</details>`)
      : `${lens}<div>${links(group)}</div>`;
    flyout.hidden = false;
  }
  all("[data-menu]").forEach(button => {
    button.onclick = e => {
      if (activeMenu === button && e.detail && mouse.matches && button.matches(":hover")) {
        $("#flyout a").focus();
      } else if (activeMenu === button) closeMenu();
      else openMenu(button);
    };
    button.onpointerenter = e => {
      if (e.pointerType !== "mouse" || button.dataset.menu === "Mobile") return;
      clearTimeout(menuTimer);
      menuTimer = setTimeout(() => openMenu(button), 115);
    };
    button.onkeydown = e => {
      if (e.key !== "ArrowDown" && !(activeMenu === button && e.key === "Tab" && !e.shiftKey)) return;
      e.preventDefault();
      if (activeMenu !== button) openMenu(button);
      $("a", flyout)?.focus();
    };
  });
  dock.onpointerleave = e => {
    if (e.pointerType === "mouse" && !dock.matches(":focus-within")) {
      clearTimeout(menuTimer);
      menuTimer = setTimeout(closeMenu, 220);
    }
  };
  dock.onpointerenter = () => clearTimeout(menuTimer);
  dock.onfocusout = e => { if (!dock.contains(e.relatedTarget)) closeMenu(); };
  $(".scrim").onclick = closeMenu;
  matchMedia("(max-width: 1080px)").onchange = closeMenu;

  function toggleOptions(value) {
    options.setAttribute("aria-expanded", String(value));
    tools.classList.toggle("opened", value);
  }
  options.onclick = () => toggleOptions(!tools.classList.contains("opened"));
  document.addEventListener("pointerdown", e => {
    if (!tools.contains(e.target)) toggleOptions(false);
  });
  function fullPreview(value) {
    toggleOptions(false);
    root.toggleAttribute("data-full", value);
    (value ? $(".show-tools") : options.offsetWidth ? options : $(".hide-tools")).focus({preventScroll:true});
  }
  $(".hide-tools").onclick = () => fullPreview(true);
  $(".show-tools").onclick = () => fullPreview(false);
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (activeMenu) { activeMenu.focus(); closeMenu(); }
    else if (tools.classList.contains("opened")) { toggleOptions(false); options.focus(); }
    else if (root.hasAttribute("data-full")) fullPreview(false);
  });
  function setFinish(name) {
    $(".pitch .action").dataset.finish = name;
    all("[data-try]").forEach(button => {
      const selected = button.dataset.try === name;
      button.setAttribute("aria-pressed", String(selected));
      button.innerHTML = selected ? icon("Check") + "On hero" : "Try on hero";
    });
  }
  setFinish(initialFinish);
  all("[data-try]").forEach(button => {
    button.onclick = () => {
      setFinish(button.dataset.try);
      scrollTo({top:0, behavior:"instant"});
      render();
      $(".pitch .action").focus({ preventScroll: true });
    };
  });
  all('a[href^="#"]').forEach(link => {
    link.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      toggleOptions(false);
      closeMenu();
      const section = $(link.hash);
      // The end of the hero is also the gallery's pinned first frame.
      const top = section === hero ? 0 : section.getBoundingClientRect().top + scrollY - tools.offsetHeight;
      const target = $("h2", section) ?? $("#headline");
      target.tabIndex = -1;
      scrollTo({top, behavior:motion.matches || link.hash !== "#illustration" ? "instant" : "smooth"});
      render();
      target.focus({preventScroll:true});
    };
  });

  // Stagger the idle animations. Hover can interrupt them.
  let nextIcon = 0;
  let timer;
  function animateIcon(card) {
    if (motion.matches) return;
    const glyph = $(".glyph", card);
    const reflection = document.getElementById("alloy-" + cards.indexOf(card));
    glyph.getAnimations({subtree:true}).forEach(a => { if (a.id === "draw") a.cancel(); });
    reflection?.getAnimations().forEach(a => a.cancel());
    const pieces = all(".piece", glyph);
    function play(node, frames, delay = 0, duration = 720) {
      node.animate(frames, { id:"draw", duration, delay, easing:"cubic-bezier(.35,0,.18,1)" });
    }
    if (reflection) {
      play(reflection, { transform:["none","rotate(26deg) scale(1.35)","rotate(-9deg) scale(1.14)","none"] },0,1050);
    }
    if (glyph.classList.contains("Shapes")) {
      ["translate(-21%,10%) rotate(-34deg)", "translate(15%,-18%)", "translate(12%,23%) rotate(10deg)"].forEach((away,i) =>
        play(pieces[i], {transform:["none",away,"scale(1.08)","none"]}, i*60));
    } else if (glyph.classList.contains("PenNib")) {
      play(pieces[0], {transform:["none","translate(-8%,-7%) rotate(-12deg)","translate(44%,-8%) rotate(6deg)","none"]});
      play($(".stroke", glyph), { transform:["scaleX(0)","scaleX(1)","scaleX(1)"], opacity:[0,1,0] },140,690);
    } else if (glyph.classList.contains("TShirt")) {
      play(pieces[1],{transform:["none","scale(.88,.66)","scale(1,1.06)","none"]});
      [pieces[0],pieces[2]].forEach((piece,i) =>
        play(piece,{transform:["none",`translateX(${i ? "-" : ""}22%) scaleX(.38)`,"scaleX(1.07)","none"]},i*45));
    } else {
      play(pieces[0], {transform:["none","scaleY(.6)","scaleY(1.06)","none"]});
      all(".pane",glyph).forEach((pane,i) => play(pane,{transform:["scaleX(1)","scaleX(0)","scaleX(1)"]},i*75));
    }
  }
  function scheduleIcons() {
    clearTimeout(timer);
    const on = loopWanted && !motion.matches;
    loop.setAttribute("aria-checked", String(on));
    loop.disabled = motion.matches;
    all("[data-choice]").forEach(a => { a.search = loopWanted ? "" : "?loop=off"; });
    if (!on || document.hidden || servicesEl.inert) return;
    timer = setTimeout(function cycle() {
      const card = cards[nextIcon++ % cards.length];
      if (!servicesEl.matches(":hover, :focus-within")) animateIcon(card);
      timer = setTimeout(cycle, 2750);
    }, 1750);
  }
  loop.onclick = () => { loopWanted = !loopWanted; scheduleIcons(); };
  document.addEventListener("visibilitychange", scheduleIcons);

  for (const el of all(".service, .action")) {
    const isCard = el.classList.contains("service");
    const glint = document.createElement("span");
    glint.className = "glint";
    $(".face",el).append(glint);
    const focus = () => {
      if (!motion.matches) {
        glint.getAnimations().forEach(a => a.cancel());
        glint.animate({backgroundPosition:["125% 0%","-25% 0%"]}, {
          duration:concept === "mercury" ? 1050 : 830, easing:"cubic-bezier(.26,.55,.34,1)"
        });
      }
      if (!isCard) return;
      animateIcon(el);
      tray.style.setProperty("--cell", cards.indexOf(el));
      tray.classList.add("lit");
    };
    const leave = () => {
      if (isCard) tray.classList.remove("lit");
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };
    let bounds;
    el.onpointerenter = e => {
      bounds = el.getBoundingClientRect();
      if (e.pointerType !== "touch") focus();
    };
    el.onpointermove = e => {
      if (motion.matches || e.pointerType === "touch" || !bounds) return;
      el.style.setProperty("--mx", clamp((e.clientX - bounds.left) / bounds.width) * 100 + "%");
      el.style.setProperty("--my", clamp((e.clientY - bounds.top) / bounds.height) * 100 + "%");
    };
    el.onfocus = () => { if (el.matches(":focus-visible")) focus(); };
    el.onpointerdown = e => { if (e.pointerType === "touch") focus(); };
    el.onpointerleave = el.onblur = el.onpointercancel = leave;
  }

  // Only the measured sticky spans determine which layer is visible. Progress
  // is a pure function of position, including a resize or a reverse scrub.
  let start, travel, end, frame, stride;
  function measure() {
    const y = el => el.getBoundingClientRect().top + scrollY - tools.offsetHeight;
    start = y(illustration);
    travel = illustration.offsetHeight - gallery.offsetHeight;
    end = y($("#buttons"));
    stride = figures[1].offsetLeft - figures[0].offsetLeft;
    render();
  }
  function render() {
    frame = 0;
    const y = Math.max(0, scrollY);
    const reduce = motion.matches;
    const p = reduce ? 0 : clamp(y / Math.max(1, start));
    const arrival = phase(p, .53, 1);
    const out = phase(p, .19, .8);
    const recede = phase(p, .08, .53);
    const focus = 3 * phase(clamp((y - start) / Math.max(1, travel)), .015, .98);
    const away = !reduce && recede === 1;
    if (servicesEl.inert !== away) { servicesEl.inert = away; scheduleIcons(); }
    const hidden = !reduce && out === 1;
    if (hero.inert !== hidden) hero.inert = hidden;
    const sleep = String(y >= end - 1);
    if (field.dataset.sleep !== sleep) field.dataset.sleep = sleep;
    field.dataset.drift = (arrival + focus / 3).toFixed(4);
    field.style.setProperty("--dim",arrival.toFixed(3));
    if (reduce) return;
    coast.style.transform = `scale(${1 + .039 * phase(p,0,.84)})`;
    coast.style.opacity = 1 - phase(p,.36,.94);
    veil.style.opacity = 1 - phase(p,.31,.95);
    servicesEl.style.transform = `translateY(${recede * 22}px) scale(${1 - .045*recede})`;
    servicesEl.style.setProperty("--dock-alpha", 1 - recede);
    pitch.style.transform = `translateY(${-46*out}px)`;
    pitch.style.setProperty("--copy-alpha", 1 - out);
    gallery.style.opacity = arrival;
    prints.style.transform = `translate3d(${(1-arrival)*stride*.57 - focus*stride}px,0,0)`;
    for (let i=0; i<figures.length; i++) {
      const weight = 1 - phase(Math.abs(focus-i),0,1);
      figures[i].style.opacity = .38 + weight*.62;
      figures[i].style.transform = `scale(${.87 + weight*.13})`;
    }
  }
  function requestRender() { if (!frame) frame = requestAnimationFrame(render); }
  addEventListener("scroll", requestRender, {passive:true});
  const observer = new ResizeObserver(measure);
  [hero, tools, gallery, illustration, prints, figures[0]].forEach(el => observer.observe(el));
  motion.onchange = () => {
    all(".glyph,.glint,[id^=alloy-]").forEach(el => el.getAnimations({subtree:true}).forEach(a => a.cancel()));
    scheduleIcons();
    measure();
  };
  measure();
  scheduleIcons();
})();
