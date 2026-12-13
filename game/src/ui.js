// TIDEBREAK — the frame around the board: title bar with the tide meter,
// the turn-order strip, the selected diver's card, action buttons, the
// damage-preview card, the combat log and the end-of-map verdict.
'use strict';
var TB = window.TB;

TB.panel = function (ctx, x, y, w, h) {
  ctx.fillStyle = TB.PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = TB.PALETTE.panelEdge; ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
};

TB.drawTopBar = function (ctx, g) {
  var P = TB.PALETTE;
  ctx.fillStyle = 'rgba(11,20,24,0.92)'; ctx.fillRect(0, 0, 1280, 78);
  ctx.textAlign = 'left';
  ctx.fillStyle = P.rust; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText('TIDEBREAK', 28, 42);
  ctx.fillStyle = P.bone; ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('hold the dry ground', 30, 64);
  ctx.fillStyle = P.bone; ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(g.mission.name, 330, 34);
  ctx.fillStyle = P.dim; ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Objective: ' + g.mission.objective, 330, 56);
  // tide meter: one block per row of the board, flooded ones filled
  ctx.fillStyle = P.bone; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('TIDE', 872, 30);
  for (var i = 0; i < TB.H; i++) {
    var flooded = i < g.tideLevel;
    ctx.fillStyle = flooded ? P.shallowHi : '#22363e';
    ctx.fillRect(872 + i * 26, 38, 21, 18);
    ctx.strokeStyle = P.panelEdge; ctx.strokeRect(872 + i * 26, 38, 21, 18);
  }
  ctx.fillStyle = P.dim; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(g.tideLevel + ' of ' + TB.H + ' rows under water', 872, 70);
  ctx.fillStyle = P.signal; ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ROUND ' + g.round, 1252, 40);
  ctx.fillStyle = g.phase === 'player' ? P.sonar : P.bloomHi;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(g.over ? 'MAP ENDED' : (g.phase === 'player' ? 'YOUR TURN' : 'BLOOM TURN'), 1252, 64);
  ctx.textAlign = 'left';
};

// Turn order: every living unit in the order it acts — your five divers
// first, then the Bloom — dimmed once it has spent its turn.
TB.drawTurnOrder = function (ctx, g, x, y, w) {
  var P = TB.PALETTE;
  TB.panel(ctx, x, y, w, 64);
  ctx.fillStyle = P.dim; ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('TURN ORDER', x + 12, y + 18);
  var order = TB.living(g, 'crew').concat(TB.living(g, 'bloom'));
  var slot = Math.min(34, (w - 24) / Math.max(1, order.length));
  order.forEach(function (u, i) {
    var cx = x + 16 + i * slot + slot / 2, cy = y + 42;
    var spent = u.side === 'crew' ? (u.moved && u.acted) : u.acted;
    ctx.globalAlpha = spent ? 0.35 : 1;
    ctx.fillStyle = u.side === 'crew' ? P.rust : P.bloom;
    ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 7); ctx.fill();
    if (g.selected === u && g.phase === 'player') {
      ctx.strokeStyle = P.signal; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = P.bone; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(u.name[0], cx, cy + 4);
    ctx.globalAlpha = 1;
  });
  ctx.textAlign = 'left';
  return y + 64;
};

TB.button = function (ctx, g, x, y, w, h, id, label, opts) {
  opts = opts || {};
  var P = TB.PALETTE;
  ctx.fillStyle = opts.disabled ? '#1a2a30' : (opts.active ? P.rust : '#1d323b');
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = opts.active ? P.signal : P.panelEdge; ctx.lineWidth = opts.active ? 2.5 : 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = opts.disabled ? '#5d7377' : P.bone;
  ctx.font = 'bold ' + (opts.font || 14) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 5);
  ctx.textAlign = 'left';
  if (!opts.disabled) g.buttons.push({ x: x, y: y, w: w, h: h, id: id });
};

