// Each canvas owns its program and textures for the lifetime of the route.
export function createPass(
  canvas: HTMLCanvasElement,
  fragment: string,
  alpha = false,
) {
  const gl = canvas.getContext("webgl", {
    alpha,
    antialias: false,
    premultipliedAlpha: alpha,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  const sources = [
    [
      gl.VERTEX_SHADER,
      "attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}",
    ],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const;
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const pos = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (
    let i = 0;
    i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    i++
  ) {
    const info = gl.getActiveUniform(program, i);
    if (info) u[info.name] = gl.getUniformLocation(program, info.name);
  }
  const textures: WebGLTexture[] = [];
  return {
    gl,
    u,
    texture(unit: number, name: string, source: TexImageSource | ImageData) {
      const texture = gl.createTexture();
      if (!texture) return;
      textures.push(texture);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (source instanceof ImageData)
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          source.width,
          source.height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source.data,
        );
      else
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source,
        );
      gl.uniform1i(u[name], unit);
    },
    dispose() {
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export async function loadArt(src: string) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  return image;
}

// Suspend animation off screen, in background tabs, and when the user prefers reduced motion.
export function watchCanvas(
  canvas: HTMLCanvasElement,
  draw: (time: number, reduced: boolean) => void,
  continuous = () => true,
) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    frame = 0;
  const tick = (time: number) => {
    frame = 0;
    draw(time, motion.matches);
    if (!motion.matches && continuous()) frame = requestAnimationFrame(tick);
  };
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener("change", refresh);
  return {
    refresh,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      motion.removeEventListener("change", refresh);
    },
  };
}
