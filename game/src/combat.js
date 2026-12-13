// TIDEBREAK — combat: the hit-chance breakdown the preview card shows,
// shot resolution with a plain-language miss reason, shock conduction
// through shallow water, the five class abilities and cranking valves.
'use strict';
var TB = window.TB;

// Every modifier that moves the needle, named — the preview card lists
// them, and a miss quotes the biggest one back at you.
TB.hitBreakdown = function (g, attacker, target) {
  var rows = [], melee = attacker.range === 1;
  var chance = melee ? 92 : 80;
  rows.push({ label: melee ? 'melee base' : 'ranged base', delta: chance });
  var targetTile = TB.tileAt(g, target.x, target.y);
  var inLane = targetTile.lane > 0 && attacker.side === 'crew';
  if (!melee) {
    var cover = TB.hasCover(g, target);
    if (cover && !inLane) { chance -= 20; rows.push({ label: cover, delta: -20 }); }
    if (cover && inLane) rows.push({ label: 'mark lane ignores cover', delta: 0 });
    if (TB.isHigh(g, attacker.x, attacker.y) && !TB.isHigh(g, target.x, target.y)) {
      chance += 10; rows.push({ label: 'shooting downhill', delta: 10 });
    }
    var d = TB.dist(attacker, target);
    if (d > 3) { var pen = (d - 3) * 5; chance -= pen; rows.push({ label: 'long shot', delta: -pen }); }
  }
  if (targetTile.water === 1 && !targetTile.raised) {
    chance -= 10; rows.push({ label: 'target wading, splash hides it', delta: -10 });
  }
  if (inLane) { chance += 15; rows.push({ label: 'in the mark lane', delta: 15 }); }
  chance = Math.max(5, Math.min(97, chance));
  return { chance: chance, rows: rows, inLane: inLane };
};

TB.previewShot = function (g, attacker, target) {
  var hb = TB.hitBreakdown(g, attacker, target);
  var dmg = attacker.dmg + (hb.inLane ? 2 : 0);
  var armoured = target.side === 'crew' && TB.isAnchored(g, target) && target.kind !== 'anchor';
  if (armoured) dmg = Math.max(1, dmg - 1);
  var conducts = [];
  if (attacker.kind === 'bell') {
    TB.shallowPool(g, target.x, target.y).forEach(function (p) {
      var u = TB.unitAt(g, p.x, p.y);
      if (u && u !== target) conducts.push(u);
    });
  }
  return {
    attacker: attacker, target: target, chance: hb.chance, rows: hb.rows,
    dmg: dmg, inLane: hb.inLane, armoured: armoured, conducts: conducts,
    kills: dmg >= target.hp
  };
};

TB.missReason = function (preview) {
  var worst = null;
  preview.rows.forEach(function (r) {
    if (r.delta < 0 && (!worst || r.delta < worst.delta)) worst = r;
  });
  if (!worst) return 'the shot simply went wide';
  if (/cover|high ground/.test(worst.label)) return 'the ' + worst.label + ' ate the shot';
  if (/wading/.test(worst.label)) return 'splash and murk hid the target';
  if (/long/.test(worst.label)) return 'too far — the shot fell short';
  return worst.label;
};

TB.resolveShot = function (g, attacker, target) {
  var p = TB.previewShot(g, attacker, target);
  g.stats.shots++;
  var roll = Math.floor(g.rng() * 100) + 1;
  TB.fxShot(g, attacker, target, roll <= p.chance);
  if (roll > p.chance) {
    TB.floater(g, target.x, target.y, 'MISS', TB.PALETTE.dim);
    TB.log(g, attacker.name + ' misses ' + target.name + ' (' + p.chance + '%) — ' +
      TB.missReason(p) + '.', 'miss');
    return { hit: false, preview: p, roll: roll };
  }
  g.stats.hits++;
  var crit = g.rng() < 0.1;
  var dmg = p.dmg + (crit ? 2 : 0);
  TB.floater(g, target.x, target.y, (crit ? 'CRIT ' : '') + '-' + dmg,
    target.side === 'crew' ? TB.PALETTE.alert : TB.PALETTE.signal);
  TB.log(g, attacker.name + ' hits ' + target.name + ' for ' + dmg +
    (crit ? ' (critical)' : '') + (p.inLane ? ' down the mark lane' : '') + '.', 'hit');
  TB.hurt(g, target, dmg, attacker.weapon);
  // Sable's prod: the whole shallow pool takes the shock, friend or foe.
  p.conducts.forEach(function (u) {
    TB.floater(g, u.x, u.y, 'SHOCK -2', TB.PALETTE.sonar);
    TB.log(g, 'Shock conducts through the shallows into ' + u.name + ' (-2).', 'hit');
    TB.hurt(g, u, 2, 'conducted shock');
  });
  return { hit: true, preview: p, roll: roll, dmg: dmg, crit: crit };
};

TB.fxShot = function (g, a, b, hit) {
  g.fx.push({ kind: 'shot', x1: a.x, y1: a.y, x2: b.x, y2: b.y, hit: hit, age: 0 });
  if (TB.audio) TB.audio.shot(a.range === 1);
};

// --- class abilities -------------------------------------------------
// Each returns a log-ready result string, or null when the target is wrong.

