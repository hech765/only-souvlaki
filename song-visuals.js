/**
 * Left-pane per-song visual stage controller for Slowdive — Souvlaki.
 * Renders assigned visuals (#5 shader, #7 Liebespaar, #8 TV Girl Embrace, #10/#15/#17/#19 videos)
 * at a 30fps cap when visible and pauses cleanly when inactive or hidden.
 */

const ASCII_SONGS = [
  { id: 0, name: "Alison", c1: [0.96, 0.45, 0.71], c2: [0.98, 0.75, 0.35], c3: [0.45, 0.72, 0.98] },
  { id: 1, name: "When the Sun Hits", c1: [1.0, 0.94, 0.6], c2: [0.98, 0.58, 0.12], c3: [0.92, 0.22, 0.16] },
  { id: 2, name: "Souvlaki Space Station", c1: [0.51, 0.55, 0.98], c2: [0.76, 0.48, 0.98], c3: [0.14, 0.85, 0.94] },
  { id: 3, name: "Machine Gun", c1: [0.18, 0.84, 0.75], c2: [0.35, 0.62, 0.96], c3: [0.82, 0.88, 0.96] },
  { id: 4, name: "40 Days", c1: [0.98, 0.58, 0.24], c2: [0.96, 0.26, 0.42], c3: [0.99, 0.88, 0.32] },
  { id: 5, name: "Sing", c1: [0.4, 0.92, 0.96], c2: [0.66, 0.55, 0.98], c3: [0.42, 0.92, 0.72] },
  { id: 6, name: "Dagger", c1: [0.92, 0.9, 0.86], c2: [0.58, 0.54, 0.5], c3: [0.85, 0.48, 0.12] },
];

const RAMP_TV = " .'`,:;-~i!l+rcvxzXYUJCLQ0OZmwqpdbkhao#MW&8%B@$";

const FS_5 = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;
  uniform sampler2D u_atlas;
  uniform float u_song;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform vec3 u_c3;

  void main() {
    vec2 grid = vec2(114.0, 62.0);
    vec2 cell = floor(v_uv * grid);
    vec2 cellUv = fract(v_uv * grid);
    vec2 p = (cell + 0.5) / grid - 0.5;
    p.x *= u_res.x / max(u_res.y, 1.0);

    float r = length(p);
    float a = atan(p.y, p.x);
    float v = 0.0;

    if (u_song < 0.5) {
      v = 0.5 + 0.5 * sin(p.x * 5.0 + cos(p.y * 4.5 + u_time * 1.1) + u_time * 1.3);
    } else if (u_song < 1.5) {
      v = 0.5 + 0.5 * sin(r * 14.0 - u_time * 2.8 + sin(a * 6.0 + u_time * 0.9) * 1.2);
    } else if (u_song < 2.5) {
      v = 0.5 + 0.5 * sin(3.5 / (r + 0.12) - u_time * 2.4 + a * 3.0);
    } else if (u_song < 3.5) {
      v = 0.5 + 0.5 * sin(p.x * 11.0 + u_time * 1.6) * cos(p.y * 10.0 - u_time * 1.4);
    } else if (u_song < 4.5) {
      v = 0.5 + 0.25 * sin(p.x * 8.0 + u_time * 2.1) + 0.25 * cos(p.y * 9.0 - u_time * 1.8 + r * 4.0);
    } else if (u_song < 5.5) {
      v = 0.5 + 0.5 * sin(p.y * 12.0 + sin(p.x * 6.0 + u_time) * 2.2 - u_time * 1.5);
    } else {
      v = clamp(0.95 - r * 1.1, 0.0, 1.0) * (0.55 + 0.45 * sin(p.y * 12.0 + u_time * 1.8));
    }

    float charIdx = floor(clamp(v, 0.0, 0.99) * 15.0);
    vec2 aUv = vec2((charIdx + cellUv.x) / 16.0, 1.0 - cellUv.y);
    float glyph = texture2D(u_atlas, aUv).r;

    float cm = fract(v * 1.8 + u_time * 0.12);
    vec3 col = cm < 0.33 ? mix(u_c1, u_c2, cm * 3.0)
             : cm < 0.66 ? mix(u_c2, u_c3, (cm - 0.33) * 3.0)
             : mix(u_c3, u_c1, (cm - 0.66) * 3.0);
    col *= (0.35 + v * 0.95);

    gl_FragColor = vec4(mix(vec3(0.016, 0.016, 0.024), col, glyph), 1.0);
  }
