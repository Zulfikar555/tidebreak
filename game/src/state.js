// TIDEBREAK — game state: seeded dice, building a mission from its map,
// tile lookups, the combat log and the tide clock that eats the board.
'use strict';
var TB = window.TB;

TB.makeRng = function (seed) {
  var s = (seed >>> 0) || 1;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

TB.inBoard = function (x, y) { return x >= 0 && y >= 0 && x < TB.W && y < TB.H; };
TB.key = function (x, y) { return x + ',' + y; };
TB.dist = function (a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); };

TB.tileAt = function (g, x, y) { return TB.inBoard(x, y) ? g.tiles[y * TB.W + x] : null; };
TB.unitAt = function (g, x, y) {
  for (var i = 0; i < g.units.length; i++) {
    var u = g.units[i];
    if (u.hp > 0 && u.x === x && u.y === y) return u;
  }
  return null;
};
TB.living = function (g, side) {
  return g.units.filter(function (u) { return u.hp > 0 && (!side || u.side === side); });
};

TB.log = function (g, text, kind) {
  g.log.push({ text: text, kind: kind || 'info' });
  if (g.log.length > 40) g.log.shift();
};

TB.newUnit = function (kind, side, x, y) {
  var base = side === 'crew' ? TB.CLASSES[kind] : TB.ENEMIES[kind];
  return {
    kind: kind, side: side, x: x, y: y,
    name: side === 'crew' ? TB.CREW_NAMES[kind] + ' · ' + base.name : base.name,
    hp: base.hp, maxHp: base.hp, move: base.move, range: base.range,
    dmg: base.dmg, weapon: base.weapon, shape: base.shape,
    moved: false, acted: false, cd: 0, swift: 0, flash: 0, dead: false
  };
};

TB.newGame = function (missionIndex, seed) {
  var m = TB.MISSIONS[missionIndex];
  var g = {
    mission: m, missionIndex: missionIndex, round: 1, phase: 'player',
    tiles: [], units: [], log: [], fx: [], floaters: [], buttons: [],
    selected: null, mode: 'move', hover: null, preview: null,
    tideLevel: 1, over: null, busy: false, time: 0, frozen: false,
    rng: TB.makeRng(seed || 20261213),
    stats: { shots: 0, hits: 0, kills: 0, flooded: 0, drained: 0, healed: 0 }
  };
  for (var y = 0; y < TB.H; y++) {
    for (var x = 0; x < TB.W; x++) {
      var ch = m.rows[y][x], t = TB.TERRAIN[ch];
      g.tiles.push({
        x: x, y: y, ch: ch, water: t.water || 0,
        raised: 0, lane: 0, beacon: 0,
        grain: ((x * 31 + y * 17) % 7) / 7
      });
    }
  }
  m.squad.forEach(function (p, i) {
    g.units.push(TB.newUnit(TB.SQUAD_ORDER[i], 'crew', p[0], p[1]));
  });
  m.foes.forEach(function (f) { g.units.push(TB.newUnit(f[0], 'bloom', f[1], f[2])); });
  g.selected = g.units[1]; // the Crab, front and centre
  TB.log(g, m.name + ' — ' + m.objective + '.', 'head');
  TB.log(g, 'Tide rises from round ' + m.tideStart + ', then every ' +
    (m.tideEvery === 1 ? 'round' : m.tideEvery + ' rounds') + '.', 'tide');
  return g;
};

// A tile a unit may stand on: not deep water, not an object, not occupied.
TB.passable = function (g, x, y, ignoreUnit) {
  var t = TB.tileAt(g, x, y);
  if (!t) return false;
  var terr = TB.TERRAIN[t.ch];
  if (terr.cost >= 99) return false;
  if (t.water >= 2 && !t.raised) return false;
  var u = TB.unitAt(g, x, y);
  return !u || u === ignoreUnit;
};

TB.moveCost = function (g, x, y) {
  var t = TB.tileAt(g, x, y);
  if (t.raised) return 1;
  if (t.water === 1) return 2;               // wading is slow
  return TB.TERRAIN[t.ch].cost;
};

TB.isHigh = function (g, x, y) {
  var t = TB.tileAt(g, x, y);
  return !!t && (TB.TERRAIN[t.ch].high || t.raised > 0);
};

