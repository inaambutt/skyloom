import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CLOAKS, CLOAK_ORDER } from '../game/config';
import { CloakId, PlayerProfile } from '../game/types';

interface WardrobeModalProps {
  profile: PlayerProfile;
  onSelectCloak: (id: CloakId) => void;
  onUnlockCloak: (id: CloakId) => void;
  onClose: () => void;
}

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  profile,
  onSelectCloak,
  onUnlockCloak,
  onClose,
}) => {
  return (
    <View style={styles.backdrop}>
      <View style={styles.sheet}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Glider Cloaks</Text>
            <Text style={styles.subtitle}>✦ {profile.totalMotes} Starlight Motes available</Text>
          </View>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
          >
            <Text style={styles.closeText}>Done</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {CLOAK_ORDER.map((id) => {
            const cloak = CLOAKS[id];
            const unlocked = profile.unlockedCloaks.includes(id);
            const selected = profile.selectedCloak === id;
            const canAfford = profile.totalMotes >= cloak.cost;

            return (
              <View
                key={id}
                style={[styles.card, selected && styles.cardSelected]}
              >
                <View style={styles.row}>
                  <View style={styles.emblem}>
                    <Svg width={42} height={42} viewBox="-26 -22 52 44">
                      <Path
                        d="M -4 0 L -22 -7 L -16 6 Z"
                        fill={cloak.wingColor}
                        stroke={cloak.primaryColor}
                        strokeWidth={1.5}
                      />
                      <Path
                        d="M 4 0 L 22 -7 L 16 6 Z"
                        fill={cloak.wingColor}
                        stroke={cloak.primaryColor}
                        strokeWidth={1.5}
                      />
                      <Path
                        d="M 0 -13 C 10 -8, 13 6, 11 13 Q 0 16, -11 13 C -13 6, -10 -8, 0 -13 Z"
                        fill={cloak.primaryColor}
                        stroke="#1c2722"
                        strokeWidth={1.5}
                      />
                      <Path
                        d="M -8 10 Q 0 13, 8 10"
                        fill="none"
                        stroke={cloak.trimColor}
                        strokeWidth={2.2}
                        strokeLinecap="round"
                      />
                      <Circle cx={0} cy={-3} r={5.5} fill="#fff3dc" />
                    </Svg>
                  </View>

                  <View style={styles.info}>
                    <Text style={styles.cloakName}>{cloak.name}</Text>
                    <Text style={styles.cloakPerk}>{cloak.perk}</Text>
                    <Text style={styles.cloakTag}>{cloak.tagline}</Text>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  {selected ? (
                    <View style={styles.equippedPill}>
                      <Text style={styles.equippedText}>Equipped</Text>
                    </View>
                  ) : unlocked ? (
                    <Pressable
                      onPress={() => onSelectCloak(id)}
                      style={({ pressed }) => [styles.equipBtn, pressed && styles.pressed]}
                    >
                      <Text style={styles.equipBtnText}>Wear Cloak</Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      disabled={!canAfford}
                      onPress={() => onUnlockCloak(id)}
                      style={({ pressed }) => [
                        styles.unlockBtn,
                        !canAfford && styles.unlockDisabled,
                        pressed && canAfford && styles.pressed,
                      ]}
                    >
                      <Text style={styles.unlockBtnText}>
                        {canAfford ? `Unlock · ✦ ${cloak.cost}` : `Need ✦ ${cloak.cost}`}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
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
    backgroundColor: 'rgba(10, 18, 28, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '84%',
    backgroundColor: '#faf3e2',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(164, 124, 72, 0.55)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(164, 124, 72, 0.25)',
    marginBottom: 12,
  },
  title: {
    color: '#251c13',
    fontSize: 21,
    fontWeight: '800',
  },
  subtitle: {
    color: '#9c5d18',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    backgroundColor: '#355748',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  closeText: {
    color: '#fff6e0',
    fontSize: 13,
    fontWeight: '700',
  },
  list: {
    gap: 10,
    paddingBottom: 6,
  },
  card: {
    backgroundColor: 'rgba(255, 251, 240, 0.85)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(164, 124, 72, 0.3)',
  },
  cardSelected: {
    borderColor: '#d98a26',
    backgroundColor: '#fff9ea',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emblem: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: 'rgba(54, 92, 108, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  cloakName: {
    color: '#251c13',
    fontSize: 15,
    fontWeight: '800',
  },
  cloakPerk: {
    color: '#2e6b54',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  cloakTag: {
    color: '#735c44',
    fontSize: 11,
    marginTop: 2,
  },
  actionRow: {
    marginTop: 10,
    alignItems: 'flex-end',
  },
  equippedPill: {
    backgroundColor: 'rgba(53, 87, 72, 0.16)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  equippedText: {
    color: '#2b5744',
    fontSize: 12,
    fontWeight: '800',
  },
  equipBtn: {
    backgroundColor: '#355748',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  equipBtnText: {
    color: '#fff6e0',
    fontSize: 12,
    fontWeight: '700',
  },
  unlockBtn: {
    backgroundColor: '#de9535',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  unlockDisabled: {
    backgroundColor: '#cfc3ae',
  },
  unlockBtnText: {
    color: '#241407',
    fontSize: 12,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.8,
  },
});
