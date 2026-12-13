// TIDEBREAK — board rendering: deck plates, animated water, terrain
// objects, range overlays that outline instead of hiding the board, and
// one unmistakable silhouette per class and machine.
'use strict';
var TB = window.TB;

TB.tilePx = function (x, y) {
  return { x: TB.BOARD_X + x * TB.TILE, y: TB.BOARD_Y + y * TB.TILE };
};

TB.drawBoard = function (ctx, g) {
  var P = TB.PALETTE;
  ctx.fillStyle = P.void; ctx.fillRect(0, 0, 1280, 800);
  // harbour glow behind the board
  var grad = ctx.createRadialGradient(420, 380, 80, 420, 380, 640);
  grad.addColorStop(0, '#16303a'); grad.addColorStop(1, P.void);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  ctx.strokeStyle = P.panelEdge; ctx.lineWidth = 2;
  ctx.strokeRect(TB.BOARD_X - 6, TB.BOARD_Y - 6, TB.W * TB.TILE + 12, TB.H * TB.TILE + 12);

  for (var y = 0; y < TB.H; y++) for (var x = 0; x < TB.W; x++) {
    TB.drawTile(ctx, g, TB.tileAt(g, x, y));
  }
  TB.drawOverlays(ctx, g);
  // units, back row first so tall silhouettes overlap correctly
  TB.living(g).slice().sort(function (a, b) { return a.y - b.y; })
    .forEach(function (u) { TB.drawUnit(ctx, g, u); });
  TB.drawFx(ctx, g);
};