// Beside a crate (or on a gantry) a unit is in cover against ranged fire.
TB.hasCover = function (g, u) {
  if (TB.isHigh(g, u.x, u.y)) return 'high ground';
  var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (var i = 0; i < dirs.length; i++) {
    var t = TB.tileAt(g, u.x + dirs[i][0], u.y + dirs[i][1]);
    if (t && TB.TERRAIN[t.ch].cover) return 'crate cover';
  }
  return null;
};

// Anchored: beside Mara's beacon (or Mara herself) — no drift, no shove.
TB.isAnchored = function (g, u) {
  if (u.kind === 'anchor') return true;
  for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
    var t = TB.tileAt(g, u.x + dx, u.y + dy);
    if (t && t.beacon > 0) return true;
  }
  return false;
};

// The tide clock: one more row of the board goes under. Shallow first,
// then deep; gantries and jacked platforms stay dry. Anyone caught in
// deep water drifts a tile toward the dry side and takes 2 — unless
// anchored. Returns the units that were swept.
TB.raiseTide = function (g) {
  g.tideLevel++;
  var swept = [];
  for (var y = 0; y < TB.H; y++) {
    for (var x = 0; x < TB.W; x++) {
      var t = TB.tileAt(g, x, y), terr = TB.TERRAIN[t.ch];
      if (terr.high || t.raised > 0 || terr.valve || terr.cover) continue;
      var depth = y >= TB.H - g.tideLevel + 1 ? 2 : (y === TB.H - g.tideLevel ? 1 : 0);
      if (depth > t.water) t.water = depth;
    }
  }
  TB.living(g).forEach(function (u) {
    var t = TB.tileAt(g, u.x, u.y);
    if (t.water >= 2 && !t.raised && !TB.isAnchored(g, u)) swept.push(u);
  });
  swept.forEach(function (u) {
    if (TB.passable(g, u.x, u.y - 1, u)) { u.y -= 1; }
    TB.hurt(g, u, 2, 'swept by the tide');
    TB.floater(g, u.x, u.y, 'SWEPT -2', TB.PALETTE.move);
  });
  TB.log(g, 'The tide rises — water now reaches row ' + (TB.H - g.tideLevel + 1) + ' of ' + TB.H + '.', 'tide');
  return swept;
};

TB.floater = function (g, x, y, text, color) {
  g.floaters.push({ x: x, y: y, text: text, color: color, age: 0 });
};

TB.hurt = function (g, u, amount, why) {
  if (u.hp <= 0) return 0;
  u.hp -= amount; u.flash = 1;
  if (u.hp <= 0) {
    u.hp = 0; u.dead = true;
    TB.log(g, u.name + ' is down' + (why ? ' (' + why + ')' : '') + '.', u.side === 'crew' ? 'bad' : 'good');
    if (u.side === 'bloom') g.stats.kills++;
    TB.checkEnd(g);
  }
  return amount;
};

TB.checkEnd = function (g) {
  if (g.over) return g.over;
  var crew = TB.living(g, 'crew'), foes = TB.living(g, 'bloom');
  var boss = g.units.filter(function (u) { return u.kind === 'regulator'; })[0];
  if (crew.length === 0) g.over = { win: false, why: 'The squad is under the water.' };
  else if (boss && boss.hp <= 0) g.over = { win: true, why: 'The Regulator breaks apart. The tide, leaderless, begins to ebb.' };
  else if (foes.length === 0) g.over = { win: true, why: 'Deck clear. Every Bloom machine is scrap.' };
  else if (g.mission.extractNeed) {
    var out = crew.filter(function (u) {
      var t = TB.tileAt(g, u.x, u.y); return TB.TERRAIN[t.ch].extract;
    }).length;
    if (out >= g.mission.extractNeed) {
      g.over = { win: true, why: out + ' divers reached the extraction pads.' };
    }
  }
  if (!g.over && g.tideLevel >= TB.H) {
    g.over = { win: false, why: 'There is no dry ground left to hold.' };
  }
  if (g.over) { g.phase = 'over'; TB.log(g, g.over.win ? 'MAP HELD.' : 'MAP LOST.', 'head'); }
  return g.over;
};
