// Studio G. Only load the model renderer near the studios, never on the opening portrait.
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const section = $(".orbit"), view = $(".planetarium"), stage = $(".stage");
  const status = $(".status"), toolbar = $(".turn");
  const controls = all(".rail a"), copy = all(".world-copy");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pin = matchMedia("(min-width:821px) and (min-height:661px) and (prefers-reduced-motion:no-preference)");
  const ids = copy.map(c => c.id);
  const clamp = v => Math.max(0,Math.min(1,v));
  const dust = document.createElement("div");
  dust.className = "stardust";
  dust.ariaHidden = "true";
  for (let n=1; n<=104; n++) {
    const point = document.createElement("i");
    point.style.cssText = "left:"+(n*61.8034%100)+"%;top:"+(Math.sin(n*8.183)*49+50)+"%;opacity:"+(n*3.123%0.62);
    dust.append(point);
  }
  view.prepend(dust);
  section.classList.add("enhanced");
  let active = -1, manual = null, viewer, progress = 0, inFrame = false;
  function activate(index) {
    if (active === index) return;
    const initial = active === -1;
    active = index;
    view.dataset.index = index;
    controls.forEach((button,i) => {
      if (i===index) button.setAttribute("aria-current","true");
      else button.removeAttribute("aria-current");
      copy[i].hidden = i!==index;
      $(".still:nth-child("+(i+1)+")").setAttribute("aria-hidden",String(i!==index));
    });
    if (!initial && !reduced.matches) {
      copy[index].animate([{transform:"translateY(22px)",clipPath:"inset(0 0 75% 0)"},{transform:"none",clipPath:"inset(0 0 0 0)"}],{duration:580,easing:"cubic-bezier(.16,1,.3,1)"});
    }
    viewer?.show(index);
  }
  function choose(index) {
    activate(index);
    if (pin.matches) {
      const height = section.offsetHeight - view.offsetHeight;
      const destination = scrollY + section.getBoundingClientRect().top + height * [.06,.5,.94][index];
      manual = index;
      scrollTo({top:destination,behavior:"instant"});
    }
    history.replaceState(null,"","#"+ids[index]);
    update();
  }
  controls.forEach((a,i) => {
    a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      choose(i);
    };
    a.onkeydown = e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = (i+(e.key==="ArrowRight"?1:2)) % 3;
      controls[next].focus({preventScroll:true});
      choose(next);
    };
  });
  const hashId = ids.indexOf(location.hash.slice(1));
  activate(hashId<0 ? 0 : hashId);
  if (hashId>=0) {
    document.fonts.ready.then(() => {
      if (!pin.matches) section.scrollIntoView({behavior:"instant"});
      choose(hashId);
    });
  }

  let raf = 0;
  function update() {
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      const bounds = section.getBoundingClientRect();
      const span = Math.max(bounds.height - view.offsetHeight,1);
      const visible = bounds.top < innerHeight && bounds.bottom > 0;
      if (pin.matches && visible) {
        progress = clamp(-bounds.top/span);
        const index = Math.min(2,Math.floor(progress*3));
        activate(manual ?? index);
        manual = null;
        dust.style.transform = "translateY("+(-progress*7)+"%)";
      }
      if (visible && !reduced.matches) {
        const fraction = pin.matches ? progress*3-active-.5 : (innerHeight-bounds.top)/(innerHeight+bounds.height)-.5;
        viewer?.tilt(fraction);
      }
    });
  }
  addEventListener("scroll",update,{passive:true});
  addEventListener("resize",update);
  pin.addEventListener("change",update);
  document.fonts.ready.then(update);
  update();

  const vicinity = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    vicinity.disconnect();
    if (location.protocol === "file:" || navigator.connection?.saveData) return;
    const script = document.createElement("script");
    script.src="assets/studio/three-orbit.min.js";
    script.onload = () => {
      try {
        viewer = initViewer(window.Studio3D);
        viewer?.show(active);
        update();
      } catch { useStill(); }
    };
    script.onerror = useStill;
    document.head.append(script);
  },{rootMargin:"700px 0px"});
  vicinity.observe(section);
  new IntersectionObserver(([entry]) => {
    inFrame=entry.isIntersecting;
    if(inFrame) viewer?.wake();
  }).observe(view);

  function useStill() {
    toolbar.hidden = true;
    stage.classList.remove("live");
    status.textContent = "";
  }
  function initViewer(T) {
    const canvas = $(".stage canvas");
    const context = canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
    if (!context) return;
    const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36,1,.1,42);
    const pmrem = new T.PMREMGenerator(renderer);
    const room = new T.RoomEnvironment();
    scene.environment = pmrem.fromScene(room,.04).texture;
    room.dispose();
    pmrem.dispose();
    scene.add(new T.AmbientLight(0xf4e8d7,.72), new T.HemisphereLight(0xffead0,0x302a23,1.9));
    for (const [color,intensity,x,y,z] of [[0xffe3bd,4.4,4.8,7.2,6.5],[0xb7e2ff,2.45,-5.5,2.2,4.2],[0xff9751,2.9,.6,-4.8,-3.5]]) {
      const light = new T.DirectionalLight(color,intensity);
      light.position.set(x,y,z);
      scene.add(light);
    }
    const highlight = new T.PointLight(0xffcb97,9,10,1.7);
    highlight.position.set(1.8,1.25,3.7);
    scene.add(highlight);
    const files = ["westcose_designs","wc_building_westcose_labs_01_server_satellite_refined","wc_building_westcose_shop_01_apparel_exterior"];
    const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
    const cache = new Map();
    function get(i) {
      if (!cache.has(i)) cache.set(i,loader.loadAsync("../../public/experience/orbit/models/"+files[i]+".web-compact.glb").then(({scene:model}) => {
        const bounds = new T.Box3().setFromObject(model,true);
        const center = bounds.getCenter(new T.Vector3());
        const size = bounds.getSize(new T.Vector3());
        const wrap = new T.Group();
        model.position.sub(center);
        wrap.add(model);
        wrap.scale.setScalar(2.7/Math.max(size.x,size.y,size.z));
        const materials = new Set();
        model.traverse(object => {
          if (!object.isMesh) return;
          for(const m of [].concat(object.material)) materials.add(m);
        });
        for(const m of materials){
          m.envMapIntensity = [.78,1.24,1.12][i];
          if(i===0 && m.color) m.color.multiply(new T.Color(0xd0c5b8));
        }
        return wrap;
      }));
      return cache.get(i);
    }
    let model, frame = 0, current = -1, angle = 0, target = 0, lean = 0, drag = null;
    const angle0 = [-.24,.30,-.2];
    function draw() {
      frame = 0;
      if (!model || !inFrame || document.hidden) return;
      const delta = target - angle;
      angle = (reduced.matches || drag || Math.abs(delta)<.002) ? target : angle + delta*.14;
      model.rotation.set([.08,-.04,.06][current],angle0[current]+angle+lean,[-.06,.025,.045][current]);
      renderer.render(scene,camera);
      if (Math.abs(target-angle)>.001) wake();
    }
    function wake() { if (!frame) frame=requestAnimationFrame(draw); }
    function resize() {
      const w=stage.clientWidth,h=stage.clientHeight;
      if (!w || !h) return;
      camera.aspect=w/h;
      camera.position.set(0,.12,5.4/Math.min(camera.aspect,1));
      camera.lookAt(0,0,0);
      camera.updateProjectionMatrix();
      renderer.setSize(w,h,false);
      wake();
    }
    new ResizeObserver(resize).observe(stage);
    resize();
    canvas.addEventListener("webglcontextlost",() => {
      current=-1;
      viewer=null;
      model=null;
      useStill();
    });
    document.addEventListener("visibilitychange",wake);
    function end() {drag=null;}
    stage.addEventListener("pointerdown",e => {
      if (toolbar.hidden || !e.isPrimary || e.button!==0) return;
      drag = {x:e.clientX,angle};
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove",e=>{
      if (!drag || !stage.hasPointerCapture(e.pointerId)) return;
      target=drag.angle+(e.clientX-drag.x)*Math.PI*2/stage.clientWidth;
      wake();
    });
    for(const event of ["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(event,end);
    all("[data-spin]").forEach(b=>b.onclick=()=>{target+=Number(b.dataset.spin)*Math.PI/4;wake();});
    $(".reset").onclick=()=>{target=0;lean=0;wake();};
    return {
      async show(index){
        current=index;
        useStill();
        if (model) scene.remove(model);
        model=null;
        status.textContent="Loading 3D view…";
        try {
          const next=await get(index);
          if (index!==current) return;
          model=next;
          scene.add(next);
          target=0;angle=reduced.matches ? 0 : -.34;
          highlight.color.setHex([0xffcb97,0x78bdff,0xffa357][index]);
          wake();
          status.textContent="";
          stage.classList.add("live");
          toolbar.hidden=false;
        }catch {
          if (index===current) useStill();
        }
      },
      wake,
      tilt(value){lean=value*.78;wake();}
    };
  }

  // Matching the site footer's tape reveal, sequenced directory and letter rise.
  const footer = $(".wc-site-footer");
  if (reduced.matches) return;
  const reveal = new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting || reduced.matches) return;
    reveal.disconnect();
    const ease="cubic-bezier(.16,1,.3,1)";
    $(".wc-site-footer__tape").animate([{clipPath:"inset(0 100% 0 0)",rotate:"2deg"},{clipPath:"inset(0)",rotate:"0deg"}],{duration:1100,easing:ease});
    all("[data-footer-reveal]").forEach((el,i)=>el.animate([{translate:"0 32px",opacity:0},{translate:"0 0",opacity:1}],{duration:940,delay:i*80,easing:ease,fill:"backwards"}));
  },{rootMargin:"0px 0px -7%"});
  reveal.observe(footer);
  const letters = all("[data-footer-letter]");
  const word = $(".wc-site-footer__wordmark");
  const lift = new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting || reduced.matches) return;
    lift.disconnect();
    letters.forEach((l,i)=>l.animate([{translate:"0 90%"},{translate:"0 0"}],{duration:800,delay:i*35,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"}));
  });
  lift.observe(word);
})();
