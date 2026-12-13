// TIDEBREAK — movement and sight: Dijkstra over wading costs for the
// move overlay, and a grid line-of-sight walk that silt and crates block.
'use strict';
var TB = window.TB;

// Every tile `unit` can reach this turn, with its cheapest cost and the
// path back. Shallow water costs 2, so a flooded lane is a real detour.
TB.reachable = function (g, unit) {
  var budget = unit.move + (unit.swift > 0 ? 1 : 0);
  var best = {}, frontier = [{ x: unit.x, y: unit.y, cost: 0, from: null }];
  best[TB.key(unit.x, unit.y)] = frontier[0];
  while (frontier.length) {
    frontier.sort(function (a, b) { return a.cost - b.cost; });
    var cur = frontier.shift();
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < dirs.length; i++) {
      var nx = cur.x + dirs[i][0], ny = cur.y + dirs[i][1];
      if (!TB.passable(g, nx, ny, unit)) continue;
      var cost = cur.cost + TB.moveCost(g, nx, ny);
      if (cost > budget) continue;
      var k = TB.key(nx, ny);
      if (!best[k] || cost < best[k].cost) {
        var node = { x: nx, y: ny, cost: cost, from: cur };
        best[k] = node; frontier.push(node);
      }
    }
  }
  delete best[TB.key(unit.x, unit.y)];
  return best;
};

TB.pathTo = function (node) {
  var path = [];
  while (node) { path.unshift({ x: node.x, y: node.y }); node = node.from; }
  return path;
};

// Sight line between tile centres; silt banks and crates block it, high
// ground sees over silt. Returns true when the shot is clear.
TB.lineOfSight = function (g, ax, ay, bx, by) {
  var steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2;
  if (steps === 0) return true;
  var shooterHigh = TB.isHigh(g, ax, ay);
  for (var i = 1; i < steps; i++) {
    var x = Math.round(ax + (bx - ax) * i / steps);
    var y = Math.round(ay + (by - ay) * i / steps);
    if ((x === ax && y === ay) || (x === bx && y === by)) continue;
    var t = TB.tileAt(g, x, y);
    if (!t) continue;
    var terr = TB.TERRAIN[t.ch];
    if (terr.cover) return false;
    if (terr.blocksSight && !shooterHigh) return false;
  }
  return true;
};

// Tiles a weapon can reach from where the unit stands (range + sight).
TB.attackTiles = function (g, unit) {
  var range = unit.range + (TB.isHigh(g, unit.x, unit.y) && unit.range > 1 ? 1 : 0);
  var out = {};
  for (var y = 0; y < TB.H; y++) for (var x = 0; x < TB.W; x++) {
    var d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
    if (d === 0 || d > range) continue;
    if (unit.range > 1 && !TB.lineOfSight(g, unit.x, unit.y, x, y)) continue;
    out[TB.key(x, y)] = { x: x, y: y };
  }
  return out;
};

// Connected shallow water around a tile — the shock conductor.
TB.shallowPool = function (g, x, y) {
  var seen = {}, queue = [{ x: x, y: y }];
  var start = TB.tileAt(g, x, y);
  if (!start || start.water !== 1 || start.raised) return [];
  seen[TB.key(x, y)] = true;
  var pool = [];
  while (queue.length) {
    var cur = queue.shift();
    pool.push(cur);
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < dirs.length; i++) {
      var nx = cur.x + dirs[i][0], ny = cur.y + dirs[i][1], k = TB.key(nx, ny);
      var t = TB.tileAt(g, nx, ny);
      if (t && t.water === 1 && !t.raised && !seen[k]) {
        seen[k] = true; queue.push({ x: nx, y: ny });
      }
    }
  }
  return pool;
};
