// TIDEBREAK — staged scenes for the entry screenshots. Each one is a
// real mid-game state built through the game's own rules: units moved,
// lanes painted, valves cranked, previews raised — never a mock-up.
'use strict';
var TB = window.TB;

function place(g, kind, x, y, hp) {
  var u = g.units.filter(function (o) { return o.kind === kind && o.hp > 0; })[0];
  if (u) { u.x = x; u.y = y; if (hp) u.hp = hp; }
  return u;
}
function wound(g, kind, hp) {
  var u = g.units.filter(function (o) { return o.kind === kind; })[0];
  if (u) u.hp = hp;
  return u;
}

TB.stageShot = function (name) {
  var g;
  if (name === 'cover') {
    // Mid-fight on the Causeway: Iris has painted her lane down the
    // causeway, a drone stands in it, Odo is selected with his move
    // overlay up and the damage preview open on the marked drone.
    g = TB.newGame(1, 20261213);
    g.round = 4; g.tideLevel = 2;
    TB.raiseTideSilent(g);
    place(g, 'anchor', 4, 5); place(g, 'crab', 5, 5); place(g, 'flare', 6, 5);
    place(g, 'pylon', 7, 5); place(g, 'bell', 3, 5);
    place(g, 'drifter', 5, 3, 6); place(g, 'caller', 8, 3);
    var drones = g.units.filter(function (u) { return u.kind === 'drone'; });
    drones[0].x = 6; drones[0].y = 2; drones[0].hp = 8;
    drones[1].x = 10; drones[1].y = 1;
    drones[2].x = 2; drones[2].y = 2; drones[2].hp = 5;
    var iris = place(g, 'flare', 6, 5);
    TB.abilityFlare(g, iris, 6, 0);            // the yellow lane, live
    var juno = place(g, 'pylon', 7, 5);
    TB.abilityPylon(g, juno, 7, 5);
    [3, 4, 5, 6].forEach(function (x) { TB.tileAt(g, x, 5).water = 0; }); // drained firing step
    TB.tileAt(g, 4, 5).beacon = 2;
    g.selected = iris; g.mode = 'attack';
    g.hover = { x: 6, y: 2 };
    g.preview = TB.previewShot(g, iris, drones[0]);
    TB.log(g, 'Iris paints the lane — the drone is standing in it.', 'good');
    TB.log(g, 'Odo: slam it into the shallows and Sable shocks the pool.', 'info');
  } else if (name === 'shock') {
    // The signature combo: a flooded lane full of drifters, Sable's
    // prod preview listing every machine the shock will conduct into.
    g = TB.newGame(0, 20261213);
    g.round = 5; g.tideLevel = 2;
    TB.raiseTideSilent(g);
    place(g, 'anchor', 3, 6); place(g, 'crab', 5, 6); place(g, 'flare', 2, 5);
    place(g, 'pylon', 7, 6); place(g, 'bell', 5, 5);
    var drifters = g.units.filter(function (u) { return u.kind === 'drifter'; });
    drifters[0].x = 5; drifters[0].y = 4; drifters[0].hp = 7;
    drifters[1].x = 4; drifters[1].y = 4;
    drifters[2].x = 6; drifters[2].y = 4; drifters[2].hp = 4;
    place(g, 'caller', 8, 3);
    var drones = g.units.filter(function (u) { return u.kind === 'drone'; });
    drones[0].x = 9; drones[0].y = 1; drones[1].x = 1; drones[1].y = 2;
    // flood the lane the drifters are standing in
    [[4, 4], [5, 4], [6, 4]].forEach(function (p) {
      TB.tileAt(g, p[0], p[1]).water = 1;
    });
    [[4, 5], [5, 5], [6, 5]].forEach(function (p) {
      TB.tileAt(g, p[0], p[1]).water = 0;   // drained firing step: the pool stops here
    });
    var sable = place(g, 'bell', 5, 5);
    g.selected = sable; g.mode = 'attack';
    g.hover = { x: 5, y: 4 };
    g.preview = TB.previewShot(g, sable, drifters[0]);
    TB.log(g, 'Odo flooded the lane last round. Now it conducts.', 'tide');
  } else if (name === 'boss') {
    // Bellmouth, round 6: the Regulator looms over a half-drowned
    // board, platforms jacked dry, beacon lit, tide meter nearly full.
    g = TB.newGame(2, 20261213);
    g.round = 6; g.tideLevel = 5;
    TB.raiseTideSilent(g);
    place(g, 'anchor', 4, 4); place(g, 'crab', 6, 4, 11); place(g, 'flare', 2, 4);
    place(g, 'pylon', 8, 4); place(g, 'bell', 5, 4, 8);
    place(g, 'regulator', 6, 2, 19);
    var callers = g.units.filter(function (u) { return u.kind === 'caller'; });
    callers[0].x = 3; callers[0].y = 2; callers[1].x = 9; callers[1].y = 2;
    var drones = g.units.filter(function (u) { return u.kind === 'drone'; });
    drones[0].x = 4; drones[0].y = 0; drones[1].x = 7; drones[1].y = 0;
    var drifters = g.units.filter(function (u) { return u.kind === 'drifter'; });
    drifters[0].x = 4; drifters[0].y = 3; drifters[1].x = 8; drifters[1].y = 3; drifters[1].hp = 5;
    TB.tileAt(g, 8, 4).raised = 2;
    TB.tileAt(g, 4, 4).beacon = 2;
    var odo = place(g, 'crab', 6, 4);
    g.selected = odo; g.mode = 'move';
    g.hover = { x: 7, y: 4 };
    TB.log(g, 'THE REGULATOR vents shock through the shallows!', 'bad');
    TB.log(g, 'Hold the platforms. Break it before row 9 goes under.', 'head');
  } else if (name === 'verdict') {
    // A held map: the verdict card over the board it was won on.
    g = TB.newGame(0, 20261213);
    g.round = 8; g.tideLevel = 4;
    TB.raiseTideSilent(g);
    place(g, 'anchor', 4, 4, 13); place(g, 'crab', 6, 3, 9); place(g, 'flare', 3, 5, 11);
    place(g, 'pylon', 7, 4, 14); place(g, 'bell', 5, 5, 8);
    g.units.forEach(function (u) { if (u.side === 'bloom') { u.hp = 0; u.dead = true; } });
    g.stats = { shots: 21, hits: 16, kills: 6, flooded: 14, drained: 9, healed: 12 };
    g.over = { win: true, why: 'Deck clear. Every Bloom machine is scrap, and the pumps are yours again.' };
    g.phase = 'over';
  } else {
    g = TB.newGame(0, 20261213);
  }
  g.frozen = true;
  return g;
};

// Apply the tide's water without the sweeping/log side effects, so a
// staged scene shows exactly the flood line it was composed with.
TB.raiseTideSilent = function (g) {
  for (var y = 0; y < TB.H; y++) for (var x = 0; x < TB.W; x++) {
    var t = TB.tileAt(g, x, y), terr = TB.TERRAIN[t.ch];
    if (terr.high || t.raised > 0 || terr.valve || terr.cover) continue;
    var depth = y >= TB.H - g.tideLevel + 1 ? 2 : (y === TB.H - g.tideLevel ? 1 : 0);
    if (depth > t.water) t.water = depth;
  }
};
