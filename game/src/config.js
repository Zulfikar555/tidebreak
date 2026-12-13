// TIDEBREAK — balance table: the five salvage classes, the Bloom's
// machines, terrain rules and the palette every other file paints with.
'use strict';
var TB = window.TB || (window.TB = {});

TB.W = 12;            // board columns
TB.H = 9;             // board rows
TB.TILE = 66;         // pixels per tile on the 1280x800 stage
TB.BOARD_X = 28;
TB.BOARD_Y = 92;

TB.PALETTE = {
  void: '#0b1418', panel: '#101e24', panelEdge: '#24404a',
  deck: '#2b3a3c', deckAlt: '#314244', deckLine: '#1c2a2c',
  shallow: '#1f5560', shallowHi: '#2e7d8c', deep: '#12333b', deepHi: '#1a4a57',
  silt: '#4a4234', gantry: '#5a4a33', crate: '#6e5636',
  rust: '#d9772e', rustDark: '#8c4a20', bone: '#e8e2d4', dim: '#9db3b5',
  signal: '#f2c14e', bloom: '#b0386b', bloomHi: '#e05a94',
  alert: '#e4473c', sonar: '#4fd6c8', move: '#57c7e3', good: '#7fd069'
};

// hp / move points / weapon range / damage. `shape` picks the silhouette
// the renderer draws; no two classes share one, even at thumbnail size.
TB.CLASSES = {
  anchor: { name: 'ANCHOR', role: 'tether & armour', shape: 'round',
    hp: 18, move: 3, range: 1, dmg: 5, weapon: 'harpoon maul',
    ability: 'SET ANCHOR', cd: 3,
    blurb: 'Plants a beacon: allies beside it take -1 damage and cannot be drifted or shoved.' },
  crab: { name: 'CRAB', role: 'slam & shove', shape: 'wide',
    hp: 15, move: 4, range: 1, dmg: 6, weapon: 'pincer shear',
    ability: 'SLAG SLAM', cd: 2,
    blurb: 'Slams an adjacent foe: 4 damage, shoved one tile, and its tile floods.' },
  flare: { name: 'FLARE', role: 'mark the lane', shape: 'tall',
    hp: 11, move: 4, range: 5, dmg: 4, weapon: 'signal lance',
    ability: 'MARK LINE', cd: 2,
    blurb: 'Paints a firing lane: foes standing in it take +2 damage and lose cover.' },
  pylon: { name: 'PYLON', role: 'raise the floor', shape: 'triangle',
    hp: 14, move: 3, range: 3, dmg: 3, weapon: 'rivet driver',
    ability: 'SCREW JACK', cd: 2,
    blurb: 'Jacks a tile into a dry platform for 3 rounds: +1 range, tide cannot take it.' },
  bell: { name: 'BELL', role: 'sonar & shock', shape: 'bell',
    hp: 11, move: 4, range: 3, dmg: 2, weapon: 'shock prod',
    ability: 'SONAR PING', cd: 3,
    blurb: 'Heals allies in radius 2 for 4 and grants +1 move. Her prod conducts through shallow water.' }
};
TB.SQUAD_ORDER = ['anchor', 'crab', 'flare', 'pylon', 'bell'];
TB.CREW_NAMES = { anchor: 'Mara', crab: 'Odo', flare: 'Iris', pylon: 'Juno', bell: 'Sable' };

TB.ENEMIES = {
  drifter: { name: 'DRIFTER', shape: 'hunched', hp: 9, move: 4, range: 1, dmg: 4,
    weapon: 'rust hooks', blurb: 'Melee swarm. Paths to the nearest diver, ignores cover.' },
  drone: { name: 'DROWNED DRONE', shape: 'rotor', hp: 8, move: 3, range: 4, dmg: 3,
    weapon: 'nail spitter', blurb: 'Holds high ground, shoots the weakest diver, retreats from a flood.' },
  caller: { name: 'TIDE-CALLER', shape: 'wheel', hp: 10, move: 3, range: 3, dmg: 2,
    weapon: 'valve wrench', blurb: 'Cranks the water up under your densest cluster. Kill it first.' },
  regulator: { name: 'THE REGULATOR', shape: 'regulator', hp: 30, move: 2, range: 1, dmg: 7,
    weapon: 'dredge arm', blurb: 'The dredger that runs the tide. Floods two tiles and vents shock through the wet.' }
};

// Terrain legend for the map strings in maps.js.
TB.TERRAIN = {
  '.': { name: 'dry deck', cost: 1 },
  '~': { name: 'shallow water', cost: 2, water: 1 },
  '#': { name: 'deep water', cost: 99, water: 2 },
  'C': { name: 'cargo crate', cost: 99, cover: true, blocksSight: true },
  'S': { name: 'silt bank', cost: 2, blocksSight: true },
  'G': { name: 'rusted gantry', cost: 1, high: true },
  'V': { name: 'valve wheel', cost: 99, valve: true },
  'E': { name: 'extraction pad', cost: 1, extract: true }
};
