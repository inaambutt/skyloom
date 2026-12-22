export type CloakId = 'sage' | 'amber' | 'tideglass' | 'starweaver';

export interface CloakDefinition {
  id: CloakId;
  name: string;
  tagline: string;
  perk: string;
  cost: number;
  primaryColor: string;
  trimColor: string;
  wingColor: string;
  trailColor: string;
  magnetBonus: number;
  slowMoScale: number;
  startsWithShield: boolean;
  launchPowerMult: number;
}

export interface SkyBiome {
  name: string;
  minAltitude: number;
  skyTop: [number, number, number];
  skyBottom: [number, number, number];
  cloudTint: string;
  starOpacity: number;
  auroraOpacity: number;
  accentColor: string;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface Island {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  kind: 'moss' | 'cloud' | 'drifting';
  vx: number;
  originX: number;
  driftRange: number;
  bounceSquash: number;
  flowers: Array<{ offsetX: number; color: string }>;
}

export interface WindBell {
  id: number;
  x: number;
  y: number;
  radius: number;
  cooldown: number;
  ringAnim: number;
  phase: number;
}

export interface BreezeGate {
  id: number;
  x: number;
  y: number;
  width: number;
  used: boolean;
  phase: number;
}

export interface StormMote {
  id: number;
  x: number;
  y: number;
  radius: number;
  originX: number;
  range: number;
  speed: number;
  phase: number;
  banished: boolean;
}

export interface StarMote {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  groupId: number;
  phase: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface FloatingCallout {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export interface AimState {
  active: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  grounded: boolean;
  groundedIslandId: number | null;
  slingsLeft: number;
  maxSlings: number;
  hasShield: boolean;
  boostTimer: number;
  invulnTimer: number;
  facing: 1 | -1;
  squashX: number;
  squashY: number;
  wingPhase: number;
  trail: TrailPoint[];
}

export type GameEventType =
  | 'launch'
  | 'land'
  | 'cloud_bounce'
  | 'bell_ring'
  | 'mote_collect'
  | 'ribbon_bonus'
  | 'gate_boost'
  | 'shield_break'
  | 'new_record'
  | 'game_over';

export interface GameEvent {
  type: GameEventType;
  value?: number;
}

export interface GameState {
  phase: 'title' | 'playing' | 'paused' | 'gameover';
  time: number;
  worldWidth: number;
  worldHeight: number;
  cameraY: number;
  highestY: number;
  altitude: number;
  bestAltitudeAtStart: number;
  passedRecordThisRun: boolean;
  runMotes: number;
  chain: number;
  maxChain: number;
  bellsRung: number;
  cloakId: CloakId;
  nextEntityId: number;
  generatedUpToY: number;
  player: Player;
  aim: AimState;
  islands: Island[];
  bells: WindBell[];
  gates: BreezeGate[];
  storms: StormMote[];
  motes: StarMote[];
  particles: Particle[];
  callouts: FloatingCallout[];
  events: GameEvent[];
}

export interface PlayerProfile {
  bestAltitude: number;
  bestChain: number;
  totalMotes: number;
  runsPlayed: number;
  unlockedCloaks: CloakId[];
  selectedCloak: CloakId;
  hapticsEnabled: boolean;
}
