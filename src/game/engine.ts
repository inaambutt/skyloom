import { BIOMES, CLOAKS, PHYSICS, WORLD_HEIGHT, WORLD_WIDTH } from './config';
import {
  CloakId,
  GameEvent,
  GameState,
  Island,
  SkyBiome,
  Vec2,
} from './types';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function dist(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x2 - x1, y2 - y1);
}

function randRange(min: number, max: number, rng: () => number = Math.random): number {
  return min + rng() * (max - min);
}

export function getBiomeAtAltitude(altitude: number): SkyBiome {
  let idx = 0;
  for (let i = 0; i < BIOMES.length; i++) {
    if (altitude >= BIOMES[i].minAltitude) {
      idx = i;
    }
  }
  const current = BIOMES[idx];
  const next = BIOMES[Math.min(idx + 1, BIOMES.length - 1)];
  if (current === next) {
    return current;
  }

  const span = Math.max(1, next.minAltitude - current.minAltitude);
  const rawT = clamp((altitude - current.minAltitude) / span, 0, 1);
  // Hold biome look cleanly for the first 60%, then blend smoothly into the next altitude band
  const t = clamp((rawT - 0.6) / 0.4, 0, 1);

  return {
    name: t < 0.5 ? current.name : next.name,
    minAltitude: current.minAltitude,
    skyTop: [
      Math.round(lerp(current.skyTop[0], next.skyTop[0], t)),
      Math.round(lerp(current.skyTop[1], next.skyTop[1], t)),
      Math.round(lerp(current.skyTop[2], next.skyTop[2], t)),
    ],
    skyBottom: [
      Math.round(lerp(current.skyBottom[0], next.skyBottom[0], t)),
      Math.round(lerp(current.skyBottom[1], next.skyBottom[1], t)),
      Math.round(lerp(current.skyBottom[2], next.skyBottom[2], t)),
    ],
    cloudTint: t < 0.5 ? current.cloudTint : next.cloudTint,
    starOpacity: lerp(current.starOpacity, next.starOpacity, t),
    auroraOpacity: lerp(current.auroraOpacity, next.auroraOpacity, t),
    accentColor: t < 0.5 ? current.accentColor : next.accentColor,
  };
}

export function computeLaunchVelocity(state: GameState): Vec2 | null {
  if (!state.aim.active) return null;
  const dx = state.aim.startX - state.aim.currentX;
  const dy = state.aim.startY - state.aim.currentY;
  const pullDist = Math.hypot(dx, dy);

  if (pullDist < PHYSICS.minDragDistance) return null;

  const cloak = CLOAKS[state.cloakId];
  const norm = clamp(
    (pullDist - PHYSICS.minDragDistance) / (PHYSICS.maxDragDistance - PHYSICS.minDragDistance),
    0,
    1
  );
  const speed =
    lerp(PHYSICS.minLaunchSpeed, PHYSICS.maxLaunchSpeed, Math.pow(norm, 0.85)) *
    cloak.launchPowerMult;

  const ux = dx / pullDist;
  const uy = dy / pullDist;

  return {
    x: ux * speed,
    y: uy * speed,
  };
}

export function predictTrajectory(state: GameState, steps = 14, stepDt = 0.048): Vec2[] {
  const launch = computeLaunchVelocity(state);
  if (!launch) return [];

  const pts: Vec2[] = [];
  let x = state.player.x;
  let y = state.player.y;
  let vx = launch.x;
  let vy = launch.y;

  for (let i = 0; i < steps; i++) {
    vy = Math.min(PHYSICS.maxFallSpeed, vy + PHYSICS.gravity * stepDt);
    x += vx * stepDt;
    y += vy * stepDt;

    const margin = state.player.radius + 6;
    if (x < margin) {
      x = margin;
      vx = Math.abs(vx) * PHYSICS.wallBounceDamping;
    } else if (x > state.worldWidth - margin) {
      x = state.worldWidth - margin;
      vx = -Math.abs(vx) * PHYSICS.wallBounceDamping;
    }

    pts.push({ x, y });
  }
  return pts;
}

function makeFlowers(width: number, rng: () => number): Array<{ offsetX: number; color: string }> {
  const colors = ['#ffe184', '#ffbfa8', '#ffffff', '#e4b8ff'];
  const count = Math.max(2, Math.floor(width / 34));
  const out: Array<{ offsetX: number; color: string }> = [];
  for (let i = 0; i < count; i++) {
    out.push({
      offsetX: randRange(-width * 0.36, width * 0.36, rng),
      color: colors[Math.floor(rng() * colors.length)],
    });
  }
  return out;
}

