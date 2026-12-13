// TIDEBREAK — the screens around the fight: the title with its three
// mission cards and how-to-play, and the verdict when a map ends.
'use strict';
var TB = window.TB;

TB.drawTitle = function (ctx, g, unlocked) {
  var P = TB.PALETTE;
  ctx.fillStyle = P.void; ctx.fillRect(0, 0, 1280, 800);
  var grad = ctx.createRadialGradient(640, 300, 60, 640, 420, 760);
  grad.addColorStop(0, '#1a3d47'); grad.addColorStop(1, P.void);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  // rising water at the foot of the screen
  ctx.fillStyle = 'rgba(31,85,96,0.85)';
  ctx.beginPath(); ctx.moveTo(0, 800);
  for (var px = 0; px <= 1280; px += 16) {
    ctx.lineTo(px, 716 + Math.sin(px * 0.012 + 1.7) * 12);
  }
  ctx.lineTo(1280, 800); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.shallowHi; ctx.lineWidth = 3;
  ctx.beginPath();
  for (var qx = 0; qx <= 1280; qx += 16) {
    var qy = 716 + Math.sin(qx * 0.012 + 1.7) * 12;
    if (qx === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
  }
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = P.rust; ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillText('TIDEBREAK', 640, 150);
  ctx.fillStyle = P.bone; ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText('A salvage crew. A flooding arcology. The tide is the clock — and the weapon.', 640, 190);
  ctx.fillStyle = P.dim; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Turn-based tactics on a 12×9 grid: move, act, crank valves to flood or drain, ' +
    'shock the shallows,', 640, 222);
  ctx.fillText('and finish the map before the water takes the floor. Three maps, one campaign.', 640, 244);
  ctx.textAlign = 'left';

  TB.MISSIONS.forEach(function (m, i) {
    var x = 90 + i * 380, y = 292, w = 340, h = 252;
    var open = i <= unlocked;
    TB.panel(ctx, x, y, w, h);
    if (open) { ctx.strokeStyle = P.rust; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, w, h); }
    ctx.fillStyle = open ? P.bone : P.dim;
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillText(m.name, x + 20, y + 42);
    ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = open ? P.bone : P.dim;
    TB.wrapText(ctx, m.brief, x + 20, y + 76, w - 40, 20, 5);
    ctx.fillStyle = P.sonar; ctx.font = 'bold 13px system-ui, sans-serif';
    TB.wrapText(ctx, 'Objective: ' + m.objective, x + 20, y + 190, w - 40, 18, 2);
    TB.button(ctx, g, x + 20, y + h - 52, w - 40, 40, 'mission-' + i,
      open ? 'DIVE IN' : 'LOCKED — HOLD THE MAP BEFORE', { disabled: !open });
  });

  ctx.fillStyle = P.bone; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Mara anchors · Odo slams and floods · Iris marks the lane · Juno raises the floor · Sable shocks the shallows',
    640, 600);
  ctx.fillStyle = P.dim; ctx.font = '13.5px system-ui, sans-serif';
  ctx.fillText('Click a diver, click blue to move, ATTACK then a red foe — the preview names every modifier before you commit. ' +
    'Keyboard: 1–5 select, A attack, Q ability, W wait, Enter end turn.',
    640, 628);
  ctx.textAlign = 'left';
};

TB.drawVerdict = function (ctx, g) {
  var P = TB.PALETTE, win = g.over.win;
  ctx.fillStyle = 'rgba(11,20,24,0.78)'; ctx.fillRect(0, 0, 1280, 800);
  var x = 340, y = 178, w = 600, h = 444;
  TB.panel(ctx, x, y, w, h);
  ctx.strokeStyle = win ? P.sonar : P.alert; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = win ? P.sonar : P.alert;
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText(win ? 'MAP HELD' : 'MAP LOST', 640, y + 84);
  ctx.fillStyle = P.bone; ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  TB.wrapText(ctx, g.over.why, x + 90, y + 126, w - 180, 24, 2);
  var rows = [
    ['Rounds held', g.round],
    ['Machines scrapped', g.stats.kills],
    ['Shots hit', g.stats.hits + ' / ' + g.stats.shots],
    ['Tiles flooded by you', g.stats.flooded],
    ['Tiles drained by you', g.stats.drained],
    ['HP patched by sonar', g.stats.healed],
    ['Divers standing', TB.living(g, 'crew').length + ' / 5']
  ];
  rows.forEach(function (r, i) {
    var ry = y + 192 + i * 25;
    ctx.fillStyle = P.dim; ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(r[0], x + 90, ry);
    ctx.fillStyle = P.bone; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'right'; ctx.fillText(r[1] + '', x + w - 90, ry);
    ctx.textAlign = 'left';
  });
  var next = g.missionIndex + 1;
  if (win && next < TB.MISSIONS.length) {
    TB.button(ctx, g, x + 60, y + h - 62, 220, 44, 'mission-' + next, 'NEXT MAP →', { font: 15 });
  } else if (win) {
    ctx.fillStyle = P.signal; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE ARCOLOGY IS YOURS — CAMPAIGN COMPLETE', 640, y + h - 36);
    ctx.textAlign = 'left';
  }
  TB.button(ctx, g, x + w - 280, y + h - 62, 220, 44, 'to-title', 'MISSION SELECT', { font: 15 });
};