TB.drawUnitCard = function (ctx, g, x, y, w) {
  var P = TB.PALETTE, u = g.selected;
  TB.panel(ctx, x, y, w, 196);
  if (!u) return y + 196;
  var base = u.side === 'crew' ? TB.CLASSES[u.kind] : TB.ENEMIES[u.kind];
  ctx.fillStyle = u.side === 'crew' ? P.rust : P.bloomHi;
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(u.name, x + 14, y + 30);
  ctx.fillStyle = P.dim; ctx.font = '13px system-ui, sans-serif';
  ctx.fillText((base.role || 'bloom machine') + ' · ' + u.weapon, x + 14, y + 50);
  var stats = [
    ['HP', u.hp + '/' + u.maxHp], ['MOVE', u.move + (u.swift ? '+1' : '')],
    ['RANGE', u.range + (TB.isHigh(g, u.x, u.y) && u.range > 1 ? '+1' : '')],
    ['DAMAGE', u.dmg]
  ];
  stats.forEach(function (s, i) {
    var sx = x + 14 + i * 92;
    ctx.fillStyle = '#1d323b'; ctx.fillRect(sx, y + 62, 84, 44);
    ctx.fillStyle = P.dim; ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText(s[0], sx + 8, y + 78);
    ctx.fillStyle = P.bone; ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillText(s[1] + '', sx + 8, y + 99);
  });
  ctx.fillStyle = P.bone; ctx.font = '13px system-ui, sans-serif';
  TB.wrapText(ctx, base.blurb, x + 14, y + 128, w - 28, 17, 3);
  var tile = TB.tileAt(g, u.x, u.y);
  var footing = tile.raised ? 'on a raised platform' :
    tile.water === 1 ? 'wading in shallows (shock conducts!)' :
    TB.isHigh(g, u.x, u.y) ? 'on high ground' : 'on dry deck';
  ctx.fillStyle = P.sonar; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('Standing ' + footing + (TB.isAnchored(g, u) && u.side === 'crew' ? ' · anchored' : ''), x + 14, y + 184);
  return y + 196;
};

TB.wrapText = function (ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  var words = text.split(' '), line = '', lines = 0;
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      line = words[i]; lines++;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
};

TB.drawActions = function (ctx, g, x, y, w) {
  var u = g.selected, crew = u && u.side === 'crew' && g.phase === 'player' && !g.over;
  var bw = (w - 16) / 2;
  TB.button(ctx, g, x, y, bw, 42, 'mode-move', 'MOVE' + (u && u.moved ? ' ✓' : ''),
    { active: g.mode === 'move', disabled: !crew || u.moved });
  TB.button(ctx, g, x + bw + 16, y, bw, 42, 'mode-attack', 'ATTACK' + (u && u.acted ? ' ✓' : ''),
    { active: g.mode === 'attack', disabled: !crew || u.acted });
  var abilityLabel = u && u.side === 'crew'
    ? TB.CLASSES[u.kind].ability + (u.cd > 0 ? ' (' + u.cd + ')' : '') : 'ABILITY';
  TB.button(ctx, g, x, y + 52, bw, 42, 'mode-ability', abilityLabel,
    { active: g.mode === 'ability', disabled: !crew || u.acted || u.cd > 0, font: 13 });
  TB.button(ctx, g, x + bw + 16, y + 52, bw, 42, 'wait', 'WAIT',
    { disabled: !crew || (u.moved && u.acted) });
  // valve cranks appear when the selected diver stands by a wheel
  var valve = TB.adjacentValve(g, u);
  if (valve && crew && !u.acted) {
    TB.button(ctx, g, x, y + 104, bw, 40, 'valve-flood', 'CRANK: FLOOD', { font: 13 });
    TB.button(ctx, g, x + bw + 16, y + 104, bw, 40, 'valve-drain', 'CRANK: DRAIN', { font: 13 });
    return y + 144;
  }
  return y + 94;
};

TB.adjacentValve = function (g, u) {
  if (!u) return null;
  var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (var i = 0; i < dirs.length; i++) {
    var t = TB.tileAt(g, u.x + dirs[i][0], u.y + dirs[i][1]);
    if (t && TB.TERRAIN[t.ch].valve) return t;
  }
  return null;
};

