(function () {
  window.Showcase777 = window.Showcase777 || {};
  const RAMP_TV = " .'`,:;-~i!l+rcvxzXYUJCLQ0OZmwqpdbkhao#MW&8%B@$";

  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function bilinearSample(buf, tw, th, ux, uy, stride, outOffset, out) {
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
    for (let c = 0; c < stride; c++) {
      out[outOffset + c] =
        buf[i00 * stride + c] * w00 +
        buf[i10 * stride + c] * w10 +
        buf[i01 * stride + c] * w01 +
        buf[i11 * stride + c] * w11;
    }
  }

  const tvState = {
    ready: false,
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

  window.Showcase777.initTvGirl = function (srcUrl, onReady) {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas");
      c.width = tvState.w; c.height = tvState.h;
      const cx = c.getContext("2d");
      cx.drawImage(im, 0, 0, tvState.w, tvState.h);
      const data = cx.getImageData(0, 0, tvState.w, tvState.h).data;
      const n = tvState.w * tvState.h;
      const rgb = new Float32Array(n * 3);
      const pink = new Float32Array(n);
      const blue = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const r = data[i * 4] / 255, g = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255;
        rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = b;
        pink[i] = Math.min(1, Math.max(0, (r - b) * 3));
        blue[i] = Math.min(1, Math.max(0, (b - r) * 3));
      }
      tvState.rgb = rgb; tvState.pink = pink; tvState.blue = blue; tvState.ready = true;
      if (onReady) onReady();
    };
    im.src = srcUrl;
  };

  function ensureTvGrid(cols, rows) {
    const key = cols + "x" + rows;
    if (tvState.gridKey === key) return;
    tvState.gridKey = key; tvState.cols = cols; tvState.rows = rows;
    const n = cols * rows;
    const X = new Float32Array(n), Y = new Float32Array(n), head = new Float32Array(n);
    const scaleX = tvState.w / cols, scaleY = tvState.h / rows;
    const hx0 = (560 / 720) * tvState.w, hy0 = (250 / 759) * tvState.h;
    const hrx = (230 / 720) * tvState.w, hry = (190 / 759) * tvState.h;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const px = (c + 0.5) * scaleX, py = (r + 0.5) * scaleY;
        X[idx] = px; Y[idx] = py;
        head[idx] = Math.pow(Math.min(1, Math.max(0, 1 - Math.hypot((px - hx0) / hrx, (py - hy0) / hry))), 0.7);
      }
    }
    const rng = makeRng(29);
    const grain = new Float32Array(24 * n);
    for (let k = 0; k < grain.length; k++) grain[k] = rng();
    const jitter = new Float32Array(n);
    for (let k = 0; k < n; k++) jitter[k] = rng() - 0.5;
    tvState.X = X; tvState.Y = Y; tvState.head = head; tvState.grain = grain; tvState.jitter = jitter;
  }

  window.Showcase777.drawTvGirlFrame = function (ctx, w, h, time) {
    ctx.fillStyle = "#040406";
    ctx.fillRect(0, 0, w, h);
    if (!tvState.ready) return;
    const cols = 68, rows = 42;
    ensureTvGrid(cols, rows);
    const DURATION = 20.0;
    const t = ((time % DURATION) + DURATION) % DURATION;
    const TAU = Math.PI * 2;
    const br = 0.5 - 0.5 * Math.cos(TAU * 4 * t / DURATION);
    const sc = 1 + 0.011 * br;
    const lp = 0.16 * Math.sin(TAU * 2 * t / DURATION);
    const chestX = (430 / 720) * tvState.w, chestY = (640 / 759) * tvState.h;
    const neckX = (470 / 720) * tvState.w, neckY = (330 / 759) * tvState.h;
    const dyBreath = (3.5 / 759) * tvState.h * br;
    const gOff = (Math.floor(t * 12) % 24) * cols * rows;
    const topIdx = RAMP_TV.length - 1, tw = tvState.w, th = tvState.h;
    const cw = w / cols, ch = h / rows;

    ctx.font = `bold ${Math.max(8, Math.round(ch * 0.92))}px monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    let lastKey = -1;
    const sampleBuf = [0, 0, 0, 0, 0];

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const pIdx = j * cols + i;
        let ux = chestX + (tvState.X[pIdx] - chestX) / sc;
        let uy = chestY + (tvState.Y[pIdx] - chestY) / sc + dyBreath;
        const ang = -0.016 * br * tvState.head[pIdx];
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const rx = ux - neckX, ry = uy - neckY;
        ux = neckX + rx * ca + ry * sa - 0.5;
        uy = neckY - rx * sa + ry * ca - 0.5;
        bilinearSample(tvState.rgb, tw, th, ux, uy, 3, 0, sampleBuf);
        bilinearSample(tvState.pink, tw, th, ux, uy, 1, 3, sampleBuf);
        bilinearSample(tvState.blue, tw, th, ux, uy, 1, 4, sampleBuf);
        const mod = 1 + lp * sampleBuf[3] - lp * sampleBuf[4];
        const rr = Math.min(1.2, Math.max(0, sampleBuf[0] * mod));
        const gg = Math.min(1.2, Math.max(0, sampleBuf[1] * mod));
        const bb = Math.min(1.2, Math.max(0, sampleBuf[2] * mod));
        const mx = Math.max(rr, gg, bb);
        const mxMod = mx > 0.08 ? 0.05 * (tvState.grain[gOff + pIdx] - 0.5) : 0;
        const dens = 0.015 + 0.6 * Math.pow(Math.min(1, Math.max(0, mx * 1.3 + mxMod)), 1.05);
        if (dens < 0.03) continue;
        const jit = dens > 0.05 ? tvState.jitter[pIdx] : 0;
        const glyph = RAMP_TV[Math.max(0, Math.min(topIdx, Math.round(Math.pow(Math.min(1, dens * 1.5), 0.6) * topIdx + jit)))];
        if (glyph === " ") continue;
        const cr = Math.round(Math.min(1, Math.pow(Math.min(1, rr), 0.75) * 1.4) * 255) & 248;
        const cg = Math.round(Math.min(1, Math.pow(Math.min(1, gg), 0.75) * 1.4) * 255) & 248;
        const cb = Math.round(Math.min(1, Math.pow(Math.min(1, bb), 0.75) * 1.4) * 255) & 248;
        const key = (cr << 16) | (cg << 8) | cb;
        if (key !== lastKey) { lastKey = key; ctx.fillStyle = `rgb(${cr},${cg},${cb})`; }
        ctx.fillText(glyph, (i + 0.5) * cw, (j + 0.5) * ch);
      }
    }
  };

  const souvlakiState = {
    ready: false,
    w: 360,
    h: 360,
    rgb: null,
    warm: null,
    cool: null,
    gridKey: "",
    cols: 112,
    rows: 70,
    sub: 2,
    X: null,
    Y: null,
    headMask: null,
    grain: null,
    jitter: null,
  };

  window.Showcase777.initSouvlaki = function (srcUrl, onReady) {
    const im = new Image();
    im.onload = () => {
      const w = souvlakiState.w, h = souvlakiState.h;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const cx = c.getContext("2d");
      cx.drawImage(im, 0, 0, w, h);
      const data = cx.getImageData(0, 0, w, h).data;
      const n = w * h;
      const rgb = new Float32Array(n * 3);
      const warm = new Float32Array(n);
      const cool = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const r = data[i * 4] / 255;
        const g = data[i * 4 + 1] / 255;
        const b = data[i * 4 + 2] / 255;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = b;
        warm[i] = Math.min(1, Math.max(0, (r - b) * 2.5));
        cool[i] = Math.min(1, Math.max(0, (b - r) * 2.5 + Math.max(0, 0.35 - lum) * 0.5));
      }
      souvlakiState.rgb = rgb;
      souvlakiState.warm = warm;
      souvlakiState.cool = cool;
      souvlakiState.ready = true;
      if (onReady) onReady();
    };
    im.src = srcUrl;
  };

  function ensureSouvlakiGrid(cols, rows) {
    const key = cols + "x" + rows;
    if (souvlakiState.gridKey === key) return;
    souvlakiState.gridKey = key;
    souvlakiState.cols = cols;
    souvlakiState.rows = rows;
    const sub = souvlakiState.sub;
    const sCols = cols * sub, sRows = rows * sub;
    const sN = sCols * sRows;
    const n = cols * rows;
    const X = new Float32Array(sN);
    const Y = new Float32Array(sN);
    const headMask = new Float32Array(sN);
    const scaleX = souvlakiState.w / sCols;
    const scaleY = souvlakiState.h / sRows;
    // Gentle regional mask centering foreground figure (bottom-right) for subtle tilt
    const hx0 = 0.72 * souvlakiState.w, hy0 = 0.80 * souvlakiState.h;
    const hrx = 0.32 * souvlakiState.w, hry = 0.28 * souvlakiState.h;
    for (let r = 0; r < sRows; r++) {
      for (let c = 0; c < sCols; c++) {
        const idx = r * sCols + c;
        const px = (c + 0.5) * scaleX;
        const py = (r + 0.5) * scaleY;
        X[idx] = px;
        Y[idx] = py;
        headMask[idx] = Math.pow(Math.min(1, Math.max(0, 1 - Math.hypot((px - hx0) / hrx, (py - hy0) / hry))), 0.8);
      }
    }
    const rng = makeRng(37);
    const grain = new Float32Array(24 * n);
    for (let k = 0; k < grain.length; k++) grain[k] = rng();
    const jitter = new Float32Array(n);
    for (let k = 0; k < n; k++) jitter[k] = (rng() - 0.5) * 0.5;
    souvlakiState.X = X;
    souvlakiState.Y = Y;
    souvlakiState.headMask = headMask;
    souvlakiState.grain = grain;
    souvlakiState.jitter = jitter;
  }

  window.Showcase777.drawSouvlakiFrame = function (ctx, w, h, time) {
    ctx.fillStyle = "#060608";
    ctx.fillRect(0, 0, w, h);
    if (!souvlakiState.ready) return;
    const cols = 112, rows = 70, sub = souvlakiState.sub;
    ensureSouvlakiGrid(cols, rows);
    const DURATION = 20.0;
    const t = ((time % DURATION) + DURATION) % DURATION;
    const TAU = Math.PI * 2;
    const br = 0.5 - 0.5 * Math.cos((TAU * 4 * t) / DURATION);
    const sc = 1 + 0.007 * br;
    const lp = 0.09 * Math.sin((TAU * 2 * t) / DURATION);
    const tw = souvlakiState.w, th = souvlakiState.h;
    const cx0 = 0.48 * tw, cy0 = 0.54 * th;
    const pivX = 0.68 * tw, pivY = 0.86 * th;
    const dyBreath = 1.1 * br;
    const gOff = (Math.floor(t * 12) % 24) * cols * rows;
    const topIdx = RAMP_TV.length - 1;
    const cw = w / cols, ch = h / rows;
    const sCols = cols * sub;
    const invSubArea = 1 / (sub * sub);
    const sampleBuf = [0, 0, 0, 0, 0];

    ctx.font = `bold ${Math.max(7, Math.round(ch * 0.94))}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let lastKey = -1;

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        let rr = 0, gg = 0, bb = 0, wm = 0, cm = 0;
        let pR = 0, pG = 0, pB = 0, pLum = 0;
        for (let sj = 0; sj < sub; sj++) {
          const sr = j * sub + sj;
          for (let si = 0; si < sub; si++) {
            const pIdx = sr * sCols + (i * sub + si);
            let ux = cx0 + (souvlakiState.X[pIdx] - cx0) / sc;
            let uy = cy0 + (souvlakiState.Y[pIdx] - cy0) / sc + dyBreath;
            const ang = -0.008 * br * souvlakiState.headMask[pIdx];
            const ca = Math.cos(ang), sa = Math.sin(ang);
            const rx = ux - pivX, ry = uy - pivY;
            ux = pivX + rx * ca + ry * sa - 0.5;
            uy = pivY - rx * sa + ry * ca - 0.5;
            bilinearSample(souvlakiState.rgb, tw, th, ux, uy, 3, 0, sampleBuf);
            bilinearSample(souvlakiState.warm, tw, th, ux, uy, 1, 3, sampleBuf);
            bilinearSample(souvlakiState.cool, tw, th, ux, uy, 1, 4, sampleBuf);
            const sr0 = sampleBuf[0], sg0 = sampleBuf[1], sb0 = sampleBuf[2];
            rr += sr0; gg += sg0; bb += sb0;
            wm += sampleBuf[3]; cm += sampleBuf[4];
            const sLum = 0.299 * sr0 + 0.587 * sg0 + 0.114 * sb0;
            if (sLum > pLum) { pLum = sLum; pR = sr0; pG = sg0; pB = sb0; }
          }
        }
        rr *= invSubArea; gg *= invSubArea; bb *= invSubArea;
        wm *= invSubArea; cm *= invSubArea;

        // Preserve thin high-contrast features (e.g. "slowdive • souvlaki", highlights, eyelashes)
        const meanLum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
        const edgeBoost = Math.min(0.42, Math.max(0, (pLum - meanLum - 0.08) * 1.4));
        rr = rr + (pR - rr) * edgeBoost;
        gg = gg + (pG - gg) * edgeBoost;
        bb = bb + (pB - bb) * edgeBoost;

        const mod = 1 + lp * wm - lp * cm;
        rr = Math.min(1, Math.max(0, rr * mod));
        gg = Math.min(1, Math.max(0, gg * mod));
        bb = Math.min(1, Math.max(0, bb * mod));

        const cIdx = j * cols + i;
        const lum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
        const mx = Math.max(rr, gg, bb);
        const base = 0.68 * lum + 0.32 * mx;
        const gMod = base > 0.05 ? 0.028 * (souvlakiState.grain[gOff + cIdx] - 0.5) : 0;
        const tone = Math.min(1, Math.max(0, (base + gMod - 0.015) / 0.97));
        const dens = Math.pow(tone, 0.72);
        if (dens < 0.018) continue;

        const jit = dens > 0.07 ? souvlakiState.jitter[cIdx] : 0;
        const glyph = RAMP_TV[Math.max(1, Math.min(topIdx, Math.round(dens * topIdx + jit)))];
        if (glyph === " ") continue;

        const cr = Math.round(Math.min(1, Math.pow(rr, 0.78) * 1.05) * 255) & 252;
        const cg = Math.round(Math.min(1, Math.pow(gg, 0.78) * 1.05) * 255) & 252;
        const cb = Math.round(Math.min(1, Math.pow(bb, 0.78) * 1.05) * 255) & 252;
        const key = (cr << 16) | (cg << 8) | cb;
        if (key !== lastKey) { lastKey = key; ctx.fillStyle = `rgb(${cr},${cg},${cb})`; }
        ctx.fillText(glyph, (i + 0.5) * cw, (j + 0.5) * ch);
      }
    }
  };

  const kineticSeeds = (function () {
    const rng = makeRng(777);
    return Array.from({ length: 72 }, () => ({
      x0: rng() * 112,
      y0: rng() * 70,
      vx: 2.8 + rng() * 5.2,
      vy: -(1.8 + rng() * 3.8),
      phase: rng() * Math.PI * 2,
      amp: 2.5 + rng() * 5.5,
      kind: Math.floor(rng() * 5),
    }));
  })();

  window.Showcase777.drawSouvlakiKineticFrame = function (ctx, w, h, time) {
    ctx.fillStyle = "#040406";
    ctx.fillRect(0, 0, w, h);
    if (!souvlakiState.ready) return;
    const cols = 112, rows = 70, sub = souvlakiState.sub;
    ensureSouvlakiGrid(cols, rows);
    const DURATION = 20.0;
    const t = ((time % DURATION) + DURATION) % DURATION;
    const TAU = Math.PI * 2;
    const br = 0.5 - 0.5 * Math.cos((TAU * 4 * t) / DURATION);
    const swayX = 4.5 * Math.sin(t * 1.35);
    const swayY = 3.2 * Math.cos(t * 1.05);
    const sc = 1 + 0.032 * Math.sin(t * 1.9) + 0.015 * br;
    const tw = souvlakiState.w, th = souvlakiState.h;
    const cx0 = 0.48 * tw, cy0 = 0.54 * th;
    const pivX = 0.68 * tw, pivY = 0.86 * th;
    const gOff = (Math.floor(t * 16) % 24) * cols * rows;
    const topIdx = RAMP_TV.length - 1;
    const cw = w / cols, ch = h / rows;
    const sCols = cols * sub;
    const invSubArea = 1 / (sub * sub);
    const sampleBuf = [0, 0, 0];
    const splitBufR = [0, 0, 0];
    const splitBufB = [0, 0, 0];

    // Psychedelic scan wave & caption spotlight
    const scanRow = ((t * 22) % (rows + 18)) - 9;
    const spotCol = ((t * 26) % 76) - 10;
    const introProg = Math.min(1, t / 0.55);

    // 4-stop Souvlaki psychedelic palette (rose, amber, teal, indigo)
    const pal = [
      [0.96, 0.45, 0.71],
      [0.98, 0.75, 0.24],
      [0.18, 0.86, 0.76],
      [0.52, 0.54, 0.98],
    ];

    ctx.font = `bold ${Math.max(7, Math.round(ch * 0.94))}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let lastKey = -1;

    for (let j = 0; j < rows; j++) {
      const scanDist = Math.abs(j - scanRow);
      const bandStrength = scanDist < 5.5 ? (1 - scanDist / 5.5) : 0;
      const ny = j / rows - 0.48;

      for (let i = 0; i < cols; i++) {
        const diag = (i / cols) * 0.55 + (j / rows) * 0.45;
        const lock = Math.min(1, Math.max(0, (introProg * 1.35 - diag) * 5.0));
        if (lock <= 0.02) continue;

        const nx = i / cols - 0.50;
        const rad = Math.hypot(nx * 1.15, ny);
        const polarAng = Math.atan2(ny, nx);

        // Liquid dream-pop displacement + swirling polar ripple
        const liqX = Math.sin(j * 0.21 + t * 2.8 + Math.cos(i * 0.13 - t * 1.8)) * 3.8;
        const liqY = Math.cos(i * 0.19 - t * 2.4 + Math.sin(j * 0.16 + t * 2.1)) * 3.0;
        const splitX = 2.6 * Math.sin(t * 1.7 + j * 0.11) + bandStrength * 4.5;
        const splitY = 1.6 * Math.cos(t * 1.3 + i * 0.09);

        let rr = 0, gg = 0, bb = 0;
        let pR = 0, pG = 0, pB = 0, pLum = 0;
        for (let sj = 0; sj < sub; sj++) {
          const sr = j * sub + sj;
          for (let si = 0; si < sub; si++) {
            const pIdx = sr * sCols + (i * sub + si);
            const hm = souvlakiState.headMask[pIdx];
            let ux = cx0 + (souvlakiState.X[pIdx] - cx0) / sc + swayX * (0.45 + 0.9 * hm) + liqX * (0.85 - 0.35 * hm);
            let uy = cy0 + (souvlakiState.Y[pIdx] - cy0) / sc + swayY * (0.45 + 0.8 * hm) + liqY * (0.85 - 0.35 * hm);
            const ang = -0.032 * Math.sin(t * 1.6) * hm;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            const rx = ux - pivX, ry = uy - pivY;
            ux = pivX + rx * ca + ry * sa - 0.5;
            uy = pivY - rx * sa + ry * ca - 0.5;

            // Chromatic RGB dispersion sampling across R / G / B
            bilinearSample(souvlakiState.rgb, tw, th, ux - splitX, uy - splitY, 3, 0, splitBufR);
            bilinearSample(souvlakiState.rgb, tw, th, ux, uy, 3, 0, sampleBuf);
            bilinearSample(souvlakiState.rgb, tw, th, ux + splitX, uy + splitY, 3, 0, splitBufB);
            const sr0 = splitBufR[0], sg0 = sampleBuf[1], sb0 = splitBufB[2];
            rr += sr0; gg += sg0; bb += sb0;
            const sLum = 0.299 * sr0 + 0.587 * sg0 + 0.114 * sb0;
            if (sLum > pLum) { pLum = sLum; pR = sr0; pG = sg0; pB = sb0; }
          }
        }
        rr *= invSubArea; gg *= invSubArea; bb *= invSubArea;

        const meanLum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
        const edgeBoost = Math.min(0.45, Math.max(0, (pLum - meanLum - 0.06) * 1.5));
        rr += (pR - rr) * edgeBoost;
        gg += (pG - gg) * edgeBoost;
        bb += (pB - bb) * edgeBoost;

        // Psychedelic polar + spiral plasma interference field
        const spiral = Math.sin(rad * 16.0 - t * 3.4 + Math.sin(polarAng * 4.0 + t * 1.3) * 1.8);
        const ripple = Math.sin(i * 0.16 - j * 0.12 - t * 3.6);
        const psy = 0.55 * spiral + 0.45 * ripple;

        // Smooth 4-stop iridescent hue cycling blended onto image luminance
        const huePos = (((psy * 0.5 + 0.5) * 2.2 + t * 0.28 + rad * 0.8) % 4 + 4) % 4;
        const h0 = Math.floor(huePos) % 4;
        const h1 = (h0 + 1) % 4;
        const hf = huePos - Math.floor(huePos);
        const pcR = pal[h0][0] + (pal[h1][0] - pal[h0][0]) * hf;
        const pcG = pal[h0][1] + (pal[h1][1] - pal[h0][1]) * hf;
        const pcB = pal[h0][2] + (pal[h1][2] - pal[h0][2]) * hf;

        // Blend psychedelic tint strongly into shadows/midtones & aura, keep facial highlights legible
        const tintMix = 0.42 + 0.28 * (1 - meanLum) + bandStrength * 0.35;
        const boost = 0.25 + meanLum * 1.05 + Math.max(0, psy) * 0.24;
        rr = Math.min(1, Math.max(0, rr * (1 - tintMix * 0.65) + pcR * tintMix * boost));
        gg = Math.min(1, Math.max(0, gg * (1 - tintMix * 0.65) + pcG * tintMix * boost));
        bb = Math.min(1, Math.max(0, bb * (1 - tintMix * 0.65) + pcB * tintMix * boost));

        // Rainbow spotlight sweep over bottom-left "slowdive • souvlaki" caption
        const inCaption = j >= 58 && j <= 65 && i >= 2 && i <= 58;
        const spot = inCaption ? Math.max(0, 1 - Math.abs(i - spotCol) / 7.5) : 0;
        if (spot > 0 && meanLum > 0.14) {
          rr = Math.min(1, rr + spot * 0.42);
          gg = Math.min(1, gg + spot * 0.35);
          bb = Math.min(1, bb + spot * 0.45);
        }

        const cIdx = j * cols + i;
        const lum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
        const mx = Math.max(rr, gg, bb);
        const base = 0.62 * lum + 0.38 * mx;
        const gMod = base > 0.05 ? 0.045 * (souvlakiState.grain[gOff + cIdx] - 0.5) : 0;
        const waveMod = 0.16 * psy * (0.28 + base);
        const tone = Math.min(1, Math.max(0, (base + gMod + waveMod - 0.01) / 0.96));
        const dens = Math.pow(tone, 0.70);
        if (dens < 0.025) continue;

        let glyph;
        if (lock < 0.95) {
          glyph = "*+~=/\\#%@"[(Math.floor(t * 22 + i * 3 + j * 7) & 7)];
        } else if (psy > 0.82 && dens > 0.35) {
          glyph = "*~@o"[(Math.floor(t * 10 + i + j) & 3)];
        } else {
          const jit = souvlakiState.jitter[cIdx] + psy * 3.8 + bandStrength * 5.0;
          glyph = RAMP_TV[Math.max(1, Math.min(topIdx, Math.round(dens * topIdx + jit)))];
        }
        if (glyph === " ") continue;

        const cr = Math.round(Math.min(1, Math.pow(rr, 0.74) * 1.12) * 255) & 252;
        const cg = Math.round(Math.min(1, Math.pow(gg, 0.74) * 1.12) * 255) & 252;
        const cb = Math.round(Math.min(1, Math.pow(bb, 0.74) * 1.12) * 255) & 252;
        const key = (cr << 16) | (cg << 8) | cb;
        if (key !== lastKey) { lastKey = key; ctx.fillStyle = `rgb(${cr},${cg},${cb})`; }
        ctx.fillText(glyph, (i + 0.5) * cw, (j + 0.5) * ch);
      }
    }

    // Swirling psychedelic ASCII orbs & stardust trails
    const sparkChars = ["*", "~", "o", "+", "@"];
    const sparkCols = ["#f472b6", "#fbbf24", "#2dd4bf", "#818cf8", "#fdf4ff"];
    for (let k = 0; k < kineticSeeds.length; k++) {
      const sp = kineticSeeds[k];
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.0 + sp.phase);
      if (pulse < 0.22) continue;
      const sx = ((sp.x0 + t * sp.vx + Math.sin(t * 2.1 + sp.phase) * sp.amp) % cols + cols) % cols;
      const sy = ((sp.y0 + t * sp.vy + Math.cos(t * 1.7 + sp.phase) * (sp.amp * 0.6)) % rows + rows) % rows;
      ctx.fillStyle = sparkCols[(sp.kind + Math.floor(t * 0.8)) % sparkCols.length];
      ctx.fillText(sparkChars[pulse > 0.8 ? 0 : sp.kind], (Math.floor(sx) + 0.5) * cw, (Math.floor(sy) + 0.5) * ch);
    }
  };

  const sunsetState = {
    ready: false,
    w: 360,
    h: 423,
    rgb: null,
    warm: null,
    cool: null,
    gridKey: "",
    cols: 108,
    rows: 80,
    sub: 2,
    X: null,
    Y: null,
    personMask: null,
    grain: null,
    jitter: null,
  };

  window.Showcase777.initSunset = function (srcUrl, onReady) {
    const im = new Image();
    im.onload = () => {
      const w = sunsetState.w, h = sunsetState.h;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const cx = c.getContext("2d");
      cx.drawImage(im, 0, 0, w, h);
      const data = cx.getImageData(0, 0, w, h).data;
      const n = w * h;
      const rgb = new Float32Array(n * 3);
      const warm = new Float32Array(n);
      const cool = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const r = data[i * 4] / 255;
        const g = data[i * 4 + 1] / 255;
        const b = data[i * 4 + 2] / 255;
        rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = b;
        warm[i] = Math.min(1, Math.max(0, (r - b) * 2.2));
        cool[i] = Math.min(1, Math.max(0, (g - r) * 2.6 + (b - r) * 1.8));
      }
      sunsetState.rgb = rgb;
      sunsetState.warm = warm;
      sunsetState.cool = cool;
      sunsetState.ready = true;
      if (onReady) onReady();
    };
    im.src = srcUrl;
  };

  function ensureSunsetGrid(cols, rows) {
    const key = cols + "x" + rows;
    if (sunsetState.gridKey === key) return;
    sunsetState.gridKey = key;
    sunsetState.cols = cols;
    sunsetState.rows = rows;
    const sub = sunsetState.sub;
    const sCols = cols * sub, sRows = rows * sub;
    const sN = sCols * sRows;
    const n = cols * rows;
    const X = new Float32Array(sN);
    const Y = new Float32Array(sN);
    const personMask = new Float32Array(sN);
    const scaleX = sunsetState.w / sCols;
    const scaleY = sunsetState.h / sRows;
    for (let r = 0; r < sRows; r++) {
      for (let c = 0; c < sCols; c++) {
        const idx = r * sCols + c;
        const px = (c + 0.5) * scaleX;
        const py = (r + 0.5) * scaleY;
        X[idx] = px;
        Y[idx] = py;
        const u = px / sunsetState.w, v = py / sunsetState.h;
        // Soft mask over lower-half foreground figures
        const pL = Math.max(0, 1 - Math.hypot((u - 0.36) / 0.19, (v - 0.72) / 0.28));
        const pR = Math.max(0, 1 - Math.hypot((u - 0.69) / 0.24, (v - 0.71) / 0.30));
        personMask[idx] = Math.min(1, Math.max(pL, pR));
      }
    }
    const rng = makeRng(840);
    const grain = new Float32Array(24 * n);
    for (let k = 0; k < grain.length; k++) grain[k] = rng();
    const jitter = new Float32Array(n);
    for (let k = 0; k < n; k++) jitter[k] = (rng() - 0.5) * 0.4;
    sunsetState.X = X;
    sunsetState.Y = Y;
    sunsetState.personMask = personMask;
    sunsetState.grain = grain;
    sunsetState.jitter = jitter;
  }

  function renderSunset(ctx, w, h, time, animated) {
    ctx.fillStyle = "#040406";
    ctx.fillRect(0, 0, w, h);
    if (!sunsetState.ready) return;

    const cols = 108, rows = 80, sub = sunsetState.sub;
    ensureSunsetGrid(cols, rows);
    const DURATION = 20.0;
    const t = animated ? ((time % DURATION) + DURATION) % DURATION : 0;
    const TAU = Math.PI * 2;
    const tw = sunsetState.w, th = sunsetState.h;
    const sCols = cols * sub;
    const invSubArea = 1 / (sub * sub);
    const cw = w / cols, ch = h / rows;
    const topIdx = RAMP_TV.length - 1;
    const sampleBuf = [0, 0, 0, 0, 0];

    const sunU = 0.675, sunV = 0.205, aspect = tw / th;
    const rays = [
      { ang: (43 * Math.PI) / 180, width: 0.020, strength: 1.0 },
      { ang: (68 * Math.PI) / 180, width: 0.024, strength: 0.65 },
      { ang: (102 * Math.PI) / 180, width: 0.036, strength: 0.72 },
      { ang: (130 * Math.PI) / 180, width: 0.022, strength: 1.0 },
      { ang: (154 * Math.PI) / 180, width: 0.028, strength: 0.52 },
      { ang: (-142 * Math.PI) / 180, width: 0.030, strength: 0.48 },
      { ang: (-38 * Math.PI) / 180, width: 0.030, strength: 0.48 },
    ];

    ctx.font = `bold ${Math.max(7, Math.round(ch * 0.94))}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let lastKey = -1;

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        let rr = 0, gg = 0, bb = 0, wm = 0, cm = 0;
        let pR = 0, pG = 0, pB = 0, pLum = 0;
        let mR = 2, mG = 2, mB = 2, mLum = 2;

        for (let sj = 0; sj < sub; sj++) {
          const sr = j * sub + sj;
          for (let si = 0; si < sub; si++) {
            const pIdx = sr * sCols + (i * sub + si);
            const ux = sunsetState.X[pIdx];
            const uy = sunsetState.Y[pIdx];
            bilinearSample(sunsetState.rgb, tw, th, ux, uy, 3, 0, sampleBuf);
            bilinearSample(sunsetState.warm, tw, th, ux, uy, 1, 3, sampleBuf);
            bilinearSample(sunsetState.cool, tw, th, ux, uy, 1, 4, sampleBuf);
            const sr0 = sampleBuf[0], sg0 = sampleBuf[1], sb0 = sampleBuf[2];
            rr += sr0; gg += sg0; bb += sb0;
            wm += sampleBuf[3]; cm += sampleBuf[4];
            const sLum = 0.299 * sr0 + 0.587 * sg0 + 0.114 * sb0;
            if (sLum > pLum) { pLum = sLum; pR = sr0; pG = sg0; pB = sb0; }
            if (sLum < mLum) { mLum = sLum; mR = sr0; mG = sg0; mB = sb0; }
          }
        }
        rr *= invSubArea; gg *= invSubArea; bb *= invSubArea;
        wm *= invSubArea; cm *= invSubArea;

        const meanLum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
        const hiBoost = Math.min(0.45, Math.max(0, (pLum - meanLum - 0.06) * 1.5));
        const loBoost = Math.min(0.40, Math.max(0, (meanLum - mLum - 0.08) * 1.3));
        if (hiBoost >= loBoost) {
          rr += (pR - rr) * hiBoost; gg += (pG - gg) * hiBoost; bb += (pB - bb) * hiBoost;
        } else {
          rr += (mR - rr) * loBoost; gg += (mG - gg) * loBoost; bb += (mB - bb) * loBoost;
        }

        const u = (i + 0.5) / cols;
        const v = (j + 0.5) / rows;
        const horizonV = 0.258 - 0.045 * u;
        const wave3 = Math.sin(u * (Math.PI * 6) - t * 2.8);
        const movingHorizonV = animated ? horizonV + 0.010 * wave3 : horizonV;
        const borderRow = Math.round(movingHorizonV * rows - 0.5);
        const inSky = animated ? (j < borderRow) : (v < horizonV);
        const du = (u - sunU) * aspect;
        const dv = v - sunV;
        const distSun = Math.hypot(du, dv);
        const ang = Math.atan2(dv, du);

        // #27 base reconstruction (identical sun, rays, sky, and static scene for both #27 and #28)
        const sunGlow = Math.exp(-(distSun * distSun) / 0.020) * 0.65 + Math.exp(-(distSun * distSun) / 0.0028) * 0.45;
        const waterCore = Math.exp(-((u - 0.625) * (u - 0.625) * aspect * aspect + (v - 0.37) * (v - 0.37)) / 0.0038);

        let rayBeam = 0;
        let rayAngle = 0;
        for (let rk = 0; rk < rays.length; rk++) {
          let da = Math.abs(ang - rays[rk].ang);
          if (da > Math.PI) da = TAU - da;
          const b = Math.exp(-(da * da) / (rays[rk].width * rays[rk].width * 0.55)) * rays[rk].strength;
          if (b > rayBeam) { rayBeam = b; rayAngle = rays[rk].ang; }
        }
        const rayAtten = Math.min(1, distSun * 6.0) * Math.exp(-distSun * 0.45);
        const rayEnergy = rayBeam * rayAtten;

        const beamGlow = (rayEnergy * 0.7 + sunGlow * 0.35 + waterCore * 0.45);
        rr = Math.min(1, Math.max(0, rr + beamGlow * 0.26));
        gg = Math.min(1, Math.max(0, gg + beamGlow * 0.24));
        bb = Math.min(1, Math.max(0, bb + beamGlow * 0.15));

        const lum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
        const onTopWaterBorder = animated && j === borderRow;
        let glyph;
        if (rayEnergy > 0.24 && distSun > 0.055) {
          const deg = ((rayAngle * 180) / Math.PI + 360) % 180;
          const dirCh = deg < 72 ? "\\" : deg < 110 ? "|" : "/";
          glyph = rayEnergy > 0.38 ? dirCh : "+";
        } else if (waterCore > 0.45) {
          glyph = waterCore > 0.75 ? "@" : "+";
        } else if (onTopWaterBorder) {
          glyph = wave3 > 0.35 ? "~" : wave3 > -0.35 ? "=" : "-";
        } else if (inSky && lum > 0.88) {
          const bloom = Math.min(1, Math.max(0, sunGlow * 0.95));
          const skyIdx = Math.max(2, Math.min(topIdx, Math.round(3 + Math.pow(bloom, 1.35) * (topIdx - 3))));
          glyph = RAMP_TV[skyIdx];
        } else {
          const tone = Math.min(1, Math.max(0, lum * 0.92));
          const dens = Math.pow(tone, 0.80);
          if (dens < 0.02) continue;
          glyph = RAMP_TV[Math.max(1, Math.min(topIdx, Math.round(dens * topIdx)))];
        }
        if (glyph === " ") continue;

        const cr = Math.round(Math.min(1, Math.pow(rr, 0.86) * 1.04) * 255) & 252;
        const cg = Math.round(Math.min(1, Math.pow(gg, 0.86) * 1.04) * 255) & 252;
        const cb = Math.round(Math.min(1, Math.pow(bb, 0.86) * 1.04) * 255) & 252;
        const key = (cr << 16) | (cg << 8) | cb;
        if (key !== lastKey) { lastKey = key; ctx.fillStyle = `rgb(${cr},${cg},${cb})`; }
        ctx.fillText(glyph, (i + 0.5) * cw, (j + 0.5) * ch);
      }
    }
  }

  window.Showcase777.drawSunsetStaticFrame = function (ctx, w, h) {
    renderSunset(ctx, w, h, 0, false);
  };

  window.Showcase777.drawSunsetAnimatedFrame = function (ctx, w, h, time) {
    renderSunset(ctx, w, h, time, true);
  };

  const roseStatic = (function initRose() {
    const rng = makeRng(2);
    function randn() {
      return Math.sqrt(-2 * Math.log(Math.max(1e-7, rng()))) * Math.cos(2 * Math.PI * rng());
    }
    function unit(v) {
      const len = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    }
    const LIGHT = unit([-0.5, 0.8, -0.6]);
    const BOXLIGHT = unit([-0.9, 1.0, -0.15]);
    const COLS = 88, ROWS = 50;
    const rStar = makeRng(3);
    const stars = new Float32Array(COLS * ROWS), phase = new Float32Array(COLS * ROWS), jitter = new Float32Array(COLS * ROWS);
    for (let k = 0; k < 70; k++) stars[Math.floor(rStar() * ROWS) * COLS + Math.floor(rStar() * COLS)] = 0.3 + rStar() * 0.7;
    for (let k = 0; k < stars.length; k++) { phase[k] = rStar() * 6.3; jitter[k] = (rStar() - 0.5) * 2.4; }

    const maskC = document.createElement("canvas");
    maskC.width = COLS; maskC.height = ROWS;
    const mCtx = maskC.getContext("2d");
    mCtx.fillStyle = "#000"; mCtx.fillRect(0, 0, COLS, ROWS);
    mCtx.fillStyle = "#fff"; mCtx.font = "bold 21px monospace";
    mCtx.textAlign = "center"; mCtx.textBaseline = "middle";
    mCtx.fillText("for you", COLS / 2, ROWS * 0.5);
    const mData = mCtx.getImageData(0, 0, COLS, ROWS).data;
    const solid = new Uint8Array(COLS * ROWS), wordCells = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (mData[(r * COLS + c) * 4] > 90) { solid[r * COLS + c] = 1; wordCells.push([r, c]); }
      }
    }
    const halo = new Uint8Array(COLS * ROWS);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (solid[r * COLS + c]) continue;
        let near = false;
        for (let dr = -1; dr <= 1 && !near; dr++) {
          for (let dc = -2; dc <= 2 && !near; dc++) {
            const rr = r + dr, cc = c + dc;
            if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && solid[rr * COLS + cc]) near = true;
          }
        }
        if (near) halo[r * COLS + c] = 1;
      }
    }
    const rWord = makeRng(7);
    const wordParts = wordCells.map(([tr, tc]) => ({
      tr, tc, launch: 12.6 + 1.5 * rWord(), sr: ROWS * 0.36 + randn() * 3.0, sc: COLS * 0.50 + randn() * 6.0, swirl: randn() * 9.0, rise: 8 + 11 * rWord(),
    }));

    function makeFaces(half, y0, y1, top, bottom, n = 12) {
      const pts = [];
      const rowsY = Math.max(4, Math.round(n * (y1 - y0) / (2 * half)));
      for (let iy = 0; iy < rowsY; iy++) {
        const yy = y0 + (iy / (rowsY - 1)) * (y1 - y0);
        for (let ix = 0; ix < n; ix++) {
          const aa = -half + (ix / (n - 1)) * 2 * half;
          pts.push([aa, yy, half, 0, 0, 1], [aa, yy, -half, 0, 0, -1], [half, yy, aa, 1, 0, 0], [-half, yy, aa, -1, 0, 0]);
        }
      }
      for (let ix = 0; ix < n; ix++) {
        const xx = -half + (ix / (n - 1)) * 2 * half;
        for (let iz = 0; iz < n; iz++) {
          const zz = -half + (iz / (n - 1)) * 2 * half;
          if (top) pts.push([xx, y1, zz, 0, 1, 0]);
          if (bottom) pts.push([xx, y0, zz, 0, -1, 0]);
        }
      }
      return pts.map(([px, py, pz, nx, ny, nz]) => ({
        p: [px, py, pz], n: [nx, ny, nz],
        edge: ((Math.abs(px + half) < 0.09 || Math.abs(px - half) < 0.09 ? 1 : 0) + (Math.abs(py - y0) < 0.09 || Math.abs(py - y1) < 0.09 ? 1 : 0) + (Math.abs(pz + half) < 0.09 || Math.abs(pz - half) < 0.09 ? 1 : 0)) >= 2,
        ribbon: (Math.abs(px) < 0.11 && Math.abs(nz) > 0.5) || (Math.abs(pz) < 0.11 && Math.abs(nx) > 0.5) || ((Math.abs(px) < 0.11 || Math.abs(pz) < 0.11) && ny > 0.5),
      }));
    }
    const bodyPts = makeFaces(0.85, -0.45, 0.45, true, true, 12);
    const lidPts = makeFaces(0.92, 0.42, 0.80, true, false, 12);
    const bowLoops = [-1, 1].map((sx) => {
      const arr = [];
      for (let k = -1; k <= 1; k++) {
        for (let i = 0; i < 42; i++) {
          const th = (i / 42) * Math.PI * 2;
          arr.push([sx * (0.3 + 0.26 * Math.cos(th)) + sx * 0.02 * k, 0.86 + 0.17 * Math.sin(th), 0.03 * k]);
        }
      }
      return arr;
    });
    const knot = Array.from({ length: 28 }, () => {
      const u = unit([randn(), randn(), randn()]);
      return [u[0] * 0.11, u[1] * 0.11 + 0.88, u[2] * 0.11];
    });
    const bowPieces = [...bowLoops, knot];
    const bowVel = [unit([-1, 0.9, 0.2]), unit([1, 0.9, -0.2]), unit([0, 1.4, 0.5])];
    const sparks = Array.from({ length: 70 }, (_, i) => [randn(), randn(), randn(), i / 70 * 2.8]);
    const PN = 24;
    const petals = Array.from({ length: PN }, (_, i) => {
      const fr = i / (PN - 1), th = i * 2.39996;
      return { fr, size: 0.34 + 0.66 * fr, rhat: [Math.cos(th), 0, Math.sin(th)], that: [-Math.sin(th), 0, Math.cos(th)], tint: 0.85 + 0.3 * rng(), fallIdx: i >= PN - 8 ? i - (PN - 8) : -1 };
    });
    const NCELL = COLS * ROWS;
    const bufs = {
      zbuf: new Float32Array(NCELL), gr: new Float32Array(NCELL), gg: new Float32Array(NCELL), gb: new Float32Array(NCELL),
      occupied: new Uint8Array(NCELL), tr: new Float32Array(NCELL), tg: new Float32Array(NCELL), tb: new Float32Array(NCELL),
      isLitWord: new Uint8Array(NCELL), isStarCell: new Uint8Array(NCELL),
    };
    return { COLS, ROWS, LIGHT, BOXLIGHT, stars, phase, jitter, halo, wordParts, bodyPts, lidPts, bowPieces, bowVel, sparks, petals, bufs };
  })();

  window.Showcase777.drawRoseForYouFrame = function (ctx, w, h, time) {
    const S = roseStatic, COLS = S.COLS, ROWS = S.ROWS, DURATION = 18.0;
    const t = ((time % DURATION) + DURATION) % DURATION;
    const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
    const boxYExact = (tt) => 4.6 + (-5.8) * (1 - Math.pow(1 - ease(tt / 2.8), 3));
    function mulR(x, y, z, rx, ry) {
      const cy = Math.cos(ry), sy = Math.sin(ry), x1 = cy * x + sy * z, z1 = -sy * x + cy * z;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      return [x1, cx * y - sx * z1, sx * y + cx * z1];
    }
    const NCELL = COLS * ROWS;
    const { zbuf, gr, gg, gb, occupied, tr, tg, tb, isLitWord, isStarCell } = S.bufs;
    zbuf.fill(1e9); gr.fill(0); gg.fill(0); gb.fill(0); occupied.fill(0); isLitWord.fill(0); isStarCell.fill(0);
    const F = 620, D = 5.2, CW = 6, CH = 11, k = COLS / 120;
    function splat(px, py, pz, r, g, b) {
      const z = pz + D; if (z <= 0.3) return;
      const col = Math.round(px / z * F / CW * k + COLS / 2 - 0.5);
      const row = Math.round(-py / z * F / CH * k + ROWS / 2 - 0.5);
      if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;
      const idx = row * COLS + col;
      if (z < zbuf[idx]) {
        zbuf[idx] = z; gr[idx] = Math.min(1, Math.max(0, r)); gg[idx] = Math.min(1, Math.max(0, g)); gb[idx] = Math.min(1, Math.max(0, b)); occupied[idx] = 1;
      }
    }
    const fadeBox = 1 - ease((t - 5.2) / 2.2), by = boxYExact(t), boxRy = 0.8 + 0.5 * t;
    if (fadeBox > 0.02) {
      for (const item of S.bodyPts) {
        const [px, py, pz] = mulR(item.p[0], item.p[1], item.p[2], -0.5, boxRy);
        const [nx, ny, nz] = mulR(item.n[0], item.n[1], item.n[2], -0.5, boxRy);
        const lam = Math.max(0, nx * S.BOXLIGHT[0] + ny * S.BOXLIGHT[1] + nz * S.BOXLIGHT[2]);
        let r = item.ribbon ? (0.3 + 0.9 * lam) : 0.5 * (0.12 + 1.1 * lam);
        let g = item.ribbon ? 0.78 * (0.3 + 0.9 * lam) : 0.18 * (0.12 + 1.1 * lam);
        let b = item.ribbon ? 0.22 * (0.3 + 0.9 * lam) : 0.85 * (0.12 + 1.1 * lam);
        if (item.edge) { r = Math.max(r, 0.5) * 1.2 + 0.15; g = Math.max(g, 0.5) * 1.2 + 0.15; b = Math.max(b, 0.5) * 1.2 + 0.15; }
        splat(1.25 * px, 1.25 * py + by, 1.25 * pz, r * fadeBox, g * fadeBox, b * fadeBox);
      }
      const lt = t - 3.4, lift = 1.4 * ease(lt / 1.4), tilt = 0.5 * ease(lt / 1.6);
      const cz = Math.cos(tilt), sz = Math.sin(tilt), lidFade = fadeBox * (1 - ease((t - 4.2) / 1.2));
      if (lidFade > 0.02) {
        for (const item of S.lidPts) {
          const lx0 = item.p[0], ly0 = item.p[1] - 0.6;
          const lx = lx0 * cz - ly0 * sz + 1.2 * ease(lt / 1.6), ly = lx0 * sz + ly0 * cz + 0.6 + lift;
          const [px, py, pz] = mulR(lx, ly, item.p[2], -0.5, boxRy);
          const nrx = item.n[0] * cz - item.n[1] * sz, nry = item.n[0] * sz + item.n[1] * cz;
          const [nx, ny, nz] = mulR(nrx, nry, item.n[2], -0.5, boxRy);
          const lam = Math.max(0, nx * S.BOXLIGHT[0] + ny * S.BOXLIGHT[1] + nz * S.BOXLIGHT[2]);
          let r = item.ribbon ? (0.3 + 0.9 * lam) : 0.5 * (0.12 + 1.1 * lam);
          let g = item.ribbon ? 0.78 * (0.3 + 0.9 * lam) : 0.18 * (0.12 + 1.1 * lam);
          let b = item.ribbon ? 0.22 * (0.3 + 0.9 * lam) : 0.85 * (0.12 + 1.1 * lam);
          if (item.edge) { r = Math.max(r, 0.5) * 1.2 + 0.15; g = Math.max(g, 0.5) * 1.2 + 0.15; b = Math.max(b, 0.5) * 1.2 + 0.15; }
          splat(1.25 * px, 1.25 * py + by, 1.25 * pz, r * lidFade, g * lidFade, b * lidFade);
        }
      }
      const bt = Math.max(t - 3.2, 0), bowFade = 1 - ease(bt / 1.3);
      if (bowFade > 0.02) {
        S.bowPieces.forEach((piece, bi) => {
          const v = S.bowVel[bi], dStep = 1.6 * Math.pow(bt, 1.5);
          for (const pt of piece) {
            const [px, py, pz] = mulR(pt[0] + v[0] * dStep, pt[1] + v[1] * dStep, pt[2] + v[2] * dStep, -0.5, boxRy);
            splat(1.25 * px, 1.25 * py + by, 1.25 * pz, bowFade, 0.78 * 1.1 * bowFade, 0.22 * 1.1 * bowFade);
          }
        });
      }
    }
    if (t < 3.9) {
      for (const sp of S.sparks) {
        const age = t - sp[3];
        if (age > 0 && age < 1.1) {
          const al = 1 - age / 1.1;
          splat(sp[0] * 0.35 * age, boxYExact(sp[3]) + 0.3 - age * 0.5 + sp[1] * 0.15, sp[2] * 0.2, al, 0.78 * al, 0.22 * al);
        }
      }
    }
    const gGrow = ease((t - 4.6) / 2.9), vanish = ease((t - 13.2) / 1.2), visStem = 1 - vanish;
    const tipPos = (gv) => [0.16 * Math.sin(2.4 * gv), -1.1 + gv * 2.0, 0];
    if (t > 4.6 && visStem > 0.02) {
      const ggCur = Math.max(gGrow, 0.01);
      for (let iv = 0; iv < 60; iv++) {
        const v = (iv / 59) * ggCur, cx = 0.16 * Math.sin(2.4 * v), cy = -1.1 + v * 2.0;
        for (let ip = 0; ip < 6; ip++) {
          const ph = (ip / 6) * Math.PI * 2, cph = Math.cos(ph), sph = Math.sin(ph);
          const shade = 0.25 + 0.8 * Math.max(0, cph * S.LIGHT[0] + sph * S.LIGHT[2]);
          splat(cx + 0.045 * cph, cy, 0.045 * sph, 0.1 * shade * visStem, 0.85 * shade * visStem, 0.3 * shade * visStem);
        }
      }
      for (const [vat, side, startL] of [[0.35, -1, 5.6], [0.6, 1, 6.2]]) {
        const lg = ease((t - startL) / 1.4);
        if (lg > 0.02) {
          const base = tipPos(vat * gGrow);
          for (let iu = 0; iu < 12; iu++) {
            const lu = iu / 11, hh = lu * 0.9 * lg;
            for (let iw = 0; iw < 7; iw++) {
              const lw = -1 + (iw / 6) * 2, aa = lw * 0.22 * lg * Math.pow(Math.sin(Math.PI * lu), 0.8);
              const sh = (0.3 + 0.45 * lu) * (0.7 + 0.3 * Math.abs(lw)) * visStem;
              splat(base[0] + side * 0.8 * hh, base[1] + 0.45 * hh - 0.35 * hh * hh, aa, 0.1 * sh, 0.85 * sh, 0.3 * sh);
            }
          }
        }
      }
      const head = tipPos(gGrow);
      if (t < 8.0) {
        const sf = 1 - ease((t - 6.8) / 1.2);
        for (let i = 0; i < 32; i++) {
          const sp = S.sparks[i];
          splat(head[0] + sp[0] * 0.09, head[1] + sp[1] * 0.09, head[2] + sp[2] * 0.09, sf * 1.2, 0.78 * 1.2 * sf, 0.22 * 1.2 * sf);
        }
      }
      const roseScale = ease((t - 5.6) / 2.2) * 1.5 * visStem;
      if (roseScale > 0.02) {
        const bloom = ease((t - 6.6) / 5.0), psi = 0.4 * t;
        for (const pt of S.petals) {
          const op = ease((bloom - 0.08 - 0.72 * (1 - pt.fr)) / 0.3);
          const phi = (6 + 12 * pt.fr + op * (14 + 30 * pt.fr)) * Math.PI / 180;
          const curl = op * (0.1 + 0.75 * pt.fr), Lp = 0.95 * pt.size, Wm = 0.62 * pt.size;
          const dx = Math.sin(phi) * pt.rhat[0], dy = Math.cos(phi), dz = Math.sin(phi) * pt.rhat[2];
          const nx = Math.cos(phi) * pt.rhat[0], ny = -Math.sin(phi), nz = Math.cos(phi) * pt.rhat[2];
          const bx = (0.02 + 0.22 * pt.fr) * pt.rhat[0], byp = 0.3 * (1 - pt.fr), bz = (0.02 + 0.22 * pt.fr) * pt.rhat[2];
          let fadeP = visStem, fallOff = [0, 0, 0];
          if (pt.fallIdx >= 0) {
            const tau = t - (11.9 + 0.25 * pt.fallIdx);
            if (tau > 0) {
              fadeP *= 1 - ease((tau - 1.6) / 1.0);
              fallOff = [0.35 * Math.sin(1.7 * tau + pt.fallIdx), -(0.5 * tau + 0.55 * tau * tau), 0.25 * Math.cos(1.3 * tau + pt.fallIdx)];
            }
          }
          if (fadeP <= 0.02) continue;
          const deep = 0.3 + 0.7 * Math.pow(pt.fr, 0.6);
          for (let iu = 0; iu < 10; iu++) {
            const uu = iu / 9, wid = Math.pow(Math.sin(Math.PI * (0.1 + 0.8 * uu)), 0.6), hh = uu * Lp, uPow = Math.pow(uu, 1.4);
            for (let iw = 0; iw < 7; iw++) {
              const ww = -1 + (iw / 6) * 2, aa = ww * wid * Wm;
              const nn = curl * uu * uu * uu * Lp - 0.25 * aa * aa / Wm * (1 - 0.6 * op);
              const [rx, ry, rz] = mulR((bx + pt.that[0] * aa + dx * hh + nx * nn) * roseScale, (byp + dy * hh + ny * nn) * roseScale, (bz + pt.that[2] * aa + dz * hh + nz * nn) * roseScale, -0.6, psi);
              const shade = (0.45 + 0.75 * pt.fr) * pt.tint * deep * fadeP;
              const rim = ((Math.abs(ww) > 0.75 && uu > 0.3) ? 0.45 : 0) + (uu > 0.88 ? 0.35 : 0);
              splat(rx + head[0] + fallOff[0], ry + head[1] + fallOff[1], rz + head[2] + fallOff[2],
                (0.2 + 0.8 * uPow) * shade + rim * fadeP, 0.12 * uPow * shade + 0.45 * rim * fadeP, (0.03 + 0.17 * uPow) * shade + 0.5 * rim * fadeP);
            }
          }
        }
      }
    }
    for (let i = 0; i < NCELL; i++) {
      if (occupied[i]) { tr[i] = gr[i]; tg[i] = gg[i]; tb[i] = gb[i]; }
      else {
        const st = S.stars[i] * (0.65 + 0.35 * Math.sin(3 * t + S.phase[i])) * 0.5;
        gr[i] = st * 0.9; gg[i] = st * 0.95; gb[i] = st; tr[i] = gr[i]; tg[i] = gg[i]; tb[i] = gb[i]; isStarCell[i] = 1;
      }
    }
    for (const wp of S.wordParts) {
      if (t <= wp.launch) continue;
      const e = ease((t - wp.launch) / 1.5), gone = ease((t - 16.2) / 1.8);
      if (gone >= 1) continue;
      const dr = wp.tr - wp.sr, dc = wp.tc - wp.sc, len = Math.hypot(dr, dc) || 1;
      const curR = Math.round(wp.sr + dr * e + (-dc / len) * wp.swirl * 4 * e * (1 - e) - wp.rise * gone);
      const curC = Math.round(wp.sc + dc * e + (dr / len) * wp.swirl * 4 * e * (1 - e) + 6 * k * gone * Math.sin(wp.rise));
      if (curR < 0 || curR >= ROWS || curC < 0 || curC >= COLS) continue;
      const idx = curR * COLS + curC;
      const cr = (1 - gone), cg = (0.2 + 0.65 * e) * (1 - gone), cb = (0.2 + 0.3 * e) * (1 - gone);
      gr[idx] = Math.min(1, cr * 1.2); gg[idx] = Math.min(1, cg * 1.2); gb[idx] = Math.min(1, cb * 1.2);
      tr[idx] = cr * 0.62; tg[idx] = cg * 0.3; tb[idx] = cb * 0.24; isLitWord[idx] = 1;
    }
    const glow = ease((t - 14.8) / 1.0) * (1 - ease((t - 16.2) / 1.8)) * 0.3;
    if (glow > 0.01) {
      for (let i = 0; i < NCELL; i++) {
        if (S.halo[i] && gr[i] + gg[i] + gb[i] < 0.05) { gr[i] = glow; gg[i] = 0.6 * glow; gb[i] = 0.3 * glow; }
      }
    }
    ctx.fillStyle = "#030408"; ctx.fillRect(0, 0, w, h);
    const cw = w / COLS, ch = h / ROWS, topFull = RAMP_TV.length - 1;
    ctx.font = `bold ${Math.max(8, Math.round(ch * 0.95))}px monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    let lastKey = -1;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c, lum = 0.3 * gr[idx] + 0.59 * gg[idx] + 0.11 * gb[idx];
        if (lum < 0.03) continue;
        const maxRamp = (isStarCell[idx] && !isLitWord[idx]) ? 9 : topFull;
        const glyph = RAMP_TV[Math.max(0, Math.min(maxRamp, Math.round(Math.pow(Math.min(1, lum * 1.5), 0.6) * maxRamp + S.jitter[idx])))];
        if (glyph === " ") continue;
        const cr = Math.round(Math.min(1, tr[idx] * 1.4 + 0.15) * 255) & 248;
        const cg = Math.round(Math.min(1, tg[idx] * 1.4 + 0.15) * 255) & 248;
        const cb = Math.round(Math.min(1, tb[idx] * 1.4 + 0.15) * 255) & 248;
        const key = (cr << 16) | (cg << 8) | cb;
        if (key !== lastKey) { lastKey = key; ctx.fillStyle = `rgb(${cr},${cg},${cb})`; }
        ctx.fillText(glyph, (c + 0.5) * cw, (r + 0.5) * ch);
      }
    }
  };
})();
