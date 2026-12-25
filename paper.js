/* Slate Chalk, the same sheet as Shell's desktop (walls.glsl, paper). */
(() => {
  const canvas = document.getElementById("paper");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  if (!gl) return;

  const vert = `
    attribute vec2 a;
    void main() { gl_Position = vec4(a, 0.0, 1.0); }
  `;
  const frag = `
    precision highp float;
    uniform vec2 size;
    uniform float dpr;
    uniform float time;
    uniform vec4 touch;
    uniform vec2 ring;
    uniform float live;

    float hash(vec2 p) {
      vec2 q = fract(p * vec2(123.34, 456.21));
      q += dot(q, q + 45.32);
      return fract(q.x * q.y);
    }
    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }
    float fbm(vec2 p) {
      float s = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        s += a * vnoise(p);
        p = p * 2.03 + vec2(17.1, 9.2);
        a *= 0.5;
      }
      return s;
    }
    float line(float d, float width, float px) {
      return clamp((width * 0.5 - abs(d)) / px + 0.5, 0.0, 1.0);
    }
    vec2 ruled(vec2 p, float side, float px) {
      vec2 on = floor(p / side + 0.5) * side;
      return abs(p - (floor(on / px) + 0.5) * px);
    }

    void main() {
      float px = 1.0 / dpr;
      vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
      vec3 top = vec3(0.086275, 0.109804, 0.137255);
      vec3 bottom = vec3(0.066667, 0.086275, 0.105882);
      vec3 ink = vec3(0.929412, 0.921569, 0.894118);
      vec3 primary = vec3(0.909804, 0.721569, 0.427451);
      vec3 secondary = vec3(0.619608, 0.772549, 0.909804);
      float H = max(size.y, 1.0);
      vec3 col = mix(top, bottom, clamp(p.y / H, 0.0, 1.0));
      float t = time * live;
      float smudge = fbm(p / 140.0 + vec2(t * 0.004, 0.0));
      col += ink * (0.045 * smudge + 0.03 * fbm(p / 30.0) * smudge);
      col += (hash(floor(p / 1.2)) - 0.5) * 0.012;

      vec2 hand = touch.xy;
      float dh = length(p - hand);
      float lens = 1.0 + 1.7 * touch.z * live * exp(-(dh * dh) / (190.0 * 190.0));
      vec2 minor = clamp(1.0 - ruled(p, 24.0, px), 0.0, 1.0);
      vec2 major = clamp(1.0 - ruled(p, 120.0, px), 0.0, 1.0);
      float gm = max(minor.x, minor.y);
      float gM = max(major.x, major.y);
      col = mix(col, ink, clamp((gm * 0.032 + gM * 0.055) * lens, 0.0, 1.0));

      float since = touch.w;
      if (live > 0.5 && since < 1.6) {
        vec2 at = (dot(ring, ring) > 0.0) ? ring : hand;
        float dr = length(p - at);
        col = mix(col, primary, line(dr - since * 420.0, 1.5, px) * (1.0 - since / 1.6) * 0.85);
        col = mix(col, secondary, line(dr - since * 310.0, 1.0, px) * (1.0 - since / 1.6) * 0.45);
      }

      col = mix(col, bottom, smoothstep(H - 170.0, H, p.y) * 0.45);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = {
    size: gl.getUniformLocation(prog, "size"),
    dpr: gl.getUniformLocation(prog, "dpr"),
    time: gl.getUniformLocation(prog, "time"),
    touch: gl.getUniformLocation(prog, "touch"),
    ring: gl.getUniformLocation(prog, "ring"),
    live: gl.getUniformLocation(prog, "live"),
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let hand = { x: -9999, y: -9999, on: 0 };
  let click = { x: 0, y: 0, at: -10 };
  let start = performance.now();

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = innerWidth, h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = (now) => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const live = reduced.matches ? 0 : 1;
    const t = (now - start) / 1000;
    const since = (now - click.at) / 1000;
    gl.uniform2f(u.size, innerWidth, innerHeight);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1f(u.time, t);
    gl.uniform4f(u.touch, hand.x, hand.y, hand.on, since);
    gl.uniform2f(u.ring, click.x, click.y);
    gl.uniform1f(u.live, live);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (live && !document.hidden) requestAnimationFrame(draw);
  };

  addEventListener("resize", () => { resize(); draw(performance.now()); });
  addEventListener("pointermove", (e) => {
    hand = { x: e.clientX, y: e.clientY, on: 1 };
  });
  addEventListener("pointerleave", () => { hand.on = 0; });
  addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button, input, textarea")) return;
    click = { x: e.clientX, y: e.clientY, at: performance.now() };
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !reduced.matches) requestAnimationFrame(draw);
  });
  reduced.addEventListener("change", () => { draw(performance.now()); });

  resize();
  requestAnimationFrame(draw);
})();