// The damage preview: hit chance with every modifier named, expected
// damage, conduction victims and whether it kills — before you commit.
TB.drawPreview = function (ctx, g, x, y, w) {
  var P = TB.PALETTE, p = g.preview;
  if (!p) return y;
  var rows = p.rows.length + (p.conducts.length ? 1 : 0);
  var h = 74 + rows * 17;
  TB.panel(ctx, x, y, w, h);
  ctx.strokeStyle = P.signal; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = P.signal; ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('DAMAGE PREVIEW', x + 12, y + 18);
  ctx.fillStyle = P.bone; ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(p.attacker.name.split(' · ')[0] + ' → ' + p.target.name, x + 12, y + 42);
  ctx.textAlign = 'right';
  ctx.fillStyle = p.chance >= 70 ? P.good : (p.chance >= 45 ? P.signal : P.alert);
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(p.chance + '%', x + w - 14, y + 44);
  ctx.textAlign = 'left';
  ctx.font = '13px system-ui, sans-serif';
  p.rows.forEach(function (r, i) {
    ctx.fillStyle = P.dim;
    ctx.fillText(r.label, x + 12, y + 66 + i * 17);
    ctx.fillStyle = r.delta > 0 ? P.good : (r.delta < 0 ? P.alert : P.dim);
    ctx.textAlign = 'right';
    ctx.fillText((r.delta > 0 ? '+' : '') + r.delta, x + w - 14, y + 66 + i * 17);
    ctx.textAlign = 'left';
  });
  var ly = y + 66 + p.rows.length * 17;
  if (p.conducts.length) {
    ctx.fillStyle = P.sonar; ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(p.conducts.length <= 3
      ? 'Shock conducts to: ' + p.conducts.map(function (u) {
          return u.name.split(' · ')[0];
        }).join(', ') + ' (-2 each)'
      : 'Shock conducts to ' + p.conducts.length + ' more in the pool (-2 each)', x + 12, ly);
    ly += 17;
  }
  ctx.fillStyle = P.bone; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('Damage ' + p.dmg + (p.armoured ? ' (armour -1)' : '') +
    ' · target HP ' + p.target.hp + (p.kills ? ' · KILLS' : ''), x + 12, ly + 4);
  return y + h;
};

TB.drawLog = function (ctx, g, x, y, w, h) {
  var P = TB.PALETTE;
  TB.panel(ctx, x, y, w, h);
  ctx.font = '12.5px system-ui, sans-serif';
  var lines = g.log.slice(-Math.floor((h - 14) / 16));
  lines.forEach(function (entry, i) {
    ctx.fillStyle = entry.kind === 'head' ? P.signal :
      entry.kind === 'tide' ? P.move :
      entry.kind === 'bad' ? P.alert :
      entry.kind === 'good' ? P.good :
      entry.kind === 'miss' ? P.dim : P.bone;
    var text = entry.text;
    while (ctx.measureText(text).width > w - 22 && text.length > 10) text = text.slice(0, -2);
    ctx.fillText(text, x + 11, y + 20 + i * 16);
  });
};

TB.drawRail = function (ctx, g) {
  var x = 848, w = 404;
  g.buttons = g.buttons.filter(function (b) { return b.rail !== true; });
  var y = TB.drawTurnOrder(ctx, g, x, 92, w);
  y = TB.drawUnitCard(ctx, g, x, y + 10, w);
  y = TB.drawActions(ctx, g, x, y + 10, w);
  var previewEnd = TB.drawPreview(ctx, g, x, y + 10, w);
  var logY = Math.max(previewEnd + 10, 596);
  TB.drawLog(ctx, g, x, logY, w, 686 - logY);
  TB.button(ctx, g, x, 696, w, 52, 'end-turn',
    g.phase === 'player' ? 'END TURN — THE BLOOM MOVES' : 'THE BLOOM IS MOVING…',
    { disabled: g.phase !== 'player' || !!g.over, font: 16 });
  ctx.fillStyle = TB.PALETTE.dim; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Click a diver · blue = move · red = attack range · Tab cycles · M mute',
    TB.BOARD_X, 716);
  ctx.fillText('Water is a weapon: flood a lane, then let Sable shock the shallows. ' +
    'Drain your firing lanes. Never end a turn clustered beside a tide-caller.',
    TB.BOARD_X, 738);
  ctx.fillStyle = TB.PALETTE.sonar; ctx.font = 'bold 12px system-ui, sans-serif';
  var foesLeft = TB.living(g, 'bloom').length;
  ctx.fillText(foesLeft + ' Bloom machines remain · ' + TB.living(g, 'crew').length +
    ' divers standing · shots ' + g.stats.hits + '/' + g.stats.shots + ' hit',
    TB.BOARD_X, 764);
};
