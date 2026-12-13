// TIDEBREAK — input and turn flow: clicks select, move, attack and aim
// abilities; hovering a foe raises the damage preview; ending the turn
// hands the board to the Bloom one machine at a time.
'use strict';
var TB = window.TB;

TB.boardTileFromPx = function (mx, my) {
  var x = Math.floor((mx - TB.BOARD_X) / TB.TILE);
  var y = Math.floor((my - TB.BOARD_Y) / TB.TILE);
  return TB.inBoard(x, y) ? { x: x, y: y } : null;
};

TB.refreshPreview = function (g) {
  g.preview = null;
  var u = g.selected;
  if (!u || !g.hover || g.phase !== 'player' || g.over) return;
  var foe = TB.unitAt(g, g.hover.x, g.hover.y);
  if (!foe || foe.side !== 'bloom') return;
  if (g.mode === 'attack' && !u.acted) {
    var tiles = TB.attackTiles(g, u);
    if (tiles[TB.key(foe.x, foe.y)]) g.preview = TB.previewShot(g, u, foe);
  } else if (g.mode === 'move' && !u.acted && u.range > 1) {
    // even while moving, hovering a foe in range previews the shot
    if (TB.dist(u, foe) <= u.range + (TB.isHigh(g, u.x, u.y) ? 1 : 0) &&
        TB.lineOfSight(g, u.x, u.y, foe.x, foe.y)) {
      g.preview = TB.previewShot(g, u, foe);
    }
  }
};

TB.selectUnit = function (g, u) {
  g.selected = u;
  g.mode = u.moved ? 'attack' : 'move';
  if (TB.audio) TB.audio.select();
  TB.refreshPreview(g);
};

TB.afterAction = function (g, u) {
  u.acted = true;
  g.mode = u.moved ? 'move' : 'move';
  TB.checkEnd(g);
  if (g.over && TB.audio) { if (g.over.win) TB.audio.win(); else TB.audio.lose(); }
  TB.refreshPreview(g);
};

TB.clickTile = function (g, tx, ty) {
  if (g.phase !== 'player' || g.over || g.busy) return;
  var clicked = TB.unitAt(g, tx, ty);
  var u = g.selected;
  if (clicked && clicked.side === 'crew' && clicked !== u) { TB.selectUnit(g, clicked); return; }
  if (!u || u.side !== 'crew') return;

  if (g.mode === 'move' && !u.moved) {
    var reach = TB.reachable(g, u);
    if (reach[TB.key(tx, ty)]) {
      u.x = tx; u.y = ty; u.moved = true;
      if (TB.audio) TB.audio.move();
      g.mode = u.acted ? 'move' : 'attack';
      TB.checkEnd(g);
      TB.refreshPreview(g);
      return;
    }
  }
  if (g.mode === 'attack' && !u.acted && clicked && clicked.side === 'bloom') {
    if (TB.attackTiles(g, u)[TB.key(tx, ty)]) {
      TB.resolveShot(g, u, clicked);
      TB.afterAction(g, u);
      return;
    }
    TB.log(g, clicked.name + ' is out of range or behind silt — no clean shot.', 'miss');
    return;
  }
  if (g.mode === 'ability' && !u.acted && u.cd === 0) {
    var done = null;
    if (u.kind === 'anchor') done = TB.abilityAnchor(g, u);
    else if (u.kind === 'bell') done = TB.abilityBell(g, u);
    else if (u.kind === 'crab' && clicked) done = TB.abilityCrab(g, u, clicked);
    else if (u.kind === 'flare') done = TB.abilityFlare(g, u, tx, ty);
    else if (u.kind === 'pylon') done = TB.abilityPylon(g, u, tx, ty);
    if (done) {
      u.cd = TB.CLASSES[u.kind].cd;
      TB.afterAction(g, u);
      return;
    }
    TB.log(g, 'That ability cannot be aimed there.', 'miss');
    return;
  }
  if (clicked && clicked.side === 'bloom') {
    // inspecting a foe: show its card, keep your diver selected for orders
    g.preview = (!u.acted && TB.attackTiles(g, u)[TB.key(tx, ty)])
      ? TB.previewShot(g, u, clicked) : null;
    TB.log(g, clicked.name + ' — ' + TB.ENEMIES[clicked.kind].blurb, 'info');
  }
};

