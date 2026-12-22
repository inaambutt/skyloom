import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface PauseModalProps {
  hapticsEnabled: boolean;
  onResume: () => void;
  onRestart: () => void;
  onToggleHaptics: () => void;
  onBackToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  hapticsEnabled,
  onResume,
  onRestart,
  onToggleHaptics,
  onBackToTitle,
}) => {
  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <Text style={styles.title}>Flight Paused</Text>
        <Text style={styles.subtitle}>Catch your breath among the clouds.</Text>

        <View style={styles.guideBox}>
          <Text style={styles.guideLine}>• Pull back anywhere &amp; release to slingshot Pip.</Text>
          <Text style={styles.guideLine}>• Hold in mid-air for Sky-Focus slow-motion.</Text>
          <Text style={styles.guideLine}>• Graze Golden Wind-Bells to refresh your sling &amp; build chains.</Text>
          <Text style={styles.guideLine}>• Fly through Breeze Gates to smash Storm Brambles.</Text>
        </View>

        <Pressable
          onPress={onResume}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.primaryBtnText}>Resume Flight</Text>
        </Pressable>

        <Pressable
          onPress={onToggleHaptics}
          style={({ pressed }) => [styles.toggleBtn, pressed && styles.pressed]}
        >
          <Text style={styles.toggleText}>
            Haptic Feedback: {hapticsEnabled ? 'On' : 'Off'}
          </Text>
        </Pressable>

        <View style={styles.row}>
          <Pressable
            onPress={onRestart}
            style={({ pressed }) => [styles.smallBtn, pressed && styles.pressed]}
          >
            <Text style={styles.smallBtnText}>Restart</Text>
          </Pressable>
          <Pressable
            onPress={onBackToTitle}
            style={({ pressed }) => [styles.smallBtn, pressed && styles.pressed]}
          >
            <Text style={styles.smallBtnText}>Title</Text>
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
    maxWidth: 350,
    backgroundColor: 'rgba(250, 243, 226, 0.97)',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(164, 124, 72, 0.55)',
    alignItems: 'center',
  },
  title: {
    color: '#251c13',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#6b5640',
    fontSize: 13,
    marginTop: 3,
  },
  guideBox: {
    width: '100%',
    backgroundColor: 'rgba(255, 250, 238, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(164, 124, 72, 0.28)',
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
    gap: 6,
  },
  guideLine: {
    color: '#4e3c2b',
    fontSize: 12,
    lineHeight: 17,
  },
  primaryBtn: {
    width: '100%',
    marginTop: 16,
    backgroundColor: '#de9535',
    borderRadius: 15,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a66215',
  },
  primaryBtnText: {
    color: '#241407',
    fontSize: 16,
    fontWeight: '800',
  },
  toggleBtn: {
    width: '100%',
    marginTop: 10,
    backgroundColor: '#355748',
    borderRadius: 13,
    paddingVertical: 11,
    alignItems: 'center',
  },
  toggleText: {
    color: '#f8efdc',
    fontSize: 13,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 10,
  },
  smallBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 250, 238, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(164, 124, 72, 0.45)',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  smallBtnText: {
    color: '#5a442d',
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
