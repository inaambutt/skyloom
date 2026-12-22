import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  PanResponder,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameOverModal } from './src/components/GameOverModal';
import { HudOverlay } from './src/components/HudOverlay';
import { PauseModal } from './src/components/PauseModal';
import { SkyCanvas } from './src/components/SkyCanvas';
import { TitleScreen } from './src/components/TitleScreen';
import { WardrobeModal } from './src/components/WardrobeModal';
import { CLOAKS, DEFAULT_PROFILE, WORLD_HEIGHT, WORLD_WIDTH } from './src/game/config';
import {
  beginAim,
  createInitialState,
  releaseAim,
  stepGame,
  updateAim,
} from './src/game/engine';
import { CloakId, GameState, PlayerProfile } from './src/game/types';
import { triggerButtonTap, triggerEventHaptics } from './src/services/haptics';
import { loadProfile, saveProfile } from './src/services/storage';

function SkyloomApp(): React.ReactElement {
  const { width: screenW, height: screenH } = useWindowDimensions();

  const [profile, setProfile] = useState<PlayerProfile>({
    ...DEFAULT_PROFILE,
    unlockedCloaks: [...DEFAULT_PROFILE.unlockedCloaks],
  });
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;

  const stateRef = useRef<GameState>(createInitialState('sage', 0, 'title'));
  const [, setRenderTick] = useState(0);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);

  // Load persisted records & cloaks on launch
  useEffect(() => {
    let mounted = true;
    loadProfile().then((loaded) => {
      if (!mounted) return;
      setProfile(loaded);
      profileRef.current = loaded;
      if (stateRef.current.phase === 'title') {
        stateRef.current = createInitialState(loaded.selectedCloak, loaded.bestAltitude, 'title');
        setRenderTick((t) => t + 1);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-pause if app goes to background mid-flight
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' && stateRef.current.phase === 'playing') {
        stateRef.current.phase = 'paused';
        stateRef.current.aim.active = false;
        setRenderTick((t) => t + 1);
      }
    });
    return () => sub.remove();
  }, []);

  // Persist run results once a flight finishes
  const finalizeRun = useCallback((endedState: GameState) => {
    const prev = profileRef.current;
    const beatRecord = endedState.altitude > prev.bestAltitude && endedState.altitude > 0;
    setIsNewRecord(beatRecord);

    const updated: PlayerProfile = {
      ...prev,
      bestAltitude: Math.max(prev.bestAltitude, endedState.altitude),
      bestChain: Math.max(prev.bestChain, endedState.maxChain),
      totalMotes: prev.totalMotes + endedState.runMotes,
      runsPlayed: prev.runsPlayed + 1,
    };
    setProfile(updated);
    profileRef.current = updated;
    saveProfile(updated);
  }, []);

  // 60 FPS game loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = Date.now();

    const loop = () => {
      const now = Date.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const s = stateRef.current;
      const events = stepGame(s, dt);
      if (events.length > 0) {
        triggerEventHaptics(events, profileRef.current.hapticsEnabled);
        if (events.some((e) => e.type === 'game_over')) {
          finalizeRun(s);
        }
      }

      setRenderTick((t) => (t + 1) % 1000000);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [finalizeRun]);

  // Scale factor mapping screen drag pixels cleanly into world space
  const dragScale = useMemo(() => {
    const sx = WORLD_WIDTH / Math.max(1, screenW);
    const sy = WORLD_HEIGHT / Math.max(1, screenH);
    return Math.min(sx, sy);
  }, [screenW, screenH]);
  const dragScaleRef = useRef(dragScale);
  dragScaleRef.current = dragScale;

  // One-thumb relative slingshot touch handler
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => stateRef.current.phase === 'playing',
        onMoveShouldSetPanResponder: () => stateRef.current.phase === 'playing',
        onPanResponderGrant: (evt) => {
          const { pageX, pageY } = evt.nativeEvent;
          const sc = dragScaleRef.current;
          beginAim(stateRef.current, pageX * sc, pageY * sc);
        },
        onPanResponderMove: (evt) => {
          const { pageX, pageY } = evt.nativeEvent;
          const sc = dragScaleRef.current;
          updateAim(stateRef.current, pageX * sc, pageY * sc);
        },
        onPanResponderRelease: () => {
          const launched = releaseAim(stateRef.current);
          if (launched) {
            triggerEventHaptics([{ type: 'launch' }], profileRef.current.hapticsEnabled);
          }
        },
        onPanResponderTerminate: () => {
          stateRef.current.aim.active = false;
        },
      }),
    []
  );

  const handleStartFlight = useCallback(() => {
    triggerButtonTap(profileRef.current.hapticsEnabled);
    setWardrobeOpen(false);
    setIsNewRecord(false);
    stateRef.current = createInitialState(
      profileRef.current.selectedCloak,
      profileRef.current.bestAltitude,
      'playing'
    );
    setRenderTick((t) => t + 1);
  }, []);

  const handlePause = useCallback(() => {
    triggerButtonTap(profileRef.current.hapticsEnabled);
    if (stateRef.current.phase === 'playing') {
      stateRef.current.phase = 'paused';
      stateRef.current.aim.active = false;
      setRenderTick((t) => t + 1);
    }
  }, []);

  const handleResume = useCallback(() => {
    triggerButtonTap(profileRef.current.hapticsEnabled);
    if (stateRef.current.phase === 'paused') {
      stateRef.current.phase = 'playing';
      setRenderTick((t) => t + 1);
    }
  }, []);

  const handleBackToTitle = useCallback(() => {
    triggerButtonTap(profileRef.current.hapticsEnabled);
    setWardrobeOpen(false);
    stateRef.current = createInitialState(
      profileRef.current.selectedCloak,
      profileRef.current.bestAltitude,
      'title'
    );
    setRenderTick((t) => t + 1);
  }, []);

  const handleToggleHaptics = useCallback(() => {
    const next = !profileRef.current.hapticsEnabled;
    if (next) triggerButtonTap(true);
    const updated: PlayerProfile = { ...profileRef.current, hapticsEnabled: next };
    setProfile(updated);
    profileRef.current = updated;
    saveProfile(updated);
  }, []);

  const handleSelectCloak = useCallback((id: CloakId) => {
    triggerButtonTap(profileRef.current.hapticsEnabled);
    const updated: PlayerProfile = { ...profileRef.current, selectedCloak: id };
    setProfile(updated);
    profileRef.current = updated;
    saveProfile(updated);
    if (stateRef.current.phase === 'title') {
      stateRef.current.cloakId = id;
      stateRef.current.player.hasShield = CLOAKS[id].startsWithShield;
      setRenderTick((t) => t + 1);
    }
  }, []);

  const handleUnlockCloak = useCallback((id: CloakId) => {
    const cloak = CLOAKS[id];
    const prev = profileRef.current;
    if (prev.unlockedCloaks.includes(id) || prev.totalMotes < cloak.cost) return;

    triggerEventHaptics([{ type: 'new_record' }], prev.hapticsEnabled);
    const updated: PlayerProfile = {
      ...prev,
      totalMotes: prev.totalMotes - cloak.cost,
      unlockedCloaks: [...prev.unlockedCloaks, id],
      selectedCloak: id,
    };
    setProfile(updated);
    profileRef.current = updated;
    saveProfile(updated);
    if (stateRef.current.phase === 'title') {
      stateRef.current.cloakId = id;
      stateRef.current.player.hasShield = cloak.startsWithShield;
      setRenderTick((t) => t + 1);
    }
  }, []);

  const gameState = stateRef.current;

  return (
    <View style={styles.root} {...panResponder.panHandlers}>
      <StatusBar style="light" />
      <SkyCanvas state={gameState} />

      {gameState.phase === 'playing' && (
        <HudOverlay
          state={gameState}
          bestAltitude={profile.bestAltitude}
          onPause={handlePause}
        />
      )}

      {gameState.phase === 'title' && !wardrobeOpen && (
        <TitleScreen
          profile={profile}
          onStart={handleStartFlight}
          onOpenWardrobe={() => {
            triggerButtonTap(profile.hapticsEnabled);
            setWardrobeOpen(true);
          }}
          onToggleHaptics={handleToggleHaptics}
        />
      )}

      {gameState.phase === 'paused' && (
        <PauseModal
          hapticsEnabled={profile.hapticsEnabled}
          onResume={handleResume}
          onRestart={handleStartFlight}
          onToggleHaptics={handleToggleHaptics}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {gameState.phase === 'gameover' && !wardrobeOpen && (
        <GameOverModal
          state={gameState}
          profile={profile}
          isNewRecord={isNewRecord}
          onRetry={handleStartFlight}
          onOpenWardrobe={() => {
            triggerButtonTap(profile.hapticsEnabled);
            setWardrobeOpen(true);
          }}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {wardrobeOpen && (
        <WardrobeModal
          profile={profile}
          onSelectCloak={handleSelectCloak}
          onUnlockCloak={handleUnlockCloak}
          onClose={() => {
            triggerButtonTap(profile.hapticsEnabled);
            setWardrobeOpen(false);
          }}
        />
      )}
    </View>
  );
}

export default function App(): React.ReactElement {
  return (
    <SafeAreaProvider>
      <SkyloomApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1d3247',
  },
});
