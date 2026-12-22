import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_PROFILE } from '../game/config';
import { PlayerProfile } from '../game/types';

const PROFILE_KEY = '@skyloom/profile_v1';

export async function loadProfile(): Promise<PlayerProfile> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE, unlockedCloaks: [...DEFAULT_PROFILE.unlockedCloaks] };
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      bestAltitude: typeof parsed.bestAltitude === 'number' ? parsed.bestAltitude : 0,
      bestChain: typeof parsed.bestChain === 'number' ? parsed.bestChain : 0,
      totalMotes: typeof parsed.totalMotes === 'number' ? parsed.totalMotes : 0,
      runsPlayed: typeof parsed.runsPlayed === 'number' ? parsed.runsPlayed : 0,
      unlockedCloaks:
        Array.isArray(parsed.unlockedCloaks) && parsed.unlockedCloaks.length > 0
          ? parsed.unlockedCloaks
          : ['sage'],
      selectedCloak: parsed.selectedCloak ?? 'sage',
      hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true,
    };
  } catch {
    return { ...DEFAULT_PROFILE, unlockedCloaks: [...DEFAULT_PROFILE.unlockedCloaks] };
  }
}

export async function saveProfile(profile: PlayerProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore persistence write errors in restricted runtimes
  }
}
