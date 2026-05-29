/* ══════════════════════════════════════════════════════════
   Data figure — Matías's traced silhouette as a living node mesh.
   Nodes seed inside the body outline, breathe around their home,
   and react to the cursor. Ambient nodes drift around the frame.
   Palette: navy #111844 · blue #4B5694 · steel #7288AE · cream #EAE0CF
   ══════════════════════════════════════════════════════════ */

(function () {
  var canvas = document.getElementById('net');
  var ctx = canvas.getContext('2d');
  var frame = canvas.parentElement;

  var W, H, DPR, t = 0;
  var figure = [], ambient = [], all = [];
  var mouse = { x: -9999, y: -9999, active: false };

  var C = { steel: [114,136,174], blue: [75,86,148], cream: [234,224,207] };
  function pickColor() {
    var r = Math.random();
    if (r < 0.55) return C.steel;
    if (r < 0.86) return C.blue;
    return C.cream;
  }
  var LINK;

  /* ── Traced body outline (normalized 0..1 over its bounding box) ── */
  var SIL_POLY = [[0.4741,0.0000],[0.6466,0.0470],[0.6552,0.1201],[0.5862,0.1671],[0.9397,0.2245],[1.0000,0.3603],[0.9052,0.5039],[0.8276,0.5326],[0.8276,0.6345],[0.7759,0.7650],[0.7069,0.9138],[0.8362,0.9948],[0.5259,1.0000],[0.4741,0.7520],[0.4569,0.5431],[0.3707,0.7520],[0.3362,1.0000],[0.0776,0.9922],[0.2241,0.9138],[0.1897,0.7650],[0.1724,0.6345],[0.1466,0.5326],[0.0431,0.5039],[0.0000,0.3603],[0.0259,0.2245],[0.3534,0.1671],[0.2845,0.1201],[0.2931,0.0470]];
var SIL_ASPECT = 0.3029;

  function inPoly(nx, ny, p) {
    var inside = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      var xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if (((yi > ny) !== (yj > ny)) && nx < ((xj - xi) * (ny - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = frame.clientWidth; H = frame.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
  }

  function build() {
    figure = []; ambient = [];
    var wide = W > 900;

    var figH = H * 0.86;
    var figW = figH * SIL_ASPECT;
    var figX = wide ? W * 0.24 - figW / 2 : W * 0.5 - figW / 2;
    var figY = H * 0.075;

    LINK = Math.max(28, figH * 0.05);

    var targetCount = wide ? 160 : 105;
    var attempts = 0;
    while (figure.length < targetCount && attempts < targetCount * 90) {
      attempts++;
      var nx = Math.random(), ny = Math.random();
      if (!inPoly(nx, ny, SIL_POLY)) continue;
      var hx = figX + nx * figW;
      var hy = figY + ny * figH;
      figure.push({
        hx: hx, hy: hy, x: hx, y: hy,
        amp: rand(2, 5.5),
        ax: rand(0.0004, 0.0009), ay: rand(0.0004, 0.0009),
        ph: rand(0, 6.283), ph2: rand(0, 6.283),
        r: rand(0.9, 2.2), c: pickColor(),
        pulse: rand(0, 6.283), ps: rand(0.01, 0.025),
        ox: 0, oy: 0
      });
    }

    var ambCount = wide ? 40 : 24;
    for (var i = 0; i < ambCount; i++) {
      ambient.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: rand(-0.22, 0.22), vy: rand(-0.22, 0.22),
        r: rand(0.8, 2), c: Math.random() < 0.18 ? C.cream : C.steel,
        pulse: rand(0, 6.283), ps: rand(0.008, 0.02)
      });
    }
    all = figure.concat(ambient);
  }

  function step() {
    t += 16;
    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < figure.length; i++) {
      var n = figure[i];
      var tx = n.hx + Math.sin(t * n.ax + n.ph) * n.amp;
      var ty = n.hy + Math.cos(t * n.ay + n.ph2) * n.amp;
      if (mouse.active) {
        var dx = n.hx - mouse.x, dy = n.hy - mouse.y, d2 = dx*dx + dy*dy;
        if (d2 < 18000) {
          var f = (1 - d2 / 18000) * 16, d = Math.sqrt(d2) || 1;
          n.ox += ((dx/d)*f - n.ox) * 0.12;
          n.oy += ((dy/d)*f - n.oy) * 0.12;
        } else { n.ox += -n.ox * 0.08; n.oy += -n.oy * 0.08; }
      } else { n.ox += -n.ox * 0.08; n.oy += -n.oy * 0.08; }
      n.x = tx + n.ox; n.y = ty + n.oy;
      n.pulse += n.ps;
    }
    for (var i = 0; i < ambient.length; i++) {
      var n = ambient[i];
      n.x += n.vx; n.y += n.vy; n.pulse += n.ps;
      if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      if (mouse.active) {
        var dx = mouse.x - n.x, dy = mouse.y - n.y;
        if (dx*dx + dy*dy < 22000) { n.vx += dx * 0.00012; n.vy += dy * 0.00012; }
      }
      var sp = Math.hypot(n.vx, n.vy);
      if (sp > 0.5) { n.vx *= 0.96; n.vy *= 0.96; }
    }

    for (var i = 0; i < all.length; i++) {
      var a = all[i];
      for (var j = i + 1; j < all.length; j++) {
        var b = all[j];
        var dx = a.x - b.x, dy = a.y - b.y, ds = dx*dx + dy*dy;
        if (ds < LINK * LINK) {
          var d = Math.sqrt(ds);
          var alpha = (1 - d / LINK) * 0.42;
          var c = (a.c === C.cream || b.c === C.cream) ? C.cream : C.steel;
          ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 0.55;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (mouse.active) {
        var dx = a.x - mouse.x, dy = a.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < LINK * 1.4) {
          var alpha = (1 - d / (LINK * 1.4)) * 0.5;
          ctx.strokeStyle = 'rgba(234,224,207,' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
    }

    for (var i = 0; i < all.length; i++) {
      var n = all[i], c = n.c;
      var g = 0.5 + Math.sin(n.pulse) * 0.5;
      var rad = n.r * (1 + g * 0.35);
      ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.06 + g*0.06).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(n.x, n.y, rad * 4, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.55 + g*0.45).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(n.x, n.y, rad, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(step);
  }

  window.addEventListener('resize', resize, { passive: true });
  frame.addEventListener('mousemove', function (e) {
    var r = frame.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true;
  }, { passive: true });
  frame.addEventListener('mouseleave', function () { mouse.active = false; });
  frame.addEventListener('touchmove', function (e) {
    if (e.touches[0]) { var r = frame.getBoundingClientRect();
      mouse.x = e.touches[0].clientX - r.left; mouse.y = e.touches[0].clientY - r.top; mouse.active = true; }
  }, { passive: true });
  frame.addEventListener('touchend', function () { mouse.active = false; });

  resize();
  step();
})();
