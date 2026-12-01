/* ByteSize interactive labs. No dependencies.
   Each lab is an element with data-bs="<name>"; the static HTML around it still
   reads correctly without JavaScript. Motion respects prefers-reduced-motion. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---- tiny helpers -------------------------------------------------------
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs || {}) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function text(parent, x, y, str, cls, anchor) {
    const t = svg("text", { x, y, class: cls || "lbl", "text-anchor": anchor || "start" }, parent);
    t.textContent = str;
    return t;
  }
  // Linear map from data space to screen space, with an inverse for pointer input.
  function scale(d0, d1, r0, r1) {
    const f = (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
    f.inv = (p) => d0 + ((p - r0) / (r1 - r0)) * (d1 - d0);
    return f;
  }
  // Avoid printing "-0.00".
  function fmt(v, d) {
    d = d === undefined ? 2 : d;
    const s = v.toFixed(d);
    return Number(s) === 0 ? (0).toFixed(d) : s;
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function pointerToSvg(root, evt) {
    const pt = root.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    return pt.matrixTransform(root.getScreenCTM().inverse());
  }
  function slider(label, min, max, step, value, onInput) {
    const wrap = document.createElement("label");
    wrap.textContent = label + " ";
    const input = document.createElement("input");
    Object.assign(input, { type: "range", min, max, step, value });
    const out = document.createElement("output");
    wrap.append(input, out);
    input.addEventListener("input", () => onInput(Number(input.value)));
    return { wrap, input, out };
  }
  function button(textContent, onClick, ghost) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = textContent;
    if (ghost) b.className = "ghost";
    b.addEventListener("click", onClick);
    return b;
  }
  function readout(container, items) {
    const box = document.createElement("div");
    box.className = "readout";
    const cells = {};
    items.forEach(([key, label, hot]) => {
      const d = document.createElement("div");
      if (hot) d.className = "hot";
      d.innerHTML = `${label}<b>–</b>`;
      cells[key] = d.querySelector("b");
      box.appendChild(d);
    });
    container.appendChild(box);
    return cells;
  }
  function axes(root, sx, sy, xTicks, yTicks, xLabel, yLabel) {
    const g = svg("g", {}, root);
    const [x0, x1] = [sx(xTicks[0]), sx(xTicks[xTicks.length - 1])];
    const [y0, y1] = [sy(yTicks[0]), sy(yTicks[yTicks.length - 1])];
    xTicks.forEach((v) => {
      svg("line", { x1: sx(v), x2: sx(v), y1: y0, y2: y1, class: "gridline" }, g);
      text(g, sx(v), y0 + 16, String(v), "tick", "middle");
    });
    yTicks.forEach((v) => {
      svg("line", { x1: x0, x2: x1, y1: sy(v), y2: sy(v), class: "gridline" }, g);
      text(g, x0 - 8, sy(v) + 4, String(v), "tick", "end");
    });
    svg("line", { x1: x0, x2: x1, y1: y0, y2: y0, class: "ax" }, g);
    svg("line", { x1: x0, x2: x0, y1: y0, y2: y1, class: "ax" }, g);
    if (xLabel) text(g, x1, y0 + 32, xLabel, "lbl-muted", "end");
    if (yLabel) text(g, x0, y1 - 8, yLabel, "lbl-muted", "start");
    return g;
  }
  // Animate a value with requestAnimationFrame, or jump straight to the end for reduced motion.
  function tween(from, to, ms, onFrame, onDone) {
    if (reduced.matches) { onFrame(to); if (onDone) onDone(); return () => {}; }
    let raf, start;
    function frame(now) {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      onFrame(from + (to - from) * e);
      if (t < 1) raf = requestAnimationFrame(frame);
      else if (onDone) onDone();
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  // ---- Lab: slope of a curve (lesson 1) -----------------------------------
  function slopeLab(host) {
    const f = (x) => 0.5 * (x - 3) * (x - 3) + 1;
    const df = (x) => x - 3;
    const sx = scale(0, 6, 46, 540), sy = scale(0, 6, 290, 20);
    const root = svg("svg", { viewBox: "0 0 560 330", role: "img", "aria-label": "A U-shaped curve with a point on it, a dashed line to a nudged point, and the tangent line" }, host);
    axes(root, sx, sy, [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6], "x (a knob you can turn)", "f(x) (the output)");
    let d = "";
    for (let i = 0; i <= 120; i++) { const x = (i / 120) * 6; d += (i ? "L" : "M") + sx(x).toFixed(1) + " " + sy(f(x)).toFixed(1); }
    svg("path", { d, class: "curve" }, root);
    const tangent = svg("line", { class: "tangent" }, root);
    const secant = svg("line", { class: "secant" }, root);
    const run = svg("line", { class: "rise", "stroke-dasharray": "2 3" }, root);
    const rise = svg("line", { class: "rise" }, root);
    const runLbl = text(root, 0, 0, "", "lbl-muted", "middle");
    const riseLbl = text(root, 0, 0, "", "lbl-muted", "start");
    const p2 = svg("circle", { r: 5, class: "dot-grad" }, root);
    const p1 = svg("circle", { r: 8, class: "dot", tabindex: 0, style: "cursor:grab" }, root);
    const arrow = text(root, 0, 0, "", "lbl-signal", "middle");

    let x = 1, h = 1, stop = () => {};
    const controls = document.createElement("div");
    controls.className = "lab-controls";
    const xs = slider("x", 0.2, 5.8, 0.05, x, (v) => { stop(); x = v; draw(); });
    const hs = slider("nudge h", 0.02, 2, 0.01, h, (v) => { stop(); h = v; draw(); });
    const shrink = button("Shrink the nudge ↓", () => { stop(); stop = tween(h, 0.02, 1600, (v) => { h = v; draw(); }); });
    const roll = button("Roll downhill ▶", () => {
      stop();
      // A sneak peek of lesson 2: repeat "step against the slope".
      let alive = true; stop = () => { alive = false; };
      (function tick() {
        if (!alive || Math.abs(df(x)) < 0.01) return;
        const next = x - 0.35 * df(x);
        tween(x, next, 380, (v) => { x = v; draw(); }, () => setTimeout(tick, 120));
      })();
    }, true);
    controls.append(xs.wrap, hs.wrap, shrink, roll);
    host.appendChild(controls);
    const cells = readout(host, [["fx", "f(x)"], ["est", "rise ÷ run (nudge)"], ["true", "exact slope f′(x)", true], ["way", "downhill is…"]]);

    function draw() {
      xs.input.value = x; xs.out.textContent = fmt(x);
      hs.input.value = h; hs.out.textContent = fmt(h);
      const x2 = Math.min(6, x + h), y1 = f(x), y2 = f(x2), m = df(x);
      p1.setAttribute("cx", sx(x)); p1.setAttribute("cy", sy(y1));
      p2.setAttribute("cx", sx(x2)); p2.setAttribute("cy", sy(y2));
      const ms = (y2 - y1) / (x2 - x1safe(x, x2));
      const L = 1.4;
      setLine(secant, x - L, y1 - L * ms, x2 + L, y2 + L * ms);
      setLine(tangent, x - 1.1, y1 - 1.1 * m, x + 1.1, y1 + 1.1 * m);
      setLine(run, x, y1, x2, y1);
      setLine(rise, x2, y1, x2, y2);
      runLbl.setAttribute("x", (sx(x) + sx(x2)) / 2); runLbl.setAttribute("y", sy(y1) + (y2 > y1 ? 16 : -8));
      runLbl.textContent = h > 0.25 ? "run = " + fmt(x2 - x) : "";
      riseLbl.setAttribute("x", sx(x2) + 6); riseLbl.setAttribute("y", (sy(y1) + sy(y2)) / 2 + 4);
      riseLbl.textContent = Math.abs(y2 - y1) > 0.15 ? "rise = " + fmt(y2 - y1) : "";
      arrow.setAttribute("x", sx(x)); arrow.setAttribute("y", sy(y1) - 18);
      arrow.textContent = Math.abs(m) < 0.03 ? "flat ✓" : m > 0 ? "◀ downhill" : "downhill ▶";
      cells.fx.textContent = fmt(y1);
      cells.est.textContent = fmt(ms);
      cells.true.textContent = fmt(m);
      cells.way.textContent = Math.abs(m) < 0.03 ? "nowhere: bottom" : m > 0 ? "make x smaller" : "make x bigger";
    }
    function x1safe(x1, x2) { return x2 === x1 ? x1 - 1e-6 : x1; }
    function setLine(l, xa, ya, xb, yb) {
      l.setAttribute("x1", sx(xa)); l.setAttribute("y1", sy(ya));
      l.setAttribute("x2", sx(xb)); l.setAttribute("y2", sy(yb));
    }
    // Drag the point along the curve.
    let dragging = false;
    root.addEventListener("pointerdown", (e) => { dragging = true; stop(); root.setPointerCapture(e.pointerId); move(e); });
    root.addEventListener("pointermove", (e) => { if (dragging) move(e); });
    root.addEventListener("pointerup", () => { dragging = false; });
    function move(e) { x = clamp(sx.inv(pointerToSvg(root, e).x), 0.2, 5.8); draw(); }
    p1.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { x = clamp(x - 0.1, 0.2, 5.8); draw(); e.preventDefault(); }
      if (e.key === "ArrowRight") { x = clamp(x + 0.1, 0.2, 5.8); draw(); e.preventDefault(); }
    });
    draw();
  }

  // ---- Shared data for lesson 2: five study sessions -----------------------
  // Hours practised (x) against a quiz score out of 12 (y). Roughly y = 2x + 1.
  const DATA = { xs: [1, 2, 3, 4, 5], ys: [3.2, 4.8, 7.1, 9.2, 10.7] };
  function mse(w, b) {
    let s = 0;
    for (let i = 0; i < DATA.xs.length; i++) { const e = w * DATA.xs[i] + b - DATA.ys[i]; s += e * e; }
    return s / DATA.xs.length;
  }
  function grads(w, b) {
    let gw = 0, gb = 0;
    const n = DATA.xs.length;
    for (let i = 0; i < n; i++) { const e = w * DATA.xs[i] + b - DATA.ys[i]; gw += (2 * e * DATA.xs[i]) / n; gb += (2 * e) / n; }
    return [gw, gb];
  }

  // ---- Lab: one neuron, one example (lesson 2) -----------------------------
  function neuronLab(host) {
    const X = 3, Y = 7.1;
    let w = 1, b = 0.5;
    const root = svg("svg", { viewBox: "0 0 700 190", role: "img", "aria-label": "Input x flows through multiply by w, add b, to a prediction, which is compared with the target to give the loss" }, host);
    svg("defs", {}, root).innerHTML = '<marker id="nArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--signal)"/></marker>';
    const boxes = [
      { x: 10, label: "input", key: "x" },
      { x: 150, label: "× w", key: "wx" },
      { x: 290, label: "+ b", key: "yhat" },
      { x: 430, label: "compare", key: "err" },
      { x: 570, label: "loss", key: "loss" },
    ];
    const vals = {};
    boxes.forEach((bx, i) => {
      const g = svg("g", { class: "node" + (i === 4 ? " bwd" : "") }, root);
      svg("rect", { x: bx.x, y: 50, width: 118, height: 70, rx: 10 }, g);
      text(g, bx.x + 59, 74, bx.label, "op", "middle");
      vals[bx.key] = text(g, bx.x + 59, 102, "", "name", "middle");
      if (i < 4) svg("line", { x1: bx.x + 120, y1: 85, x2: bx.x + 148, y2: 85, class: "wire fwd", "marker-end": "url(#nArrow)" }, root);
    });
    const wLbl = text(root, 209, 38, "", "lbl-signal", "middle");
    const bLbl = text(root, 349, 38, "", "lbl-signal", "middle");
    text(root, 489, 150, "target y = " + Y, "lbl-muted", "middle");
    text(root, 629, 150, "(ŷ − y)²", "lbl-muted", "middle");
    text(root, 69, 150, "hours practised", "lbl-muted", "middle");
    text(root, 349, 150, "prediction ŷ", "lbl-muted", "middle");

    const controls = document.createElement("div");
    controls.className = "lab-controls";
    const ws = slider("w", -1, 4, 0.05, w, (v) => { w = v; draw(); });
    const bs = slider("b", -3, 5, 0.05, b, (v) => { b = v; draw(); });
    const nudge = button("Nudge w by +0.1 and compare", () => {
      const L0 = (w * X + b - Y) ** 2, g = 2 * (w * X + b - Y) * X;
      const L1 = ((w + 0.1) * X + b - Y) ** 2;
      status.textContent = `Gradient predicted a change of ${fmt(g * 0.1)}. Actually nudging w from ${fmt(w)} to ${fmt(w + 0.1)} changed the loss by ${fmt(L1 - L0)}. Close, because 0.1 is a small nudge.`;
      w = Math.min(4, w + 0.1); draw(false);
    }, true);
    controls.append(ws.wrap, bs.wrap, nudge);
    host.appendChild(controls);
    const cells = readout(host, [["dw", "∂loss/∂w = 2(ŷ−y)·x", true], ["db", "∂loss/∂b = 2(ŷ−y)", true], ["hint", "to lower the loss…"]]);
    const status = document.createElement("p");
    status.className = "lab-status"; status.setAttribute("role", "status");
    host.appendChild(status);

    function draw(clearStatus) {
      const yhat = w * X + b, err = yhat - Y, L = err * err;
      ws.input.value = w; ws.out.textContent = fmt(w);
      bs.input.value = b; bs.out.textContent = fmt(b);
      vals.x.textContent = "x = " + X;
      vals.wx.textContent = fmt(w * X);
      vals.yhat.textContent = "ŷ = " + fmt(yhat);
      vals.err.textContent = (err >= 0 ? "+" : "") + fmt(err);
      vals.loss.textContent = fmt(L);
      wLbl.textContent = "w = " + fmt(w);
      bLbl.textContent = "b = " + fmt(b);
      const gw = 2 * err * X, gb = 2 * err;
      cells.dw.textContent = fmt(gw);
      cells.db.textContent = fmt(gb);
      cells.hint.textContent = Math.abs(err) < 0.05 ? "nothing: spot on" : err > 0 ? "lower w and b" : "raise w and b";
      if (clearStatus !== false) status.textContent = Math.abs(err) < 0.05
        ? "The prediction matches the target. Both gradients are about zero: there is no downhill left."
        : `The neuron says ${fmt(yhat)} but the answer is ${Y}. It is ${err > 0 ? "too high" : "too low"} by ${fmt(Math.abs(err))}. Notice ∂loss/∂w is ${X}× bigger than ∂loss/∂b: w is multiplied by x = ${X}, so it has more leverage.`;
    }
    draw();
  }

  // ---- Lab: gradient descent on a loss landscape (lesson 2) ----------------
  function trainerLab(host) {
    const W0 = 0, B0 = -1;
    let w = W0, b = B0, lr = 0.02, steps = 0, timer = null;
    let path = [[w, b]], losses = [mse(w, b)];

    const grid = document.createElement("div");
    grid.className = "lab-grid";
    host.appendChild(grid);

    // Left: the data and the neuron's current line.
    const left = document.createElement("div");
    grid.appendChild(left);
    const sx = scale(0, 6, 40, 340), sy = scale(-2, 14, 270, 14);
    const A = svg("svg", { viewBox: "0 0 360 310", role: "img", "aria-label": "Five data points and the neuron's straight-line guess, with red lines showing each error" }, left);
    axes(A, sx, sy, [0, 1, 2, 3, 4, 5, 6], [-2, 2, 6, 10, 14], "hours (x)", "score (y)");
    const misses = DATA.xs.map(() => svg("line", { class: "miss" }, A));
    const line = svg("line", { class: "fit" }, A);
    DATA.xs.forEach((x, i) => svg("circle", { cx: sx(x), cy: sy(DATA.ys[i]), r: 5, class: "datum" }, A));
    const eq = text(A, 50, 30, "", "lbl-signal");

    // Right: the loss landscape over (w, b). Darker = lower loss.
    const right = document.createElement("div");
    grid.appendChild(right);
    const mw = scale(-1, 4, 40, 340), mb = scale(-5, 7, 270, 14);
    const B = svg("svg", { viewBox: "0 0 360 310", role: "img", "aria-label": "Loss landscape: a valley over w and b, with a ball and the path it has taken" }, right);
    const heat = svg("g", {}, B);
    const NX = 50, NY = 40;
    let maxLog = 0;
    const cellsLoss = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const L = Math.log(1 + mse(-1 + (5 * (i + 0.5)) / NX, -5 + (12 * (j + 0.5)) / NY));
      maxLog = Math.max(maxLog, L); cellsLoss.push([i, j, L]);
    }
    const cw = 300 / NX, ch = 256 / NY;
    cellsLoss.forEach(([i, j, L]) => {
      const t = 1 - L / maxLog;
      svg("rect", { x: 40 + i * cw, y: 270 - (j + 1) * ch, width: cw + 0.4, height: ch + 0.4, fill: "var(--signal)", "fill-opacity": (0.04 + 0.8 * Math.pow(t, 2.2)).toFixed(3) }, heat);
    });
    axes(B, mw, mb, [-1, 0, 1, 2, 3, 4], [-5, -1, 3, 7], "w (slope)", "b (offset)");
    // The best possible (w, b), from least squares, marked for the reader.
    svg("path", { d: starPath(mw(1.94), mb(1.18), 8), class: "target-star" }, B);
    text(B, mw(1.94) + 10, mb(1.18) - 8, "lowest loss", "lbl");
    const trail = svg("polyline", { class: "trail" }, B);
    const gradArrow = svg("line", { class: "tangent", "marker-end": "url(#gArrow)" }, B);
    svg("defs", {}, B).innerHTML = '<marker id="gArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--grad)"/></marker>';
    const ball = svg("circle", { r: 7, class: "ball" }, B);
    text(B, 340, 6, "click the map to drop the ball", "lbl-muted", "end");

    // Loss history under both plots.
    const S = svg("svg", { viewBox: "0 0 720 96", role: "img", "aria-label": "Loss after each training step" }, host);
    text(S, 6, 14, "loss per step", "lbl-muted").style.fontSize = "14px";
    svg("line", { x1: 6, x2: 714, y1: 88, y2: 88, class: "ax" }, S);
    const spark = svg("polyline", { class: "curve", "stroke-width": 2 }, S);
    const sparkLbl = text(S, 714, 14, "", "lbl", "end");
    sparkLbl.style.fontSize = "14px";

    const controls = document.createElement("div");
    controls.className = "lab-controls";
    const lrs = slider("learning rate η", 0.001, 0.1, 0.001, lr, (v) => { lr = v; draw(); });
    const one = button("One step", () => { pause(); step(); draw(); });
    const play = button("Train ▶", () => (timer ? pause() : train()));
    const reset = button("Reset", () => { pause(); setStart(W0, B0); }, true);
    const presets = document.createElement("span");
    presets.className = "row";
    presets.style.margin = "0";
    [["too small", 0.003], ["about right", 0.03], ["too big", 0.09]].forEach(([name, v]) =>
      presets.appendChild(button(name, () => { pause(); lr = v; setStart(W0, B0); }, true)));
    controls.append(lrs.wrap, one, play, reset, presets);
    host.appendChild(controls);
    const cells = readout(host, [["steps", "steps"], ["loss", "loss (mean squared error)"], ["gw", "∂loss/∂w", true], ["gb", "∂loss/∂b", true], ["wb", "w, b"]]);
    const status = document.createElement("p");
    status.className = "lab-status"; status.setAttribute("role", "status");
    host.appendChild(status);

    function setStart(nw, nb) {
      w = nw; b = nb; steps = 0; path = [[w, b]]; losses = [mse(w, b)];
      status.textContent = "Ready. Press One step and watch the red arrow: it always points straight downhill.";
      draw();
    }
    function step() {
      const before = mse(w, b);
      const [gw, gb] = grads(w, b);
      // The whole algorithm. Everything else on this page is drawing.
      w -= lr * gw;
      b -= lr * gb;
      steps++;
      path.push([w, b]);
      const after = mse(w, b);
      losses.push(after);
      if (!isFinite(after) || after > 1e5) {
        status.textContent = `Step ${steps}: the loss exploded to ${isFinite(after) ? after.toExponential(1) : "infinity"}. Each step overshot the valley and landed higher up the other side. Lower η and reset.`;
        return false;
      }
      status.textContent = after < before
        ? `Step ${steps}: loss ${fmt(before)} → ${fmt(after)}. Moved w by ${fmt(-lr * gw, 3)} and b by ${fmt(-lr * gb, 3)}.`
        : `Step ${steps}: loss went UP, ${fmt(before)} → ${fmt(after)}. The step was so big it jumped across the valley. That is what a too-large learning rate looks like.`;
      if (Math.hypot(gw, gb) < 0.01) { status.textContent += " The slope is almost flat: we are at the bottom."; return false; }
      return true;
    }
    function train() {
      if (reduced.matches) { for (let i = 0; i < 300 && step(); i++); draw(); return; }
      play.textContent = "Pause ❚❚";
      timer = setInterval(() => { const go = step() && steps < 2000; draw(); if (!go) pause(); }, 90);
    }
    function pause() { clearInterval(timer); timer = null; play.textContent = "Train ▶"; }
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

    B.addEventListener("click", (e) => {
      const p = pointerToSvg(B, e);
      if (p.x < 40 || p.x > 340 || p.y < 14 || p.y > 270) return;
      pause(); setStart(Number(fmt(mw.inv(p.x))), Number(fmt(mb.inv(p.y))));
    });

    function draw() {
      lrs.input.value = lr; lrs.out.textContent = fmt(lr, 3);
      const L = mse(w, b), [gw, gb] = grads(w, b);
      line.setAttribute("x1", sx(0)); line.setAttribute("y1", sy(b));
      line.setAttribute("x2", sx(6)); line.setAttribute("y2", sy(6 * w + b));
      DATA.xs.forEach((x, i) => {
        const m = misses[i];
        m.setAttribute("x1", sx(x)); m.setAttribute("x2", sx(x));
        m.setAttribute("y1", sy(DATA.ys[i])); m.setAttribute("y2", sy(clamp(w * x + b, -40, 60)));
      });
      eq.textContent = `ŷ = ${fmt(w)}·x ${b < 0 ? "−" : "+"} ${fmt(Math.abs(b))}`;
      const cx = (v) => clamp(v, -1.5, 4.5), cy = (v) => clamp(v, -6, 8);
      trail.setAttribute("points", path.map(([pw, pb]) => mw(cx(pw)).toFixed(1) + "," + mb(cy(pb)).toFixed(1)).join(" "));
      ball.setAttribute("cx", mw(cx(w))); ball.setAttribute("cy", mb(cy(b)));
      // Arrow shows the direction of -gradient (steepest descent), fixed length.
      const gx = -gw * (300 / 5), gy = gb * (256 / 12); // convert to screen units (y flips)
      const len = Math.hypot(gx, gy) || 1;
      gradArrow.setAttribute("x1", mw(cx(w))); gradArrow.setAttribute("y1", mb(cy(b)));
      gradArrow.setAttribute("x2", mw(cx(w)) + (gx / len) * 34); gradArrow.setAttribute("y2", mb(cy(b)) + (gy / len) * 34);
      gradArrow.style.display = Math.hypot(gw, gb) < 0.01 ? "none" : "";
      const shown = losses.slice(-200).map((v) => Math.log(1 + (isFinite(v) ? Math.min(v, 1e5) : 1e5)));
      const top = Math.max(...shown, 1e-9);
      spark.setAttribute("points", shown.map((v, i) => (6 + (i * 708) / Math.max(1, shown.length - 1)).toFixed(1) + "," + (88 - (v / top) * 66).toFixed(1)).join(" "));
      sparkLbl.textContent = "now " + (isFinite(L) && L < 1e5 ? fmt(L) : "∞");
      cells.steps.textContent = steps;
      cells.loss.textContent = isFinite(L) && L < 1e5 ? fmt(L, 3) : "∞";
      cells.gw.textContent = isFinite(gw) ? fmt(gw) : "∞";
      cells.gb.textContent = isFinite(gb) ? fmt(gb) : "∞";
      cells.wb.textContent = fmt(w) + ", " + fmt(b);
    }
    setStart(W0, B0);
  }
  function starPath(cx, cy, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }

  // ---- Lab: backpropagation step by step (lesson 3) ------------------------
  function backpropLab(host) {
    // Tiny network: z = w1·x + b1, a = ReLU(z), ŷ = w2·a + b2, L = (ŷ − y)².
    const P = { x: 2, y: 3, w1: 0.5, b1: 0.5, w2: 2, b2: -1 };
    const ETA = 0.02;
    function forward(p) {
      const z = p.w1 * p.x + p.b1, a = Math.max(0, z), yhat = p.w2 * a + p.b2, L = (yhat - p.y) ** 2;
      return { z, a, yhat, L };
    }
    function backward(p, f) {
      const dy = 2 * (f.yhat - p.y), da = dy * p.w2, dz = da * (f.z > 0 ? 1 : 0);
      return { yhat: dy, w2: dy * f.a, b2: dy, a: da, z: dz, w1: dz * p.x, b1: dz };
    }
    const F = forward(P), G = backward(P, F);
    const P2 = { ...P, w1: P.w1 - ETA * G.w1, b1: P.b1 - ETA * G.b1, w2: P.w2 - ETA * G.w2, b2: P.b2 - ETA * G.b2 };
    const F2 = forward(P2);

    const BW = 112, BH = 64;
    const N = {
      w1: { x: 14, y: 14, name: "w₁", op: "weight", param: true },
      x: { x: 14, y: 118, name: "x", op: "input" },
      b1: { x: 14, y: 222, name: "b₁", op: "bias", param: true },
      z: { x: 190, y: 118, name: "z", op: "w₁·x + b₁" },
      a: { x: 350, y: 118, name: "a", op: "ReLU(z)" },
      w2: { x: 380, y: 14, name: "w₂", op: "weight", param: true },
      b2: { x: 380, y: 222, name: "b₂", op: "bias", param: true },
      yhat: { x: 560, y: 118, name: "ŷ", op: "w₂·a + b₂" },
      y: { x: 740, y: 222, name: "y", op: "target" },
      L: { x: 740, y: 118, name: "L", op: "(ŷ − y)²" },
    };
    // Wires carry a local derivative: how much the downstream node moves per unit of the upstream one.
    const W = [
      { id: "w1z", from: "w1", to: "z", local: "× x = " + P.x },
      { id: "xz", from: "x", to: "z", local: "" },
      { id: "b1z", from: "b1", to: "z", local: "× 1" },
      { id: "za", from: "z", to: "a", local: "× 1 (z > 0)" },
      { id: "ay", from: "a", to: "yhat", local: "× w₂ = " + P.w2 },
      { id: "w2y", from: "w2", to: "yhat", local: "× a = " + fmt(F.a, 1) },
      { id: "b2y", from: "b2", to: "yhat", local: "× 1" },
      { id: "yL", from: "yhat", to: "L", local: "× 2(ŷ−y) = " + fmt(G.yhat, 0) },
      { id: "tL", from: "y", to: "L", local: "" },
    ];
    const scroller = document.createElement("div");
    scroller.className = "wide-scroll";
    host.appendChild(scroller);
    const root = svg("svg", { viewBox: "0 0 880 300", role: "img", "aria-label": "Computation graph of a two-weight network with forward values and backward gradients" }, scroller);
    const wires = {}, locals = {}, nodes = {};
    W.forEach((wr) => {
      const a = N[wr.from], b = N[wr.to];
      const x1 = a.x + BW, y1 = a.y + BH / 2, x2 = b.x, y2 = b.y + BH / 2;
      // Vertical neighbours (params above/below) enter from the top or bottom edge.
      let d;
      if (a.x === b.x) {
        // Same column (target y under the loss): a short vertical wire, no label needed.
        d = `M${a.x + BW / 2} ${a.y} L${a.x + BW / 2} ${b.y + BH}`;
        wr.lx = a.x; wr.ly = a.y;
      } else if (Math.abs(y1 - y2) > 40 && x2 - x1 < 120) {
        const ex = b.x + BW / 2 + (a.x < b.x - 60 ? -20 : 0), ey = y1 < y2 ? b.y : b.y + BH;
        d = `M${x1} ${y1} C ${ex} ${y1}, ${ex} ${y1}, ${ex} ${ey}`;
        wr.lx = (x1 + ex) / 2 + 8; wr.ly = y1 + (y1 < y2 ? -6 : 14);
      } else {
        const mx = (x1 + x2) / 2;
        d = `M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        // Label sits in the empty band above the middle row, not between boxes.
        wr.lx = mx; wr.ly = b.y - 10;
      }
      wires[wr.id] = svg("path", { d, class: "wire" }, root);
      locals[wr.id] = text(root, wr.lx, wr.ly, wr.local, "local", "middle");
    });
    Object.keys(N).forEach((k) => {
      const n = N[k];
      const g = svg("g", { class: "node" + (n.param ? " param" : "") }, root);
      svg("rect", { x: n.x, y: n.y, width: BW, height: BH, rx: 10 }, g);
      text(g, n.x + 10, n.y + 18, n.name, "name");
      text(g, n.x + BW - 8, n.y + 17, n.op, "op", "end");
      n.val = text(g, n.x + 10, n.y + 38, "", "val");
      n.gval = text(g, n.x + 10, n.y + 56, "", "gval");
      nodes[k] = g;
    });

    // Each step lists what is revealed. State is rebuilt from step 0 each time, so Previous works.
    const steps = [
      { label: "knobs and input", say: `The network starts with guessed weights. Input x = ${P.x}, and the right answer is y = ${P.y}. Dashed boxes are the knobs training is allowed to turn.`, val: ["x", "y", "w1", "b1", "w2", "b2"] },
      { label: "z = w₁·x + b₁", say: `Forward 1: z = w₁·x + b₁ = ${P.w1}·${P.x} + ${P.b1} = ${fmt(F.z, 1)}.`, val: ["z"], fwd: ["w1z", "xz", "b1z"] },
      { label: "a = ReLU(z)", say: `Forward 2: a = ReLU(z) = max(0, ${fmt(F.z, 1)}) = ${fmt(F.a, 1)}. ReLU passes positives through and blocks negatives.`, val: ["a"], fwd: ["za"] },
      { label: "ŷ = w₂·a + b₂", say: `Forward 3: ŷ = w₂·a + b₂ = ${P.w2}·${fmt(F.a, 1)} + (${P.b2}) = ${fmt(F.yhat, 0)}.`, val: ["yhat"], fwd: ["ay", "w2y", "b2y"] },
      { label: "L = (ŷ − y)²", say: `Forward 4: L = (ŷ − y)² = (${fmt(F.yhat, 0)} − ${P.y})² = ${fmt(F.L, 0)}. That is the mistake. Now the question flips: who is to blame, and by how much?`, val: ["L"], fwd: ["yL", "tL"] },
      { label: "∂L/∂ŷ", say: `Backward 1: ∂L/∂ŷ = 2(ŷ − y) = ${fmt(G.yhat, 0)}. Negative means: if ŷ goes up a little, the loss goes down.`, grad: ["yhat"], bwd: ["yL"] },
      { label: "∂L/∂w₂ and ∂L/∂b₂", say: `Backward 2: ŷ = w₂·a + b₂, so ∂ŷ/∂w₂ = a and ∂ŷ/∂b₂ = 1. Multiply by the blame arriving from the right: ∂L/∂w₂ = ${fmt(G.yhat, 0)} × ${fmt(F.a, 1)} = ${fmt(G.w2, 0)}, ∂L/∂b₂ = ${fmt(G.b2, 0)}.`, grad: ["w2", "b2"], bwd: ["w2y", "b2y"] },
      { label: "∂L/∂a", say: `Backward 3: the blame on a is ∂L/∂ŷ × w₂ = ${fmt(G.yhat, 0)} × ${P.w2} = ${fmt(G.a, 0)}. a is not a knob, but blame must pass through it to reach the knobs behind it.`, grad: ["a"], bwd: ["ay"] },
      { label: "∂L/∂z", say: `Backward 4: ReLU's slope is 1 because z > 0, so ∂L/∂z = ${fmt(G.a, 0)} × 1 = ${fmt(G.z, 0)}. (If z had been negative, the slope would be 0 and the blame would stop here.)`, grad: ["z"], bwd: ["za"] },
      { label: "∂L/∂w₁ and ∂L/∂b₁", say: `Backward 5: ∂L/∂w₁ = ∂L/∂z × x = ${fmt(G.z, 0)} × ${P.x} = ${fmt(G.w1, 0)}, and ∂L/∂b₁ = ${fmt(G.b1, 0)}. Every knob now has a gradient. One backward pass, every answer.`, grad: ["w1", "b1"], bwd: ["w1z", "b1z"] },
      { label: "nudge every knob, loss again", say: `Update: knob ← knob − η × gradient, with η = ${ETA}. w₁ ${P.w1} → ${fmt(P2.w1)}, b₁ ${P.b1} → ${fmt(P2.b1)}, w₂ ${P.w2} → ${fmt(P2.w2)}, b₂ ${P.b2} → ${fmt(P2.b2)}. Run forward again: loss ${fmt(F.L, 0)} → ${fmt(F2.L, 3)}.`, update: true },
    ];
    const list = document.createElement("ol");
    list.className = "steps-list";
    steps.forEach((s, i) => {
      const li = document.createElement("li");
      li.textContent = (i === 0 ? "Setup" : i <= 4 ? "Forward " + i : i <= 9 ? "Backward " + (i - 4) : "Update") + " · " + s.label;
      list.appendChild(li);
    });
    const controls = document.createElement("div");
    controls.className = "lab-controls";
    let cur = 0, timer = null;
    const prev = button("◀ Previous", () => { stopPlay(); go(cur - 1); }, true);
    const next = button("Next ▶", () => { stopPlay(); go(cur + 1); });
    const playBtn = button("Play all", () => {
      if (timer) return stopPlay();
      if (cur === steps.length - 1) go(0);
      playBtn.textContent = "Pause";
      timer = setInterval(() => { if (cur >= steps.length - 1) stopPlay(); else go(cur + 1); }, 2600);
    }, true);
    const resetBtn = button("Reset", () => { stopPlay(); go(0); }, true);
    controls.append(prev, next, playBtn, resetBtn);
    host.appendChild(controls);
    const status = document.createElement("p");
    status.className = "lab-status"; status.setAttribute("role", "status");
    host.appendChild(status);
    host.appendChild(list);
    function stopPlay() { clearInterval(timer); timer = null; playBtn.textContent = "Play all"; }
    if (reduced.matches) playBtn.hidden = true;
    document.addEventListener("visibilitychange", () => { if (document.hidden) stopPlay(); });

    function go(i) {
      cur = clamp(i, 0, steps.length - 1);
      Object.values(nodes).forEach((g) => g.classList.remove("fwd", "bwd", "show-val", "show-grad"));
      Object.values(wires).forEach((p) => p.setAttribute("class", "wire"));
      Object.values(locals).forEach((t) => t.classList.remove("on"));
      const updated = steps[cur].update;
      const vals = { x: P.x, y: P.y, ...(updated ? P2 : P), ...(updated ? F2 : F) };
      for (let s = 0; s <= cur; s++) {
        const st = steps[s], latest = s === cur;
        (st.val || []).forEach((k) => { nodes[k].classList.add("show-val"); if (latest && s > 0) nodes[k].classList.add("fwd"); });
        (st.grad || []).forEach((k) => { nodes[k].classList.add("show-grad"); if (latest) nodes[k].classList.add("bwd"); });
        (st.fwd || []).forEach((k) => wires[k].setAttribute("class", "wire" + (latest ? " fwd" : "")));
        (st.bwd || []).forEach((k) => { wires[k].setAttribute("class", "wire" + (latest ? " bwd" : "")); locals[k].classList.add("on"); });
        if (st.update) ["w1", "b1", "w2", "b2", "L"].forEach((k) => nodes[k].classList.add("fwd"));
      }
      Object.keys(N).forEach((k) => {
        const v = vals[k];
        N[k].val.textContent = v === undefined ? "" : "= " + fmt(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : (k === "L" && updated ? 3 : 2));
        N[k].gval.textContent = G[k] === undefined || updated ? "" : "∂L/∂" + N[k].name + " = " + fmt(G[k], 0);
      });
      if (updated) Object.keys(N).forEach((k) => nodes[k].classList.remove("show-grad"));
      status.textContent = steps[cur].say;
      list.querySelectorAll("li").forEach((li, j) => {
        li.classList.toggle("is-current", j === cur);
        li.classList.toggle("is-done", j < cur);
        if (j === cur) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
      prev.disabled = cur === 0;
      next.disabled = cur === steps.length - 1;
    }
    go(0);

    // Gradient check: the engineer's habit. Compare backprop against brute-force nudging.
    const check = document.createElement("div");
    check.innerHTML = '<p class="muted" style="margin-top:18px">Do not trust it, check it. Nudge each knob by ±0.0001, re-run the forward pass, and measure the slope directly.</p>';
    const table = document.createElement("table");
    const runCheck = button("Run the gradient check", () => {
      const eps = 1e-4;
      table.innerHTML = "<tr><th>knob</th><th>backprop says</th><th>nudging measures</th><th>agree?</th></tr>";
      ["w1", "b1", "w2", "b2"].forEach((k) => {
        const up = forward({ ...P, [k]: P[k] + eps }).L, down = forward({ ...P, [k]: P[k] - eps }).L;
        const num = (up - down) / (2 * eps);
        const ok = Math.abs(num - G[k]) < 1e-5;
        table.insertAdjacentHTML("beforeend", `<tr><td>${N[k].name}</td><td>${fmt(G[k], 6)}</td><td>${fmt(num, 6)}</td><td class="${ok ? "ok" : "err"}">${ok ? "✓ yes" : "✗ no"}</td></tr>`);
      });
    }, true);
    check.append(runCheck, table);
    host.appendChild(check);
  }

  // ---- Course map (index) --------------------------------------------------
  function mapLab(host) {
    const detail = host.querySelector(".map-detail");
    const stages = [
      { m: "You", title: "Prompt", sub: "“The cat sat”", chip: "The cat sat", info: "You type text. The model never sees letters: everything after this box is numbers." },
      { m: "M2", title: "Tokenizer", sub: "text → IDs", chip: "[464, 3797, 3332]", info: "Module 2, Tokens. Text is cut into common chunks and each chunk becomes an integer ID from a fixed vocabulary. The IDs shown are illustrative." },
      { m: "M3", title: "Embeddings", sub: "ID → vector", chip: "[0.12, −0.8, …]", info: "Module 3, Embeddings. Each ID looks up a learned row of numbers. Similar meanings end up as nearby vectors, because training pushed them there." },
      { m: "M4", title: "Attention", sub: "tokens mix", chip: "mixed vectors", info: "Module 4, Attention. Each token asks the others a question (query), compares it with their labels (keys), and blends in their content (values)." },
      { m: "M5", title: "Transformer", sub: "×N blocks", chip: "context vector", info: "Module 5, The transformer block. Attention plus a small neural network, repeated dozens of times. Each MLP is many copies of the neuron from Module 1." },
      { m: "M5", title: "Next token", sub: "softmax odds", chip: "“on”: 41%", info: "Module 5, Prediction. The last vector becomes one score per vocabulary entry. Softmax turns scores into probabilities. Training made the right word likely." },
      { m: "M7", title: "Sample", sub: "pick + append", chip: "“on”", info: "Module 7, Inference. Pick a token, glue it onto the prompt and run the whole thing again. One token per loop: that is why answers stream in." },
    ];
    const BW = 112, GAP = 14, Y = 70, H = 84;
    const root = svg("svg", { viewBox: "0 0 900 330", class: "map-svg", role: "group", "aria-label": "Journey of a prompt through a large language model, one box per stage" }, host.querySelector(".map-stage"));
    svg("defs", {}, root).innerHTML = '<marker id="mArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--line-strong)"/></marker><marker id="mArrowS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--signal)"/></marker><marker id="mArrowG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--grad)"/></marker>';
    const xs = stages.map((_, i) => 18 + i * (BW + GAP));
    stages.forEach((s, i) => {
      if (i) svg("line", { x1: xs[i - 1] + BW + 1, y1: Y + H / 2, x2: xs[i] - 2, y2: Y + H / 2, class: "pipe", "marker-end": "url(#mArrow)" }, root);
    });
    // Loop: the sampled token goes back in as input.
    const lx0 = xs[6] + BW / 2, lx1 = xs[1] + BW / 2;
    svg("path", { d: `M${lx0} ${Y} C ${lx0} ${Y - 46}, ${lx1} ${Y - 46}, ${lx1} ${Y - 2}`, class: "loop", "marker-end": "url(#mArrowS)" }, root);
    text(root, (lx0 + lx1) / 2, Y - 40, "append the new token and run again (one loop per word)", "lbl-signal", "middle");
    // Training band: the learned parts.
    const band = svg("g", { class: "stage m1", tabindex: 0, role: "button", "aria-label": "Module 1 and 6: how every number is learned" }, root);
    svg("rect", { x: xs[2], y: 236, width: xs[5] + BW - xs[2], height: 64, rx: 12 }, band);
    text(band, xs[2] + 14, 258, "M1 + M6", "num");
    text(band, xs[2] + 14, 278, "Training: loss → gradients → nudge every weight", "title");
    text(band, xs[2] + 14, 294, "the maths of Module 1, run billions of times", "sub");
    [2, 3, 4, 5].forEach((i) => svg("line", { x1: xs[i] + BW / 2, y1: 234, x2: xs[i] + BW / 2, y2: Y + H + 4, class: "learn", "marker-end": "url(#mArrowG)" }, root));
    text(root, xs[2] - 8, 214, "learned weights live here ↑", "lbl-grad", "end");
    band.addEventListener("click", () => show({ info: "Modules 1 and 6, Training. None of the boxes above were programmed by hand. Every number inside them started random and was nudged, again and again, by gradient descent and backpropagation. Module 1 teaches that maths on one neuron; Module 6 scales it to billions." }));
    band.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); band.dispatchEvent(new Event("click")); } });

    stages.forEach((s, i) => {
      const g = svg("g", { class: "stage", tabindex: 0, role: "button", "aria-label": s.title + ": " + s.sub }, root);
      svg("rect", { x: xs[i], y: Y, width: BW, height: H, rx: 10 }, g);
      text(g, xs[i] + 10, Y + 20, s.m, "num");
      text(g, xs[i] + 10, Y + 44, s.title, "title");
      text(g, xs[i] + 10, Y + 64, s.sub, "sub");
      const pick = () => show(s);
      g.addEventListener("click", pick);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    function show(s) { detail.textContent = s.info; }
    show({ info: "Click any box to see what it does and which module teaches it. The orange arrows mark the parts that are learned rather than programmed." });

    // A data chip travels the pipeline and changes shape at each stage.
    const chip = svg("g", { class: "chip" }, root);
    const chipRect = svg("rect", { height: 22, rx: 6 }, chip);
    const chipText = text(chip, 0, 15, "", "", "middle");
    const CY = Y + H + 22;
    function place(pos) {
      const i = Math.min(stages.length - 1, Math.floor(pos));
      const t = pos - i;
      const from = xs[i] + BW / 2, to = i < stages.length - 1 ? xs[i + 1] + BW / 2 : from;
      const x = from + (to - from) * Math.min(1, Math.max(0, (t - 0.55) / 0.45));
      chipText.textContent = stages[i].chip;
      const w = Math.max(54, chipText.getComputedTextLength() + 16);
      chipRect.setAttribute("width", w); chipRect.setAttribute("x", -w / 2);
      chipText.setAttribute("x", 0);
      chip.setAttribute("transform", `translate(${x.toFixed(1)} ${CY})`);
    }
    if (reduced.matches) { place(5); return; }
    let start = null, raf;
    function frame(now) {
      if (start === null) start = now;
      place(((now - start) / 1300) % stages.length);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    reduced.addEventListener("change", () => { if (reduced.matches) { cancelAnimationFrame(raf); place(5); } });
  }

  const LABS = { slope: slopeLab, neuron: neuronLab, trainer: trainerLab, backprop: backpropLab, map: mapLab };
  document.querySelectorAll("[data-bs]").forEach((host) => {
    const lab = LABS[host.dataset.bs];
    if (!lab) return;
    host.querySelectorAll(".no-js").forEach((n) => n.remove());
    lab(host);
  });
})();
