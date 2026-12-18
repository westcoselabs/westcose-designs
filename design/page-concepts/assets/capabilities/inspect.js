/* Local prototypes. The HTML is the source for both the static and interactive proofs. */
(() => {
  const $ = (selector, scope=document) => scope.querySelector(selector);
  const all = (selector, scope=document) => Array.from(scope.querySelectorAll(selector));
  const root = document.body, pageD = root.classList.contains("concept-d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 740px), (max-width:1050px) and (orientation:portrait)");
  const destinations = JSON.parse($("#destinations").textContent);
  const jobs = all(".job"), table = $("#table"), picker = $(".picker"), detail = $(".magnified");
  const strip = $(".filmstrip"), title = $(".status-line b");
  const hasJob = key => Object.hasOwn(destinations,key);
  const hash = () => location.hash.slice(1);
  const primary = event => !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !event.button;
  const arrow = $(".story svg");
  const animate = (el,frames,ms=460) => {
    if (!reduced.matches) el.animate(frames,{duration:ms,easing:"cubic-bezier(.2,.82,.18,1)"});
  };
  const reveal = el => el.scrollIntoView({behavior:reduced.matches?"instant":"smooth",block:"start"});
  const film = $(".shop-scene"), defaultJob = pageD ? "cap" : "seal";
  let active, current, scene = -1;
  const printing = new URLSearchParams(location.search).get("format")==="print";
  if (printing) {
    root.classList.add("print-index");
    const print = $(".listing .section-heading a");
    print.href = location.pathname.split("/").pop();
    print.firstChild.textContent = "Interactive view ";
    $("svg",print).replaceWith(arrow.cloneNode(true));
    const actions=document.createElement("div");
    const button=document.createElement("button");
    button.textContent="Print or save PDF";
    button.onclick=()=>window.print();
    print.replaceWith(actions);
    actions.append(button,print);
    all("[data-open]").forEach(a=>a.href=print.href+"#"+a.dataset.open);
    return;
  }

  root.classList.add("interactive");
  const menu=$("#menu"), hamburger=$(".hamb"), dropdown=$(".dropdown"), bar=$(".bar");
  function toggleMenu(open) {
    menu.classList.toggle("show",open);
    hamburger.setAttribute("aria-expanded",String(open));
    if(!open) dropdown.open=false;
  }
  hamburger.onclick=()=>toggleMenu(!menu.classList.contains("show"));
  addEventListener("click",e=>{if(!bar.contains(e.target)||e.target.closest(".bar a")) toggleMenu(false);});
  addEventListener("focusin",e=>{if(!bar.contains(e.target)) toggleMenu(false);});
  addEventListener("keydown",e=>{
    if(e.key!=="Escape") return;
    if(dropdown.open) {dropdown.open=false; $("summary",dropdown).focus();}
    else if(menu.classList.contains("show")) {toggleMenu(false);hamburger.focus();}
  });
  all("dialog").forEach(dialog=>{
    $("[data-close]",dialog).onclick=()=>dialog.close();
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close();
    };
  });
  $(".pick").onclick=()=>picker.showModal();
  $("nav",picker).innerHTML=strip.innerHTML;

  // Reuse the existing Dead Coast folding study only when the visitor needs it.
  let pending;
  function packing(){
    if(!pending) pending=new Promise((resolve,reject)=>{
      window.WC={PM:"../../content/proof-media/"};
      const script=document.createElement("script");
      script.src="assets/pack.js";
      script.onload=()=>resolve(window.PACK);
      script.onerror=reject;
      document.head.append(script);
    });
    return pending;
  }
  async function makeBox(host) {
    if(host.dataset.mounted) return;
    host.dataset.mounted="true";
    try {
      const pack=await packing();
      const isShelf=host.classList.contains("package");
      host.replaceChildren();
      pack.Carton(host,{theme:"night",fitClosed:isShelf ? .77 : .8,fitClosedW:.84,state:{rx:isShelf?-10:-16,ry:-30}});
      if(!isShelf) {
        const flat=$(".carton .print-1 .sample");
        flat.classList.add("flat-template");
        flat.innerHTML=pack.flatSVG("night","proof-flat",{labels:false});
      }
    }catch{delete host.dataset.mounted;}
  }
  if(pageD) {
    const near = new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      near.disconnect();
      makeBox($(".package"));
    },{rootMargin:"400px"});
    near.observe($("#counter"));
  }

  // Position the actual source at the requested point. A separate master is requested only in the dialog.
  function crop(box,figure,master=false) {
    const original=$("img",figure),img=document.createElement("img");
    const {x,y,z}=figure.dataset;
    img.alt=original.alt;
    box.replaceChildren(img);
    function fit(){
      if(!img.naturalWidth || !box.clientWidth) return;
      const w=box.clientWidth,h=box.clientHeight;
      const magnification=master ? +z*Math.min(1,1.25*w/h) : 3.25;
      const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*Math.max(1,magnification);
      const iw=scale*img.naturalWidth,ih=scale*img.naturalHeight;
      const offset=(v,available,size)=>Math.min(0,Math.max(available-size,available/2-size*v/100));
      function place(u,v) {
        Object.assign(img.style,{width:iw+"px",height:ih+"px",left:offset(u,w,iw)+"px",top:offset(v,h,ih)+"px"});
      }
      place(x,y);
      if(!master && !reduced.matches) {
        const source=$(".sample",figure);
        source.onpointermove=e=>{
          if(e.pointerType!=="mouse")return;
          const b=source.getBoundingClientRect();
          place(100*(e.clientX-b.left)/b.width,100*(e.clientY-b.top)/b.height);
        };
        source.onpointerleave=()=>place(x,y);
      }
    }
    img.onload=fit;
    img.onerror=()=>{img.onerror=null;img.src=original.src;};
    img.src=master&&!original.src.includes("service-designs/") ? original.src.replace(".webp","-full.webp") : original.src;
    const resize=new ResizeObserver(fit);
    box._resize?.disconnect();
    box._resize=resize;
    resize.observe(box);
  }
  const lens=document.createElement("div");
  lens.className="lens";
  lens.ariaHidden="true";
  $(".seal .proofs").append(lens);
  const imageArea=$(".magnified-image");
  function inspect() {
    const id=active.id, frame=current;
    const label=$("figcaption",frame).textContent;
    $("#detail-title").textContent=destinations[id][4]+" / "+label;
    $(".detail-copy").textContent=$(".answer",active).textContent;
    if (id==="carton" && window.PACK) {
      const div=document.createElement("div");
      div.className="flat-template";
      div.innerHTML=window.PACK.flatSVG("night","inspect");
      $("svg",div).setAttribute("viewBox","134 187 372 233");
      $(".fl-names",div).remove();
      $(".fl-fold",div).setAttribute("stroke-width","3");
      imageArea.replaceChildren(div);
    } else if (id==="flyer" && active.dataset.view==="1"){
      imageArea.replaceChildren($(".sample",frame).cloneNode(true));
      $(".detail-copy").textContent="Sample proof. The red edge shows bleed. The solid teal line marks the trim and the dotted line keeps type inside the cut.";
    } else {
      const div=document.createElement("div");
      div.className="crop";
      imageArea.replaceChildren(div);
      crop(div,frame,true);
    }
    detail.showModal();
  }
  detail.addEventListener("close",()=>{
    $(".crop",detail)?._resize?.disconnect();
    imageArea.replaceChildren();
  });
  function setView(idx,move) {
    const figures=all(".proofs figure",active);
    current=figures[idx]||figures[0];
    active.dataset.view=figures.indexOf(current);
    figures.forEach(fig=>fig.hidden=fig!==current);
    all("[data-photo]",active).forEach((btn,i)=>btn.setAttribute("aria-pressed",String(figures[i]===current)));
    if(active.id==="seal") crop(lens,current);
    if(active.id==="carton"){
      const sample=$(".print-0 .sample",active);
      sample.classList.add("box-view");
      makeBox(sample);
    }
    title.textContent=destinations[active.id][4]+" / "+$("figcaption",current).textContent.split(" · ")[0];
    if(move)animate(current,[{clipPath:"inset(0 100% 0 0)",opacity:.65},{clipPath:"inset(0 0 0 0)",opacity:1}],400);
  }
  function select(id,idx=0,move=false) {
    const [page,service,url,cta,name]=destinations[id];
    const next=document.getElementById(id);
    const changed=active!==next;
    active=next;
    jobs.forEach(j=>j.hidden=j!==active);
    all(".filmstrip a,.picker nav a,.shelf a").forEach(a=>{
      if(a.dataset.open===id)a.setAttribute("aria-current","true");
      else a.removeAttribute("aria-current");
    });
    $(".project-row strong").textContent=name;
    for(const [target,href,label] of [[".scope",page,service],[".project-row .begin",url,cta]]) {
      const a=$(target);
      a.href=href;a.replaceChildren(label+" ",arrow.cloneNode(true));
    }
    setView(idx,move&&!changed);
    if(move&&changed)animate(active,[{opacity:.4,transform:"translateY(9px)"},{opacity:1,transform:"none"}]);
  }
  const state=()=>({piece:active.id,view:+active.dataset.view,scene});
  function record(){
    history.pushState(state(),"","#"+active.id);
  }
  all("[data-open],.lead .text-go").forEach(a=>a.onclick=e=>{
    if(!primary(e))return;
    e.preventDefault();
    const fromStrip=strip.contains(a);
    if(picker.open)picker.close();
    const key=a.dataset.open||"game-shirt";
    if(active.id!==key){
      select(key,key==="game-shirt"&&scene>=0?scene:0,true);
      record();
    }else if(hash()!==key) record();
    if(!fromStrip || table.getBoundingClientRect().top < -140) reveal(table);
    if(!fromStrip && !picker.contains(a)) $("h2",active).focus({preventScroll:true});
    if(picker.contains(a)) $(".pick").focus({preventScroll:true});
  });
  all("[data-photo]").forEach(b=>b.onclick=()=>{
    if(+b.dataset.photo===+active.dataset.view)return;
    setView(+b.dataset.photo,true);record();
  });
  all(".job .detail").forEach(b=>b.onclick=inspect);
  all(".sample").forEach(img=>img.onclick=inspect);
  all(".choice,.filmstrip,.scene-controls").forEach(group=>group.addEventListener("keydown",e=>{
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) return;
    const items=all("a,button",group);
    let i=items.indexOf(e.target);
    if(i<0)return;
    e.preventDefault();
    i=e.key==="Home"?0:e.key==="End"?items.length-1:(i+(e.key==="ArrowLeft"?-1:1)+items.length)%items.length;
    items[i].focus({preventScroll:true});
    items[i].click();
  }));

  // D opens with a shop-window composition. Each contact print remains reachable directly.
  const steps=all(".step"), tabs=all("[data-step]");
  function filmStep(i,move=false){
    if(!film)return;
    scene=i;
    film.dataset.step=i;
    tabs.forEach((a,n)=>{if(n===i)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");});
    $(".compare").hidden=i===-1;
    if(move && !small.matches && !reduced.matches)
      animate(i===-1?$(".composition"):steps[i],[{opacity:0,translate:"0 22px",rotate:"-2deg"},{opacity:1,translate:"0 0",rotate:"0deg"}]);
  }
  if(pageD) {
    $(".marks").hidden=false;
    $(".marks").onclick=e=>{
      const off=film.classList.toggle("unmarked");
      e.currentTarget.setAttribute("aria-pressed",String(!off));
      e.currentTarget.textContent=off?"Show marks":"Hide marks";
    };
    function routeStep(i) {
      filmStep(i,true);
      history.pushState(state(),"",i===-1?"#back-print":"#view-"+i);
      if(small.matches) reveal(i===-1?film:steps[i]);
      else if(film.getBoundingClientRect().top < -100) reveal(film);
    }
    tabs.forEach((a,i)=>a.onclick=e=>{if(primary(e)){e.preventDefault();routeStep(i);}});
    $(".compare").onclick=()=>{routeStep(-1);tabs[0].focus({preventScroll:true});};
    $("[data-loadout]").onclick=()=>{
      $("#detail-title").textContent="WestCose World / Loadout";
      const image=new Image();
      const change=document.createElement("button");
      change.className="other";
      function show(alt) {
        image.src="../../content/proof-media/service-designs/service-game-cap-desk-"+(alt?"7-back":"3-board-picked")+".webp";
        image.alt=alt?"Gullty as Charged in the apparel picker":"Social Club on the skater in the deck picker";
        change.textContent=alt?"Return to Social Club":"See the Gullty as Charged shirt";
        change.onclick=()=>show(!alt);
        $(".detail-copy").replaceChildren(image.alt+". ",change);
      }
      show(false);imageArea.replaceChildren(image);detail.showModal();
    };
  }
  function restore(saved,first=false) {
    const key=hash();
    const id=hasJob(key)?key:saved?.piece||defaultJob;
    const step=/^view-[0-2]$/.test(key)?Number(key.slice(-1)):saved?.scene??-1;
    filmStep(step);
    select(id,saved?.piece===id?saved.view:0);
    if(first && (hasJob(key)||step!==-1) && !saved) {
      const target=hasJob(key)?table:small.matches?steps[step]:film;
      document.fonts.ready.then(()=>target?.scrollIntoView({behavior:"instant"}));
    }
  }
  restore(history.state,true);
  history.replaceState(state(),"");
  addEventListener("popstate",e=>restore(e.state));
  addEventListener("pageshow",e=>{if(e.persisted)restore(history.state);});

  let prev=0,frame;
  function paint() {
    frame=null;
    const y=scrollY;
    if(Math.abs(y-prev)>9||y<80) {
      bar.classList.toggle("away",y>95&&y>prev&&!menu.classList.contains("show"));
      prev=y;
    }
    if(reduced.matches)return;
    if(film && y<innerHeight*1.6){
      film.style.setProperty("--glide",Math.min(y*.19,180)+"px");
      film.style.setProperty("--slip",Math.min(y*.065,75)+"px");
    }
  }
  addEventListener("scroll",()=>{if(!frame)frame=requestAnimationFrame(paint);},{passive:true});
  // Keep the contact-print navigation aligned as a phone visitor scrolls through the shirt.
  if(pageD) {
    const tracking=new IntersectionObserver(entries=>{
      if(!small.matches)return;
      for(const entry of entries) if(entry.isIntersecting) {
        const i=steps.indexOf(entry.target);
        tabs.forEach((a,n)=>{
          if(n===i)a.setAttribute("aria-current","true");
          else a.removeAttribute("aria-current");
        });
      }
    },{rootMargin:"-40% 0px -45%"});
    steps.forEach(el=>tracking.observe(el));
    small.addEventListener("change",()=>filmStep(scene));
  }
  const observe=new IntersectionObserver(entries=>{
    for(const item of entries) {
      if(!item.isIntersecting)continue;
      const el=item.target;
      observe.unobserve(el);
      if(el.matches(".wc-site-footer__wordmark")) {
        all("span",el).forEach((letter,i)=>animate(letter,[{translate:"0 92%"},{translate:"0 0"}],650+i*65));
      } else animate(el,[{opacity:.28,translate:"0 26px"},{opacity:1,translate:"0 0"}],680);
    }
  },{rootMargin:"0px 0px -3%"});
  all(".section-heading,.tool-group,.wc-site-footer__wordmark,.close-brief,.shelf,.entry").forEach(el=>observe.observe(el));
})();
