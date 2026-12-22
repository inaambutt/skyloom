import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getBiomeAtAltitude } from '../game/engine';
import { GameState } from '../game/types';

interface HudOverlayProps {
  state: GameState;
  bestAltitude: number;
  onPause: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({ state, bestAltitude, onPause }) => {
  const insets = useSafeAreaInsets();
  const biome = getBiomeAtAltitude(state.altitude);
  const canSling = state.player.grounded || state.player.slingsLeft > 0;
  const showFirstHint = state.altitude < 6 && state.player.grounded && !state.aim.active;

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top + 8, 18) }]} pointerEvents="box-none">
      {/* Top Row */}
      <View style={styles.topRow} pointerEvents="box-none">
        {/* Altitude + Biome */}
        <View style={styles.altitudeCard}>
          <Text style={styles.altitudeValue}>{state.altitude}m</Text>
          <Text style={styles.biomeLabel} numberOfLines={1}>
            {biome.name}
          </Text>
          {bestAltitude > 0 && (
            <Text style={styles.bestLabel}>Best {Math.max(bestAltitude, state.altitude)}m</Text>
          )}
        </View>

        {/* Center Badges: Sling Charge + Chain */}
        <View style={styles.centerColumn} pointerEvents="none">
          <View style={[styles.slingPill, canSling ? styles.slingReady : styles.slingSpent]}>
            <View style={[styles.slingDot, { backgroundColor: canSling ? '#ffe27a' : '#8ea2b3' }]} />
            <Text style={styles.slingText}>
              {state.aim.active && !state.player.grounded
                ? 'Sky-Focus'
                : canSling
                  ? 'Sling Ready'
                  : 'Hit a Bell!'}
            </Text>
          </View>

          {state.chain >= 2 && (
            <View style={styles.chainPill}>
              <Text style={styles.chainText}>Bell Chain ×{state.chain}</Text>
            </View>
          )}
        </View>

        {/* Right: Motes + Pause */}
        <View style={styles.rightRow}>
          <View style={styles.moteBadge}>
            <Text style={styles.moteStar}>✦</Text>
            <Text style={styles.moteText}>{state.runMotes}</Text>
          </View>
          <Pressable
            onPress={onPause}
            style={({ pressed }) => [styles.pauseBtn, pressed && styles.pressed]}
            accessibilityLabel="Pause game"
          >
            <Text style={styles.pauseText}>❚❚</Text>
          </Pressable>
        </View>
      </View>

      {/* Bottom One-Thumb Launch Hint */}
      {showFirstHint && (
        <View style={[styles.hintWrap, { paddingBottom: Math.max(insets.bottom + 24, 34) }]} pointerEvents="none">
          <View style={styles.hintPill}>
            <Text style={styles.hintText}>Pull back anywhere &amp; release to fly</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  altitudeCard: {
    backgroundColor: 'rgba(18, 32, 44, 0.52)',
    borderWidth: 1,
    borderColor: 'rgba(255, 245, 218, 0.24)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    minWidth: 108,
  },
  altitudeValue: {
    color: '#fff8e2',
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    lineHeight: 25,
  },
  biomeLabel: {
    color: 'rgba(255, 244, 215, 0.8)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  bestLabel: {
    color: '#ffd978',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  centerColumn: {
    alignItems: 'center',
    gap: 6,
  },
  slingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderWidth: 1,
  },
  slingReady: {
    backgroundColor: 'rgba(28, 52, 58, 0.62)',
    borderColor: 'rgba(255, 226, 122, 0.55)',
  },
  slingSpent: {
    backgroundColor: 'rgba(24, 34, 46, 0.52)',
    borderColor: 'rgba(190, 206, 224, 0.25)',
  },
  slingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  slingText: {
    color: '#fff8e8',
    fontSize: 12,
    fontWeight: '700',
  },
  chainPill: {
    backgroundColor: 'rgba(227, 145, 44, 0.9)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  chainText: {
    color: '#241406',
    fontSize: 11,
    fontWeight: '800',
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(18, 32, 44, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 230, 145, 0.42)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  moteStar: {
    color: '#ffe07d',
    fontSize: 13,
  },
  moteText: {
    color: '#fff8e2',
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  pauseBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18, 32, 44, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 245, 218, 0.28)',
  },
  pauseText: {
    color: '#fff8e2',
    fontSize: 12,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  hintWrap: {
    alignItems: 'center',
  },
  hintPill: {
    backgroundColor: 'rgba(18, 32, 44, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 232, 160, 0.45)',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  hintText: {
    color: '#fff6da',
    fontSize: 13,
    fontWeight: '700',
  },
});
