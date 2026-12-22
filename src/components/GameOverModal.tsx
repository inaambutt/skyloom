import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getBiomeAtAltitude } from '../game/engine';
import { GameState, PlayerProfile } from '../game/types';

interface GameOverModalProps {
  state: GameState;
  profile: PlayerProfile;
  isNewRecord: boolean;
  onRetry: () => void;
  onOpenWardrobe: () => void;
  onBackToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  profile,
  isNewRecord,
  onRetry,
  onOpenWardrobe,
  onBackToTitle,
}) => {
  const biome = getBiomeAtAltitude(state.altitude);

  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        {isNewRecord ? (
          <View style={styles.recordBadge}>
            <Text style={styles.recordBadgeText}>★ NEW ALTITUDE RECORD</Text>
          </View>
        ) : (
          <Text style={styles.biomeTag}>{biome.name.toUpperCase()}</Text>
        )}

        <Text style={styles.altitudeHero}>{state.altitude}m</Text>
        <Text style={styles.subtitle}>Flight Complete</Text>

        <View style={styles.grid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Best Height</Text>
            <Text style={styles.statVal}>{profile.bestAltitude}m</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Motes Earned</Text>
            <Text style={[styles.statVal, { color: '#a86214' }]}>+{state.runMotes}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Max Bell Chain</Text>
            <Text style={[styles.statVal, { color: '#2c6854' }]}>×{state.maxChain}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total Bank</Text>
            <Text style={styles.statVal}>✦ {profile.totalMotes}</Text>
          </View>
        </View>

        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.primaryBtnText}>Fly Again</Text>
        </Pressable>

        <View style={styles.bottomRow}>
          <Pressable
            onPress={onOpenWardrobe}
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryBtnText}>Cloaks</Text>
          </Pressable>
          <Pressable
            onPress={onBackToTitle}
            style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}
          >
            <Text style={styles.ghostBtnText}>Title</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(10, 18, 28, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: 'rgba(250, 243, 226, 0.97)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(164, 124, 72, 0.55)',
    alignItems: 'center',
  },
  recordBadge: {
    backgroundColor: 'rgba(222, 149, 53, 0.2)',
    borderWidth: 1,
    borderColor: '#d98a26',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  recordBadgeText: {
    color: '#9c560d',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  biomeTag: {
    color: '#7a5c3d',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  altitudeHero: {
    color: '#251c13',
    fontSize: 44,
    fontWeight: '900',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  subtitle: {
    color: '#6b5640',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statBox: {
    width: '48.5%',
    backgroundColor: 'rgba(255, 250, 238, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(164, 124, 72, 0.28)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statLabel: {
    color: '#735c44',
    fontSize: 11,
    fontWeight: '600',
  },
  statVal: {
    color: '#251c13',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  primaryBtn: {
    width: '100%',
    marginTop: 18,
    backgroundColor: '#de9535',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a66215',
  },
  primaryBtnText: {
    color: '#241407',
    fontSize: 17,
    fontWeight: '800',
  },
  bottomRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 10,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#355748',
    borderRadius: 13,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#f8efdc',
    fontSize: 14,
    fontWeight: '700',
  },
  ghostBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 250, 238, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(164, 124, 72, 0.45)',
    borderRadius: 13,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ghostBtnText: {
    color: '#5a442d',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
});
