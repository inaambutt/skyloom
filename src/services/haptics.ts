import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { GameEvent } from '../game/types';

export function triggerEventHaptics(events: GameEvent[], enabled: boolean): void {
  if (!enabled || Platform.OS === 'web' || events.length === 0) return;

  for (const event of events) {
    switch (event.type) {
      case 'mote_collect':
      case 'land':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        break;
      case 'launch':
      case 'cloud_bounce':
      case 'bell_ring':
      case 'ribbon_bonus':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        break;
      case 'gate_boost':
      case 'shield_break':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        break;
      case 'new_record':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        break;
      case 'game_over':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        break;
    }
  }
}

export function triggerButtonTap(enabled: boolean): void {
  if (!enabled || Platform.OS === 'web') return;
  Haptics.selectionAsync().catch(() => {});
}