function spawnParticles(
  state: GameState,
  x: number,
  y: number,
  color: string,
  count: number,
  speed = 130,
  rng: () => number = Math.random
): void {
  for (let i = 0; i < count; i++) {
    const angle = randRange(0, Math.PI * 2, rng);
    const sp = randRange(speed * 0.3, speed, rng);
    state.particles.push({
      id: state.nextEntityId++,
      x,
      y,
      vx: Math.cos(angle) * sp,
      vy: Math.sin(angle) * sp - randRange(10, 45, rng),
      size: randRange(2.4, 5.4, rng),
      color,
      life: 1,
      maxLife: randRange(0.38, 0.72, rng),
    });
  }
  if (state.particles.length > 90) {
    state.particles.splice(0, state.particles.length - 90);
  }
}

function addCallout(state: GameState, x: number, y: number, text: string, color: string): void {
  state.callouts.push({
    id: state.nextEntityId++,
    x: clamp(x, 66, state.worldWidth - 66),
    y,
    text,
    color,
    life: 1,
  });
}

function generateChunkUpTo(state: GameState, targetY: number, rng: () => number = Math.random): void {
  const w = state.worldWidth;

  while (state.generatedUpToY > targetY) {
    const altitudeAtBand = Math.max(0, Math.round((560 - state.generatedUpToY) / PHYSICS.pixelsPerMeter));
    const difficulty = clamp(altitudeAtBand / 420, 0, 1);

    const stepY = randRange(128, 158 + difficulty * 18, rng);
    const bandY = state.generatedUpToY - stepY;

    // Decide primary foothold for this altitude band
    const roll = rng();
    let kind: Island['kind'] = 'moss';
    if (roll < 0.24) {
      kind = 'cloud';
    } else if (roll < 0.24 + 0.14 + difficulty * 0.22) {
      kind = 'drifting';
    }

    const width =
      kind === 'cloud'
        ? randRange(86, 108, rng)
        : randRange(96 - difficulty * 18, 132 - difficulty * 22, rng);

    const margin = width / 2 + 24;
    const x = randRange(margin, w - margin, rng);

    const island: Island = {
      id: state.nextEntityId++,
      x,
      y: bandY,
      width,
      height: kind === 'cloud' ? 26 : 24,
      kind,
      vx: kind === 'drifting' ? (rng() < 0.5 ? -1 : 1) * randRange(36, 62 + difficulty * 26, rng) : 0,
      originX: x,
      driftRange: kind === 'drifting' ? randRange(42, 74, rng) : 0,
      bounceSquash: 0,
      flowers: kind === 'moss' ? makeFlowers(width, rng) : [],
    };
    state.islands.push(island);

    // Place a Golden Wind-Bell in mid-air offset from the island for exhilarating mid-air sling chains!
    if (rng() < 0.72) {
      const bellX = x < w * 0.5 ? randRange(w * 0.52, w - 44, rng) : randRange(44, w * 0.48, rng);
      const bellY = bandY + randRange(-38, 42, rng);
      state.bells.push({
        id: state.nextEntityId++,
        x: bellX,
        y: bellY,
        radius: 19,
        cooldown: 0,
        ringAnim: 0,
        phase: randRange(0, Math.PI * 2, rng),
      });
    }

    // Place a graceful arc of 3 Starlight Motes guiding the player upward
    if (rng() < 0.68) {
      const groupId = state.nextEntityId++;
      const arcCenterX = clamp(x + randRange(-75, 75, rng), 52, w - 52);
      const arcBaseY = bandY - randRange(42, 62, rng);
      for (let m = -1; m <= 1; m++) {
        state.motes.push({
          id: state.nextEntityId++,
          x: clamp(arcCenterX + m * 28, 28, w - 28),
          y: arcBaseY + Math.abs(m) * 14,
          collected: false,
          groupId,
          phase: randRange(0, Math.PI * 2, rng),
        });
      }
    }

    // Occasional Updraft Breeze Gate
    if (altitudeAtBand >= 30 && rng() < 0.16) {
      state.gates.push({
        id: state.nextEntityId++,
        x: randRange(72, w - 72, rng),
        y: bandY - 58,
        width: 72,
        used: false,
        phase: randRange(0, Math.PI * 2, rng),
      });
    }

    // Drifting Storm Brambles above 70m (fairly telegraphed & smashable while boosted!)
    if (altitudeAtBand >= 70 && rng() < 0.22 + difficulty * 0.26) {
      const stormX = x < w * 0.5 ? randRange(w * 0.55, w - 48, rng) : randRange(48, w * 0.45, rng);
      state.storms.push({
        id: state.nextEntityId++,
        x: stormX,
        y: bandY - randRange(50, 74, rng),
        radius: 17,
        originX: stormX,
        range: randRange(34, 68, rng),
        speed: randRange(1.1, 1.9 + difficulty * 0.7, rng),
        phase: randRange(0, Math.PI * 2, rng),
        banished: false,
      });
    }

    state.generatedUpToY = bandY;
  }
}

