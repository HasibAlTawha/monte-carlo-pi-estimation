(() => {
  const TAU = Math.PI * 2;
  const SCATTER = 90;
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  const themeBtn = document.getElementById("themeBtn");
  const rateSlider = document.getElementById("rateSlider");
  const rateVal = document.getElementById("rateVal");
  const burstBtn = document.getElementById("burstBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const resetBtn = document.getElementById("resetBtn");
  const statPi = document.getElementById("statPi");
  const statErr = document.getElementById("statErr");
  const statN = document.getElementById("statN");

  let w = 0, h = 0, px = 0, py = 0, half = 180, R = 60, g = 12;
  let rate = 12;
  let paused = false;
  let total = 0;
  let inside = 0;
  const MAX_DRAW = 2400;
  let visibleDarts = [];
  const ptr = { x: -1e4, y: -1e4, k: 0, inside: false };

  const addDarts = (count) => {
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1;
      const v = Math.random() * 2 - 1;
      const hit = u * u + v * v <= 1;
      total++;
      if (hit) inside++;
      if (visibleDarts.length < MAX_DRAW) {
        visibleDarts.push({ u, v, hit });
      } else {
        visibleDarts[(total - 1) % MAX_DRAW] = { u, v, hit };
      }
    }
  };

  const getColors = () => {
    const cs = getComputedStyle(document.documentElement);
    return {
      dot: cs.getPropertyValue("--chalk").trim(),
      accent: cs.getPropertyValue("--signal").trim(),
      rule: cs.getPropertyValue("--rule").trim(),
    };
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const desktop = w >= 720;
    px = desktop ? w * 0.62 : w * 0.5;
    py = desktop ? h * 0.5 : h * 0.4;
    half = Math.min(w * (desktop ? 0.28 : 0.42), h * 0.36);
    R = half * 0.42;
    g = Math.max(9, Math.min(14, half / 18));
  };

  const pushDot = (arr, x, y, r) => {
    if (ptr.k > 0) {
      const dx = x - ptr.x;
      const dy = y - ptr.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < SCATTER * SCATTER) {
        const d = Math.sqrt(d2) || 1;
        const f = (1 - d / SCATTER) ** 2 * 24 * ptr.k;
        x += (dx / d) * f;
        y += (dy / d) * f;
      }
    }
    arr.push(x, y, r);
  };

  const drawBatch = (color, alpha, arr) => {
    if (!arr.length) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < arr.length; i += 3) {
      ctx.moveTo(arr[i] + arr[i + 2], arr[i + 1]);
      ctx.arc(arr[i], arr[i + 1], arr[i + 2], 0, TAU);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const frame = () => {
    if (!paused) addDarts(rate);
    ptr.k += ((ptr.inside ? 1 : 0) - ptr.k) * 0.12;

    const col = getColors();
    ctx.clearRect(0, 0, w, h);

    // Dotted unit square & inscribed circle
    const sqArr = [];
    const ringArr = [];
    const nSq = Math.round((half * 2) / (g * 0.72));
    for (let i = 0; i <= nSq; i++) {
      const s = -half + (i / nSq) * half * 2;
      pushDot(sqArr, px + s, py - half, g * 0.11);
      pushDot(sqArr, px + s, py + half, g * 0.11);
      if (i > 0 && i < nSq) {
        pushDot(sqArr, px - half, py + s, g * 0.11);
        pushDot(sqArr, px + half, py + s, g * 0.11);
      }
    }
    const nRing = Math.max(48, Math.round((TAU * half) / (g * 0.65)));
    for (let i = 0; i < nRing; i++) {
      const a = (i / nRing) * TAU;
      pushDot(ringArr, px + Math.cos(a) * half, py + Math.sin(a) * half, g * 0.12);
    }

    const inArr = [];
    const outArr = [];
    for (const d of visibleDarts) {
      const x = px + d.u * half;
      const y = py + d.v * half;
      if (d.hit) pushDot(inArr, x, y, g * 0.17);
      else pushDot(outArr, x, y, g * 0.13);
    }

    drawBatch(col.dot, 0.25, sqArr);
    drawBatch(col.accent, 0.35, ringArr);
    drawBatch(col.dot, 0.36, outArr);
    drawBatch(col.accent, 0.85, inArr);

    // Subtle inner reticle ring
    ctx.save();
    ctx.strokeStyle = col.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px, py, R * 0.2, 0, TAU);
    ctx.stroke();
    ctx.restore();

    const est = total ? (4 * inside) / total : 0;
    statPi.textContent = est.toFixed(5);
    statErr.textContent = Math.abs(est - Math.PI).toFixed(5);
    statN.textContent = total.toLocaleString();

    requestAnimationFrame(frame);
  };

  rateSlider.addEventListener("input", () => {
    rate = Number(rateSlider.value);
    rateVal.textContent = `${rate} / frame`;
  });
  burstBtn.addEventListener("click", () => addDarts(500));
  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.textContent = paused ? "Resume" : "Pause";
  });
  resetBtn.addEventListener("click", () => {
    total = 0;
    inside = 0;
    visibleDarts = [];
    addDarts(120);
  });
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "day" ? "night" : "day";
    document.documentElement.dataset.theme = next;
    themeBtn.textContent = next === "day" ? "Night mode" : "Day mode";
  });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    ptr.inside = true;
  });
  canvas.addEventListener("pointerleave", () => { ptr.inside = false; });

  window.addEventListener("resize", resize);
  resize();
  addDarts(180);
  requestAnimationFrame(frame);
})();