TB.abilityAnchor = function (g, u) {
  var t = TB.tileAt(g, u.x, u.y);
  t.beacon = 3;
  TB.floater(g, u.x, u.y, 'ANCHORED', TB.PALETTE.signal);
  TB.log(g, u.name + ' sets the anchor beacon — beside it, no drift and -1 damage.', 'good');
  return true;
};

TB.abilityCrab = function (g, u, target) {
  if (TB.dist(u, target) !== 1) return null;
  var dx = target.x - u.x, dy = target.y - u.y;
  var tile = TB.tileAt(g, target.x, target.y);
  TB.floater(g, target.x, target.y, 'SLAM -4', TB.PALETTE.signal);
  TB.hurt(g, target, 4, 'slag slam');
  if (!TB.isAnchored(g, target) && target.hp > 0) {
    if (TB.passable(g, target.x + dx, target.y + dy, target)) {
      target.x += dx; target.y += dy;
      TB.log(g, u.name + ' slams ' + target.name + ' back a tile and floods where it stood.', 'hit');
    } else {
      TB.hurt(g, target, 2, 'slammed into the bulkhead');
      TB.log(g, u.name + ' slams ' + target.name + ' into the bulkhead (+2).', 'hit');
    }
  }
  if (!tile.raised && tile.water < 2) { tile.water++; g.stats.flooded++; }
  if (TB.audio) TB.audio.slam();
  return true;
};

TB.abilityFlare = function (g, u, tx, ty) {
  if (tx !== u.x && ty !== u.y) return null;      // lanes run straight
  var dx = Math.sign(tx - u.x), dy = Math.sign(ty - u.y);
  if (!dx && !dy) return null;
  var painted = 0;
  for (var i = 1; i <= 7; i++) {
    var t = TB.tileAt(g, u.x + dx * i, u.y + dy * i);
    if (!t) break;
    if (TB.TERRAIN[t.ch].cover || TB.TERRAIN[t.ch].valve) break;
    t.lane = 2; painted++;
  }
  if (!painted) return null;
  TB.log(g, u.name + ' paints a mark lane — foes in it take +2 and lose cover.', 'good');
  if (TB.audio) TB.audio.mark();
  return true;
};

TB.abilityPylon = function (g, u, tx, ty) {
  if (Math.abs(tx - u.x) + Math.abs(ty - u.y) > 1) return null;
  var t = TB.tileAt(g, tx, ty);
  if (!t || TB.TERRAIN[t.ch].cost >= 99) return null;
  t.raised = 3;
  TB.floater(g, tx, ty, 'RAISED', TB.PALETTE.signal);
  TB.log(g, u.name + ' jacks a platform dry — +1 range up there, tide cannot take it.', 'good');
  if (TB.audio) TB.audio.jack();
  return true;
};

TB.abilityBell = function (g, u) {
  var healed = 0;
  TB.living(g, 'crew').forEach(function (ally) {
    if (TB.dist(u, ally) <= 2) {
      var amount = Math.min(4, ally.maxHp - ally.hp);
      ally.hp += amount; ally.swift = 1; healed += amount;
      TB.floater(g, ally.x, ally.y, amount ? '+' + amount + ' HP' : 'SWIFT', TB.PALETTE.sonar);
    }
  });
  g.stats.healed += healed;
  g.fx.push({ kind: 'ring', x: u.x, y: u.y, r: 2, age: 0 });
  TB.log(g, u.name + ' pings the sonar — squad patched (+' + healed + ' HP) and quicker next round.', 'good');
  if (TB.audio) TB.audio.ping();
  return true;
};

// Cranking a valve: flood or drain every tile around the wheel. This is
// how you build a shock pool, dry a firing lane, or drown a drifter.
TB.crankValve = function (g, u, valveTile, flood) {
  if (Math.abs(valveTile.x - u.x) + Math.abs(valveTile.y - u.y) !== 1) return null;
  var changed = 0;
  for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
    var t = TB.tileAt(g, valveTile.x + dx, valveTile.y + dy);
    if (!t || t === valveTile || t.raised) continue;
    var terr = TB.TERRAIN[t.ch];
    if (terr.cover || terr.valve || terr.high) continue;
    if (flood && t.water < 2) { t.water++; changed++; }
    if (!flood && t.water > 0) { t.water--; changed++; }
  }
  if (flood) g.stats.flooded += changed; else g.stats.drained += changed;
  TB.log(g, u.name + ' cranks the valve ' + (flood ? 'open — water rushes in' : 'shut — the deck drains') +
    ' (' + changed + ' tiles).', 'tide');
  // Anyone now standing in deep water is swept, same as the tide.
  TB.living(g).forEach(function (other) {
    var t = TB.tileAt(g, other.x, other.y);
    if (t.water >= 2 && !t.raised && !TB.isAnchored(g, other)) {
      if (TB.passable(g, other.x, other.y - 1, other)) other.y -= 1;
      TB.floater(g, other.x, other.y, 'SWEPT -2', TB.PALETTE.move);
      TB.hurt(g, other, 2, 'valve flood');
    }
  });
  if (TB.audio) TB.audio.valve();
  return changed;
};
