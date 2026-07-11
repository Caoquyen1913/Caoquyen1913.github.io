/* ============================================================
   Hero knowledge graph — the site's signature.
   Deterministic, hand-composed labeled graph (not a random
   particle field). Draws in on load, drifts gently, highlights
   on hover. Purely decorative: the canvas is aria-hidden and
   all real content lives in the HTML. Respects reduced-motion.
   ============================================================ */
(function () {
  "use strict";
  var canvas = document.getElementById("graph");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  var C = { v: "#8b7bff", m: "#ff4d9d", a: "#ffb454", hub: "#eaeef8" };

  // Normalized layout (0..1), weighted to the right so hero text stays clear.
  var NODES = [
    { id: "kawin", label: "Kawin", x: 0.60, y: 0.50, c: C.hub, r: 8, hub: true },
    // AI / LLM cluster (magenta)
    { id: "rgcn",  label: "Gemini",      x: 0.62, y: 0.17, c: C.m, r: 4 },
    { id: "rag",   label: "RAG",         x: 0.74, y: 0.23, c: C.m, r: 5 },
    { id: "lg",    label: "LangGraph",   x: 0.885, y: 0.28, c: C.m, r: 5 },
    { id: "ma",    label: "Multi-agent", x: 0.93, y: 0.15, c: C.m, r: 4 },
    { id: "emb",   label: "Embeddings",  x: 0.80, y: 0.40, c: C.m, r: 4 },
    // Backend / cloud cluster (violet)
    { id: "kt",    label: "Python",      x: 0.905, y: 0.51, c: C.v, r: 5 },
    { id: "jv",    label: "Java",        x: 0.82, y: 0.63, c: C.v, r: 4 },
    { id: "net",   label: "FastAPI",     x: 0.945, y: 0.67, c: C.v, r: 4 },
    { id: "qk",    label: "Kubernetes",  x: 0.73, y: 0.73, c: C.v, r: 4 },
    // Data / big-data cluster (amber)
    { id: "kafka", label: "Kafka",       x: 0.575, y: 0.74, c: C.a, r: 4 },
    { id: "docker",label: "Spark",       x: 0.68, y: 0.87, c: C.a, r: 5 },
    { id: "es",    label: "Trino",       x: 0.485, y: 0.84, c: C.a, r: 4 },
    { id: "mongo", label: "NiFi",        x: 0.84, y: 0.85, c: C.a, r: 4 },
    { id: "ci",    label: "DuckDB",      x: 0.455, y: 0.63, c: C.a, r: 4 }
  ];
  var EDGES = [
    ["kawin","rag"], ["kawin","emb"], ["kawin","kt"], ["kawin","kafka"], ["kawin","ci"], ["kawin","rgcn"],
    ["rag","lg"], ["rag","emb"], ["rgcn","rag"], ["lg","ma"], ["emb","lg"],
    ["kt","jv"], ["kt","net"], ["jv","qk"], ["kawin","jv"],
    ["kafka","docker"], ["docker","mongo"], ["kafka","es"], ["ci","kafka"], ["docker","es"]
  ];

  var idx = {}; NODES.forEach(function (n, i) { idx[n.id] = i; });
  var edges = EDGES.map(function (e) { return [idx[e[0]], idx[e[1]]]; });

  // Draw order: hub first, then by distance from hub (nice radial fill-in).
  var hub = NODES[0];
  NODES.forEach(function (n) { n._d = Math.hypot(n.x - hub.x, n.y - hub.y); });
  var order = NODES.map(function (_, i) { return i; })
    .sort(function (a, b) { return NODES[a]._d - NODES[b]._d; });
  var orderPos = []; order.forEach(function (i, o) { orderPos[i] = o; });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, PAD = 0, dpr = 1;
  var mouse = { x: -999, y: -999, on: false };
  var start = null;

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    PAD = Math.min(60, W * 0.05);
  }

  function px(n) { return PAD + n.x * (W - PAD * 2); }
  function py(n, t) {
    var base = PAD + n.y * (H - PAD * 2);
    if (reduce) return base;
    // gentle deterministic bob (phase from index)
    var i = NODES.indexOf(n);
    return base + Math.sin(t / 1900 + i * 1.7) * (n.hub ? 2 : 4);
  }

  function easeOut(x) { return 1 - Math.pow(1 - x, 3); }

  function nodeAppear(i, elapsed) {
    if (reduce) return 1;
    var delay = 160 + orderPos[i] * 70;
    return easeOut(Math.max(0, Math.min(1, (elapsed - delay) / 520)));
  }
  function edgeAppear(e, elapsed) {
    if (reduce) return 1;
    var d = Math.max(160 + orderPos[e[0]] * 70, 160 + orderPos[e[1]] * 70) + 80;
    return easeOut(Math.max(0, Math.min(1, (elapsed - d) / 460)));
  }

  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  function draw(ts) {
    if (start === null) start = ts;
    var elapsed = ts - start;
    ctx.clearRect(0, 0, W, H);

    // resolve hover target
    var hoverIdx = -1, hoverDist = 26;
    for (var i = 0; i < NODES.length; i++) {
      var d = Math.hypot(mouse.x - px(NODES[i]), mouse.y - py(NODES[i], ts));
      if (mouse.on && d < hoverDist) { hoverDist = d; hoverIdx = i; }
    }
    var neigh = {};
    if (hoverIdx > -1) {
      neigh[hoverIdx] = true;
      edges.forEach(function (e) {
        if (e[0] === hoverIdx) neigh[e[1]] = true;
        if (e[1] === hoverIdx) neigh[e[0]] = true;
      });
    }

    // edges
    edges.forEach(function (e) {
      var ap = edgeAppear(e, elapsed);
      if (ap <= 0) return;
      var a = NODES[e[0]], b = NODES[e[1]];
      var ax = px(a), ay = py(a, ts), bx = px(b), by = py(b, ts);
      var ex = ax + (bx - ax) * ap, ey = ay + (by - ay) * ap;
      var lit = hoverIdx > -1 && (e[0] === hoverIdx || e[1] === hoverIdx);
      var dim = hoverIdx > -1 && !lit;
      var g = ctx.createLinearGradient(ax, ay, bx, by);
      var baseA = lit ? 0.55 : dim ? 0.05 : 0.16;
      g.addColorStop(0, hexA(a.c, baseA));
      g.addColorStop(1, hexA(b.c, baseA));
      ctx.strokeStyle = g;
      ctx.lineWidth = lit ? 1.4 : 0.9;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
    });

    // nodes + labels
    for (var k = 0; k < NODES.length; k++) {
      var n = NODES[k];
      var ap2 = nodeAppear(k, elapsed);
      if (ap2 <= 0) continue;
      var x = px(n), y = py(n, ts);
      var lit2 = hoverIdx > -1 && neigh[k];
      var dim2 = hoverIdx > -1 && !neigh[k];
      var pulse = n.hub ? 1 + Math.sin(ts / 900) * 0.12 : 1;
      var r = n.r * ap2 * (lit2 ? 1.5 : 1) * pulse;
      var alpha = (dim2 ? 0.35 : 1) * ap2;

      // glow
      var gr = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      gr.addColorStop(0, hexA(n.c, 0.5 * alpha));
      gr.addColorStop(1, hexA(n.c, 0));
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(x, y, r * 5, 0, Math.PI * 2); ctx.fill();

      // core
      ctx.fillStyle = hexA(n.hub ? "#ffffff" : n.c, alpha);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (n.hub) {
        ctx.strokeStyle = hexA(C.m, 0.8 * alpha); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
      }

      // label
      var lblA = (n.hub ? 0.95 : lit2 ? 0.95 : dim2 ? 0.12 : 0.5) * ap2;
      ctx.font = (n.hub ? "600 14px " : "11px ") + "'JetBrains Mono', monospace";
      ctx.fillStyle = hexA("#eaeef8", lblA);
      var right = n.x > 0.86;
      ctx.textAlign = right ? "right" : "left";
      ctx.textBaseline = "middle";
      var off = r + 8;
      ctx.fillText(n.label, right ? x - off : x + off, y);
    }

    if (!reduce) requestAnimationFrame(draw);
  }

  function bind() {
    canvas.addEventListener("mousemove", function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top; mouse.on = true;
    });
    canvas.addEventListener("mouseleave", function () { mouse.on = false; mouse.x = mouse.y = -999; });
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resize(); if (reduce) requestAnimationFrame(draw); }, 150);
    });
  }

  resize();
  bind();
  requestAnimationFrame(draw);
})();
