// TIDEBREAK — the three maps of the flooding arcology. Each is a 12x9
// grid of terrain characters (see TB.TERRAIN) plus spawn lists, the tide
// schedule and the objective that ends the map.
'use strict';
var TB = window.TB;

TB.MISSIONS = [
  {
    id: 'pump-house', name: '1 · THE PUMP HOUSE',
    brief: 'The Bloom has nested in the pump house and the sea is coming up the stairs. Clear the deck before the tide takes it.',
    objective: 'Defeat every Bloom machine',
    tideStart: 3, tideEvery: 2,
    rows: [
      '....C....G..',
      '.G...SS...C.',
      '...C....V...',
      '..~~..C...G.',
      '.V.~~....~~.',
      '....~~CC....',
      '..C...~~..V.',
      '.....~~.....',
      '~~~~~~~~~~~~'
    ],
    squad: [[1, 7], [3, 7], [5, 7], [7, 7], [9, 7]],
    foes: [['drifter', 2, 2], ['drone', 10, 0], ['drifter', 6, 3],
           ['caller', 8, 2], ['drifter', 4, 1], ['drone', 1, 1]]
  },
  {
    id: 'causeway', name: '2 · THE CAUSEWAY',
    brief: 'A drowned causeway, gantries held by drones, and the extraction pads on the far shore. Run the lane or clear it — the tide will not wait.',
    objective: 'Extract 3 divers on the pads — or defeat every machine',
    tideStart: 2, tideEvery: 2, extractNeed: 3,
    rows: [
      'EE..C....CEE',
      '.G..SS..SSG.',
      '....C..C....',
      '~~..V..V..~~',
      '~~~~....~~~~',
      '.C..~~~~..C.',
      '....G..G....',
      '..~~....~~..',
      '~~~~~~~~~~~~'
    ],
    squad: [[3, 7], [5, 7], [6, 7], [4, 6], [7, 6]],
    foes: [['drone', 1, 1], ['drone', 10, 1], ['drifter', 5, 3],
           ['caller', 6, 2], ['drifter', 8, 4], ['drifter', 3, 4], ['drone', 6, 6]]
  },
  {
    id: 'bellmouth', name: '3 · BELLMOUTH',
    brief: 'The Regulator dredges the tide itself. You cannot outlast its flood — get in, break it, and hold the dry ground it leaves behind.',
    objective: 'Destroy THE REGULATOR',
    tideStart: 2, tideEvery: 1, boss: true,
    rows: [
      '....G..G....',
      '.C...SS...C.',
      '...V....V...',
      '.~~..CC..~~.',
      '~~~~....~~~~',
      '..C..~~..C..',
      '.G...~~...G.',
      '....C..C....',
      '~~~~~~~~~~~~'
    ],
    squad: [[2, 7], [4, 7], [6, 7], [8, 7], [5, 6]],
    foes: [['regulator', 6, 1], ['caller', 3, 2], ['caller', 9, 2],
           ['drone', 4, 0], ['drone', 7, 0], ['drifter', 5, 3], ['drifter', 8, 4]]
  }
];
