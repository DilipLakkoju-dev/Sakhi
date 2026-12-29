// Minimal replacement for AsciiLive's ascii.js: only what Pusteblume uses.
// Based on AsciiLive (https://github.com/samet04/AsciiLive), CC BY-NC-SA 4.0. Modified.
(function () {
  "use strict";
  // Settings (defaults from the original wallpaper.json). color: silber | gold | violett | rose
  const SETTINGS = { color: "silber", code: true, fontSize: 16, glow: 0.6, speed: 1, fps: 40, auto: true };

  const AW = (window.AsciiLive = {});
  AW.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  AW.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Mouse, pen and touch
  const M = { px: 0, py: 0, inside: false, down: false, moved: -1e9, clicks: 0 };
  function input(e, down) {
    const r = window.devicePixelRatio || 1;
    M.px = e.clientX * r; M.py = e.clientY * r; M.moved = performance.now(); M.inside = true;
    if (down && !M.down) M.clicks++;
    M.down = down;
  }
  const leave = () => { M.inside = M.down = false; };
  let lift = 0;
  const release = (e) => { M.down = false; if (e.pointerType === "touch") lift = setTimeout(leave, 2500); };
  addEventListener("pointermove", (e) => input(e, M.down));
  addEventListener("pointerdown", (e) => { clearTimeout(lift); input(e, true); });
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  addEventListener("blur", () => { M.down = false; });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) leave(); });

  AW.run = function (def) {
    const props = Object.assign({}, def.props, SETTINGS);
    const ruler = document.createElement("canvas").getContext("2d");
    const mouse = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, active: false, down: false, clicks: [] };
    const s = { props, mouse, preview: false, cw: 1, ch: 1, clear() {} };

    // Cell size only serves as the unit for mouse speed, as in the original
    function layout() {
      const px = Math.round(props.fontSize * (window.devicePixelRatio || 1));
      ruler.font = px + 'px "Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace';
      s.cw = Math.max(3, Math.round(ruler.measureText("M").width));
      s.ch = Math.max(5, Math.round(px * 1.18));
      def.init(s);
    }

    function updateMouse(now, dt) {
      const x = M.px / s.cw, y = M.py / s.ch, k = Math.min(1, dt * 12);
      mouse.vx += ((x - mouse.x) / dt - mouse.vx) * k;
      mouse.vy += ((y - mouse.y) / dt - mouse.vy) * k;
      if (!M.inside) mouse.vx = mouse.vy = 0;
      Object.assign(mouse, { x, y, px: M.px, py: M.py, down: M.down, active: M.inside && now - M.moved < 4000 });
      mouse.clicks = Array.from({ length: M.clicks }, () => ({ x, y }));
      M.clicks = 0;
    }

    let t = 0, last = performance.now(), timer = 0;
    function tick(now) {
      requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < 1000 / props.fps - 1) return;
      last = now;
      const dt = Math.max(0.001, Math.min(0.1, elapsed / 1000) * props.speed);
      t += dt;
      updateMouse(now, dt);
      def.frame(s, t, dt);
    }

    layout();
    addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(layout, 150); });
    requestAnimationFrame(tick);
  };
})();