export function createInitialState(
  cloakId: CloakId = 'sage',
  bestAltitude = 0,
  phase: GameState['phase'] = 'title',
  rng: () => number = Math.random
): GameState {
  const cloak = CLOAKS[cloakId];
  const startIslandY = 560;

  const startIsland: Island = {
    id: 1,
    x: WORLD_WIDTH / 2,
    y: startIslandY,
    width: 170,
    height: 28,
    kind: 'moss',
    vx: 0,
    originX: WORLD_WIDTH / 2,
    driftRange: 0,
    bounceSquash: 0,
    flowers: makeFlowers(160, rng),
  };

  // First welcoming bell right above & slightly right to teach mid-air chaining immediately!
  const firstBell = {
    id: 2,
    x: WORLD_WIDTH * 0.66,
    y: startIslandY - 122,
    radius: 20,
    cooldown: 0,
    ringAnim: 0,
    phase: 0,
  };

  const state: GameState = {
    phase,
    time: 0,
    worldWidth: WORLD_WIDTH,
    worldHeight: WORLD_HEIGHT,
    cameraY: 0,
    highestY: startIslandY - 22,
    altitude: 0,
    bestAltitudeAtStart: bestAltitude,
    passedRecordThisRun: false,
    runMotes: 0,
    chain: 0,
    maxChain: 0,
    bellsRung: 0,
    cloakId,
    nextEntityId: 10,
    generatedUpToY: startIslandY - 26,
    player: {
      x: WORLD_WIDTH / 2,
      y: startIslandY - 18,
      vx: 0,
      vy: 0,
      radius: 15,
      grounded: true,
      groundedIslandId: startIsland.id,
      slingsLeft: 1,
      maxSlings: 1,
      hasShield: cloak.startsWithShield,
      boostTimer: 0,
      invulnTimer: 0,
      facing: 1,
      squashX: 1,
      squashY: 1,
      wingPhase: 0,
      trail: [],
    },
    aim: {
      active: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
    },
    islands: [startIsland],
    bells: [firstBell],
    gates: [],
    storms: [],
    motes: [
      { id: 3, x: WORLD_WIDTH * 0.56, y: startIslandY - 76, collected: false, groupId: 9, phase: 0.2 },
      { id: 4, x: WORLD_WIDTH * 0.61, y: startIslandY - 98, collected: false, groupId: 9, phase: 0.9 },
      { id: 5, x: WORLD_WIDTH * 0.64, y: startIslandY - 146, collected: false, groupId: 9, phase: 1.6 },
    ],
    particles: [],
    callouts: [],
    events: [],
  };

  generateChunkUpTo(state, -WORLD_HEIGHT * 1.4, rng);
  return state;
}

export function beginAim(state: GameState, screenX: number, screenY: number): void {
  if (state.phase !== 'playing') return;
  if (!state.player.grounded && state.player.slingsLeft <= 0) return;

  state.aim.active = true;
  state.aim.startX = screenX;
  state.aim.startY = screenY;
  state.aim.currentX = screenX;
  state.aim.currentY = screenY;
}

export function updateAim(state: GameState, screenX: number, screenY: number): void {
  if (!state.aim.active) return;
  state.aim.currentX = screenX;
  state.aim.currentY = screenY;
}

export function releaseAim(state: GameState, rng: () => number = Math.random): boolean {
  if (!state.aim.active) return false;
  const launch = computeLaunchVelocity(state);
  state.aim.active = false;

  if (!launch) return false;
  if (!state.player.grounded && state.player.slingsLeft <= 0) return false;

  const wasGrounded = state.player.grounded;
  state.player.grounded = false;
  state.player.groundedIslandId = null;
  state.player.vx = launch.x;
  state.player.vy = launch.y;
  state.player.facing = launch.x >= 0 ? 1 : -1;
  state.player.squashX = 0.78;
  state.player.squashY = 1.28;

  if (!wasGrounded) {
    state.player.slingsLeft = Math.max(0, state.player.slingsLeft - 1);
  } else {
    // Leaving ground still leaves 1 crisp mid-air sling ready!
    state.player.slingsLeft = state.player.maxSlings;
  }

  const cloak = CLOAKS[state.cloakId];
  spawnParticles(state, state.player.x, state.player.y + 8, cloak.trailColor, 10, 110, rng);
  state.events.push({ type: 'launch' });
  return true;
}