TB.pressButton = function (g, id, app) {
  var u = g.selected;
  if (id.indexOf('mission-') === 0) { app.startMission(parseInt(id.slice(8), 10)); return; }
  if (id === 'to-title') { app.toTitle(); return; }
  if (g.over) return;
  if (id === 'end-turn') { TB.endPlayerTurn(g, app); return; }
  if (!u || u.side !== 'crew' || g.phase !== 'player') return;
  if (id === 'mode-move') g.mode = 'move';
  else if (id === 'mode-attack') g.mode = 'attack';
  else if (id === 'mode-ability') {
    if (u.kind === 'anchor' || u.kind === 'bell') {
      // self abilities fire at once, no aiming click needed
      if (u.kind === 'anchor') TB.abilityAnchor(g, u); else TB.abilityBell(g, u);
      u.cd = TB.CLASSES[u.kind].cd;
      TB.afterAction(g, u);
      return;
    }
    g.mode = 'ability';
  } else if (id === 'wait') {
    u.moved = true; u.acted = true;
    TB.log(g, u.name + ' holds position.', 'info');
    var next = TB.living(g, 'crew').filter(function (c) { return !c.moved || !c.acted; })[0];
    if (next) TB.selectUnit(g, next);
  } else if (id === 'valve-flood' || id === 'valve-drain') {
    var valve = TB.adjacentValve(g, u);
    if (valve && TB.crankValve(g, u, valve, id === 'valve-flood') !== null) {
      TB.afterAction(g, u);
    }
  }
  TB.refreshPreview(g);
};

// The Bloom moves one machine at a time so you can watch the plan land.
TB.endPlayerTurn = function (g, app) {
  if (g.phase !== 'player' || g.over || g.busy) return;
  g.phase = 'enemy'; g.preview = null; g.busy = true;
  TB.log(g, '— the Bloom moves —', 'head');
  var queue = TB.living(g, 'bloom').slice();
  function step() {
    if (g.over || queue.length === 0) {
      g.busy = false;
      if (!g.over) TB.endRound(g);
      if (g.over && TB.audio) { if (g.over.win) TB.audio.win(); else TB.audio.lose(); }
      if (app && app.onRoundEnd) app.onRoundEnd();
      return;
    }
    var u = queue.shift();
    TB.aiTakeTurn(g, u);
    if (app && app.instant) step();
    else setTimeout(step, 620);
  }
  if (app && app.instant) step();
  else setTimeout(step, 420);
};

TB.handleKey = function (g, key, app) {
  if (key === 'm' || key === 'M') { if (TB.audio) TB.audio.toggleMute(); return; }
  if (g.phase !== 'player' || g.over) return;
  var crew = TB.living(g, 'crew');
  if (key >= '1' && key <= '5') {
    var u = crew[parseInt(key, 10) - 1];
    if (u) TB.selectUnit(g, u);
  } else if (key === 'Tab') {
    var i = crew.indexOf(g.selected);
    TB.selectUnit(g, crew[(i + 1) % crew.length]);
  } else if (key === 'a' || key === 'A') g.mode = 'attack';
  else if (key === 'q' || key === 'Q') TB.pressButton(g, 'mode-ability', app);
  else if (key === 'w' || key === 'W') TB.pressButton(g, 'wait', app);
  else if (key === 'Escape') g.mode = 'move';
  else if (key === 'Enter' || key === ' ') TB.endPlayerTurn(g, app);
  TB.refreshPreview(g);
};
