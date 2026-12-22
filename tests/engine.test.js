const test = require('node:test');
const assert = require('node:assert/strict');
const {
  beginAim,
  computeLaunchVelocity,
  createInitialState,
  getBiomeAtAltitude,
  predictTrajectory,
  releaseAim,
  stepGame,
  updateAim,
} = require('../.test-dist/engine');

const fixedRng = () => 0.45;

test('initial state spawns Pip grounded on start island with procedural sky generated ahead', () => {
  const state = createInitialState('sage', 0, 'playing', fixedRng);
  assert.equal(state.player.grounded, true);
  assert.equal(state.player.slingsLeft, 1);
  assert.ok(state.islands.length >= 6, 'should generate multiple sky islands upward');
  assert.ok(state.bells.length >= 1, 'should include welcoming wind-bell');
});

test('pull-back slingshot launches opposite drag vector and generates trajectory preview', () => {
  const state = createInitialState('sage', 0, 'playing', fixedRng);
  beginAim(state, 200, 500);
  updateAim(state, 160, 610); // pull down-left -> launch up-right

  const vel = computeLaunchVelocity(state);
  assert.ok(vel !== null);
  assert.ok(vel.x > 0, 'pulling left should launch right');
  assert.ok(vel.y < 0, 'pulling down should launch upward');

  const arc = predictTrajectory(state, 10, 0.05);
  assert.equal(arc.length, 10);
  assert.ok(arc[2].y < state.player.y, 'early trajectory should rise upward');

  const launched = releaseAim(state, fixedRng);
  assert.equal(launched, true);
  assert.equal(state.player.grounded, false);
  assert.equal(state.player.slingsLeft, 1, 'leaving ground keeps 1 mid-air sling ready');
});

test('grazing a Golden Wind-Bell mid-air refreshes sling charge and increments bell chain', () => {
  const state = createInitialState('sage', 0, 'playing', fixedRng);
  state.player.grounded = false;
  state.player.slingsLeft = 0;
  state.player.vy = 120;
  const bell = state.bells[0];
  state.player.x = bell.x;
  state.player.y = bell.y;

  const events = stepGame(state, 0.016, fixedRng);
  assert.ok(events.some((e) => e.type === 'bell_ring'));
  assert.equal(state.player.slingsLeft, 1, 'wind-bell should recharge mid-air sling');
  assert.equal(state.chain, 1);
  assert.ok(state.player.vy < 0, 'wind-bell should grant a gentle upward chime pop');
});

test('Starweaver cloak starts with a Wind-Shield that blocks a Storm Bramble hit', () => {
  const state = createInitialState('starweaver', 0, 'playing', fixedRng);
  assert.equal(state.player.hasShield, true);

  state.player.grounded = false;
  state.storms.push({
    id: 999,
    x: state.player.x,
    y: state.player.y,
    radius: 17,
    originX: state.player.x,
    range: 0,
    speed: 0,
    phase: 0,
    banished: false,
  });

  const events = stepGame(state, 0.016, fixedRng);
  assert.ok(events.some((e) => e.type === 'shield_break'));
  assert.equal(state.player.hasShield, false);
  assert.equal(state.phase, 'playing');
  assert.ok(state.player.vy < 0, 'shield save should bounce Pip safely upward');
});

test('altitude biomes progress smoothly from Sunlit Meadow to Aurora Spire', () => {
  assert.equal(getBiomeAtAltitude(0).name, 'Sunlit Meadow Skies');
  assert.equal(getBiomeAtAltitude(140).name, 'Apricot Dusk');
  assert.equal(getBiomeAtAltitude(300).name, 'Indigo Starfield');
  assert.equal(getBiomeAtAltitude(520).name, 'Aurora Spire');
});

test('falling below the cloud deck triggers gameover event cleanly', () => {
  const state = createInitialState('sage', 50, 'playing', fixedRng);
  state.player.grounded = false;
  state.player.y = state.cameraY + state.worldHeight + 80;

  const events = stepGame(state, 0.016, fixedRng);
  assert.equal(state.phase, 'gameover');
  assert.ok(events.some((e) => e.type === 'game_over'));
});
