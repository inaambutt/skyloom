import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { CLOAKS, WORLD_HEIGHT, WORLD_WIDTH } from '../game/config';
import { getBiomeAtAltitude, predictTrajectory } from '../game/engine';
import { GameState } from '../game/types';

interface SkyCanvasProps {
  state: GameState;
}

const STARS = Array.from({ length: 34 }, (_, idx) => ({
  id: idx,
  x: ((idx * 97 + 31) % 370) + 10,
  y: ((idx * 151 + 47) % 690) + 20,
  r: 1.1 + (idx % 3) * 0.65,
  phase: idx * 0.9,
}));

const PARALLAX_CLOUDS = [
  { id: 1, x: 75, baseY: 160, scale: 1.1, speed: 0.14 },
  { id: 2, x: 310, baseY: 320, scale: 0.9, speed: 0.18 },
  { id: 3, x: 145, baseY: 510, scale: 1.25, speed: 0.11 },
  { id: 4, x: 280, baseY: 670, scale: 0.85, speed: 0.16 },
];

function toRgb(c: [number, number, number]): string {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export const SkyCanvas: React.FC<SkyCanvasProps> = ({ state }) => {
  const biome = getBiomeAtAltitude(state.altitude);
  const cloak = CLOAKS[state.cloakId];
  const camY = state.cameraY;
  const p = state.player;
  const inSlowMo = state.aim.active && !p.grounded && p.slingsLeft > 0;
  const trajectory = state.aim.active ? predictTrajectory(state, 13, 0.048) : [];

  const toScreenY = (worldY: number) => worldY - camY;

  return (
    <View style={styles.container} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={toRgb(biome.skyTop)} />
            <Stop offset="100%" stopColor={toRgb(biome.skyBottom)} />
          </LinearGradient>

          <RadialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#fff6d4" stopOpacity="0.65" />
            <Stop offset="55%" stopColor="#ffe19e" stopOpacity="0.18" />
            <Stop offset="100%" stopColor="#ffe19e" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id="bellGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#ffe68a" stopOpacity="0.6" />
            <Stop offset="100%" stopColor="#ffe68a" stopOpacity="0" />
          </RadialGradient>

          <LinearGradient id="auroraGrad" x1="0" y1="0" x2="1" y2="0.4">
            <Stop offset="0%" stopColor="#6cf5d4" stopOpacity="0" />
            <Stop offset="35%" stopColor="#7fffe0" stopOpacity="0.34" />
            <Stop offset="70%" stopColor="#a7b8ff" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#7fffe0" stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Painterly Sky Gradient */}
        <Rect x="0" y="0" width={WORLD_WIDTH} height={WORLD_HEIGHT} fill="url(#skyGrad)" />

        {/* Subtle Sun / Moon Crest */}
        <Circle
          cx={WORLD_WIDTH * 0.78}
          cy={138}
          r={68}
          fill="url(#sunGlow)"
          opacity={biome.starOpacity > 0.6 ? 0.5 : 0.85}
        />
        <Circle
          cx={WORLD_WIDTH * 0.78}
          cy={138}
          r={22}
          fill={biome.starOpacity > 0.6 ? '#f5f7ff' : '#fff5cf'}
          opacity={0.85}
        />

        {/* Twinkling Stars at higher altitudes */}
        {biome.starOpacity > 0.04 &&
          STARS.map((st) => {
            const twinkle = 0.45 + 0.55 * Math.sin(state.time * 2.4 + st.phase);
            return (
              <Circle
                key={st.id}
                cx={st.x}
                cy={st.y}
                r={st.r}
                fill="#fff9e2"
                opacity={biome.starOpacity * twinkle}
              />
            );
          })}

        {/* Aurora Ribbon in Aurora Spire */}
        {biome.auroraOpacity > 0.05 && (
          <G opacity={biome.auroraOpacity}>
            <Path
              d={`M -20 ${170 + Math.sin(state.time * 0.7) * 16} Q 120 ${110 + Math.cos(state.time * 0.9) * 20}, 220 ${165 + Math.sin(state.time * 0.8) * 18} T 410 135 L 410 225 Q 260 250, 160 215 T -20 245 Z`}
              fill="url(#auroraGrad)"
            />
          </G>
        )}

        {/* Parallax Distant Clouds */}
        {PARALLAX_CLOUDS.map((cl) => {
          const wrapH = WORLD_HEIGHT + 140;
          const cy = ((((cl.baseY - camY * cl.speed) % wrapH) + wrapH) % wrapH) - 70;
          const cx = cl.x + Math.sin(state.time * 0.35 + cl.id) * 14;
          return (
            <G key={cl.id} transform={`translate(${cx}, ${cy}) scale(${cl.scale})`} opacity={0.48}>
              <Ellipse cx={0} cy={0} rx={44} ry={16} fill={biome.cloudTint} />
              <Circle cx={-18} cy={-8} r={16} fill={biome.cloudTint} />
              <Circle cx={8} cy={-12} r={20} fill={biome.cloudTint} />
              <Circle cx={28} cy={-4} r={13} fill={biome.cloudTint} />
            </G>
          );
        })}

        {/* Sky-Focus Bullet-Time Tint */}
        {inSlowMo && (
          <Rect
            x="0"
            y="0"
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            fill="#102033"
            opacity={0.22}
          />
        )}

        {/* Breeze Gates (Updraft Slipstreams) */}
        {state.gates.map((gate) => {
          const sy = toScreenY(gate.y);
          if (sy < -60 || sy > WORLD_HEIGHT + 60) return null;
          const pulse = 0.86 + Math.sin(gate.phase) * 0.14;
          return (
            <G key={gate.id} opacity={gate.used ? 0.25 : 0.95}>
              <Ellipse
                cx={gate.x}
                cy={sy}
                rx={(gate.width / 2) * pulse}
                ry={11}
                fill="rgba(142, 248, 224, 0.22)"
                stroke="#9efce8"
                strokeWidth={2.5}
              />
              <Path
                d={`M ${gate.x - 16} ${sy + 14} L ${gate.x} ${sy - 14} L ${gate.x + 16} ${sy + 14}`}
                fill="none"
                stroke="#d6fff6"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </G>
          );
        })}

        {/* Floating Moss Islands, Drifting Stone Platforms, and Cloud Trampolines */}
        {state.islands.map((isl) => {
          const sy = toScreenY(isl.y);
          if (sy < -80 || sy > WORLD_HEIGHT + 80) return null;
          const hw = isl.width / 2;
          const hh = isl.height / 2;

          if (isl.kind === 'cloud') {
            const sqY = 1 - isl.bounceSquash * 0.26;
            const sqX = 1 + isl.bounceSquash * 0.18;
            return (
              <G key={isl.id} transform={`translate(${isl.x}, ${sy}) scale(${sqX}, ${sqY})`}>
                <Ellipse cx={0} cy={4} rx={hw} ry={hh + 2} fill="#d7edf5" />
                <Ellipse cx={0} cy={0} rx={hw * 0.96} ry={hh} fill="#ffffff" />
                <Circle cx={-hw * 0.45} cy={-4} r={14} fill="#ffffff" />
                <Circle cx={0} cy={-7} r={17} fill="#ffffff" />
                <Circle cx={hw * 0.45} cy={-4} r={14} fill="#ffffff" />
                <Path
                  d="M -10 -3 Q 0 -9, 10 -3"
                  fill="none"
                  stroke="#9ad4e6"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </G>
            );
          }

          const isDrifting = isl.kind === 'drifting';
          return (
            <G key={isl.id} transform={`translate(${isl.x}, ${sy})`}>
              {/* Hanging moss vines */}
              <Path
                d={`M ${-hw * 0.55} ${hh - 2} Q ${-hw * 0.55 - 4} ${hh + 14}, ${-hw * 0.5} ${hh + 22}`}
                fill="none"
                stroke="#4d8a64"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <Path
                d={`M ${hw * 0.48} ${hh - 2} Q ${hw * 0.48 + 4} ${hh + 11}, ${hw * 0.42} ${hh + 18}`}
                fill="none"
                stroke="#4d8a64"
                strokeWidth={1.8}
                strokeLinecap="round"
              />

              {/* Tapered rocky floating underside */}
              <Path
                d={`M ${-hw + 4} 0 L ${hw - 4} 0 L ${hw * 0.62} ${hh + 10} L 0 ${hh + 17} L ${-hw * 0.65} ${hh + 9} Z`}
                fill={isDrifting ? '#5f687a' : '#7a5c47'}
                stroke={isDrifting ? '#394052' : '#4a3527'}
                strokeWidth={1.5}
              />

              {/* Lush moss grass cap */}
              <Rect
                x={-hw}
                y={-hh}
                width={isl.width}
                height={15}
                rx={7.5}
                fill={isDrifting ? '#548f82' : '#589c67'}
                stroke={isDrifting ? '#2c5951' : '#31613e'}
                strokeWidth={1.4}
              />
              {/* Top sunlight highlight */}
              <Rect
                x={-hw + 8}
                y={-hh + 2.5}
                width={isl.width - 16}
                height={4}
                rx={2}
                fill={isDrifting ? '#8ed4c4' : '#8fd186'}
                opacity={0.65}
              />

              {/* Tiny wildflowers */}
              {isl.flowers.map((fl, fIdx) => (
                <Circle key={fIdx} cx={fl.offsetX} cy={-hh - 1.5} r={2.5} fill={fl.color} />
              ))}
            </G>
          );
        })}

        {/* Starlight Motes */}
        {state.motes.map((m) => {
          if (m.collected) return null;
          const sy = toScreenY(m.y) + Math.sin(m.phase) * 3.5;
          if (sy < -30 || sy > WORLD_HEIGHT + 30) return null;
          return (
            <G key={m.id} transform={`translate(${m.x}, ${sy})`}>
              <Circle cx={0} cy={0} r={10} fill="#ffe999" opacity={0.25} />
              <Path
                d="M 0 -7 L 2.2 -2.2 L 7 0 L 2.2 2.2 L 0 7 L -2.2 2.2 L -7 0 L -2.2 -2.2 Z"
                fill="#fff6c9"
                stroke="#e09d2c"
                strokeWidth={1}
              />
            </G>
          );
        })}

        {/* Golden Wind-Bells (Mid-Air Sling Refreshers) */}
        {state.bells.map((bell) => {
          const sy = toScreenY(bell.y) + Math.sin(bell.phase) * 3.5;
          if (sy < -50 || sy > WORLD_HEIGHT + 50) return null;
          const ready = bell.cooldown <= 0;
          const swayDeg = Math.sin(bell.phase * 1.4) * 6 + bell.ringAnim * 18;
          return (
            <G key={bell.id} transform={`translate(${bell.x}, ${sy})`}>
              {ready && <Circle cx={0} cy={0} r={28} fill="url(#bellGlow)" />}
              {bell.ringAnim > 0.02 && (
                <Circle
                  cx={0}
                  cy={0}
                  r={18 + (1 - bell.ringAnim) * 36}
                  fill="none"
                  stroke="#ffe99c"
                  strokeWidth={2.4 * bell.ringAnim}
                  opacity={bell.ringAnim}
                />
              )}
              <G transform={`rotate(${swayDeg})`} opacity={ready ? 1 : 0.48}>
                {/* Brass canopy bell */}
                <Path
                  d="M -11 7 C -11 -4, -7 -12, 0 -12 C 7 -12, 11 -4, 11 7 L 14 11 L -14 11 Z"
                  fill={ready ? '#f5be4f' : '#96876b'}
                  stroke="#6e4314"
                  strokeWidth={1.6}
                />
                <Circle cx={0} cy={-13} r={2.8} fill="#fff3c7" stroke="#6e4314" strokeWidth={1.2} />
                <Circle cx={0} cy={12} r={3.2} fill="#ffe999" stroke="#6e4314" strokeWidth={1.2} />
                {/* Paper wind ribbon */}
                <Path
                  d="M 0 15 Q 4 23, -1 30"
                  fill="none"
                  stroke="#fff0cf"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
              </G>
            </G>
          );
        })}

        {/* Storm Brambles */}
        {state.storms.map((st) => {
          if (st.banished) return null;
          const sy = toScreenY(st.y);
          if (sy < -40 || sy > WORLD_HEIGHT + 40) return null;
          return (
            <G key={st.id} transform={`translate(${st.x}, ${sy})`}>
              <Circle cx={0} cy={0} r={st.radius + 7} fill="rgba(45, 38, 72, 0.34)" />
              <Circle
                cx={0}
                cy={0}
                r={st.radius}
                fill="#2b2740"
                stroke="#857bb3"
                strokeWidth={1.8}
              />
              <Circle cx={-5} cy={-2} r={2.2} fill="#ffcf7d" />
              <Circle cx={5} cy={-2} r={2.2} fill="#ffcf7d" />
              <Path
                d="M -4 5 Q 0 2, 4 5"
                fill="none"
                stroke="#9c93c9"
                strokeWidth={1.4}
                strokeLinecap="round"
              />
            </G>
          );
        })}

        {/* Pip's Golden Wind Trail */}
        {p.trail.length > 1 &&
          p.trail.map((pt, idx) => {
            if (idx === 0) return null;
            const prev = p.trail[idx - 1];
            const frac = idx / p.trail.length;
            return (
              <Line
                key={idx}
                x1={prev.x}
                y1={toScreenY(prev.y)}
                x2={pt.x}
                y2={toScreenY(pt.y)}
                stroke={p.boostTimer > 0 ? '#9efce8' : cloak.trailColor}
                strokeWidth={2 + frac * 4.5}
                strokeLinecap="round"
                opacity={frac * 0.62}
              />
            );
          })}

        {/* Slingshot Trajectory Arc Preview */}
        {trajectory.length > 0 && (
          <G>
            {trajectory.map((pt, idx) => {
              const frac = 1 - idx / trajectory.length;
              return (
                <Circle
                  key={idx}
                  cx={pt.x}
                  cy={toScreenY(pt.y)}
                  r={2.2 + frac * 3.1}
                  fill="#fff7d6"
                  opacity={0.25 + frac * 0.7}
                />
              );
            })}
          </G>
        )}

        {/* Pip the Sky-Courier */}
        <G
          transform={`translate(${p.x}, ${toScreenY(p.y)}) scale(${p.squashX}, ${p.squashY})`}
          opacity={p.invulnTimer > 0 && Math.floor(state.time * 16) % 2 === 0 ? 0.55 : 1}
        >
          {/* Updraft Boost or Wind-Shield Halo */}
          {(p.hasShield || p.boostTimer > 0) && (
            <Circle
              cx={0}
              cy={0}
              r={24}
              fill={p.boostTimer > 0 ? 'rgba(158, 252, 232, 0.24)' : 'rgba(154, 226, 255, 0.18)'}
              stroke={p.boostTimer > 0 ? '#9efce8' : '#a8e6ff'}
              strokeWidth={2}
              strokeDasharray="5 4"
            />
          )}

          {/* Paper Glider Wings */}
          <G transform={`rotate(${Math.sin(p.wingPhase) * 14})`}>
            <Path
              d="M -4 0 L -23 -8 L -17 6 Z"
              fill={cloak.wingColor}
              stroke={cloak.primaryColor}
              strokeWidth={1.3}
            />
          </G>
          <G transform={`rotate(${-Math.sin(p.wingPhase) * 14})`}>
            <Path
              d="M 4 0 L 23 -8 L 17 6 Z"
              fill={cloak.wingColor}
              stroke={cloak.primaryColor}
              strokeWidth={1.3}
            />
          </G>

          {/* Cloak Body */}
          <Path
            d="M 0 -13 C 10 -8, 13 6, 11 13 Q 0 16, -11 13 C -13 6, -10 -8, 0 -13 Z"
            fill={cloak.primaryColor}
            stroke="#1b2621"
            strokeWidth={1.6}
          />
          {/* Trim & Scarf */}
          <Path
            d="M -9 11 Q 0 14, 9 11"
            fill="none"
            stroke={cloak.trimColor}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          {/* Cozy Hood Face */}
          <Circle cx={p.facing * 2} cy={-3} r={6.5} fill="#fff3dc" />
          <Circle cx={p.facing * 2 - 2.3} cy={-3.5} r={1.2} fill="#29211b" />
          <Circle cx={p.facing * 2 + 2.3} cy={-3.5} r={1.2} fill="#29211b" />

          {/* Tiny golden crest showing mid-air sling ready */}
          {!p.grounded && p.slingsLeft > 0 && (
            <Circle cx={0} cy={-18} r={3.5} fill="#ffe484" stroke="#9e5c15" strokeWidth={1} />
          )}
        </G>

        {/* Particles */}
        {state.particles.map((pt) => {
          const sy = toScreenY(pt.y);
          if (sy < -20 || sy > WORLD_HEIGHT + 20) return null;
          return (
            <Circle
              key={pt.id}
              cx={pt.x}
              cy={sy}
              r={pt.size * Math.max(0.2, pt.life)}
              fill={pt.color}
              opacity={Math.max(0, pt.life)}
            />
          );
        })}

        {/* Floating Combo Callouts */}
        {state.callouts.map((c) => {
          const sy = toScreenY(c.y);
          const alpha = Math.min(1, c.life * 1.4);
          return (
            <G key={c.id} opacity={alpha}>
              <SvgText
                x={c.x}
                y={sy}
                fill="none"
                stroke="rgba(16, 24, 32, 0.82)"
                strokeWidth={3.2}
                fontSize={14}
                fontWeight="700"
                textAnchor="middle"
              >
                {c.text}
              </SvgText>
              <SvgText
                x={c.x}
                y={sy}
                fill={c.color}
                fontSize={14}
                fontWeight="700"
                textAnchor="middle"
              >
                {c.text}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
