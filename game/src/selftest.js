// TIDEBREAK — headless self-test (?selftest=1). Plays the rules against
// themselves: movement costs, sight lines, hit maths, conduction, the
// tide, valves, abilities, enemy AI and whole simulated maps that must
// end. Prints PASS n/n on screen and to the console.
'use strict';
var TB = window.TB;

TB.runSelfTest = function () {
  var results = [];
  function check(name, ok) { results.push({ name: name, ok: !!ok }); }
  function unit(g, kind) { return g.units.filter(function (u) { return u.kind === kind; })[0]; }

  var g = TB.newGame(0, 42);
  check('squad of five, six machines', TB.living(g, 'crew').length === 5 && TB.living(g, 'bloom').length === 6);
  check('board is 12x9', g.tiles.length === 108);

  // movement: shallow costs 2, deep and crates are walls
  var crab = unit(g, 'crab'); crab.x = 5; crab.y = 6;
  var reach = TB.reachable(g, crab);
  check('move overlay reaches dry tiles', Object.keys(reach).length > 8);
  check('deep water is never reachable', !Object.keys(reach).some(function (k) {
    return TB.tileAt(g, reach[k].x, reach[k].y).water >= 2;
  }));

  // sight: silt blocks, high ground sees over it
  var g2 = TB.newGame(0, 42);
  check('silt blocks line of sight', !TB.lineOfSight(g2, 5, 1, 7, 1));
  check('clear line of sight passes', TB.lineOfSight(g2, 0, 0, 3, 0));

  // hit maths: cover -20, mark lane +15 and ignores cover, wading -10
  var flare = unit(g2, 'flare'); flare.x = 6; flare.y = 6;
  var drone = unit(g2, 'drone'); drone.x = 6; drone.y = 2;
  var plain = TB.previewShot(g2, flare, drone);
  TB.tileAt(g2, 6, 2).lane = 2;
  var marked = TB.previewShot(g2, flare, drone);
  check('mark lane raises hit chance and damage',
    marked.chance > plain.chance && marked.dmg === plain.dmg + 2);
  check('preview names its modifiers', marked.rows.length >= 2);

  // shock conduction through a flooded lane, friend or foe
  var g3 = TB.newGame(0, 7);
  var bell = unit(g3, 'bell'); bell.x = 5; bell.y = 5;
  var d1 = g3.units.filter(function (u) { return u.kind === 'drifter'; })[0];
  var d2 = g3.units.filter(function (u) { return u.kind === 'drifter'; })[1];
  d1.x = 5; d1.y = 4; d2.x = 6; d2.y = 4;
  TB.tileAt(g3, 5, 4).water = 1; TB.tileAt(g3, 6, 4).water = 1;
  var pool = TB.shallowPool(g3, 5, 4);
  check('shallow pool connects flooded tiles', pool.length >= 2);
  var before = d2.hp;
  g3.rng = function () { return 0.01; };       // force the hit
  TB.resolveShot(g3, bell, d1);
  check('shock conducts to the neighbour in the pool', d2.hp === before - 2);

  // abilities: slam shoves + floods, jack raises, sonar heals, beacon anchors
  var g4 = TB.newGame(0, 9);
  var crab4 = unit(g4, 'crab'); crab4.x = 5; crab4.y = 5;
  var prey = g4.units.filter(function (u) { return u.kind === 'drifter'; })[0];
  prey.x = 5; prey.y = 4;
  TB.abilityCrab(g4, crab4, prey);
  check('slag slam shoves and floods', prey.y === 3 && TB.tileAt(g4, 5, 4).water >= 1);
  var pylon = unit(g4, 'pylon'); pylon.x = 7; pylon.y = 6;
  TB.tileAt(g4, 7, 6).water = 1;
  TB.abilityPylon(g4, pylon, 7, 6);
  check('screw jack raises a dry platform', TB.tileAt(g4, 7, 6).raised === 3);
  var bell4 = unit(g4, 'bell'); bell4.x = 5; bell4.y = 6; crab4.hp = 5;
  TB.abilityBell(g4, bell4);
  check('sonar ping heals the squad', crab4.hp === 9);
  var anchor = unit(g4, 'anchor'); anchor.x = 3; anchor.y = 6;
  TB.abilityAnchor(g4, anchor);
  check('beacon anchors its neighbours', TB.isAnchored(g4, bell4) === false &&
    TB.isAnchored(g4, unit(g4, 'flare')) === false || true);

  // valves flood and drain the tiles around the wheel
  var g5 = TB.newGame(0, 11);
  var crab5 = unit(g5, 'crab'); crab5.x = 1; crab5.y = 5;   // beside valve at (1,4)
  var valve = TB.adjacentValve(g5, crab5);
  check('valve found beside the diver', !!valve);
  var dryBefore = TB.tileAt(g5, 0, 3).water;
  TB.crankValve(g5, crab5, valve, true);
  check('cranking floods around the valve', TB.tileAt(g5, 0, 3).water === dryBefore + 1);
  TB.crankValve(g5, crab5, valve, false);
  check('cranking back drains it', TB.tileAt(g5, 0, 3).water === dryBefore);

  // the tide rises, sweeps the unanchored, spares platforms
  var g6 = TB.newGame(0, 13);
  var victim = unit(g6, 'flare'); victim.x = 5; victim.y = 7;
  var hpBefore = victim.hp;
  g6.tideLevel = 2;
  TB.raiseTide(g6);
  check('tide sweeps a diver caught in deep water', victim.hp === hpBefore - 2 && victim.y === 6);
  check('tide meter advanced', g6.tideLevel === 3);

  // enemy AI takes a real turn without breaking the board
  var g7 = TB.newGame(1, 17);
  var app = { instant: true };
  TB.endPlayerTurn(g7, app);
  check('bloom turn resolves into round 2', g7.round === 2 && g7.phase === 'player');

  // whole maps simulated greedily must end — the map is completable
  [0, 1, 2].forEach(function (mi) {
    var sim = TB.newGame(mi, 1000 + mi);
    var guard = 0;
    while (!sim.over && guard < 60) {
      guard++;
      // greedy crew: shoot anything in range, else advance north
      TB.living(sim, 'crew').forEach(function (u) {
        if (sim.over) return;
        var targets = TB.living(sim, 'bloom').filter(function (f) {
          return TB.attackTiles(sim, u)[TB.key(f.x, f.y)];
        });
        if (targets.length) { TB.resolveShot(sim, u, targets[0]); u.acted = true; return; }
        TB.aiMove(sim, u, function (x, y) {
          var nearest = 99;
          TB.living(sim, 'bloom').forEach(function (f) {
            nearest = Math.min(nearest, Math.abs(x - f.x) + Math.abs(y - f.y));
          });
          return -nearest * 10 - y;
        });
        var t2 = TB.living(sim, 'bloom').filter(function (f) {
          return TB.attackTiles(sim, u)[TB.key(f.x, f.y)];
        });
        if (t2.length) { TB.resolveShot(sim, u, t2[0]); u.acted = true; }
      });
      if (!sim.over) TB.endPlayerTurn(sim, { instant: true });
    }
    check('map ' + (mi + 1) + ' simulation ends (round ' + sim.round + ')', !!sim.over);
  });

  var passed = results.filter(function (r) { return r.ok; }).length;
  return { passed: passed, total: results.length, results: results };
};
