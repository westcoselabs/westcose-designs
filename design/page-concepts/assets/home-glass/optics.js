/* The Pen files are left untouched. One live field, one shared offscreen baker.
 * A material is drawn only when its shape changes. Its displacement acts on the
 * live backdrop in the compositor, as it does in public/optics/menu-glass.js. */
(() => {
  "use strict";
  const { shaders } = window.wcGlassSources;
  const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const solid = matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)");
  const root = document.documentElement;
  const field = document.querySelector(".field");
  const hex = value => value.slice(1).match(/../g).map(n => parseInt(n,16) / 255);

  function renderer(canvas, transparent) {
    const gl = canvas.getContext("webgl", {
      antialias:false, depth:false, stencil:false, alpha:transparent, premultipliedAlpha:false
    });
    if (!gl) return null;
    function compile(type, code) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(log);
      }
      return shader;
    }
    const vertex = compile(gl.VERTEX_SHADER,"attribute vec2 pos; void main(){ gl_Position=vec4(pos,0.,1.); }");
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const programs = new Map();
    function create(name,source) {
      const frag = compile(gl.FRAGMENT_SHADER, "precision highp float;\n" + source);
      const program = gl.createProgram();
      gl.attachShader(program,vertex);
      gl.attachShader(program,frag);
      gl.bindAttribLocation(program,0,"pos");
      gl.linkProgram(program);
      gl.deleteShader(frag);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));

      // Pick up Pen's @default metadata, with per-composition overrides below.
      const values = {};
      for (const [,v,k] of source.matchAll(/@default\s+(#[a-fA-F0-9]+|[-.\d]+)[^;]*?uniform\s+\w+\s+(\w+);/g)) {
        values[k] = v[0] === "#" ? hex(v) : Number(v);
      }
      const locations = new Map();
      for (let i=0; i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS); i++) {
        const key = gl.getActiveUniform(program,i).name;
        locations.set(key,gl.getUniformLocation(program,key));
      }
      const result = { program, values, locations };
      programs.set(name,result);
      return result;
    }
    return (name,source,w,h,settings) => {
      const {program,values,locations} = programs.get(name) || create(name,source);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width=w;
        canvas.height=h;
      }
      gl.viewport(0,0,w,h);
      gl.useProgram(program);
      const uniforms = {...values,...settings,u_resolution:[w,h]};
      for (const [key,location] of locations) {
        const value = uniforms[key];
        if (value == null) continue;
        if (Array.isArray(value)) gl[`uniform${value.length}fv`](location,value);
        else gl.uniform1f(location,value);
      }
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }

  // Stable fine grain and a correctly ordered vignette. All the coarse and
  // fine flow comes from the original hero-liquid-field shader.
  const liquid = "uniform float drift;\n" + shaders["hero-liquid-field"]
    .replace("uv.x * aspect", "uv.x * aspect + drift")
    .replace("smoothstep(1.35, 0.25,", "1.0 - smoothstep(0.25, 1.35,")
    .replace("hash(gl_FragCoord.xy + fract(u_time) * 91.7)", "hash(floor(gl_FragCoord.xy))")
    .replaceAll("pow((uv.y - seamY)", "pow(abs(uv.y - seamY)");
  const canvas = field.querySelector("canvas");
  let paint, tick, width, height, last = 0, elapsed = 0, density = 1, avg = 16, frames = 0;
  function resize() {
    const w = field.clientWidth, h = field.clientHeight;
    // Avoid fixed half-resolution rendering on high-DPI touchscreens.
    const cap = Math.max(1,Math.sqrt(2600000/Math.max(1,w*h)));
    density = Math.max(1,Math.min(devicePixelRatio || 1,2,cap));
    width = Math.max(1,Math.round(w*density));
    height = Math.max(1,Math.round(h*density));
    frames = 0;
    avg = 16;
  }
  function draw(now) {
    tick = 0;
    const delta = last ? Math.min(80,now-last) : 0;
    last = now;
    elapsed += delta/1000;
    avg += (delta-avg)*.08;
    if (++frames > 60 && avg > 24 && density > 1) {
      density = Math.max(1,density-.25);
      width = Math.round(field.clientWidth*density);
      height = Math.round(field.clientHeight*density);
      frames = 0;
    }
    try {
      paint("field",liquid,width,height,{
        u_time:elapsed,u_speed:.066,u_grain:.013,u_warp:2.75,u_scale:1.82,
        u_seam:.59,u_seamGlow:.53,u_cold:hex("#246270"),u_hot:hex("#ff9459"),
        drift:Number(field.dataset.drift || 0)*.54,
      });
    } catch(error) {
      console.warn("Liquid field fallback",error);
      paint = null;
      canvas.hidden = true;
      sync();
      return;
    }
    tick = requestAnimationFrame(draw);
  }
  function sync() {
    const live = paint && !document.hidden && !reduced.matches && field.dataset.sleep !== "true";
    if (!live) {
      cancelAnimationFrame(tick);
      last = tick = 0;
    } else if (!tick) tick = requestAnimationFrame(draw);
    field.dataset.running = String(!!live);
  }
  function mount() {
    paint = renderer(canvas,false);
    canvas.hidden = !paint;
    resize();
    sync();
  }
  canvas.addEventListener("webglcontextlost",e => {
    e.preventDefault();
    paint = null;
    canvas.hidden = true;
    sync();
  });
  canvas.addEventListener("webglcontextrestored",mount);
  new ResizeObserver(resize).observe(field);
  new MutationObserver(sync).observe(field,{attributes:true,attributeFilter:["data-sleep"]});
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener("change",sync);
  try {mount();} catch(error) {
    canvas.hidden = true;
    sync();
    console.warn("Using static field",error);
  }

  // Supply Pen's signed distance input analytically in device pixels. The returned
  // channels are distance inside the rounded box and its inward unit normal.
  const shape = `
    uniform float corner, mapPass, mapScale;
    vec4 shapeField(vec2 uv) {
      vec2 p = (uv-.5)*u_resolution;
      vec2 q = abs(p) - u_resolution*.5 + corner;
      vec2 edges = max(q,0.);
      float len = length(edges);
      vec2 n = len > 0. ? edges/len : (q.x>q.y ? vec2(1.,0.) : vec2(0.,1.));
      return vec4(corner-len-min(max(q.x,q.y),0.),-sign(p)*n,1.);
    }
    vec4 encodeOffset(vec2 offset) {
      return vec4(.5+vec2(offset.x,-offset.y)/mapScale,.5,1.);
    }
  `;
  function adapt(name) {
    // On some mobile GPUs pow(negative, even) is undefined. These Pen files
    // only use even powers on signed bases in the Gaussian highlights.
    const source = shaders[name]
      .replace(/uniform vec2 u_resolution;/,match => match + "\n" + shape)
      .replace(/texture2D\(u_(?:shape|sdf),\s*uv\)/g,"shapeField(uv)")
      .replace(/pow\((\([^,;]+),\s*([24]\.0)\)/g,"pow(abs($1),$2)");
    switch (name) {
      case "liquid-glass-2":
        return source.replace(/vec3 c = texture2D\(u_backdrop,[^;]+;/,`
          if (mapPass > 0. && i == 5) { gl_FragColor=encodeOffset(off); return; }
          vec3 c = vec3(0.);
        `).replace("gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);",`
          float light=dot(col,vec3(.2126,.7152,.0722));
          gl_FragColor=vec4(.92,.99,1.,min(light,1.));
        `);
      case "rounded-glass":
        return source.replace("vec3 red=backdrop(p+offR);",`
          if (mapPass > 0.) { gl_FragColor=encodeOffset(offG); return; }
          vec3 red=backdrop(p+offR);
        `).replace(/vec3 backdrop\(vec2 p\)\{[^}]+\}/,"vec3 backdrop(vec2 p){return vec3(0.);}")
          .replace(/vec4 label=texture2D[^}]+/,`
            gl_FragColor=vec4(.95,.99,1.,min(col.g*alpha,1.));
          `);
      case "auro-bevel":
        return source.replace("vec4(clamp(col,0.0,1.0),1.0)",`vec4(clamp(col,0.,1.),
          mix(1.,clamp(.93*exp(-dist/1.65)+.23*exp(-dist/10.),0.,1.),mapPass))`);
      case "chrome":
        return source.replace("gl_FragColor = vec4(col, 1.0);",`
          gl_FragColor = vec4(col,mix(1.,min(1.,1.3*exp(-d/3.)+.14*exp(-d/15.)),mapPass));
        `);
      case "liquid-chrome":
        return source.replace("texture2D(u_content,uv)","vec4(1.)")
          .replace("vec4(ring,alpha)","vec4(mix(ring,vec3(1.),.18),alpha)");
    }
  }

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS,"svg");
  svg.style.cssText = "position:absolute;top:0;width:0;height:0;pointer-events:none";
  svg.setAttribute("aria-hidden","true");
  document.body.append(svg);
  const sheet = document.createElement("canvas");
  const sources = new Map();
  const cache = new Map();
  const keys = new WeakMap();
  const elements = [...document.querySelectorAll(".tray,.service,.action")];
  const capable = /Chrome\//.test(navigator.userAgent);
  let bake, serial = 0, scheduled = 0;
  function surface(name,w,h,r,settings) {
    if (!sources.has(name)) sources.set(name,adapt(name));
    bake(name,sources.get(name),w,h,{corner:r,mapPass:0,...settings});
    return sheet.toDataURL("image/png");
  }

  function liquidInk() {
    if (root.dataset.concept !== "mercury") return;
    const url = surface("liquid-chrome",128,128,64,{u_time:2.3,u_metal:1.39});
    // Slide the same baked reflection independently inside each icon.
    const defs = document.createElementNS(svgNS,"defs");
    document.querySelectorAll(".glyph").forEach((glyph,i) => {
      const pattern = document.createElementNS(svgNS,"pattern");
      pattern.id = "chrome-ink-" + i;
      pattern.setAttribute("patternUnits","userSpaceOnUse");
      pattern.setAttribute("width","256");
      pattern.setAttribute("height","256");
      pattern.innerHTML = `<image id="alloy-${i}" width="256" height="256" href="${url}" style="transform-origin:128px 128px"/>`;
      defs.append(pattern);
      glyph.style.setProperty("--alloy-ink",`url(#${pattern.id})`);
    });
    svg.append(defs);
  }
  function maps(finish,primary,width,height,radius) {
    const ratio = Math.min(2,Math.max(1,devicePixelRatio),1900/width);
    const w = Math.round(width*ratio), h = Math.round(height*ratio), r = Math.min(h/2,radius*ratio);
    const scale = Math.min(48*ratio,h*.78);
    const image = (name,props) => surface(name,w,h,r,{mapScale:scale,...props});
    const rounded = radius >= height*.5;
    const type = rounded ? "rounded-glass" : "liquid-glass-2";
    const params = rounded ? {
      u_bevel:.33,u_distortion:.07,u_backDistance:.32,u_edge:ratio*.97,u_highlight:.86,
      u_refraction:1.14,u_ior:1.42,u_fresnel:.93,u_dispersion:0,u_time:3.2
    } : {
      u_bevel:Math.min(.89*r,h*.32),u_frost:0,u_refract:1.55,u_ior:1.25,u_disp:0,
      u_highlight:1.1,u_caustics:.18,u_lightAngle:98,u_fresnel:1.22
    };
    const props = {};
    const metallic = finish === "mercury";
    const warm = finish === "obsidian";
    if (warm || metallic) {
      const material = metallic ? "chrome" : "auro-bevel";
      const uniforms = metallic ? {
        u_depth:h*.24,u_bevel:h*.29,u_profile:.76,u_lightAngle:100,u_stripeFreq:4,
        u_tint:[1,.99,.98],u_time:2.2,u_contrast:1.22,u_horizon:.7,u_tilt:.12
      } : {
        u_bevel:r*.91,u_grain:.01,u_time:1.1,u_amber:hex("#ff6716"),u_cool:.38,u_height:.73,
        u_orange:1.3,u_dark:.79
      };
      if (primary) {
        props[metallic ? "--silver" : "--gold"] = `url("${image(material,uniforms)}")`;
      }
      props["--rim"] = `url("${image(material,{...uniforms,mapPass:1})}")`;
    } else {
      props["--rim"] = `url("${image(type,params)}")`;
    }
    if (!capable || (primary && (metallic || warm))) return {props};
    const displacement = image(type,{...params,mapPass:1});
    const id = "hero-glass-" + ++serial;
    const filter = document.createElementNS(svgNS,"filter");
    filter.id = id;
    for (const [key,value] of Object.entries({filterUnits:"userSpaceOnUse",x:0,y:0,width,height,"color-interpolation-filters":"sRGB"})) {
      filter.setAttribute(key,value);
    }
    filter.innerHTML = `<feImage href="${displacement}" width="${width}" height="${height}" preserveAspectRatio="none" result="lens"/>
      <feDisplacementMap in="SourceGraphic" in2="lens" scale="${scale/ratio}" xChannelSelector="R" yChannelSelector="G"/>`;
    svg.append(filter);
    props["--bend"]=`url(#${id})`;
    return {props,filter};
  }
  function update() {
    scheduled = 0;
    const visible = new Set();
    try {
      const boxes = elements.map(el => {
        const face = el.querySelector(".face");
        const finish = el.dataset.finish ?? root.dataset.concept;
        const primary = el.classList.contains("primary");
        if (solid.matches || (finish === "crystal" && el.classList.contains("service"))) return {el};
        const width = face.offsetWidth, height = face.offsetHeight;
        if (!width || !height) return {el};
        const radius = Math.min(height/2,parseFloat(getComputedStyle(face).borderRadius));
        const key = [finish,primary,width,height,radius,devicePixelRatio].join("/");
        return {el,key,args:[finish,primary,width,height,radius]};
      });
      for (const {el,key,args} of boxes) {
        if (key) visible.add(key);
        if (key === keys.get(el)) continue;
        for (const prop of ["--bend","--rim","--gold","--silver"]) el.style.removeProperty(prop);
        keys.set(el,key);
        if (!key) continue;
        if (!cache.has(key)) cache.set(key,maps(...args));
        const {props} = cache.get(key);
        for (const [prop,value] of Object.entries(props)) el.style.setProperty(prop,value);
      }
      // Retain only this layout's maps. All matching buttons share a single filter.
      for (const [key,entry] of cache) {
        if (visible.has(key)) continue;
        entry.filter?.remove();
        cache.delete(key);
      }
      root.dataset.optics = solid.matches ? "solid" : "shader";
    } catch (error) {
      root.dataset.optics = "fallback";
      console.warn("Using native glass",error);
    }
  }
  function schedule() {
    if (!scheduled) scheduled = requestAnimationFrame(update);
  }
  try {
    bake = renderer(sheet,true);
    if (!bake) { root.dataset.optics="fallback"; return; }
    liquidInk();
    const observer = new ResizeObserver(schedule);
    elements.forEach(el => observer.observe(el));
    new MutationObserver(schedule).observe(document.querySelector(".pitch .action"),{
      attributes:true,attributeFilter:["data-finish"],
    });
    solid.addEventListener("change",schedule);
    schedule();
  } catch (error) {
    root.dataset.optics="fallback";
    console.warn("Native material fallback",error);
  }
})();
