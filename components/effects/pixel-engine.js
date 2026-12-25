/*
 * Spider-Verse dimension-hopping glitch — v3
 *
 * Two-layer effect that distorts the ACTUAL PAGE CONTENT:
 *
 *   1. SVG filter on <html>  — real chromatic aberration (RGB channel
 *      split) + turbulence displacement that warps text, images,
 *      everything on screen. The red and blue channels pull apart
 *      exactly the way they do in the Spider-Verse films.
 *
 *   2. Canvas overlay — triangular polygon fragments in the
 *      Spider-Verse colour palette (reds, cyans, purples, greens)
 *      scattered around the cursor trail. These are actual triangles,
 *      not rectangles, matching the geometric-shard look.
 *
 * Frame stutter randomly freezes the effect for a comic-book framerate.
 *
 * - Buttons and form fields never trigger the glitch.
 * - Elements marked data-lily drift when the cursor passes.
 * - Touch: tap/swipe triggers glitch at the finger.
 * - Respects prefers-reduced-motion.
 *
 * Inlined by components/effects/WaterRipple.tsx — no imports.
 */
export function pixelEngine() {
  if (window.__water) return;
  window.__water = true;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var TOUCH = !matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── tuning ────────────────────────────────────── */
  var FADE          = 700;
  var DROP_MIN      = TOUCH ? 24 : 14;
  var HEAD_R        = 48;          // 50% up from 32
  var TAIL_R        = 14;
  var STUTTER_CHANCE = 0.08;
  var STUTTER_LEN   = 70;
  var NO_SPAWN      = 'button,.btn,input,textarea,select,label,summary,[contenteditable="true"],[contenteditable=""],[role="button"],[data-no-ripple],dialog';
  /* Elements where the entire glitch effect should be suppressed (hidden) */
  var SUPPRESS      = '.nav,[class*="pad"],a[href^="/work/"]';
  var LILY          = "[data-lily]";

  /* Chromatic aberration (SVG filter) */
  var CHROMA_X      = 10;          // max red/blue horizontal offset px
  var CHROMA_Y      = 4;           // max vertical offset px
  var DISP_SCALE    = 22;          // max displacement map scale
  var TURB_FREQ     = "0.007 0.01";
  var SEED_STEP     = 4;           // change turbulence seed every N frames

  /* Backdrop-filter zone radius (localised distortion) */
  var ZONE_R        = HEAD_R * 2;    // diameter of the glitch disc

  /* Triangular fragment overlay */
  var TRI_MIN       = 6;
  var TRI_MAX       = 38;
  var TRI_PER_ZONE  = 10;
  var TRI_REACH     = 1.8;

  /* Spider-Verse palette */
  var PAL = [
    [255, 20, 60],     // crimson-red
    [0, 170, 255],     // cyan
    [130, 0, 220],     // deep purple
    [0, 240, 100],     // neon green
    [255, 0, 160],     // hot magenta
    [50, 0, 110],      // dark purple
    [0, 90, 255],      // blue
    [200, 0, 255],     // violet
  ];

  function readToken(name, fallback) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return isFinite(v) ? v : fallback;
  }

  function hash(n) {
    n = ((n >> 16) ^ n) * 0x45d9f3b;
    n = ((n >> 16) ^ n) * 0x45d9f3b;
    n = (n >> 16) ^ n;
    return (n & 0x7fffffff) / 0x7fffffff;
  }

  function init() {
    var svgNS = "http://www.w3.org/2000/svg";

    /* ── Build SVG chromatic-aberration filter ──────────── */
    var svg = document.createElementNS(svgNS, "svg");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    svg.setAttribute("aria-hidden", "true");

    function fe(tag, a) {
      var e = document.createElementNS(svgNS, tag);
      for (var k in a) if (a.hasOwnProperty(k)) e.setAttribute(k, a[k]);
      return e;
    }

    var flt = fe("filter", {
      id: "sv-glitch", x: "-25%", y: "-25%", width: "150%", height: "150%",
      "color-interpolation-filters": "sRGB"
    });

    // Turbulence → displacement creates geometric warping
    var turbEl = fe("feTurbulence", {
      type: "turbulence", baseFrequency: TURB_FREQ,
      numOctaves: "2", seed: "0", result: "noise"
    });
    var dispEl = fe("feDisplacementMap", {
      "in": "SourceGraphic", in2: "noise", scale: "0",
      xChannelSelector: "R", yChannelSelector: "G", result: "warped"
    });

    // Split warped image into R, G, B channels
    var rMat = fe("feColorMatrix", {
      "in": "warped", type: "matrix",
      values: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", result: "r"
    });
    var gMat = fe("feColorMatrix", {
      "in": "warped", type: "matrix",
      values: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", result: "g"
    });
    var bMat = fe("feColorMatrix", {
      "in": "warped", type: "matrix",
      values: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", result: "b"
    });

    // Offset red and blue channels in opposite directions (green stays put)
    var rOffEl = fe("feOffset", { "in": "r", dx: "0", dy: "0", result: "rOff" });
    var gOffEl = fe("feOffset", { "in": "g", dx: "0", dy: "0", result: "gOff" });
    var bOffEl = fe("feOffset", { "in": "b", dx: "0", dy: "0", result: "bOff" });

    // Recombine channels additively: R + G + B = original when offsets are 0
    var merge1 = fe("feComposite", {
      "in": "rOff", in2: "gOff", operator: "arithmetic",
      k1: "0", k2: "1", k3: "1", k4: "0", result: "rg"
    });
    var merge2 = fe("feComposite", {
      "in": "rg", in2: "bOff", operator: "arithmetic",
      k1: "0", k2: "1", k3: "1", k4: "0"
    });

    [turbEl, dispEl, rMat, gMat, bMat, rOffEl, gOffEl, bOffEl, merge1, merge2]
      .forEach(function (e) { flt.appendChild(e); });
    var defs = document.createElementNS(svgNS, "defs");
    defs.appendChild(flt);
    svg.appendChild(defs);
    document.body.appendChild(svg);

    /* ── Glitch zone — backdrop-filter disc that tracks the cursor ── */
    var glitchZone = document.createElement("div");
    glitchZone.setAttribute("aria-hidden", "true");
    var zoneDia = ZONE_R * 2;
    glitchZone.style.cssText =
      "position:fixed;pointer-events:none;z-index:89;" +
      "width:" + zoneDia + "px;height:" + zoneDia + "px;" +
      "border-radius:50%;transform:translate(-50%,-50%);" +
      "backdrop-filter:url(#sv-glitch);-webkit-backdrop-filter:url(#sv-glitch);" +
      "-webkit-mask-image:radial-gradient(circle,black 40%,transparent 100%);" +
      "mask-image:radial-gradient(circle,black 40%,transparent 100%);" +
      "opacity:0;display:none;will-change:transform,opacity";
    document.body.appendChild(glitchZone);

    /* ── Canvas for triangular fragment shards ──────────── */
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;z-index:90;pointer-events:none";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    /* ── state ── */
    var trail      = [];
    var running    = false;
    var raf        = 0;
    var quiet      = 0;
    var lastDrop   = 0;
    var lastX = -1, lastY = -1;
    var floatPx    = readToken("--card-float", 2);
    var lilies     = new Map();
    var dpr        = 1;
    var stuttering  = false;
    var stutterEnd  = 0;
    var frameCount  = 0;
    var filterOn    = false;

    function resize() {
      dpr = devicePixelRatio || 1;
      canvas.width  = Math.ceil(innerWidth  * dpr);
      canvas.height = Math.ceil(innerHeight * dpr);
    }

    function start() { if (running) return; running = true; quiet = 0; raf = requestAnimationFrame(loop); }
    function stop()  { running = false; cancelAnimationFrame(raf); }

    /* ── SVG filter control (localised via backdrop-filter disc) ── */
    function setFilter(intensity, zx, zy) {
      if (intensity > 0.01) {
        // Update SVG filter attributes
        dispEl.setAttribute("scale", String(intensity * DISP_SCALE));

        if (frameCount % SEED_STEP === 0)
          turbEl.setAttribute("seed", String((frameCount / SEED_STEP | 0) & 255));

        var cx = intensity * CHROMA_X;
        var cy = intensity * CHROMA_Y;
        rOffEl.setAttribute("dx", String( cx));  rOffEl.setAttribute("dy", String(-cy));
        bOffEl.setAttribute("dx", String(-cx));  bOffEl.setAttribute("dy", String( cy));

        // Position and reveal the backdrop-filter zone
        if (!filterOn) { glitchZone.style.display = "block"; filterOn = true; }
        glitchZone.style.left = zx + "px";
        glitchZone.style.top  = zy + "px";
        glitchZone.style.opacity = String(Math.min(1, intensity * 1.5));
      } else if (filterOn) {
        glitchZone.style.display = "none";
        glitchZone.style.opacity = "0";
        filterOn = false;
      }
    }

    /* ── render loop ── */
    function loop() {
      if (!running) return;
      var now = performance.now();
      frameCount++;

      // Frame stutter — comic-book framerate
      if (stuttering && now < stutterEnd) { raf = requestAnimationFrame(loop); return; }
      stuttering = false;
      if (trail.length > 0 && Math.random() < STUTTER_CHANCE) {
        stutterEnd = now + 30 + Math.random() * STUTTER_LEN;
        stuttering = true;
        raf = requestAnimationFrame(loop);
        return;
      }

      // Expire old trail points
      while (trail.length > 0 && now - trail[0].t > FADE) trail.shift();

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);

      var alive = trail.length > 0;

      // Compute peak intensity across trail
      var peak = 0;
      if (alive) {
        for (var i = 0; i < trail.length; i++) {
          var age = now - trail[i].t;
          if (age > FADE) continue;
          var f = 1 - age / FADE; f *= f;
          var p = trail.length > 1 ? i / (trail.length - 1) : 1;
          var v = f * (0.2 + 0.8 * p);
          if (v > peak) peak = v;
        }
      }

      // Pass the cursor head position to localise the filter disc
      var headX = 0, headY = 0;
      if (alive && trail.length > 0) {
        headX = trail[trail.length - 1].x;
        headY = trail[trail.length - 1].y;
      }
      setFilter(peak, headX, headY);
      if (alive) drawTriangles(now);
      moveLilies();

      quiet = (alive || lilies.size > 0) ? 0 : quiet + 1;
      if (quiet > 8) return stop();
      raf = requestAnimationFrame(loop);
    }

    /* ── triangular fragment shards ── */
    function drawTriangles(now) {
      var len = trail.length;

      for (var i = 0; i < len; i++) {
        var pt = trail[i];
        var age = now - pt.t;
        if (age > FADE) continue;

        var ageFade = 1 - age / FADE;
        ageFade *= ageFade;                                       // ease out
        var prog   = len > 1 ? i / (len - 1) : 1;
        var radius = TAIL_R + (HEAD_R - TAIL_R) * prog;
        radius    *= 0.3 + 0.7 * ageFade;
        var inten  = ageFade * (0.2 + 0.8 * prog);

        if (inten < 0.08) continue;

        var seed = Math.floor(pt.t * 0.1) + i;
        var num  = Math.floor(2 + inten * TRI_PER_ZONE);

        for (var t = 0; t < num; t++) {
          if (hash(seed + t * 7 + frameCount * 3) < 0.22) continue;    // random gaps

          // Triangle centre
          var cx = pt.x + (hash(seed + t * 11) * 2 - 1) * radius * TRI_REACH;
          var cy = pt.y + (hash(seed + t * 13) * 2 - 1) * radius * TRI_REACH;

          // Distance fade
          var dx = cx - pt.x, dy = cy - pt.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > radius * TRI_REACH) continue;
          var dFade = 1 - dist / (radius * TRI_REACH);

          // Size
          var sz = TRI_MIN + hash(seed + t * 17) * (TRI_MAX - TRI_MIN) * inten;

          // Three vertices at irregular angles
          var a0 = hash(seed + t * 19) * 6.283;
          var s1 = 1.6 + hash(seed + t * 20) * 1.0;
          var s2 = 1.6 + hash(seed + t * 21) * 1.0;
          var r1 = sz * (0.5 + hash(seed + t * 22) * 0.7);
          var r2 = sz * (0.4 + hash(seed + t * 23) * 0.8);

          var x1 = cx + Math.cos(a0)           * sz;
          var y1 = cy + Math.sin(a0)           * sz;
          var x2 = cx + Math.cos(a0 + s1)      * r1;
          var y2 = cy + Math.sin(a0 + s1)      * r1;
          var x3 = cx + Math.cos(a0 + s1 + s2) * r2;
          var y3 = cy + Math.sin(a0 + s1 + s2) * r2;

          // Colour
          var ci  = Math.floor(hash(seed + t * 29) * PAL.length);
          var col = PAL[ci];
          var alp = inten * dFade * 0.55 * (0.3 + hash(seed + t * 31) * 0.7);

          ctx.fillStyle = "rgba(" + col[0] + "," + col[1] + "," + col[2] + "," + alp.toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.closePath();
          ctx.fill();

          // Some triangles get a bright edge for a shard-glass look
          if (hash(seed + t * 33) > 0.6 && inten > 0.3) {
            ctx.strokeStyle = "rgba(" + col[0] + "," + col[1] + "," + col[2] + ","
              + (alp * 1.4).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    /* ── lily pad drift ── */
    function moveLilies() {
      var max = floatPx, maxR = Math.min(0.6, max * 0.25);
      lilies.forEach(function (s, el) {
        s.vx = (s.vx - s.x * 0.035) * 0.9;
        s.vy = (s.vy - s.y * 0.035) * 0.9;
        s.vr = (s.vr - s.r * 0.03)  * 0.9;
        s.x = Math.max(-max, Math.min(max, s.x + s.vx));
        s.y = Math.max(-max, Math.min(max, s.y + s.vy));
        s.r = Math.max(-maxR, Math.min(maxR, s.r + s.vr));
        if (!el.isConnected || Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.r) + Math.abs(s.vx) + Math.abs(s.vy) < 0.01) {
          el.style.translate = "";
          el.style.rotate = "";
          lilies.delete(el);
        } else {
          el.style.translate = s.x.toFixed(2) + "px " + s.y.toFixed(2) + "px";
          el.style.rotate    = s.r.toFixed(3) + "deg";
        }
      });
    }

    /* ── input ── */
    function addTrailPoint(x, y) {
      var now = performance.now();
      if (now - lastDrop < DROP_MIN) return;
      lastDrop = now;
      trail.push({ x: x, y: y, t: now });
      if (trail.length > 50) trail.shift();
      start();
    }

    function onMove(e) {
      if (e.pointerType !== "mouse") return;
      var target = e.target instanceof Element ? e.target : null;
      var dx = lastX < 0 ? 0 : e.clientX - lastX;
      var dy = lastY < 0 ? 0 : e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      var speed = Math.sqrt(dx * dx + dy * dy);

      var lily = target && target.closest(LILY);
      if (lily && floatPx > 0 && speed > 0) {
        var s  = lilies.get(lily) || { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
        var bb = lily.getBoundingClientRect();
        var side = (e.clientY - (bb.top + bb.height / 2)) / (bb.height / 2 || 1);
        s.vx += Math.max(-0.35, Math.min(0.35, dx * 0.012));
        s.vy += Math.max(-0.35, Math.min(0.35, dy * 0.012));
        s.vr += Math.max(-0.06, Math.min(0.06, dx * 0.0015 * (side || 1)));
        lilies.set(lily, s);
        start();
      }

      // Suppress entire glitch over cards/nav (clear trail + hide disc instantly)
      if (target && target.closest(SUPPRESS)) {
        if (trail.length > 0) { trail.length = 0; setFilter(0, 0, 0); }
        return;
      }

      if (speed < 2 || (target && target.closest(NO_SPAWN))) return;
      addTrailPoint(e.clientX, e.clientY);
    }

    var tx = -1, ty = -1;
    function touchAt(x, y, target) {
      if (target && (target.closest(SUPPRESS) || target.closest(NO_SPAWN))) {
        if (target.closest(SUPPRESS) && trail.length > 0) { trail.length = 0; setFilter(0, 0, 0); }
        return;
      }
      addTrailPoint(x, y);
    }
    function onTouchStart(e) { var p = e.touches[0]; if (p) { tx = p.clientX; ty = p.clientY; touchAt(tx, ty, e.target instanceof Element ? e.target : null); } }
    function onTouchMove(e)  { var p = e.touches[0]; if (p) { tx = p.clientX; ty = p.clientY; touchAt(tx, ty, e.target instanceof Element ? e.target : null); } }

    resize();
    addEventListener("resize", resize);

    if (TOUCH) {
      addEventListener("touchstart", onTouchStart, { passive: true });
      addEventListener("touchmove",  onTouchMove,  { passive: true });
    } else {
      addEventListener("pointermove", onMove, { passive: true });
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { stop(); trail.length = 0; setFilter(0, 0, 0); }
      else { lastX = -1; lastY = -1; }
    });
    addEventListener("focus",    function () { lastX = -1; lastY = -1; });
    addEventListener("pageshow", function () { lastX = -1; lastY = -1; });
    performance.mark("glitch-ready");
  }

  function boot() {
    if (!TOUCH) return init();
    var go = function () {
      if (window.requestIdleCallback) requestIdleCallback(init, { timeout: 2500 });
      else setTimeout(init, 300);
    };
    if (document.readyState === "complete") go();
    else addEventListener("load", go, { once: true });
  }

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot, { once: true });
}