TB.drawTile = function (ctx, g, t) {
  var P = TB.PALETTE, p = TB.tilePx(t.x, t.y), S = TB.TILE;
  var terr = TB.TERRAIN[t.ch];
  // deck plate
  ctx.fillStyle = (t.x + t.y) % 2 ? P.deck : P.deckAlt;
  ctx.fillRect(p.x, p.y, S, S);
  ctx.strokeStyle = P.deckLine; ctx.lineWidth = 1;
  ctx.strokeRect(p.x + 0.5, p.y + 0.5, S - 1, S - 1);
  ctx.fillStyle = 'rgba(232,226,212,0.16)';
  [[6, 6], [S - 8, 6], [6, S - 8], [S - 8, S - 8]].forEach(function (r) {
    ctx.beginPath(); ctx.arc(p.x + r[0], p.y + r[1], 1.8, 0, 7); ctx.fill();
  });
  if (terr.extract) {
    ctx.strokeStyle = P.sonar; ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 7, p.y + 7, S - 14, S - 14);
    ctx.fillStyle = P.sonar; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('EXTRACT', p.x + S / 2, p.y + 20);
  }
  if (t.ch === 'S') {  // silt bank
    ctx.fillStyle = P.silt;
    ctx.beginPath();
    ctx.ellipse(p.x + S / 2, p.y + S * 0.62, S * 0.42, S * 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5d5240';
    ctx.beginPath();
    ctx.ellipse(p.x + S * 0.4, p.y + S * 0.5, S * 0.26, S * 0.18, 0, 0, 7); ctx.fill();
    TB.tileLabel(ctx, p, 'SILT', '#c9b995');
  }
  if (terr.high) {     // rusted gantry: planks on legs, high ground
    ctx.fillStyle = '#3a2f20';
    ctx.fillRect(p.x + 4, p.y + S - 14, 7, 12); ctx.fillRect(p.x + S - 11, p.y + S - 14, 7, 12);
    ctx.fillStyle = P.gantry;
    ctx.fillRect(p.x + 3, p.y + 8, S - 6, S - 22);
    ctx.strokeStyle = '#7a6238'; ctx.lineWidth = 2;
    for (var i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(p.x + 3, p.y + 8 + i * (S - 22) / 4);
      ctx.lineTo(p.x + S - 3, p.y + 8 + i * (S - 22) / 4); ctx.stroke();
    }
    TB.tileLabel(ctx, p, 'HIGH +1 RNG', '#e8cf9e');
  }
  if (t.raised > 0) {  // jacked platform
    ctx.fillStyle = '#71552c';
    ctx.fillRect(p.x + 5, p.y + S - 12, 8, 10); ctx.fillRect(p.x + S - 13, p.y + S - 12, 8, 10);
    ctx.fillStyle = '#8a6a38'; ctx.fillRect(p.x + 4, p.y + 10, S - 8, S - 24);
    ctx.strokeStyle = P.signal; ctx.lineWidth = 2;
    ctx.strokeRect(p.x + 4, p.y + 10, S - 8, S - 24);
    TB.tileLabel(ctx, p, 'RAISED ' + t.raised, P.signal);
  }
  // water over the deck (never over a platform or gantry)
  if (t.water > 0 && !t.raised && !terr.high) {
    var deep = t.water >= 2;
    ctx.fillStyle = deep ? 'rgba(18,51,59,0.92)' : 'rgba(31,85,96,0.78)';
    ctx.fillRect(p.x, p.y, S, S);
    ctx.strokeStyle = deep ? P.deepHi : P.shallowHi; ctx.lineWidth = 2;
    var phase = g.frozen ? 1.7 : g.time * 1.6;
    for (var w = 0; w < 2; w++) {
      ctx.beginPath();
      for (var px = 0; px <= S; px += 6) {
        var py = p.y + 16 + w * 26 + Math.sin(phase + px * 0.14 + t.x * 1.3 + w * 2) * 3;
        if (px === 0) ctx.moveTo(p.x + px, py); else ctx.lineTo(p.x + px, py);
      }
      ctx.stroke();
    }
    TB.tileLabel(ctx, p, deep ? 'DEEP' : 'SHALLOW', deep ? '#7fb6c4' : '#a8dde6');
  }
  if (terr.cover) {    // cargo crate: cover and a sight blocker
    ctx.fillStyle = '#4c3a22'; ctx.fillRect(p.x + 8, p.y + 14, S - 16, S - 20);
    ctx.fillStyle = P.crate; ctx.fillRect(p.x + 8, p.y + 8, S - 16, S - 20);
    ctx.strokeStyle = '#8a6a3e'; ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 8, p.y + 8, S - 16, S - 20);
    ctx.beginPath();
    ctx.moveTo(p.x + 8, p.y + 8); ctx.lineTo(p.x + S - 8, p.y + S - 12);
    ctx.moveTo(p.x + S - 8, p.y + 8); ctx.lineTo(p.x + 8, p.y + S - 12);
    ctx.stroke();
    TB.tileLabel(ctx, p, 'COVER', '#e8cf9e');
  }
  if (terr.valve) {    // valve wheel: crank it to flood or drain
    ctx.fillStyle = '#23343a'; ctx.fillRect(p.x + 10, p.y + 10, S - 20, S - 20);
    ctx.strokeStyle = P.panelEdge; ctx.strokeRect(p.x + 10, p.y + 10, S - 20, S - 20);
    ctx.strokeStyle = P.signal; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(p.x + S / 2, p.y + S / 2 - 2, 17, 0, 7); ctx.stroke();
    ctx.lineWidth = 4;
    for (var s = 0; s < 3; s++) {
      var a = s * Math.PI * 2 / 3 + 0.5;
      ctx.beginPath();
      ctx.moveTo(p.x + S / 2, p.y + S / 2 - 2);
      ctx.lineTo(p.x + S / 2 + Math.cos(a) * 17, p.y + S / 2 - 2 + Math.sin(a) * 17);
      ctx.stroke();
    }
    ctx.fillStyle = P.signal;
    ctx.beginPath(); ctx.arc(p.x + S / 2, p.y + S / 2 - 2, 5, 0, 7); ctx.fill();
    TB.tileLabel(ctx, p, 'VALVE', P.signal);
  }
  if (t.lane > 0) {    // Flare's mark lane
    ctx.fillStyle = 'rgba(242,193,78,0.20)'; ctx.fillRect(p.x, p.y, S, S);
    ctx.strokeStyle = P.signal; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
    ctx.strokeRect(p.x + 3, p.y + 3, S - 6, S - 6); ctx.setLineDash([]);
  }
  if (t.beacon > 0) {  // Anchor's beacon
    ctx.strokeStyle = P.signal; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x + S / 2, p.y + S / 2, 24, 0, 7); ctx.stroke();
    ctx.fillStyle = P.signal;
    ctx.beginPath(); ctx.arc(p.x + S / 2, p.y + 12, 5, 0, 7); ctx.fill();
  }
};

