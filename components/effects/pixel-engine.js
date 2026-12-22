/*
 * Spider-Verse glitch: a chromatic-aberration + slice-displacement
 * effect that follows the cursor, inspired by the dimension-hopping
 * glitch from Spider-Man: Into the Spider-Verse.
 *
 * Replaces the pixel trail engine. Inlined into every page by
 * components/effects/WaterRipple.tsx (compiled source written into a
 * <script>), so it starts the moment the page arrives instead of waiting
 * for React. Must stay self-contained: no imports, only browser globals.
 *
 * Moving the mouse triggers a glitch zone around the cursor: horizontal
 * slices of the page shift left/right, and the red/blue colour channels
 * separate (chromatic aberration). The effect stutters like a bad signal,
 * occasionally freezing a frame for a beat.
 *
 * - Buttons and form fields never trigger the glitch.
 * - Elements marked data-lily (project cards) are lily pads: cursor
 *   passing nearby makes them drift by --card-float.
 * - Phones and tablets: a tap or swipe triggers glitch where the
 *   finger goes. The engine waits until the page has fully loaded.
 * - Nothing runs for reduced motion; the loop sleeps whenever idle.
 */
export function pixelEngine() {
  if (window.__water) return;
  window.__water = true;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var TOUCH = !matchMedia("(hover: hover) and (pointer: fine)").matches;

  var FADE = 600;                        // ms before glitch dissolves
  var DROP_MIN = TOUCH ? 28 : 18;        // ms between trail point drops
  var HEAD_R = 48;                        // radius of glitch zone at cursor (50% larger than old 32)
  var TAIL_R = 12;                        // radius at oldest trail point
  var SLICE_H = TOUCH ? 4 : 3;           // height of displacement slices in px
  var CHROMA_MAX = 8;                     // max chromatic aberration offset in px
  var DISPLACE_MAX = 12;                  // max horizontal slice displacement in px
  var STUTTER_CHANCE = 0.08;              // probability per frame of a stutter freeze
  var NO_SPAWN = 'button,.btn,input,textarea,select,label,summary,[contenteditable="true"],[contenteditable=""],[role="button"],[data-no-ripple],dialog';
  var LILY = "[data-lily]";

  function readToken(name, fallback) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return isFinite(v) ? v : fallback;
  }

  // Simple seeded hash for deterministic per-slice behaviour
  function hash(n) {
    n = ((n >> 16) ^ n) * 0x45d9f3b;
    n = ((n >> 16) ^ n) * 0x45d9f3b;
    n = (n >> 16) ^ n;
    return (n & 0x7fffffff) / 0x7fffffff;
  }

  function init() {
    // ── DOM: SVG filter for chromatic aberration ──
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.style.cssText = "position:absolute;pointer-events:none";
    var defs = document.createElementNS(svgNS, "defs");
    var filter = document.createElementNS(svgNS, "filter");
    filter.setAttribute("id", "glitch-chroma");
    filter.setAttribute("x", "-10%");
    filter.setAttribute("y", "-10%");
    filter.setAttribute("width", "120%");
    filter.setAttribute("height", "120%");

    // Red channel offset
    var feR = document.createElementNS(svgNS, "feOffset");
    feR.setAttribute("in", "SourceGraphic");
    feR.setAttribute("dx", "0");
    feR.setAttribute("dy", "0");
    feR.setAttribute("result", "offR");

    // Blue channel offset
    var feB = document.createElementNS(svgNS, "feOffset");
    feB.setAttribute("in", "SourceGraphic");
    feB.setAttribute("dx", "0");
    feB.setAttribute("dy", "0");
    feB.setAttribute("result", "offB");

    filter.appendChild(feR);
    filter.appendChild(feB);
    defs.appendChild(filter);
    svg.appendChild(defs);
    document.body.appendChild(svg);

    // ── DOM: canvas overlay for slice displacement lines ──
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:90;pointer-events:none;mix-blend-mode:screen";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    // Second canvas for the colour split overlay
    var chromaCanvas = document.createElement("canvas");
    chromaCanvas.setAttribute("aria-hidden", "true");
    chromaCanvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:89;pointer-events:none;mix-blend-mode:screen";
    document.body.appendChild(chromaCanvas);
    var chromaCtx = chromaCanvas.getContext("2d");

    // ── state ──
    var trail = [];        // { x, y, t }  — newest last
    var running = false;
    var raf = 0;
    var quiet = 0;
    var lastDrop = 0;
    var lastX = -1, lastY = -1;
    var floatPx = readToken("--card-float", 2);
    var lilies = new Map();
    var dpr = 1;
    var stutterFrame = null;   // when set, we freeze rendering
    var stutterEnd = 0;

    function resize() {
      dpr = devicePixelRatio || 1;
      canvas.width = Math.ceil(innerWidth * dpr);
      canvas.height = Math.ceil(innerHeight * dpr);
      chromaCanvas.width = canvas.width;
      chromaCanvas.height = canvas.height;
    }

    // ── loop ──
    function start() {
      if (running) return;
      running = true;
      quiet = 0;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function loop() {
      if (!running) return;

      var now = performance.now();

      // Stutter: occasionally freeze for 50-120ms
      if (stutterFrame && now < stutterEnd) {
        raf = requestAnimationFrame(loop);
        return;
      }
      stutterFrame = null;

      if (trail.length > 0 && Math.random() < STUTTER_CHANCE) {
        stutterEnd = now + 50 + Math.random() * 70;
        stutterFrame = true;
        raf = requestAnimationFrame(loop);
        return;
      }

      // Prune expired trail points
      while (trail.length > 0 && now - trail[0].t > FADE) trail.shift();

      // Clear
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      chromaCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      chromaCtx.clearRect(0, 0, innerWidth, innerHeight);

      var alive = trail.length > 0;

      if (alive) {
        drawGlitch(now);
      }

      moveLilies();

      quiet = (alive || lilies.size > 0) ? 0 : quiet + 1;
      if (quiet > 8) return stop();
      raf = requestAnimationFrame(loop);
    }

    // ── glitch drawing ──
    function drawGlitch(now) {
      var len = trail.length;

      // Collect affected zones
      var zones = [];
      for (var i = 0; i < len; i++) {
        var p = trail[i];
        var age = now - p.t;
        if (age > FADE) continue;

        var progress = len > 1 ? i / (len - 1) : 1;
        var radius = TAIL_R + (HEAD_R - TAIL_R) * progress;

        // Fade with age (ease-out)
        var ageFade = 1 - age / FADE;
        ageFade = ageFade * ageFade;
        radius *= (0.3 + 0.7 * ageFade);

        var intensity = ageFade * (0.15 + 0.85 * progress);

        zones.push({ x: p.x, y: p.y, r: radius, intensity: intensity, seed: Math.floor(p.t) });
      }

      // For each zone, draw horizontal glitch slices
      for (var z = 0; z < zones.length; z++) {
        var zone = zones[z];
        var top = Math.floor(zone.y - zone.r);
        var bot = Math.ceil(zone.y + zone.r);
        var seed = zone.seed;

        for (var y = top; y < bot; y += SLICE_H) {
          var dy = Math.abs(y + SLICE_H * 0.5 - zone.y);
          var distNorm = dy / zone.r;
          if (distNorm > 1) continue;

          // Soft falloff from centre
          var falloff = 1 - distNorm * distNorm;
          var sliceIntensity = zone.intensity * falloff;
          if (sliceIntensity < 0.02) continue;

          // Deterministic per-slice displacement
          var sliceSeed = seed + y * 7919;
          var h = hash(sliceSeed);
          var displace = (h * 2 - 1) * DISPLACE_MAX * sliceIntensity;

          // Only some slices displace (creates the broken/slice look)
          var sliceActive = hash(sliceSeed + 1) > 0.4;
          if (!sliceActive) continue;

          // Chromatic aberration: red shifts one way, blue the other
          var chromaOffset = CHROMA_MAX * sliceIntensity;
          var sliceW = zone.r * 2 * (1 - distNorm * 0.3);
          var sliceX = zone.x - sliceW * 0.5;

          // Red channel slice
          chromaCtx.globalAlpha = sliceIntensity * 0.35;
          chromaCtx.fillStyle = "#ff0040";
          chromaCtx.fillRect(
            sliceX + displace - chromaOffset,
            y,
            sliceW,
            SLICE_H
          );

          // Blue/cyan channel slice (opposite direction)
          chromaCtx.fillStyle = "#00a0ff";
          chromaCtx.fillRect(
            sliceX + displace + chromaOffset,
            y,
            sliceW,
            SLICE_H
          );

          // White displacement lines (the actual slice-shift look)
          if (hash(sliceSeed + 2) > 0.6) {
            ctx.globalAlpha = sliceIntensity * 0.12;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(
              sliceX + displace * 1.5,
              y,
              sliceW * 0.6,
              SLICE_H * 0.5
            );
          }
        }
      }

      ctx.globalAlpha = 1;
      chromaCtx.globalAlpha = 1;
    }

    // ── lily pad drift (ported from water engine) ──
    function moveLilies() {
      var max = floatPx, maxR = Math.min(0.6, max * 0.25);
      lilies.forEach(function (s, el) {
        s.vx = (s.vx - s.x * 0.035) * 0.9;
        s.vy = (s.vy - s.y * 0.035) * 0.9;
        s.vr = (s.vr - s.r * 0.03) * 0.9;
        s.x = Math.max(-max, Math.min(max, s.x + s.vx));
        s.y = Math.max(-max, Math.min(max, s.y + s.vy));
        s.r = Math.max(-maxR, Math.min(maxR, s.r + s.vr));
        if (!el.isConnected || Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.r) + Math.abs(s.vx) + Math.abs(s.vy) < 0.01) {
          el.style.translate = "";
          el.style.rotate = "";
          lilies.delete(el);
        } else {
          el.style.translate = s.x.toFixed(2) + "px " + s.y.toFixed(2) + "px";
          el.style.rotate = s.r.toFixed(3) + "deg";
        }
      });
    }

    // ── input handlers ──
    function addTrailPoint(x, y) {
      var now = performance.now();
      if (now - lastDrop < DROP_MIN) return;
      lastDrop = now;
      trail.push({ x: x, y: y, t: now });
      if (trail.length > 40) trail.shift();
      start();
    }

    // Mouse
    function onMove(e) {
      if (e.pointerType !== "mouse") return;
      var target = e.target instanceof Element ? e.target : null;
      var dx = lastX < 0 ? 0 : e.clientX - lastX;
      var dy = lastY < 0 ? 0 : e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      var speed = Math.sqrt(dx * dx + dy * dy);

      // Lily pad drift
      var lily = target && target.closest(LILY);
      if (lily && floatPx > 0 && speed > 0) {
        var s = lilies.get(lily) || { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
        var b = lily.getBoundingClientRect();
        var side = (e.clientY - (b.top + b.height / 2)) / (b.height / 2 || 1);
        s.vx += Math.max(-0.35, Math.min(0.35, dx * 0.012));
        s.vy += Math.max(-0.35, Math.min(0.35, dy * 0.012));
        s.vr += Math.max(-0.06, Math.min(0.06, dx * 0.0015 * (side || 1)));
        lilies.set(lily, s);
        start();
      }

      // Don't spawn glitch over interactive elements or when barely moving
      if (speed < 2 || (target && target.closest(NO_SPAWN))) return;
      addTrailPoint(e.clientX, e.clientY);
    }

    // Touch
    var tx = -1, ty = -1;
    function touchAt(x, y, target) {
      if (target && target.closest(NO_SPAWN)) return;
      addTrailPoint(x, y);
    }
    function onTouchStart(e) {
      var p = e.touches[0];
      if (!p) return;
      tx = p.clientX; ty = p.clientY;
      touchAt(tx, ty, e.target instanceof Element ? e.target : null);
    }
    function onTouchMove(e) {
      var p = e.touches[0];
      if (!p) return;
      tx = p.clientX; ty = p.clientY;
      touchAt(tx, ty, e.target instanceof Element ? e.target : null);
    }

    // ── lifecycle ──
    resize();
    addEventListener("resize", resize);

    if (TOUCH) {
      addEventListener("touchstart", onTouchStart, { passive: true });
      addEventListener("touchmove", onTouchMove, { passive: true });
    } else {
      addEventListener("pointermove", onMove, { passive: true });
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stop();
        trail.length = 0;
      } else {
        lastX = -1; lastY = -1;
      }
    });
    addEventListener("focus", function () { lastX = -1; lastY = -1; });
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
