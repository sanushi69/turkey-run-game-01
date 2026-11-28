// Turkey Run — tuning constants and stage definitions. One job: the numbers
// that shape the game, so balance can be tuned without touching the logic.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452; // y of the ground line the turkey runs on
export const TURKEY_X = 180; // fixed screen x of the turkey
export const GRAVITY = 0.62;
export const JUMP_VELOCITY = -14.2;
export const SLIDE_TIME = 26; // frames a slide lasts
export const HIDE_TIME = 150; // frames hidden inside a haystack
export const GOAL_DISTANCE = 1200; // metres to the forest: reaching it escapes
export const START_LIVES = 3;

// The escape route: three stages that grow harder, farmyard to kitchen.
export const STAGES = [
  {
    name: '1 · THE FARMYARD',
    sky: ['#f7b267', '#f4845f'],
    ground: '#8a5a2b',
    grass: '#7fb069',
    length: 400, // metres long
    baseSpeed: 4.3,
    spawnEvery: [150, 240], // px between hazards, [min, max]
    obstacles: ['fence', 'bale', 'puddle', 'pumpkin'],
    pickups: ['corn', 'corn', 'pie'],
  },
  {
    name: '2 · THE CORNFIELD',
    sky: ['#e76f51', '#b56576'],
    ground: '#6b4423',
    grass: '#a3b86b',
    length: 400,
    baseSpeed: 5.1,
    spawnEvery: [125, 210],
    obstacles: ['fence', 'bale', 'puddle', 'pumpkin', 'knife'],
    pickups: ['corn', 'pie', 'pie', 'feather'],
  },
  {
    name: '3 · THE KITCHEN',
    sky: ['#6d597a', '#355070'],
    ground: '#4a3728',
    grass: '#5d5a73',
    length: 400,
    baseSpeed: 5.9,
    spawnEvery: [105, 185],
    obstacles: ['fence', 'oven', 'knife', 'knife', 'pumpkin', 'bale'],
    pickups: ['pie', 'feather', 'corn'],
  },
];

export const SCORES = { corn: 10, pie: 25, feather: 50, stageBonus: 100, escapeBonus: 250 };

// Farmer chase tuning: gap is pixels behind the turkey. 0 means caught.
// The gap is capped low on purpose: Jedediah should be VISIBLE at the left
// edge most of the run, looming, not somewhere off-screen.
export const FARMER = {
  startGap: 200,
  catchGap: 0,
  maxGap: 260,
  stumbleCost: 95, // gap lost when the turkey trips or burns
  mudCostPerFrame: 0.55,
  regainPerFrame: 0.5, // gap regained while running at full speed
  cornerGap: 110, // below this the farmer is visibly right behind you
  searchRegain: 170, // gap regained while the farmer searches a haystack
};
