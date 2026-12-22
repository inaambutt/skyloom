import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CLOAKS } from '../game/config';
import { PlayerProfile } from '../game/types';

interface TitleScreenProps {
  profile: PlayerProfile;
  onStart: () => void;
  onOpenWardrobe: () => void;
  onToggleHaptics: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  profile,
  onStart,
  onOpenWardrobe,
  onToggleHaptics,
}) => {
  const insets = useSafeAreaInsets();
  const equipped = CLOAKS[profile.selectedCloak];

  return (
    <View
      style={[
        styles.overlay,
        {
          paddingTop: Math.max(insets.top + 20, 32),
          paddingBottom: Math.max(insets.bottom + 24, 36),
        },
      ]}
    >
      {/* Top Stats Strip */}
      <View style={styles.topStrip}>
        <View style={styles.statChip}>
          <Text style={styles.statIcon}>✦</Text>
          <Text style={styles.statText}>{profile.totalMotes} Motes</Text>
        </View>
        <Pressable
          onPress={onToggleHaptics}
          style={({ pressed }) => [styles.statChip, pressed && styles.pressed]}
        >
          <Text style={styles.statText}>
            Haptics: {profile.hapticsEnabled ? 'On' : 'Off'}
          </Text>
        </Pressable>
      </View>

      {/* Center Storybook Card */}
      <View style={styles.card}>
        <Text style={styles.eyebrow}>ONE-THUMB SKY CLIMBER</Text>
        <Text style={styles.title}>Skyloom</Text>
        <Text style={styles.subtitle}>
          Pull back to bend time and slingshot between floating islands. Graze Golden Wind-Bells mid-air to chain endless flights.
        </Text>

        {/* Personal Bests */}
        {profile.runsPlayed > 0 && (
          <View style={styles.recordRow}>
            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Best Altitude</Text>
              <Text style={styles.recordVal}>{profile.bestAltitude}m</Text>
            </View>
            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Best Bell Chain</Text>
              <Text style={styles.recordVal}>×{profile.bestChain}</Text>
            </View>
          </View>
        )}

        {/* Primary Play CTA */}
        <Pressable
          onPress={onStart}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.primaryBtnText}>Take Flight</Text>
        </Pressable>

        {/* Cloak Wardrobe Button */}
        <Pressable
          onPress={onOpenWardrobe}
          style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
        >
          <View style={[styles.cloakSwatch, { backgroundColor: equipped.primaryColor, borderColor: equipped.trimColor }]} />
          <Text style={styles.secondaryBtnText}>Cloaks · {equipped.name}</Text>
        </Pressable>
      </View>

      <Text style={styles.footerTip}>
        Tip: Hold anywhere in mid-air for Sky-Focus slow-motion
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    backgroundColor: 'rgba(12, 22, 34, 0.28)',
  },
  topStrip: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(18, 32, 44, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255, 240, 198, 0.35)',
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  statIcon: {
    color: '#ffe07d',
    fontSize: 13,
  },
  statText: {
    color: '#fff7e3',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: 'rgba(250, 243, 226, 0.95)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(164, 124, 72, 0.55)',
    alignItems: 'center',
    shadowColor: '#0a141c',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.34,
    shadowRadius: 24,
    elevation: 10,
  },
  eyebrow: {
    color: '#9c5d18',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  title: {
    color: '#251c13',
    fontSize: 36,
    fontWeight: '900',
    marginTop: 4,
    letterSpacing: -0.4,
  },
  subtitle: {
    color: '#63503c',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  recordRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 16,
  },
  recordBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 250, 238, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(164, 124, 72, 0.32)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  recordLabel: {
    color: '#735c44',
    fontSize: 11,
    fontWeight: '600',
  },
  recordVal: {
    color: '#281e14',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  primaryBtn: {
    width: '100%',
    marginTop: 20,
    backgroundColor: '#de9535',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a66215',
    shadowColor: '#b56d18',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 10,
    elevation: 4,
  },
  primaryBtnText: {
    color: '#241407',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  secondaryBtn: {
    width: '100%',
    marginTop: 10,
    backgroundColor: '#355748',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  cloakSwatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  secondaryBtnText: {
    color: '#f8efdc',
    fontSize: 14,
    fontWeight: '700',
  },
  footerTip: {
    color: 'rgba(255, 246, 222, 0.92)',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.98 }],
  },
});
