/*
 * Pixel trail: a comet-shaped pixelation effect that follows the cursor.
 * Replaces the water ripple engine. Inlined into every page by
 * components/effects/WaterRipple.tsx (compiled source written into a
 * <script>), so it starts the moment the page arrives instead of waiting
 * for React. Must stay self-contained: no imports, only browser globals.
 *
 * Moving the mouse leaves a trail of grid-aligned pixel blocks that
 * partially obscure the page, creating a chunky pixelation effect.
 * The trail follows the cursor like a comet: wider and denser at the
 * head, narrowing and fading toward the tail. After ~500ms the pixels
 * dissolve back to normal.
 *
 * - Buttons and form fields never trigger pixels.
 * - Elements marked data-lily (project cards) are lily pads: cursor
 *   passing nearby makes them drift by --card-float.
 * - Phones and tablets: a tap or swipe leaves pixel trails where the
 *   finger goes. The engine waits until the page has fully loaded.
 * - Nothing runs for reduced motion; the loop sleeps whenever the
 *   trail is empty.
 */
export function pixelEngine() {
  if (window.__water) return;
  window.__water = true;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var TOUCH = !matchMedia("(hover: hover) and (pointer: fine)").matches;

  var CELL = TOUCH ? 12 : 10;         // pixel block size in CSS px
  var FADE = 520;                       // ms before pixels disappear
  var DROP_MIN = TOUCH ? 28 : 18;      // ms between trail point drops
  var HEAD_R = 32;                      // radius of pixel cluster at cursor
  var TAIL_R = 8;                       // radius at oldest trail point
  var NO_SPAWN = 'button,.btn,input,textarea,select,label,summary,[contenteditable="true"],[contenteditable=""],[role="button"],[data-no-ripple],dialog';
  var LILY = "[data-lily]";

  function readToken(name, fallback) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return isFinite(v) ? v : fallback;
  }

  function init() {
    // ── DOM: canvas overlay ──
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:90;pointer-events:none";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");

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

    // ── colours ──
    // We read the page's CSS tokens and build a small palette.
    // Blocks are drawn semi-transparent in these colours, creating a
    // mosaic overlay that visually disrupts the page content into a
    // pixel grid.
    var palette = [];
    function samplePalette() {
      var s = getComputedStyle(document.documentElement);
      var bg = s.getPropertyValue("--bg").trim() || "#ffffff";
      var ink = s.getPropertyValue("--ink").trim() || "#1a1a1a";
      var soft = s.getPropertyValue("--ink-soft").trim() || "#888888";
      palette = [bg, bg, bg, ink, soft]; // bias toward bg for subtlety
    }

    function resize() {
      dpr = devicePixelRatio || 1;
      canvas.width = Math.ceil(innerWidth * dpr);
      canvas.height = Math.ceil(innerHeight * dpr);
      samplePalette();
    }

    // ── deterministic per-cell colour ──
    function cellColour(cx, cy) {
      var h = ((cx * 2654435761) ^ (cy * 2246822519)) >>> 0;
      return palette[h % palette.length];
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

      // Prune expired trail points
      while (trail.length > 0 && now - trail[0].t > FADE) trail.shift();

      // Clear and redraw
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);

      var alive = trail.length > 0;

      if (alive) {
        drawTrail(now);
      }

      moveLilies();

      quiet = (alive || lilies.size > 0) ? 0 : quiet + 1;
      if (quiet > 8) return stop();
      raf = requestAnimationFrame(loop);
    }

    // ── drawing ──
    // For each trail point, draw grid-aligned blocks in a circle.
    // The natural overlap of many circles along the cursor path
    // creates the comet shape: denser and more opaque at the head,
    // thinning toward the tail.
    function drawTrail(now) {
      // Collect all active cells with max alpha per cell.
      // Using an object keyed by "cx,cy" for dedup.
      var cells = {};
      var len = trail.length;

      for (var i = 0; i < len; i++) {
        var p = trail[i];
        var age = now - p.t;
        if (age > FADE) continue;

        // Position in trail: 0 = oldest/tail, 1 = newest/head
        var progress = len > 1 ? i / (len - 1) : 1;
        // Radius: larger at head, smaller at tail
        var radius = TAIL_R + (HEAD_R - TAIL_R) * progress;
        // Fade with age (ease-out curve for smooth dissolve)
        var ageFade = 1 - age / FADE;
        ageFade = ageFade * ageFade;
        // Shrink radius as it fades
        radius *= (0.3 + 0.7 * ageFade);

        // Alpha: brighter at head, dimmer at tail
        var alpha = ageFade * (0.12 + 0.28 * progress);

        var cellR = Math.ceil(radius / CELL);
        var pcx = Math.floor(p.x / CELL);
        var pcy = Math.floor(p.y / CELL);

        for (var dy = -cellR; dy <= cellR; dy++) {
          for (var dx = -cellR; dx <= cellR; dx++) {
            var cx = pcx + dx;
            var cy = pcy + dy;
            var bx = cx * CELL + CELL * 0.5;
            var by = cy * CELL + CELL * 0.5;
            var dist = Math.sqrt((bx - p.x) * (bx - p.x) + (by - p.y) * (by - p.y));
            if (dist > radius) continue;

            // Soft falloff from centre
            var edgeFade = 1 - (dist / radius) * (dist / radius);
            var cellAlpha = alpha * edgeFade;
            if (cellAlpha < 0.015) continue;

            var key = cx + "," + cy;
            if (!cells[key] || cellAlpha > cells[key].a) {
              cells[key] = { cx: cx, cy: cy, a: cellAlpha };
            }
          }
        }
      }

      // Draw all active cells
      var gap = 1; // 1px gap between blocks for pixel grid effect
      var blockSize = CELL - gap;
      var keys = Object.keys(cells);
      for (var k = 0; k < keys.length; k++) {
        var c = cells[keys[k]];
        ctx.globalAlpha = c.a;
        ctx.fillStyle = cellColour(c.cx, c.cy);
        ctx.fillRect(c.cx * CELL, c.cy * CELL, blockSize, blockSize);
      }
      ctx.globalAlpha = 1;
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
      // Keep trail bounded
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

      // Don't spawn pixels over interactive elements or when barely moving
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
    performance.mark("pixel-ready");
  }

  function boot() {
    if (!TOUCH) return init();
    // Phones: the page comes first. Start only once everything has loaded
    // and the browser has a quiet moment.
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