export function stepGame(
  state: GameState,
  rawDt: number,
  rng: () => number = Math.random
): GameEvent[] {
  state.events = [];
  const clampedDt = clamp(rawDt, 0.001, 0.05);
  state.time += clampedDt;

  // Keep title screen breathing gently
  if (state.phase === 'title') {
    state.player.wingPhase += clampedDt * 3.8;
    state.bells.forEach((b) => { b.phase += clampedDt * 2.5; });
    state.motes.forEach((m) => { m.phase += clampedDt * 3.0; });
    return state.events;
  }

  if (state.phase !== 'playing') {
    return state.events;
  }

  const cloak = CLOAKS[state.cloakId];
  const canSlowMo = state.aim.active && !state.player.grounded && state.player.slingsLeft > 0;
  const dt = canSlowMo ? clampedDt * cloak.slowMoScale : clampedDt;

  const p = state.player;
  p.wingPhase += clampedDt * (p.grounded ? 3.2 : 11.5);
  p.squashX = lerp(p.squashX, 1, Math.min(1, clampedDt * 10));
  p.squashY = lerp(p.squashY, 1, Math.min(1, clampedDt * 10));
  p.boostTimer = Math.max(0, p.boostTimer - dt);
  p.invulnTimer = Math.max(0, p.invulnTimer - clampedDt);

  // Move drifting islands & decay cloud squash
  for (const isl of state.islands) {
    if (isl.bounceSquash > 0) {
      isl.bounceSquash = Math.max(0, isl.bounceSquash - clampedDt * 4.5);
    }
    if (isl.kind === 'drifting') {
      const prevX = isl.x;
      isl.x += isl.vx * dt;
      const minX = Math.max(isl.width / 2 + 16, isl.originX - isl.driftRange);
      const maxX = Math.min(state.worldWidth - isl.width / 2 - 16, isl.originX + isl.driftRange);
      if (isl.x <= minX) {
        isl.x = minX;
        isl.vx = Math.abs(isl.vx);
      } else if (isl.x >= maxX) {
        isl.x = maxX;
        isl.vx = -Math.abs(isl.vx);
      }
      if (p.grounded && p.groundedIslandId === isl.id) {
        p.x += isl.x - prevX;
      }
    }
  }

  // Update player kinematics when airborne
  if (!p.grounded) {
    const prevY = p.y;
    p.vy = Math.min(PHYSICS.maxFallSpeed, p.vy + PHYSICS.gravity * dt);
    p.vx *= Math.pow(PHYSICS.airDrag, dt * 60);
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (Math.abs(p.vx) > 20) {
      p.facing = p.vx >= 0 ? 1 : -1;
    }

    // Soft wind-wall rebounds on left & right screen edges
    const margin = p.radius + 6;
    if (p.x < margin) {
      p.x = margin;
      p.vx = Math.abs(p.vx) * PHYSICS.wallBounceDamping;
      p.squashX = 0.82;
      p.squashY = 1.18;
      spawnParticles(state, p.x - 6, p.y, '#e8f7ff', 6, 85, rng);
    } else if (p.x > state.worldWidth - margin) {
      p.x = state.worldWidth - margin;
      p.vx = -Math.abs(p.vx) * PHYSICS.wallBounceDamping;
      p.squashX = 0.82;
      p.squashY = 1.18;
      spawnParticles(state, p.x + 6, p.y, '#e8f7ff', 6, 85, rng);
    }

    // One-way landing on islands when descending
    if (p.vy > 0) {
      for (const isl of state.islands) {
        const topY = isl.y - isl.height / 2;
        const wasAbove = prevY + p.radius <= topY + 12;
        const nowAtOrBelow = p.y + p.radius >= topY;
        const withinX = Math.abs(p.x - isl.x) <= isl.width / 2 + p.radius * 0.55;

        if (wasAbove && nowAtOrBelow && withinX) {
          if (isl.kind === 'cloud') {
            p.y = topY - p.radius;
            p.vy = -PHYSICS.cloudBounceSpeed;
            p.slingsLeft = p.maxSlings;
            p.squashX = 1.32;
            p.squashY = 0.72;
            isl.bounceSquash = 1;
            spawnParticles(state, p.x, topY, '#ffffff', 12, 130, rng);
            addCallout(state, p.x, topY - 22, 'Cloud Bounce!', '#ffffff');
            state.events.push({ type: 'cloud_bounce' });
          } else {
            p.y = topY - p.radius;
            p.vx = 0;
            p.vy = 0;
            p.grounded = true;
            p.groundedIslandId = isl.id;
            p.slingsLeft = p.maxSlings;
            p.squashX = 1.24;
            p.squashY = 0.78;
            state.chain = 0;
            spawnParticles(state, p.x, topY, '#e9f2c9', 8, 85, rng);
            state.events.push({ type: 'land' });
          }
          break;
        }
      }
    }

    // Record golden glider ribbon trail
    const last = p.trail[p.trail.length - 1];
    if (!last || dist(last.x, last.y, p.x, p.y) > 9) {
      p.trail.push({ x: p.x, y: p.y, age: 0 });
      if (p.trail.length > 22) p.trail.shift();
    }
  }

  // Decay trail points
  for (let i = p.trail.length - 1; i >= 0; i--) {
    p.trail[i].age += clampedDt;
    if (p.trail[i].age > 0.42) p.trail.splice(i, 1);
  }

  // Wind-Bells: graze mid-air to ring, chain combo, and refresh mid-air sling!
  const magnet = cloak.magnetBonus;
  for (const bell of state.bells) {
    bell.phase += dt * 3.0;
    bell.cooldown = Math.max(0, bell.cooldown - dt);
    bell.ringAnim = Math.max(0, bell.ringAnim - clampedDt * 2.4);

    if (bell.cooldown <= 0 && dist(p.x, p.y, bell.x, bell.y) <= p.radius + bell.radius + 10 + magnet * 0.65) {
      bell.cooldown = 1.15;
      bell.ringAnim = 1;
      p.slingsLeft = p.maxSlings;
      p.vy = Math.min(p.vy, -240); // Gentle uplifting chime pop!
      p.squashX = 1.18;
      p.squashY = 0.86;
      state.chain += 1;
      state.bellsRung += 1;
      state.maxChain = Math.max(state.maxChain, state.chain);
      const bonus = state.chain >= 3 ? state.chain : 1;
      state.runMotes += bonus;

      spawnParticles(state, bell.x, bell.y, '#ffe07d', 14, 155, rng);
      const label = state.chain >= 2 ? `Bell Chain ×${state.chain}!` : 'Sling Refreshed!';
      addCallout(state, bell.x, bell.y - 24, label, '#ffe794');
      state.events.push({ type: 'bell_ring', value: state.chain });
    }
  }

  // Breeze Gates: luminous updraft slipstream!
  for (const gate of state.gates) {
    gate.phase += dt * 4.0;
    if (
      !gate.used &&
      Math.abs(p.x - gate.x) <= gate.width * 0.56 &&
      Math.abs(p.y - gate.y) <= 24
    ) {
      gate.used = true;
      p.grounded = false;
      p.groundedIslandId = null;
      p.vy = -PHYSICS.gateBoostSpeed;
      p.vx *= 0.45;
      p.boostTimer = 1.25;
      p.slingsLeft = p.maxSlings;
      p.squashX = 0.72;
      p.squashY = 1.38;
      state.runMotes += 5;
      spawnParticles(state, gate.x, gate.y, '#9ef7e8', 18, 190, rng);
      addCallout(state, gate.x, gate.y - 24, 'Updraft Surge! +5', '#a6fff0');
      state.events.push({ type: 'gate_boost' });
    }
  }

  // Starlight Motes & Arc Ribbon Bonus
  for (const mote of state.motes) {
    mote.phase += dt * 3.4;
    if (mote.collected) continue;

    const d = dist(p.x, p.y, mote.x, mote.y);
    if (d <= p.radius + 16 + magnet) {
      mote.collected = true;
      state.runMotes += 1;
      spawnParticles(state, mote.x, mote.y, '#fff0a8', 6, 85, rng);
      state.events.push({ type: 'mote_collect' });

      // Check if full arc group was collected
      const remainingInGroup = state.motes.some((m) => m.groupId === mote.groupId && !m.collected);
      if (!remainingInGroup) {
        state.runMotes += 5;
        addCallout(state, mote.x, mote.y - 18, 'Arc Ribbon +5!', '#fff2b0');
        state.events.push({ type: 'ribbon_bonus', value: 5 });
      }
    }
  }

  // Storm Brambles
  for (const storm of state.storms) {
    if (storm.banished) continue;
    storm.phase += dt * storm.speed;
    storm.x = storm.originX + Math.sin(storm.phase) * storm.range;

    if (dist(p.x, p.y, storm.x, storm.y) <= p.radius + storm.radius - 2) {
      if (p.boostTimer > 0) {
        // Smash straight through during Updraft Surge!
        storm.banished = true;
        state.runMotes += 4;
        spawnParticles(state, storm.x, storm.y, '#c7b8ff', 16, 170, rng);
        addCallout(state, storm.x, storm.y - 20, 'Storm Cleared +4!', '#e0d6ff');
      } else if (p.hasShield) {
        storm.banished = true;
        p.hasShield = false;
        p.invulnTimer = 1.2;
        p.vy = -340;
        p.slingsLeft = p.maxSlings;
        spawnParticles(state, p.x, p.y, '#9eeeff', 16, 160, rng);
        addCallout(state, p.x, p.y - 24, 'Wind-Shield Saved!', '#bdf3ff');
        state.events.push({ type: 'shield_break' });
      } else if (p.invulnTimer <= 0) {
        // Gentle knockback & disorient rather than instant harsh death — still recoverable with skill!
        storm.banished = true;
        p.invulnTimer = 1.0;
        p.vx = (p.x >= storm.x ? 1 : -1) * 210;
        p.vy = 180;
        state.chain = 0;
        spawnParticles(state, storm.x, storm.y, '#8c8fb8', 14, 140, rng);
        addCallout(state, p.x, p.y - 22, 'Gust Knockback!', '#ffb8b8');
        state.events.push({ type: 'shield_break' });
      }
    }
  }

  // Track altitude & personal record celebration
  if (p.y < state.highestY) {
    state.highestY = p.y;
    const newAlt = Math.max(0, Math.floor((542 - state.highestY) / PHYSICS.pixelsPerMeter));
    if (newAlt > state.altitude) {
      state.altitude = newAlt;
      if (
        state.bestAltitudeAtStart > 15 &&
        !state.passedRecordThisRun &&
        state.altitude > state.bestAltitudeAtStart
      ) {
        state.passedRecordThisRun = true;
        addCallout(state, state.worldWidth / 2, p.y - 42, '★ New Altitude Record!', '#ffe894');
        state.events.push({ type: 'new_record', value: state.altitude });
      }
    }
  }

  // Smooth upward-following camera (keeps Pip around lower-middle so you always see what's above!)
  const desiredCameraY = p.y - state.worldHeight * 0.58;
  if (desiredCameraY < state.cameraY) {
    state.cameraY = lerp(state.cameraY, desiredCameraY, Math.min(1, clampedDt * 6.5));
  } else {
    // Allow subtle downward peek if Pip drops slightly without losing tension
    const softDown = Math.min(desiredCameraY, state.highestY - state.worldHeight * 0.25);
    if (softDown > state.cameraY) {
      state.cameraY = lerp(state.cameraY, softDown, Math.min(1, clampedDt * 2.5));
    }
  }

  // Generate fresh sky ahead & prune entities far below camera
  generateChunkUpTo(state, state.cameraY - state.worldHeight * 1.1, rng);
  const cullY = state.cameraY + state.worldHeight + 180;
  state.islands = state.islands.filter((i) => i.y < cullY);
  state.bells = state.bells.filter((b) => b.y < cullY);
  state.gates = state.gates.filter((g) => g.y < cullY);
  state.storms = state.storms.filter((s) => !s.banished && s.y < cullY);
  state.motes = state.motes.filter((m) => !m.collected && m.y < cullY);

  // Update particles & floating callouts
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * clampedDt;
    pt.y += pt.vy * clampedDt;
    pt.vy += 260 * clampedDt;
    pt.life -= clampedDt / pt.maxLife;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.callouts.length - 1; i >= 0; i--) {
    const c = state.callouts[i];
    c.y -= 36 * clampedDt;
    c.life -= clampedDt * 0.95;
    if (c.life <= 0) state.callouts.splice(i, 1);
  }

  // Check if Pip fell below the cloud deck
  if (p.y > state.cameraY + state.worldHeight + 56) {
    state.phase = 'gameover';
    state.aim.active = false;
    state.events.push({ type: 'game_over', value: state.altitude });
  }

  return state.events;
}