`;

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createSongVisualStage(els) {
  const {
    stageShell,
    mediaWrap,
    glCanvas,
    hudCanvas,
    kissCanvas,
    videoEl,
    emptyEl,
    emptyTitleEl,
    onFrame,
  } = els;

  const hCtx = hudCanvas.getContext("2d");
  const FRAME_INTERVAL = 1000 / 30;

  let currentTrack = null;
  let active = false;
  let paused = false;
  let rafId = 0;
  let phase = 0;
  let lastDrawTs = 0;
  let kissRenderer = null;
  let souvlakiInitSrc = "";
  let sunsetInitSrc = "";
  let fadeTimer = 0;

  // WebGL1 setup for #5 shader
  const gl = glCanvas.getContext("webgl", { alpha: false, antialias: false });
  let glProg = null;
  if (gl) {
    try {
      const atlasC = document.createElement("canvas");
      atlasC.width = 512;
      atlasC.height = 32;
      const aCtx = atlasC.getContext("2d");
      aCtx.fillStyle = "#000000";
      aCtx.fillRect(0, 0, 512, 32);
      const ATLAS_CHARS = " .,:;-=+*#%@08$M";
      aCtx.font = "bold 24px monospace";
      aCtx.textAlign = "center";
      aCtx.textBaseline = "middle";
      aCtx.fillStyle = "#FFFFFF";
      for (let i = 0; i < 16; i++) {
        aCtx.fillText(ATLAS_CHARS[i], i * 32 + 16, 17);
      }

      const atlasTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasC);

      const quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      const VS = `
        attribute vec2 a_pos;
        varying vec2 v_uv;
        void main() {
          v_uv = a_pos * 0.5 + 0.5;
          gl_Position = vec4(a_pos, 0.0, 1.0);
        }
      `;
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS_5));
      gl.linkProgram(prog);
      glProg = {
        prog,
        pos: gl.getAttribLocation(prog, "a_pos"),
        uTime: gl.getUniformLocation(prog, "u_time"),
        uRes: gl.getUniformLocation(prog, "u_res"),
        uAtlas: gl.getUniformLocation(prog, "u_atlas"),
        uSong: gl.getUniformLocation(prog, "u_song"),
        uC1: gl.getUniformLocation(prog, "u_c1"),
        uC2: gl.getUniformLocation(prog, "u_c2"),
        uC3: gl.getUniformLocation(prog, "u_c3"),
      };
    } catch {
      glProg = null;
    }
  }

  // Lazy TV Girl state (#8)
  const tvState = {
    loading: false,
    ready: false,
    srcLoaded: "",
    w: 240,
    h: 253,
    rgb: null,
    pink: null,
    blue: null,
    gridKey: "",
    cols: 68,
    rows: 42,
    X: null,
    Y: null,
    head: null,
    grain: null,
    jitter: null,
  };

  function ensureTvGirlImage(srcUrl) {
    if (tvState.srcLoaded === srcUrl && (tvState.ready || tvState.loading)) return;
    tvState.loading = true;
    tvState.srcLoaded = srcUrl;
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas");
      c.width = tvState.w;
      c.height = tvState.h;
      const cx = c.getContext("2d");
      cx.drawImage(im, 0, 0, tvState.w, tvState.h);
      const data = cx.getImageData(0, 0, tvState.w, tvState.h).data;
      const n = tvState.w * tvState.h;
      const rgb = new Float32Array(n * 3);
      const pink = new Float32Array(n);
      const blue = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const r = data[i * 4] / 255;
        const g = data[i * 4 + 1] / 255;
        const b = data[i * 4 + 2] / 255;
        rgb[i * 3] = r;
        rgb[i * 3 + 1] = g;
        rgb[i * 3 + 2] = b;
        pink[i] = Math.min(1, Math.max(0, (r - b) * 3));
        blue[i] = Math.min(1, Math.max(0, (b - r) * 3));
      }
      tvState.rgb = rgb;
      tvState.pink = pink;
      tvState.blue = blue;
      tvState.ready = true;
      tvState.loading = false;
      drawOnce();
    };
    im.src = srcUrl;
  }

  function ensureTvGrid(cols, rows) {
    const key = `${cols}x${rows}`;
    if (tvState.gridKey === key) return;
    tvState.gridKey = key;
    tvState.cols = cols;
    tvState.rows = rows;
    const n = cols * rows;
    const X = new Float32Array(n);
    const Y = new Float32Array(n);
    const head = new Float32Array(n);
    const scaleX = tvState.w / cols;
    const scaleY = tvState.h / rows;
    const hx0 = (560 / 720) * tvState.w;
    const hy0 = (250 / 759) * tvState.h;
    const hrx = (230 / 720) * tvState.w;
    const hry = (190 / 759) * tvState.h;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const px = (c + 0.5) * scaleX;
        const py = (r + 0.5) * scaleY;
        X[idx] = px;
        Y[idx] = py;
        head[idx] = Math.pow(
          Math.min(1, Math.max(0, 1 - Math.hypot((px - hx0) / hrx, (py - hy0) / hry))),
          0.7
        );
      }
    }
    const rng = makeRng(29);
    const grain = new Float32Array(24 * n);
    for (let k = 0; k < grain.length; k++) grain[k] = rng();
    const jitter = new Float32Array(n);
    for (let k = 0; k < n; k++) jitter[k] = rng() - 0.5;
    tvState.X = X;
    tvState.Y = Y;
    tvState.head = head;
    tvState.grain = grain;
    tvState.jitter = jitter;
  }

  function drawTvGirlFrame(ctx, w, h, time) {
    ctx.fillStyle = "#040406";
    ctx.fillRect(0, 0, w, h);
    if (!tvState.ready) return;

    const cols = 68;
    const rows = 42;
    ensureTvGrid(cols, rows);
    const DURATION = 20.0;
    const t = ((time % DURATION) + DURATION) % DURATION;
    const TAU = Math.PI * 2;
    const br = 0.5 - 0.5 * Math.cos((TAU * 4 * t) / DURATION);
    const sc = 1 + 0.011 * br;
    const lp = 0.16 * Math.sin((TAU * 2 * t) / DURATION);
    const chestX = (430 / 720) * tvState.w;
    const chestY = (640 / 759) * tvState.h;
    const neckX = (470 / 720) * tvState.w;
    const neckY = (330 / 759) * tvState.h;
    const dyBreath = (3.5 / 759) * tvState.h * br;
    const gOff = (Math.floor(t * 12) % 24) * cols * rows;
    const topIdx = RAMP_TV.length - 1;
    const tw = tvState.w;
    const th = tvState.h;

    // Aspect-preserved (720 / 759) centering inside the unified full-bleed stage
    const targetAspect = 720 / 759;
    let drawH = h * 0.92;
    let drawW = drawH * targetAspect;
    if (drawW > w * 0.92) {
      drawW = w * 0.92;
      drawH = drawW / targetAspect;
    }
    const offX = (w - drawW) * 0.5;
    const offY = (h - drawH) * 0.44;
    const cw = drawW / cols;
    const ch = drawH / rows;

    ctx.font = `bold ${Math.max(8, Math.round(ch * 0.92))}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let lastKey = -1;

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const pIdx = j * cols + i;
        let ux = chestX + (tvState.X[pIdx] - chestX) / sc;
        let uy = chestY + (tvState.Y[pIdx] - chestY) / sc + dyBreath;
        const ang = -0.016 * br * tvState.head[pIdx];
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rx = ux - neckX;
        const ry = uy - neckY;
        ux = neckX + rx * ca + ry * sa - 0.5;
        uy = neckY - rx * sa + ry * ca - 0.5;

        const x0 = Math.max(0, Math.min(tw - 1, Math.floor(ux)));
        const y0 = Math.max(0, Math.min(th - 1, Math.floor(uy)));
        const x1 = Math.max(0, Math.min(tw - 1, x0 + 1));
        const y1 = Math.max(0, Math.min(th - 1, y0 + 1));
        const fx = Math.min(1, Math.max(0, ux - x0));
        const fy = Math.min(1, Math.max(0, uy - y0));
        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;
        const i00 = y0 * tw + x0;
        const i10 = y0 * tw + x1;
        const i01 = y1 * tw + x0;
        const i11 = y1 * tw + x1;

        let rr =
          tvState.rgb[i00 * 3] * w00 +
          tvState.rgb[i10 * 3] * w10 +
          tvState.rgb[i01 * 3] * w01 +
          tvState.rgb[i11 * 3] * w11;
        let gg =
          tvState.rgb[i00 * 3 + 1] * w00 +
          tvState.rgb[i10 * 3 + 1] * w10 +
          tvState.rgb[i01 * 3 + 1] * w01 +
          tvState.rgb[i11 * 3 + 1] * w11;
        let bb =
          tvState.rgb[i00 * 3 + 2] * w00 +
          tvState.rgb[i10 * 3 + 2] * w10 +
          tvState.rgb[i01 * 3 + 2] * w01 +
          tvState.rgb[i11 * 3 + 2] * w11;

        const pk =
          tvState.pink[i00] * w00 + tvState.pink[i10] * w10 + tvState.pink[i01] * w01 + tvState.pink[i11] * w11;
        const bl =
          tvState.blue[i00] * w00 + tvState.blue[i10] * w10 + tvState.blue[i01] * w01 + tvState.blue[i11] * w11;
        const mod = 1 + lp * pk - lp * bl;
        rr = Math.min(1.2, Math.max(0, rr * mod));
        gg = Math.min(1.2, Math.max(0, gg * mod));
        bb = Math.min(1.2, Math.max(0, bb * mod));

        const mx = Math.max(rr, gg, bb);
        const mxMod = mx > 0.08 ? 0.05 * (tvState.grain[gOff + pIdx] - 0.5) : 0;
        const dens = 0.015 + 0.6 * Math.pow(Math.min(1, Math.max(0, mx * 1.3 + mxMod)), 1.05);
        if (dens < 0.03) continue;

        const jit = dens > 0.05 ? tvState.jitter[pIdx] : 0;
        const gIdx = Math.max(
          0,
          Math.min(topIdx, Math.round(Math.pow(Math.min(1, dens * 1.5), 0.6) * topIdx + jit))
        );
        const glyph = RAMP_TV[gIdx];
        if (glyph === " ") continue;

        const cr = Math.round(Math.min(1, Math.pow(Math.min(1, rr), 0.75) * 1.4) * 255) & 248;
        const cg = Math.round(Math.min(1, Math.pow(Math.min(1, gg), 0.75) * 1.4) * 255) & 248;
        const cb = Math.round(Math.min(1, Math.pow(Math.min(1, bb), 0.75) * 1.4) * 255) & 248;
        const key = (cr << 16) | (cg << 8) | cb;
        if (key !== lastKey) {
          lastKey = key;
          ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        }
        ctx.fillText(glyph, offX + (i + 0.5) * cw, offY + (j + 0.5) * ch);
      }
    }
  }

  function drawCenteredHud(ctx, w, h, targetAspect, drawFn) {
    ctx.fillStyle = "#040406";
    ctx.fillRect(0, 0, w, h);
    let drawH = h * 0.92;
    let drawW = drawH * targetAspect;
    if (drawW > w * 0.92) {
      drawW = w * 0.92;
      drawH = drawW / targetAspect;
    }
    const offX = (w - drawW) * 0.5;
    const offY = (h - drawH) * 0.44;
    ctx.save();
    ctx.translate(offX, offY);
    drawFn(ctx, drawW, drawH);
    ctx.restore();
  }

  function sizeHud() {
    const rect = stageShell.getBoundingClientRect();
    const isV2 = currentTrack?.visual?.kind === "sunset_kinetic_v2";
    const dpr = isV2
      ? Math.min(Math.max(window.devicePixelRatio || 1, 1.8), 2.0)
      : Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(320, Math.round((rect.width || 560) * dpr));
    const h = Math.max(240, Math.round((rect.height || 420) * dpr));
    if (hudCanvas.width !== w || hudCanvas.height !== h) {
      hudCanvas.width = w;
      hudCanvas.height = h;
    }
    return { w, h };
  }

  function renderShader5(w, h, songIdx) {
    if (!glProg) return;
    if (glCanvas.width !== w || glCanvas.height !== h) {
      glCanvas.width = w;
      glCanvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.useProgram(glProg.prog);
    gl.enableVertexAttribArray(glProg.pos);
    gl.vertexAttribPointer(glProg.pos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(glProg.uTime, phase);
    gl.uniform2f(glProg.uRes, w, h);
    gl.uniform1i(glProg.uAtlas, 0);
    const s = ASCII_SONGS[songIdx] || ASCII_SONGS[0];
    gl.uniform1f(glProg.uSong, s.id);
    gl.uniform3f(glProg.uC1, s.c1[0], s.c1[1], s.c1[2]);
    gl.uniform3f(glProg.uC2, s.c2[0], s.c2[1], s.c2[2]);
    gl.uniform3f(glProg.uC3, s.c3[0], s.c3[1], s.c3[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function drawOnce() {
    const v = currentTrack ? currentTrack.visual : null;
    if (!v) return;

    if (v.kind === "video") {
      if (videoEl.dataset.src !== v.src) {
        videoEl.dataset.src = v.src;
        videoEl.poster = v.poster || "";
        videoEl.src = v.src;
        videoEl.currentTime = 0;
      }
      if (active && !paused && !document.hidden) {
        if (videoEl.paused) videoEl.play().catch(() => {});
      } else if (!videoEl.paused) {
        videoEl.pause();
      }
      return;
    }

    if (v.kind === "liebespaar") {
      if (!kissRenderer && window.Showcase777 && typeof window.Showcase777.createLiebespaarRenderer === "function") {
        kissRenderer = window.Showcase777.createLiebespaarRenderer(kissCanvas);
      }
      if (kissRenderer) kissRenderer.render(phase % 24.0);
      return;
    }

    const { w, h } = sizeHud();
    if (v.kind === "shader5") {
      renderShader5(w, h, v.songIdx ?? 0);
    } else if (v.kind === "tv_girl" && hCtx) {
      drawTvGirlFrame(hCtx, w, h, phase);
    } else if (v.kind === "souvlaki_psychedelic" && hCtx && window.Showcase777?.drawSouvlakiKineticFrame) {
      drawCenteredHud(hCtx, w, h, 1, (ctx, cw, ch) => {
        window.Showcase777.drawSouvlakiKineticFrame(ctx, cw, ch, phase);
      });
    } else if (v.kind === "sunset_waves" && hCtx && window.Showcase777?.drawSunsetAnimatedFrame) {
      drawCenteredHud(hCtx, w, h, 360 / 423, (ctx, cw, ch) => {
        window.Showcase777.drawSunsetAnimatedFrame(ctx, cw, ch, phase);
      });
    } else if (v.kind === "sunset_kinetic_v2" && hCtx && window.Showcase777?.drawSunsetKineticV2Frame) {
      drawCenteredHud(hCtx, w, h, 360 / 423, (ctx, cw, ch) => {
        window.Showcase777.drawSunsetKineticV2Frame(ctx, cw, ch, phase);
      });
    }
  }

  function syncSurfaceVisibility() {
    const v = currentTrack ? currentTrack.visual : null;
    const isEmpty = !v;
    const isVideo = Boolean(v && v.kind === "video");
    const isKiss = Boolean(v && v.kind === "liebespaar");
    const isGL = Boolean(v && v.kind === "shader5");
    const isHud = Boolean(v && ["tv_girl", "souvlaki_psychedelic", "sunset_waves", "sunset_kinetic_v2"].includes(v.kind));

    glCanvas.hidden = !isGL;
    hudCanvas.hidden = !isHud;
    kissCanvas.hidden = !isKiss;
    videoEl.hidden = !isVideo;
    emptyEl.hidden = !isEmpty;

    if (!isVideo && !videoEl.paused) {
      videoEl.pause();
    }

    if (isEmpty && emptyTitleEl && currentTrack) {
      emptyTitleEl.textContent = currentTrack.title;
    }
    if (v && v.kind === "tv_girl") {
      ensureTvGirlImage(v.image);
    } else if (v && v.kind === "souvlaki_psychedelic" && window.Showcase777?.initSouvlaki && souvlakiInitSrc !== v.image) {
      souvlakiInitSrc = v.image;
      window.Showcase777.initSouvlaki(v.image, () => {
        if (active) drawOnce();
      });
    } else if (
      v &&
      (v.kind === "sunset_waves" || v.kind === "sunset_kinetic_v2") &&
      window.Showcase777?.initSunset &&
      sunsetInitSrc !== v.image
    ) {
      sunsetInitSrc = v.image;
      window.Showcase777.initSunset(v.image, () => {
        if (active) drawOnce();
      });
    }
  }

  function triggerCrossfade() {
    if (!mediaWrap || !active) return;
    clearTimeout(fadeTimer);
    mediaWrap.classList.add("is-fading");
    fadeTimer = window.setTimeout(() => {
      requestAnimationFrame(() => mediaWrap.classList.remove("is-fading"));
    }, 35);
  }

  function tick(ts) {
    const v = currentTrack ? currentTrack.visual : null;
    const needsRaf = Boolean(active && !paused && !document.hidden && v && v.kind !== "video");
    if (!needsRaf) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (lastDrawTs && ts - lastDrawTs < FRAME_INTERVAL) return;
    lastDrawTs = ts;
    phase += 1 / 30;
    drawOnce();
    if (typeof onFrame === "function") onFrame();
  }

  function syncLoop() {
    const v = currentTrack ? currentTrack.visual : null;
    if (v && v.kind === "video") {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      drawOnce();
      return;
    }

    const shouldRun = Boolean(active && !paused && !document.hidden && v);
    if (shouldRun && !rafId) {
      lastDrawTs = 0;
      drawOnce();
      rafId = requestAnimationFrame(tick);
    } else if (!shouldRun && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  return {
    setTrack(track) {
      const prevId = currentTrack?.id;
      const prevKind = currentTrack?.visual?.kind;
      const nextKind = track?.visual?.kind;
      if ((nextKind === "liebespaar" || nextKind === "souvlaki_psychedelic") && prevKind !== nextKind) {
        phase = 0;
      }
      currentTrack = track;
      if (prevId && track && prevId !== track.id) {
        triggerCrossfade();
      }
      syncSurfaceVisibility();
      if (active) drawOnce();
      syncLoop();
    },
    setActive(nextActive) {
      active = Boolean(nextActive);
      if (active) drawOnce();
      syncLoop();
    },
    setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      syncLoop();
    },
    resize() {
      if (active) drawOnce();
    },
    syncVisibility() {
      syncLoop();
    },
  };
}
