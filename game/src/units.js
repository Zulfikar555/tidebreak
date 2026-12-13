// TIDEBREAK — unit silhouettes. Five divers, four machines, each drawn
// from primitives in a shape you can name in pure black at thumbnail
// size: round helmet, wide crab, tall antenna, triangle crane, bell.
'use strict';
var TB = window.TB;

TB.drawUnit = function (ctx, g, u) {
  var P = TB.PALETTE, p = TB.tilePx(u.x, u.y), S = TB.TILE;
  var cx = p.x + S / 2, base = p.y + S - 12;
  var crew = u.side === 'crew';
  var body = crew ? P.rust : P.bloom;
  var dark = crew ? P.rustDark : '#6e1f42';
  var trim = crew ? P.bone : P.bloomHi;
  if (u.flash > 0) { body = '#ffffff'; }
  ctx.save();
  if (crew && u.acted && u.moved && g.phase === 'player') ctx.globalAlpha = 0.55;
  // shadow + team ring
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(cx, base + 4, 22, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = crew ? P.sonar : P.bloomHi; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, base + 4, 24, 8, 0, 0, 7); ctx.stroke();
  if (g.selected === u && g.phase === 'player') {
    ctx.strokeStyle = P.signal; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, base + 4, 29, 10, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = P.signal;
    ctx.beginPath();
    ctx.moveTo(cx - 7, p.y - 2); ctx.lineTo(cx + 7, p.y - 2); ctx.lineTo(cx, p.y + 8);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 2;

  if (u.shape === 'round') {            // ANCHOR: squat diver, round helmet
    ctx.fillRect(cx - 15, base - 26, 30, 26); ctx.strokeRect(cx - 15, base - 26, 30, 26);
    ctx.beginPath(); ctx.arc(cx, base - 38, 15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#12333b';
    ctx.beginPath(); ctx.arc(cx, base - 38, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + 16, base - 30, 9, -1.2, 1.6); ctx.stroke(); // hose loop
    ctx.fillStyle = trim; ctx.fillRect(cx - 19, base - 24, 6, 18); ctx.fillRect(cx + 13, base - 24, 6, 18);
  } else if (u.shape === 'wide') {      // CRAB: low walker, two pincers
    ctx.beginPath(); ctx.ellipse(cx, base - 14, 24, 15, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    ctx.fillRect(cx - 20, base - 6, 8, 8); ctx.fillRect(cx + 12, base - 6, 8, 8);
    ctx.fillStyle = body;
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.arc(cx + side * 26, base - 24, 10, side > 0 ? -0.6 : 2.2, side > 0 ? 1.8 : 4.4);
      ctx.lineTo(cx + side * 18, base - 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.arc(cx - 6, base - 20, 3, 0, 7); ctx.arc(cx + 6, base - 20, 3, 0, 7); ctx.fill();
  } else if (u.shape === 'tall') {      // FLARE: tall, dish + antenna spine
    ctx.fillRect(cx - 7, base - 34, 14, 34); ctx.strokeRect(cx - 7, base - 34, 14, 34);
    ctx.beginPath(); ctx.arc(cx, base - 42, 9, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base - 50); ctx.lineTo(cx, base - 66); ctx.stroke();
    ctx.fillStyle = P.signal;
    ctx.beginPath(); ctx.arc(cx, base - 68, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx + 14, base - 44, 11, -1.1, 1.1); ctx.stroke(); // folded dish
    ctx.fillStyle = '#12333b';
    ctx.beginPath(); ctx.arc(cx, base - 42, 5, 0, 7); ctx.fill();
  } else if (u.shape === 'triangle') {  // PYLON: inverted triangle + crane
    ctx.beginPath();
    ctx.moveTo(cx - 19, base - 38); ctx.lineTo(cx + 19, base - 38); ctx.lineTo(cx, base);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, base - 38); ctx.lineTo(cx + 24, base - 58); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 24, base - 58); ctx.lineTo(cx + 24, base - 44); ctx.stroke();
    ctx.fillStyle = trim; ctx.fillRect(cx + 19, base - 44, 10, 7);   // hanging load
    ctx.fillStyle = '#12333b';
    ctx.beginPath(); ctx.arc(cx, base - 30, 6, 0, 7); ctx.fill();
  } else if (u.shape === 'bell') {      // BELL: soft round medic, bell pack
    ctx.beginPath();
    ctx.moveTo(cx - 16, base); ctx.quadraticCurveTo(cx - 18, base - 34, cx, base - 38);
    ctx.quadraticCurveTo(cx + 18, base - 34, cx + 16, base); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.signal;
    ctx.beginPath();
    ctx.moveTo(cx - 9, base - 34); ctx.quadraticCurveTo(cx, base - 52, cx + 9, base - 34);
    ctx.lineTo(cx + 11, base - 28); ctx.lineTo(cx - 11, base - 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#12333b';
    ctx.beginPath(); ctx.arc(cx, base - 24, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = P.sonar; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, base - 24, 13, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, base - 24, 13, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
  } else if (u.shape === 'hunched') {   // DRIFTER: hunched hook-arms
    ctx.beginPath();
    ctx.moveTo(cx - 16, base); ctx.quadraticCurveTo(cx - 20, base - 36, cx + 4, base - 40);
    ctx.quadraticCurveTo(cx + 20, base - 30, cx + 14, base); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 4;
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 13, base - 26);
      ctx.quadraticCurveTo(cx + side * 26, base - 16, cx + side * 20, base - 4);
      ctx.stroke();
    });
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx + 3, base - 32, 3.4, 0, 7); ctx.fill();
    // bloom growths
    ctx.fillStyle = P.bloomHi;
    [[-9, -34], [8, -38], [-3, -26]].forEach(function (o) {
      ctx.beginPath(); ctx.arc(cx + o[0], base + o[1], 4, 0, 7); ctx.fill();
    });
  } else if (u.shape === 'rotor') {     // DROWNED DRONE: rotor + gun pod
    var bob = g.frozen ? 0 : Math.sin(g.time * 3 + u.x) * 2;
    ctx.strokeStyle = trim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 24, base - 52 + bob); ctx.lineTo(cx + 24, base - 52 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, base - 52 + bob); ctx.lineTo(cx, base - 40 + bob); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(cx, base - 30 + bob, 17, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark; ctx.fillRect(cx - 4, base - 20 + bob, 20, 6);  // nail spitter
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx - 5, base - 32 + bob, 4, 0, 7); ctx.fill();
    ctx.fillStyle = P.bloomHi;
    ctx.beginPath(); ctx.arc(cx + 10, base - 38 + bob, 4.5, 0, 7); ctx.fill();
  } else if (u.shape === 'wheel') {     // TIDE-CALLER: valve wheel on its back
    ctx.fillRect(cx - 11, base - 32, 22, 32); ctx.strokeRect(cx - 11, base - 32, 22, 32);
    ctx.strokeStyle = P.signal; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, base - 46, 14, 0, 7); ctx.stroke();
    for (var s = 0; s < 3; s++) {
      var a = s * Math.PI * 2 / 3 + 0.4;
      ctx.beginPath(); ctx.moveTo(cx, base - 46);
      ctx.lineTo(cx + Math.cos(a) * 14, base - 46 + Math.sin(a) * 14); ctx.stroke();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx, base - 24, 3.6, 0, 7); ctx.fill();
    ctx.fillStyle = P.bloomHi;
    ctx.beginPath(); ctx.arc(cx - 12, base - 10, 5, 0, 7); ctx.fill();
  } else if (u.shape === 'regulator') { // THE REGULATOR: dredger boss
    ctx.fillStyle = dark;
    ctx.fillRect(cx - 26, base - 14, 52, 14);                       // tracks
    ctx.fillStyle = body;
    ctx.fillRect(cx - 22, base - 52, 44, 40); ctx.strokeRect(cx - 22, base - 52, 44, 40);
    ctx.strokeStyle = trim; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx + 18, base - 48); ctx.lineTo(cx + 34, base - 70); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 34, base - 70); ctx.lineTo(cx + 30, base - 50); ctx.stroke();
    ctx.fillStyle = P.bloomHi;
    ctx.beginPath(); ctx.arc(cx - 8, base - 38, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 10, base - 28, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx - 8, base - 38, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = P.signal; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx - 26, base - 58, 10, 0, 7); ctx.stroke(); // its own valve
  }
  ctx.restore();
  // name + hp bar
  ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(11,20,24,0.75)';
  var label = crew ? u.name.split(' · ')[0].toUpperCase() : u.name;
  var w = ctx.measureText(label).width + 8;
  ctx.fillRect(cx - w / 2, base + 9, w, 13);
  ctx.fillStyle = crew ? P.bone : P.bloomHi;
  ctx.fillText(label, cx, base + 19);
  var frac = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = 'rgba(11,20,24,0.8)'; ctx.fillRect(cx - 20, base + 23, 40, 6);
  ctx.fillStyle = frac > 0.5 ? P.good : (frac > 0.25 ? P.signal : P.alert);
  ctx.fillRect(cx - 19, base + 24, 38 * frac, 4);
  ctx.fillStyle = P.bone; ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.fillText(u.hp + '', cx, base + 29);
};

