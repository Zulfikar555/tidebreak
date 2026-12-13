// TIDEBREAK — the Bloom's turn and the round clock. Each machine reads
// the board its own way: drifters rush, drones hold high ground and pick
// the weakest diver, tide-callers flood your densest cluster, and the
// Regulator runs the flood itself. No hidden dice — you can read the plan.
'use strict';
var TB = window.TB;

TB.nearestCrew = function (g, u) {
  var best = null, bestD = 999;
  TB.living(g, 'crew').forEach(function (c) {
    var d = TB.dist(u, c);
    if (d < bestD) { bestD = d; best = c; }
  });
  return best;
};

// Move `u` to the reachable tile that scores best by `score(x, y)`.
TB.aiMove = function (g, u, score) {
  var reach = TB.reachable(g, u);
  var bestTile = { x: u.x, y: u.y }, bestScore = score(u.x, u.y);
  Object.keys(reach).forEach(function (k) {
    var t = reach[k], s = score(t.x, t.y);
    if (s > bestScore) { bestScore = s; bestTile = t; }
  });
  u.x = bestTile.x; u.y = bestTile.y; u.moved = true;
  return bestTile;
};

TB.aiDrifter = function (g, u) {
  var prey = TB.nearestCrew(g, u);
  if (!prey) return;
  TB.aiMove(g, u, function (x, y) {
    var d = Math.abs(x - prey.x) + Math.abs(y - prey.y);
    var t = TB.tileAt(g, x, y);
    return -d * 10 - (t.water === 1 ? 3 : 0);   // it prefers dry footing
  });
  var target = TB.nearestCrew(g, u);
  if (target && TB.dist(u, target) === 1) TB.resolveShot(g, u, target);
};

TB.aiDrone = function (g, u) {
  // Retreat out of a flood or away from a diver in its face, then shoot
  // the weakest diver it can see, preferring high ground and cover.
  var tile = TB.tileAt(g, u.x, u.y);
  var crowded = TB.living(g, 'crew').some(function (c) { return TB.dist(u, c) === 1; });
  TB.aiMove(g, u, function (x, y) {
    var t = TB.tileAt(g, x, y), s = 0;
    if (TB.isHigh(g, x, y)) s += 14;
    if (t.water === 1) s -= 12;
    var nearest = 99, canShoot = false;
    TB.living(g, 'crew').forEach(function (c) {
      var d = Math.abs(x - c.x) + Math.abs(y - c.y);
      nearest = Math.min(nearest, d);
      if (d <= u.range + (TB.isHigh(g, x, y) ? 1 : 0) && TB.lineOfSight(g, x, y, c.x, c.y)) canShoot = true;
    });
    if (canShoot) s += 30;
    if (nearest === 1) s -= 25;
    s -= Math.abs(nearest - 4) * 2;             // hold its range band
    return s;
  });
  if (tile.water > 0) TB.log(g, u.name + ' retreats from the rising water.', 'info');
  var targets = TB.living(g, 'crew').filter(function (c) {
    var range = u.range + (TB.isHigh(g, u.x, u.y) ? 1 : 0);
    return TB.dist(u, c) <= range && TB.lineOfSight(g, u.x, u.y, c.x, c.y);
  }).sort(function (a, b) { return a.hp - b.hp; });
  if (targets.length) TB.resolveShot(g, u, targets[0]);
  else if (crowded) TB.log(g, u.name + ' falls back, no clean shot.', 'info');
};

TB.aiCaller = function (g, u) {
  // Flood the tile holding the most divers (its own tile counts the
  // neighbours). If nobody is clustered, wade toward the squad.
  var best = null, bestCount = 0;
  TB.living(g, 'crew').forEach(function (c) {
    var count = TB.living(g, 'crew').filter(function (o) { return TB.dist(c, o) <= 1; }).length;
    if (count > bestCount && TB.dist(u, c) <= 5) { bestCount = count; best = c; }
  });
  if (best) {
    var t = TB.tileAt(g, best.x, best.y);
    if (!t.raised && t.water < 2) {
      t.water++; g.stats.flooded++;
      TB.floater(g, best.x, best.y, 'FLOODED', TB.PALETTE.move);
      TB.log(g, u.name + ' cranks the water up under ' + best.name +
        (bestCount > 1 ? ' and ' + (bestCount - 1) + ' beside them' : '') + '.', 'tide');
      if (t.water >= 2 && !TB.isAnchored(g, best)) {
        if (TB.passable(g, best.x, best.y - 1, best)) best.y -= 1;
        TB.hurt(g, best, 2, 'tide-caller flood');
      }
      if (TB.audio) TB.audio.valve();
      return;
    }
  }
  var prey = TB.nearestCrew(g, u);
  if (prey) TB.aiMove(g, u, function (x, y) {
    return -(Math.abs(x - prey.x) + Math.abs(y - prey.y));
  });
};

TB.aiRegulator = function (g, u) {
  // Vents shock through every wet tile, floods under two divers, then
  // lumbers at whoever is closest.
  var wet = TB.living(g, 'crew').filter(function (c) {
    var t = TB.tileAt(g, c.x, c.y); return t.water === 1 && !t.raised;
  });
  if (wet.length) {
    TB.log(g, 'THE REGULATOR vents shock through the shallows!', 'bad');
    wet.forEach(function (c) {
      TB.floater(g, c.x, c.y, 'VENT -3', TB.PALETTE.bloomHi);
      TB.hurt(g, c, 3, 'regulator vent');
    });
    if (TB.audio) TB.audio.shock();
  }
  TB.living(g, 'crew').slice(0, 2).forEach(function (c) {
    var t = TB.tileAt(g, c.x, c.y);
    if (!t.raised && t.water < 1) { t.water = 1; TB.floater(g, c.x, c.y, 'FLOODED', TB.PALETTE.move); }
  });
  var prey = TB.nearestCrew(g, u);
  if (!prey) return;
  TB.aiMove(g, u, function (x, y) {
    return -(Math.abs(x - prey.x) + Math.abs(y - prey.y)) * 10;
  });
  var target = TB.nearestCrew(g, u);
  if (target && TB.dist(u, target) === 1) TB.resolveShot(g, u, target);
};

TB.aiTakeTurn = function (g, u) {
  if (u.hp <= 0 || g.over) return;
  if (u.kind === 'drifter') TB.aiDrifter(g, u);
  else if (u.kind === 'drone') TB.aiDrone(g, u);
  else if (u.kind === 'caller') TB.aiCaller(g, u);
  else if (u.kind === 'regulator') TB.aiRegulator(g, u);
  u.acted = true;
};

// Round end: lanes fade, platforms settle, beacons burn down, cooldowns
// tick, and on schedule the tide takes another row.
TB.endRound = function (g) {
  g.tiles.forEach(function (t) {
    if (t.lane > 0) t.lane--;
    if (t.raised > 0) t.raised--;
    if (t.beacon > 0) t.beacon--;
  });
  g.units.forEach(function (u) {
    if (u.cd > 0) u.cd--;
    u.moved = false; u.acted = false;
  });
  var m = g.mission;
  if (g.round >= m.tideStart && (g.round - m.tideStart) % m.tideEvery === 0) {
    TB.raiseTide(g);
    if (TB.audio) TB.audio.tide();
  }
  g.round++;
  TB.checkEnd(g);
  if (!g.over) {
    g.phase = 'player';
    var first = TB.living(g, 'crew')[0];
    if (first) g.selected = first;
    g.mode = 'move';
    TB.log(g, 'Round ' + g.round + ' — your move.', 'head');
  }
};
