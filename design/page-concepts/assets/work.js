/* Shared progressive enhancement for the two local Work concepts. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#wc-' + name + '"></use></svg>';
  $$("[data-icon]").forEach(i => i.outerHTML = icon(i.dataset.icon));
  const dashboard = document.body.classList.contains("dashboard");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const projects = window.workProjects, media = "../../content/proof-media/";
  const src = (m, size="") => m.src || media + m.f + size + ".webp";
  function reveal(el) {
    if (!reduce.matches) el.animate([{opacity:0, translate:"0 9px"}, {opacity:1, translate:"0 0"}],
      {duration:380, easing:"cubic-bezier(.2,.75,.18,1)"});
  }

  const nav = $("#mainNav"), toggle = $(".menu-key");
  function menu(open) {
    nav.classList.toggle("visible",open);
    toggle.setAttribute("aria-expanded",String(open));
    if (dashboard) {
      $(".veil").hidden = !open;
      $("main").inert = open;
      document.documentElement.classList.toggle("locked",open);
      if (open) $(".close-menu").focus();
    }
  }
  toggle.onclick = () => menu(!nav.classList.contains("visible"));
  $(".close-menu")?.addEventListener("click", () => {menu(false); toggle.focus()});
  document.addEventListener("click", e => {
    if (nav.classList.contains("visible") && !toggle.contains(e.target) && (!nav.contains(e.target) || e.target.closest("a"))) menu(false);
    $$("details[open]").forEach(d => {if (!d.contains(e.target)) d.open = false});
  });
  matchMedia("(max-width:" + (dashboard ? 980 : 740) + "px)").onchange = () => menu(false);

  const cards = $$("#projects .card"), search = $("input[type=search]");
  const project = card => projects[card.dataset.slug];
  const choices = {recent:"New work",curated:"Curated archive",saved:"Saved"};
  const marked = new Set();
  const storageKey = "westcose.savedProjects";
  try {
    JSON.parse(localStorage.getItem(storageKey) || "[]").forEach(s => {if(Object.hasOwn(projects,s)) marked.add(s)});
  } catch { /* Local file storage can be disabled. Keep this session usable. */ }
  const q = new URLSearchParams(location.search);
  const aliases = {"web-design":"web-interface","illustration-design":"illustration","apparel":"apparel-merchandise"};
  const service = q.get("service") || q.get("discipline");
  const state = {
    service: aliases[service] || service || "", audience:q.get("audience") || "", brand:q.get("brand") || "",
    owner:q.get("owner") || "", collection:q.get("collection") || "", view:q.get("view")==="list"?"list":"",
    sort:dashboard ? q.get("sort") || "" : ""
  };
  const industries = {"consumer-lifestyle":"lifestyle","education-institutions":"education",education:"education","industrial-trade":"industrial-trade"};
  if (!state.audience) state.audience = industries[q.get("industry")] || "";
  if (q.get("industry")==="studio-work") state.owner="studio";
  const valid = (key, obj) => { if (!Object.hasOwn(obj,state[key])) state[key]="" };
  valid("service",WC_DISC); valid("audience",WC_AUD); valid("collection",choices);
  valid("owner",{client:1,studio:1}); valid("sort",{az:1,za:1});
  if (!dashboard && state.collection==="saved") state.collection="";
  const collectionCount = key => cards.filter(card => inGroup(key,project(card))).length;
  function inGroup(key,b) {
    if (key==="saved") return marked.has(b.s);
    return !key || (key==="recent" ? b.recent : !b.recent);
  }
  const criteria = ["brand","service","audience","owner","collection"];
  const clear = () => {for (const k of criteria) state[k]=""};
  const active = () => criteria.some(k=>state[k]);
  function updateURL() {
    const url = new URL(location.href);
    url.searchParams.delete("industry"); url.searchParams.delete("discipline");
    for (const [k,v] of Object.entries(state)) {
      if (v) url.searchParams.set(k,v);
      else url.searchParams.delete(k);
    }
    if (url.href!==location.href) history.replaceState(history.state,"",url);
  }

  function saveButton(card) {
    const b = project(card), btn = $(".save",card);
    btn.setAttribute("aria-pressed",String(marked.has(b.s)));
    btn.title = btn.ariaLabel = (marked.has(b.s)?"Unsave ":"Save ") + b.t;
  }
  if (dashboard) {
    const icons = {"logo-design":"PenNib","brand-identity":"Shapes",illustration:"PencilSimple","apparel-merchandise":"TShirt","packaging-labels":"Package","print-design":"Printer","web-interface":"Globe","game-artwork":"GameController"};
    for (const [k,i] of Object.entries(icons)) {
      const total = cards.filter(card => project(card).disc.includes(k)).length;
      $("#disciplines").insertAdjacentHTML("beforeend",'<button data-service="'+k+'">'+icon(i)+(k==="print-design"?"Print Design":WC_DISC[k])+'<small>'+total+'</small></button>');
    }
    $$("[data-service],[data-filter]").forEach(btn => btn.onclick = () => {
      if (btn.hasAttribute("data-filter")) { clear(); state.collection=btn.dataset.filter }
      else state.service = state.service===btn.dataset.service ? "" : btn.dataset.service;
      const opened=nav.classList.contains("visible");
      menu(false);
      if(opened) toggle.focus({preventScroll:true});
      render(true);
      window.scrollTo({top:0,behavior:"instant"});
    });
    for (const card of cards) {
      card.insertAdjacentHTML("beforeend", '<button class="save">'+icon("BookmarkSimple")+'</button>');
      const btn=$(".save",card);
      btn.onclick=()=>{
        const b=project(card);
        if (marked.has(b.s)) marked.delete(b.s); else marked.add(b.s);
        try {localStorage.setItem(storageKey,JSON.stringify([...marked]))} catch { /* Session only. */ }
        saveButton(card);
        render(true);
        if (card.hidden) ($(".card:not([hidden]) .save") || $(".empty button")).focus();
      };
      saveButton(card);
    }
  } else {
    for (const card of cards) {
      $(".card-copy",card).insertAdjacentHTML("beforeend",'<span class="open-icon">'+icon("ArrowUpRight")+'</span>');
      if(project(card).recent) {
        const a = $("a",card).cloneNode(true);
        $(".card-copy",a).remove();
        a.dataset.slug=project(card).s;
        a.insertAdjacentHTML("beforeend",'<span class="row-ends">'+project(card).t+icon("ArrowUpRight")+'</span><small>'+$(".card-copy small",card).textContent+'</small>');
        $(".story-rail").append(a);
      }
    }
  }
  for (const select of $$("select")) {
    const opts = {service:WC_DISC, audience:WC_AUD, collection:{recent:"New work",curated:"Curated archive"}}[select.id] || {};
    for (const [k,t] of Object.entries(opts)) select.add(new Option(t+(select.id==="collection"?" ("+collectionCount(k)+")":""),k));
    const label=document.createElement("label");
    select.before(label);label.append(select);label.insertAdjacentHTML("beforeend",icon("CaretDown"));
    select.onchange=()=>{state[select.id]=select.value;render(true)};
  }
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g,"");
  const haystacks = new Map(cards.map(card => {
    const b=project(card);
    return [card,[b.s,b.t,b.role,$(".card-copy small",card).textContent,...b.ch.map(c=>c.t)].map(normalize)];
  }));
  function render(write=false) {
    const query = normalize(state.brand);
    const exact = Object.hasOwn(projects,state.brand);
    let count=0;
    for (const card of cards) {
      const b=project(card);
      card.hidden = !((!state.service || b.disc.includes(state.service)) &&
        (!state.audience || b.aud.includes(state.audience)) &&
        (!state.owner || state.owner===(b.own?"studio":"client")) && inGroup(state.collection,b) &&
        (exact ? b.s===state.brand : haystacks.get(card).some(t=>t.includes(query))));
      if (!card.hidden) count++;
    }
    const ordered=[...cards];
    if (state.sort) ordered.sort((a,b)=>project(a).t.localeCompare(project(b).t)*(state.sort==="za"?-1:1));
    const grid=$("#projects");
    if (grid.dataset.sort!==state.sort) {grid.append(...ordered);grid.dataset.sort=state.sort}
    grid.classList.toggle("list",!!state.view);
    $$("[data-view]").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.view===(state.view||"grid"))));
    $$("select").forEach(el=>{
      el.value=state[el.id]; el.classList.toggle("active",!!el.value);
      const ctx=measure.getContext("2d");
      ctx.font=getComputedStyle(el).font;
      el.parentElement.style.setProperty("--width",Math.ceil(ctx.measureText(el.selectedOptions[0].text).width+56)+"px");
    });
    if (dashboard) {
      $$("[data-filter]").forEach(btn=>{
        btn.setAttribute("aria-pressed",String(state.collection===btn.dataset.filter));
        $("small",btn).textContent=collectionCount(btn.dataset.filter);
      });
      $$("[data-service]").forEach(btn=>btn.setAttribute("aria-pressed",String(state.service===btn.dataset.service)));
      $("#archiveTitle span").textContent=choices[state.collection] || WC_DISC[state.service] || "All work";
      $(".feature").hidden=active();
    }
    if(document.activeElement!==search) search.value=exact?projects[state.brand].t:state.brand;
    $("[data-total]").textContent=count;
    $(".matches").classList.toggle("quiet",!active());
    const tags=[state.brand,WC_AUD[state.audience],WC_DISC[state.service],choices[state.collection],state.owner].filter(Boolean);
    $(".matches span").textContent=[count+" project"+(count===1?"":"s"), ...tags].join(" · ");
    $(".matches button").hidden=!active();
    $(".empty").hidden=count!==0;
    $(".empty h3").textContent=state.collection==="saved"&&!marked.size?"Bookmark projects to see them here.":"No matching projects";
    if (write) updateURL();
  }
  const measure=document.createElement("canvas");
  search.oninput=()=>{state.brand=search.value.trim();render(true)};
  $$("[data-clear]").forEach(btn=>btn.onclick=()=>{
    clear();state.sort="";render(true);
    if (dashboard) window.scrollTo({top:0,behavior:"instant"});
    else $("#archive").scrollIntoView();
    search.focus({preventScroll:true});
  });
  $$("[data-view]").forEach(btn=>btn.onclick=()=>{
    state.view=btn.dataset.view==="list"?"list":"";render(true);reveal($("#projects"));
  });
  document.addEventListener("keydown", e=>{
    if ($("dialog[open]")) return;
    if (e.key==="Escape") {
      if(nav.classList.contains("visible")){menu(false);toggle.focus()}
      $$("details[open]").forEach(d=>d.open=false);
    }
    if(e.key==="/"&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches("input,textarea,select")) {
      e.preventDefault(); menu(false);search.focus();search.select();
    }
  });

  if (!dashboard) {
    $$("[data-layer]").forEach(btn=>btn.onclick=()=>{
      const key=btn.dataset.layer, layer=projects.mnt.ch[0].img[key];
      const im=$(".artwork img");
      im.src=src(layer); im.alt=layer.c;
      $(".artwork").dataset.show=key;
      $$("[data-layer]").forEach(item=>item.setAttribute("aria-pressed",String(item===btn)));
      reveal(im);
    });
    $$("[data-side]").forEach(btn=>btn.onclick=()=>{
      const side=btn.dataset.side;
      $(".shirt").classList.toggle("front",side==="front");
      $(".shirt img").alt="Golfing Bear shirt mockup, "+side;
      $$("[data-side]").forEach(item=>item.setAttribute("aria-pressed",String(item===btn)));
      reveal($(".shirt"));
    });
    const rail=$(".story-rail");
    $$("[data-shift]").forEach(btn=>btn.onclick=()=>{
      const dir=Number(btn.dataset.shift), max=rail.scrollWidth-rail.clientWidth;
      const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
      rail.scrollTo({left:dir>0 && rail.scrollLeft>=max-3?0:dir<0&&rail.scrollLeft<3?max:rail.scrollLeft+dir*step,
        behavior:reduce.matches?"instant":"smooth"});
    });
  } else {
    const slides=[
      ["westcose-illustration","low-tide","Low Tide, High Risk","WestCose Designs","Illustration & apparel","motel",projects["westcose-illustration"].ch[0].img[2]],
      ["bellefield","","Bellefield","Mojave","Illustration & apparel"],
      ["finish-fx","van","Finish FX","Vehicle graphics","Van wrap proof","finish-fx",projects["finish-fx"].ch[2].img[0]],
      ["mnt","golfing-bear","Golfing Bear","MNT","Illustration & apparel"],
      ["westcose-world","deck-graphics","WestCose World","Studio project","Game artwork","westcose-world",projects["westcose-world"].ch[1].img[3]]
    ];
    let index=0;
    $$("[data-shift]").forEach(btn=>btn.onclick=()=>{
      index=(index+Number(btn.dataset.shift)+slides.length)%slides.length;
      const [slug,id,title,who,role,style=slug,m=projects[slug].cover]=slides[index];
      const art=$(".spot-art");
      art.className="spot-art "+style;
      $("img",art).src=src(m); $("img",art).alt=m.c||title;
      $(".feature h2 a").textContent=title;
      $(".feature p").textContent=who+"   /   "+role;
      $$(".feature [data-story]").forEach(a=>{a.dataset.story=slug;a.href="?story="+slug+(id?"#"+id:"")});
      $(".paging span").textContent="0"+(index+1)+" / 0"+slides.length;
      reveal(art);reveal($(".feature h2"));
    });
  }
  // Keep canonical hrefs in the source. Local story URLs also work in new tabs.
  $$("[data-story]").forEach(a=>a.href="?story="+a.dataset.story+a.hash);
  document.documentElement.classList.add("ready");
  render();
  document.fonts.ready.then(()=>render());
  if(!q.get("story") && !dashboard && (active() || ["#all","#brands","#index"].includes(location.hash))) {
    requestAnimationFrame(()=>$("#archive").scrollIntoView({behavior:"instant"}));
  }
  // Native modal on the directory, inline full-page story on a direct visit.
  const standalone = Object.hasOwn(projects,q.get("story"));
  const baseTitle = document.title;
  if (!standalone && !active() && !location.hash && !reduce.matches) {
    const enter=dashboard ? [".spot-art",".feature .tag",".feature h2",".feature p",".feature .pill"] :
      [".copy h1",".copy p",".actions",".artwork",".shirt"];
    enter.forEach((selector,i)=>$(selector).animate(
      [{opacity:0,translate:"0 18px"}, {opacity:1,translate:"0 0"}],
      {duration:580,delay:i*52,easing:"cubic-bezier(.18,.76,.2,1)",fill:"backwards"}));
  }
  const viewer = document.createElement("dialog");
  viewer.className="viewer";
  viewer.setAttribute("aria-labelledby","storyTitle");
  viewer.innerHTML = `
    <div class="grip" aria-hidden="true"></div>
    <div class="viewer-bar">
      <a class="back" href="#archive">${icon("ArrowLeft")} All work</a>
      <strong class="reading"></strong>
      <button class="expand">Expand</button>
      <button class="round close" aria-label="Close story">${icon("X")}</button>
    </div>
    <nav class="chapters" aria-label="Project chapters"></nav>
    <div class="story-body" tabindex="0" aria-label="Project story"></div>`;
  document.body.append(viewer);
  const reader=$(".story-body",viewer), navCh=$(".chapters",viewer), expand=$(".expand",viewer);
  let opener, position=0, lens=null, spy;
  const credits = `<section class="credits"><h3>Dead Coast credits</h3>
    <p>WestCose created the illustrations, apparel graphics, sign artwork and interface composition. The promotional art, Coastal Crest and World in Red include generated imagery.</p>
    <p>Higgsfield / Tripo H3.1 generated the sign top from WestCose lettering. The assembly, materials and game preparation were adapted in Blender.</p>
    <p>The shop adapts scale, pivots, materials and atlases from <a href="https://heyheythere.itch.io/psx-building-kit-free">PSX Building Kit Free by heyheythere</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. CC0 environment assets by valsekamerplant, Elegant Crow and Screaming Brain Studios.</p>
    <p>The skater in contextual captures derives from Tony Hawk’s Underground 2 (Neversoft / Activision). No endorsement is implied.</p></section>`;
  const inquiries = {
    mnt:["illustration","Start an illustration project","golfing-bear"],
    "lafferty-daniels":["apparel-merchandise","Start an apparel project","waterbury"],
    greenfield:["brand-identity","Start an identity project","final-seal"],
    "westcose-world":["game-artwork","Start a game art project","deck-graphics"]
  };
  const approach = (b,id) => {
    const [service,label,chapterId]=inquiries[b.s] || [b.disc[0],"Start a project",""];
    if(id!==chapterId) return "";
    const params=service ? "?service="+service+"&project="+b.s : "";
    return '<a class="pill orange" href="start-a-project-'+(dashboard?'d':'c')+'.html'+params+'" data-route="/start-a-project/'+params+'">'+label+icon("ArrowUpRight")+'</a>';
  };
  const backgrounds = {
    mnt:"#e9e6db",greenfield:"#e4ebdf","lafferty-daniels":"#fff",hog:"#000",lobos:"#000",
    "purple-riot":"#000",grape:"#0b0b0a","boss-plumbing":"#000","lamberts-mobile-mechanic":"#111",
    "conspiracy-cards":"#102032","westcose-illustration":"#080808","runnin-rowdy":"#f5f0e6"
  };
  function frame(m,b,lead=false) {
    const label=(m.c||b.role).replaceAll('"',"&quot;").replace(/\.$/,"");
    return `<figure>
      <div class="mount" style="--ground:${m.bg||backgrounds[b.s]||b.bg}">
        <img src="${src(m)}" alt="${b.t}, ${label}" ${lead?'fetchpriority="high"':'loading="lazy"'}>
      </div>
      ${lead?"":`<figcaption><span>${label}${m.pv?" · "+m.pv:""}</span>
        ${m.f?`<button class="inspect" data-full="${src(m,"-full")}" aria-pressed="false">${icon("MagnifyingGlassPlus")} <span>Inspect detail</span></button>`:""}
      </figcaption>`}
    </figure>`;
  }
  function chapterLink(id) {
    const u=new URL(location.href); u.hash=id; return u.href;
  }
  function jump(id, smooth=false) {
    const section = document.getElementById(id);
    if (!section || !reader.contains(section)) return;
    reader.scrollTo({top:section.offsetTop,behavior:smooth && !reduce.matches?"smooth":"instant"});
  }
  function showStory(b,id) {
    closeDetail();
    spy?.disconnect();
    $(".reading").textContent=b.t;
    document.title=b.t+" | WestCose Designs";
    const links = [{id:"overview",t:"Overview"},...b.ch];
    navCh.innerHTML=links.map(c=>`<a href="${chapterLink(c.id)}" data-chapter="${c.id}">${c.t}</a>`).join("");
    const matching = $$(".card:not([hidden])").map(project);
    const sequence=matching.includes(b)&&matching.length>1 ? matching : cards.map(project);
    const next=sequence[(sequence.indexOf(b)+1)%sequence.length];
    reader.innerHTML=`
      <section id="overview" class="overview">
        ${frame(b.cover,b,true)}
        <div>
          <span class="mono">${b.own?"Studio project":"Client project"}</span>
          <h2 id="storyTitle">${b.t}</h2>
          <p>${b.brief}</p>
          <dl><dt>Role</dt><dd>${b.role}</dd><dt>Discipline</dt><dd>${b.disc.map(k=>WC_DISC[k]).join(" · ")}</dd></dl>
          ${b.ext?`<a class="pill" href="${b.ext}" target="_blank" rel="noopener">Play WestCose World ${icon("ArrowUpRight")}</a>`:""}
        </div>
      </section>
      ${b.ch.map(c=>`<section id="${c.id}" class="chapter">
        <h3>${c.t}</h3>${c.c?`<p>${c.c}</p>`:""}
        <div class="frames ${c.img.length===1?"single":c.img.length===3||c.img.length>5?"many":""}">
          ${c.img.map(m=>frame(m,b)).join("")}
        </div>
        ${approach(b,c.id)}
      </section>`).join("")}
      ${b.ext?credits:""}
      <div class="endlinks">${approach(b,"")}<a class="next" data-next="${next.s}" href="?story=${next.s}">Next project &nbsp; ${next.short||next.t} ${icon("ArrowRight")}</a></div>`;
    if(!viewer.open) {
      if (standalone) {
        viewer.classList.add("standalone");
        viewer.open=true;
        $$("body > main,body > header,body > aside,body > .skip").forEach(el=>el.hidden=true);
        const url=new URL(location.href);
        url.searchParams.delete("story");url.hash="archive";
        $(".back",viewer).href=url.href;
      } else {
        document.documentElement.classList.add("locked");
        viewer.showModal();
      }
      setFull(false);
    }
    reader.focus({preventScroll:true});
    reader.scrollTop=0;
    jump(id);
    spy=new IntersectionObserver(entries=>{
      const match=entries.find(e=>e.isIntersecting);
      if (!match) return;
      const link=$$("a",navCh).find(a=>a.dataset.chapter===match.target.id);
      $$("a",navCh).forEach(a=>a===link?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
      navCh.scrollTo({left:link.offsetLeft-24,behavior:reduce.matches?"instant":"smooth"});
    },{root:reader,rootMargin:"0px 0px -85% 0px"});
    $$(".chapter,.overview",reader).forEach(el=>spy.observe(el));
  }
  function closeStory() {
    if(!viewer.open || standalone) return;
    closeDetail();
    spy?.disconnect();
    viewer.close();reader.replaceChildren();
    document.title=baseTitle;
    document.documentElement.classList.remove("locked");
    // The browser may restore an archive fragment after the popstate handler.
    requestAnimationFrame(()=>{
      if(viewer.open) return;
      window.scrollTo({top:position,behavior:"instant"});
      opener?.focus({preventScroll:true});
    });
  }
  function setFull(full) {
    viewer.classList.toggle("full",full);
    expand.textContent=full?"Collapse":"Expand";
    expand.setAttribute("aria-expanded",String(full));
  }
  expand.onclick=()=>setFull(!viewer.classList.contains("full"));
  const grip=$(".grip",viewer);
  let drag;
  // The handle owns its gesture. Keep the browser from treating the release
  // as a fling and swallowing the next tap on the chapter controls.
  grip.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});
  grip.onpointerdown=e=>{
    drag={y:e.clientY,height:viewer.offsetHeight,id:e.pointerId};
    grip.setPointerCapture(e.pointerId);
    viewer.classList.add("dragging");
  };
  grip.onpointermove=e=>{
    if(e.pointerId!==drag?.id) return;
    viewer.style.height=Math.max(innerHeight*.6,Math.min(innerHeight,drag.height+drag.y-e.clientY))+"px";
  };
  grip.onpointerup=grip.onpointercancel=e=>{
    if(e.pointerId!==drag?.id) return;
    const dy=e.clientY-drag.y;
    viewer.classList.remove("dragging");
    viewer.style.height="";
    if (e.type==="pointerup" && Math.abs(dy)>26) setFull(dy<0);
    drag=null;
  };
  viewer.oncancel=e=>{
    e.preventDefault();
    if(lens) closeDetail(true);
    else history.back();
  };
  viewer.addEventListener("click",e=>{
    if(e.target===viewer && !standalone) {
      const r=viewer.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) history.back();
    }
    const btn=e.target.closest(".inspect");
    if (btn) return inspect(btn);
    if (e.target.closest(".close") || (!standalone && e.target.closest(".back"))) {
      e.preventDefault();history.back();return;
    }
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey) return;
    const link=e.target.closest("[data-chapter],[data-next]");
    if(!link)return;
    e.preventDefault();closeDetail();
    if(link.dataset.next) {
      const dest=new URL(location.href);
      dest.searchParams.set("story",link.dataset.next);dest.hash="";
      history.replaceState(history.state,"",dest);
      showStory(projects[link.dataset.next],"");
    } else {
      history.replaceState(history.state,"",link.href);
      jump(link.dataset.chapter,true);
    }
  });
  document.addEventListener("click",e=>{
    const link=e.target.closest("[data-story]");
    if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
    e.preventDefault();
    position=window.scrollY;opener=link;
    const url=new URL(location.href);
    url.searchParams.set("story",link.dataset.story);url.hash=link.hash;
    history.pushState({viewer:true},"",url);
    showStory(projects[link.dataset.story],url.hash.slice(1));
  });
  window.addEventListener("popstate",()=>{
    const slug=new URLSearchParams(location.search).get("story");
    if (Object.hasOwn(projects,slug)) showStory(projects[slug],location.hash.slice(1));
    else closeStory();
  });

  // The small image never leaves the page. Load the detail only on request.
  function closeDetail(focus=false) {
    if(!lens) return;
    const {btn,stage,glass,help,abort}=lens;
    abort.abort();glass.remove();help.remove();
    stage.removeAttribute("tabindex");stage.removeAttribute("aria-label");
    stage.classList.remove("examining");
    btn.setAttribute("aria-pressed","false");$("span",btn).textContent="Inspect detail";
    if(focus) btn.focus({preventScroll:true});
    lens=null;
  }
  function inspect(btn) {
    if(lens?.btn===btn) return closeDetail(true);
    closeDetail();
    const fig=btn.closest("figure"),stage=$(".mount",fig),photo=$("img",stage);
    fig.querySelector(".hint")?.remove();
    const glass=document.createElement("div"),help=document.createElement("div");
    const abort=new AbortController(), opts={signal:abort.signal};
    const detail=lens={btn,stage,glass,help,abort};
    let x=.5,y=.5,z=2.6;
    btn.setAttribute("aria-pressed","true");$("span",btn).textContent="Close detail";
    stage.classList.add("examining");stage.tabIndex=0;
    stage.setAttribute("aria-label","Use the arrow keys to move, plus and minus to zoom. Escape closes detail.");
    stage.focus({preventScroll:true});
    glass.className="loupe";stage.append(glass);
    help.className="hint";help.setAttribute("role","status");help.textContent="Loading detail…";fig.append(help);
    const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
    function move(e) {
      const box=photo.getBoundingClientRect();
      const k=Math.min(box.width/photo.naturalWidth,box.height/photo.naturalHeight);
      const w=k*photo.naturalWidth,h=k*photo.naturalHeight,dx=(box.width-w)/2,dy=(box.height-h)/2;
      if(e){x=clamp((e.clientX-box.left-dx)/w);y=clamp((e.clientY-box.top-dy)/h)}
      const r=glass.offsetWidth/2;
      const cx=clamp(dx+x*w,r,box.width-r),cy=clamp(dy+y*h,r,box.height-r);
      Object.assign(glass.style,{left:cx-r+"px",top:cy-r+"px",backgroundSize:w*z+"px "+h*z+"px",
        backgroundPosition:(r-x*w*z)+"px "+(r-y*h*z)+"px"});
    }
    const full=new Image();
    full.onload=()=>{
      if(detail!==lens) return;
      help.innerHTML='<span>Tap, drag or use the arrow keys to move.</span><button aria-label="Zoom out">'+icon("Minus")+'</button><button aria-label="Zoom in">'+icon("Plus")+'</button>';
      $$("button",help).forEach((button,i)=>button.onclick=()=>{z=clamp(z*(i?1.25:.8),1.5,6);move()});
      glass.style.backgroundImage='url("'+full.src+'")';glass.classList.add("loaded");move();
    };
    full.onerror=()=>{
      if(detail!==lens)return;
      closeDetail(true);help.textContent="Detail unavailable. The standard image is still here.";fig.append(help);
    };
    full.src=btn.dataset.full;
    stage.addEventListener("pointerdown",e=>{stage.setPointerCapture(e.pointerId);move(e)},opts);
    stage.addEventListener("pointermove",move,opts);
    window.addEventListener("resize",()=>move(),opts);
    viewer.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.preventDefault();return closeDetail(true)}
      if(e.key==="ArrowRight")x=clamp(x+.04);
      else if(e.key==="ArrowLeft")x=clamp(x-.04);
      else if(e.key==="ArrowUp")y=clamp(y-.04);
      else if(e.key==="ArrowDown")y=clamp(y+.04);
      else if(["+","=","-"].includes(e.key))z=clamp(z*(e.key==="-" ? .8 : 1.25),1.5,6);
      else return;
      e.preventDefault();move();
    },opts);
  }
  if (standalone) showStory(projects[q.get("story")],location.hash.slice(1));
})();