// Tracer shots, sonar rings and floating combat text.
TB.drawFx = function (ctx, g) {
  var P = TB.PALETTE;
  g.fx.forEach(function (fx) {
    var alpha = Math.max(0, 1 - fx.age * 2.2);
    if (fx.kind === 'shot') {
      var a = TB.tilePx(fx.x1, fx.y1), b = TB.tilePx(fx.x2, fx.y2);
      ctx.strokeStyle = fx.hit ? 'rgba(242,193,78,' + alpha + ')' : 'rgba(157,179,181,' + alpha + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(a.x + TB.TILE / 2, a.y + TB.TILE / 2 - 14);
      ctx.lineTo(b.x + TB.TILE / 2, b.y + TB.TILE / 2 - 14);
      ctx.stroke();
      if (fx.hit) {
        ctx.fillStyle = 'rgba(255,233,168,' + alpha + ')';
        ctx.beginPath(); ctx.arc(b.x + TB.TILE / 2, b.y + TB.TILE / 2 - 14, 10, 0, 7); ctx.fill();
      }
    } else if (fx.kind === 'ring') {
      var c = TB.tilePx(fx.x, fx.y);
      ctx.strokeStyle = 'rgba(79,214,200,' + alpha + ')'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.x + TB.TILE / 2, c.y + TB.TILE / 2, 20 + fx.age * 130, 0, 7);
      ctx.stroke();
    }
  });
  ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  g.floaters.forEach(function (f) {
    var p = TB.tilePx(f.x, f.y);
    ctx.globalAlpha = Math.max(0, 1 - f.age * 0.9);
    ctx.fillStyle = '#0b1418';
    ctx.fillText(f.text, p.x + TB.TILE / 2 + 1, p.y + 8 - f.age * 26 + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, p.x + TB.TILE / 2, p.y + 8 - f.age * 26);
    ctx.globalAlpha = 1;
  });
};