TB.tileLabel = function (ctx, p, text, color) {
  ctx.fillStyle = color;
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, p.x + TB.TILE / 2, p.y + TB.TILE - 5);
};

// Move tiles get a light fill and a bright contour; attack tiles a red
// contour; ability targets yellow. The board stays readable underneath.
TB.drawOverlays = function (ctx, g) {
  var P = TB.PALETTE, u = g.selected;
  if (g.phase !== 'player' || !u || u.hp <= 0 || g.over) return;
  function mark(x, y, fill, edge, width) {
    var p = TB.tilePx(x, y);
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(p.x, p.y, TB.TILE, TB.TILE); }
    ctx.strokeStyle = edge; ctx.lineWidth = width || 2;
    ctx.strokeRect(p.x + 2, p.y + 2, TB.TILE - 4, TB.TILE - 4);
  }
  if (g.mode === 'move' && !u.moved) {
    var reach = TB.reachable(g, u);
    Object.keys(reach).forEach(function (k) {
      mark(reach[k].x, reach[k].y, 'rgba(87,199,227,0.16)', 'rgba(87,199,227,0.75)');
    });
    if (g.hover && reach[TB.key(g.hover.x, g.hover.y)]) {
      TB.pathTo(reach[TB.key(g.hover.x, g.hover.y)]).forEach(function (step) {
        var p = TB.tilePx(step.x, step.y);
        ctx.fillStyle = P.move;
        ctx.beginPath(); ctx.arc(p.x + TB.TILE / 2, p.y + TB.TILE / 2, 5, 0, 7); ctx.fill();
      });
    }
  }
  if (g.mode === 'attack' && !u.acted) {
    var tiles = TB.attackTiles(g, u);
    Object.keys(tiles).forEach(function (k) {
      var foe = TB.unitAt(g, tiles[k].x, tiles[k].y);
      mark(tiles[k].x, tiles[k].y,
        foe && foe.side === 'bloom' ? 'rgba(228,71,60,0.28)' : 'rgba(228,71,60,0.04)',
        foe && foe.side === 'bloom' ? P.alert : 'rgba(228,71,60,0.38)',
        foe && foe.side === 'bloom' ? 3 : 2);
    });
  }
  if (g.mode === 'ability' && !u.acted) {
    TB.abilityTiles(g, u).forEach(function (t) {
      mark(t.x, t.y, 'rgba(242,193,78,0.18)', P.signal, 3);
    });
  }
  if (g.hover) mark(g.hover.x, g.hover.y, null, 'rgba(232,226,212,0.9)', 2);
};

// Where the selected unit's ability may be aimed.
TB.abilityTiles = function (g, u) {
  var out = [];
  if (u.kind === 'anchor' || u.kind === 'bell') { out.push({ x: u.x, y: u.y }); return out; }
  if (u.kind === 'crab') {
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var foe = TB.unitAt(g, u.x + d[0], u.y + d[1]);
      if (foe && foe.side === 'bloom') out.push({ x: foe.x, y: foe.y });
    });
    return out;
  }
  if (u.kind === 'pylon') {
    [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var t = TB.tileAt(g, u.x + d[0], u.y + d[1]);
      if (t && TB.TERRAIN[t.ch].cost < 99) out.push({ x: t.x, y: t.y });
    });
    return out;
  }
  if (u.kind === 'flare') {
    for (var i = -7; i <= 7; i++) {
      if (i === 0) continue;
      if (TB.inBoard(u.x + i, u.y)) out.push({ x: u.x + i, y: u.y });
      if (TB.inBoard(u.x, u.y + i)) out.push({ x: u.x, y: u.y + i });
    }
  }
  return out;
};
