import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { Audio } from 'expo-av';
import type { Track, PlayerContextValue } from '@/types';

const PlayerContext = createContext<PlayerContextValue | null>(null);

/** 재생/플레이리스트 상태 및 조작 제공 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentTrack =
    currentIndex >= 0 && currentIndex < tracks.length ? tracks[currentIndex] : null;
  const playNextRef = useRef(() => {});

  /** 현재 로드된 사운드 해제 */
  const unloadSound = useCallback(async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.unloadAsync();
      } catch {
        // ignore
      }
      soundRef.current = null;
    }
  }, []);

  /** 트랙 로드 후 재생/일시정지 */
  const loadAndPlay = useCallback(
    async (track: Track, shouldPlay = true) => {
      setError(null);
      setIsLoading(true);
      await unloadSound();
      try {
        await Audio.setAudioModeAsync({
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        const { sound } = await Audio.Sound.createAsync(
          { uri: track.uri },
          { shouldPlay },
          (status) => {
            if (status.isLoaded) {
              setPosition(status.positionMillis ?? 0);
              setDuration(status.durationMillis ?? 0);
              setIsPlaying(status.isPlaying);
              if (status.didJustFinish) {
                playNextRef.current();
              }
            }
          }
        );
        soundRef.current = sound;
        setPosition(0);
        const st = await sound.getStatusAsync();
        if (st.isLoaded) setDuration(st.durationMillis ?? 0);
      } catch (e) {
        setError((e as Error)?.message ?? '재생할 수 없습니다.');
        setIsPlaying(false);
      } finally {
        setIsLoading(false);
      }
    },
    [unloadSound]
  );

  /** 재생 (없으면 현재 곡 로드 후 재생) */
  const play = useCallback(async () => {
    if (!currentTrack) return;
    if (soundRef.current) {
      await soundRef.current.playAsync();
      setIsPlaying(true);
    } else {
      const idx = currentIndex >= 0 ? currentIndex : 0;
      setCurrentIndex(idx);
      await loadAndPlay(tracks[idx], true);
    }
  }, [currentTrack, currentIndex, tracks, loadAndPlay]);

  /** 일시정지 */
  const pause = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.pauseAsync();
      setIsPlaying(false);
    }
  }, []);

  /** 재생/일시정지 토글 */
  const togglePlayPause = useCallback(async () => {
    if (isPlaying) await pause();
    else await play();
  }, [isPlaying, play, pause]);

  /** 다음 곡으로 이동 후 재생 */
  const playNext = useCallback(() => {
    if (tracks.length === 0) return;
    setCurrentIndex((idx) => {
      const next = idx < tracks.length - 1 ? idx + 1 : 0;
      loadAndPlay(tracks[next], true);
      return next;
    });
  }, [tracks, loadAndPlay]);

  /** 3초 이내면 처음으로, 아니면 이전 곡 */
  const playPrev = useCallback(() => {
    if (tracks.length === 0) return;
    if (position > 3000) {
      soundRef.current?.setPositionAsync(0);
      setPosition(0);
      return;
    }
    const prev = currentIndex > 0 ? currentIndex - 1 : tracks.length - 1;
    setCurrentIndex(prev);
    loadAndPlay(tracks[prev], true);
  }, [tracks, currentIndex, position, loadAndPlay]);

  /** 재생 위치 이동(ms) */
  const seek = useCallback(async (millis: number) => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(millis);
      setPosition(millis);
    }
  }, []);

  /** 인덱스 곡 선택 후 재생 */
  const selectTrack = useCallback(
    (index: number) => {
      if (index < 0 || index >= tracks.length) return;
      setCurrentIndex(index);
      loadAndPlay(tracks[index], true);
    },
    [tracks, loadAndPlay]
  );

  /** 재생 큐 설정 (전체 음악 / 플레이리스트 재생 시) */
  const setQueue = useCallback(
    (newTracks: Track[], startIndex = 0) => {
      if (newTracks.length === 0) {
        unloadSound();
        setTracks([]);
        setCurrentIndex(-1);
        setIsPlaying(false);
        setPosition(0);
        setDuration(0);
        return;
      }
      const idx = Math.max(0, Math.min(startIndex, newTracks.length - 1));
      setTracks(newTracks);
      setCurrentIndex(idx);
      loadAndPlay(newTracks[idx], true);
    },
    [loadAndPlay, unloadSound]
  );

  /** 플레이리스트에 곡 추가 */
  const addTracks = useCallback((newTracks: Track[]) => {
    setTracks((prev) => [...prev, ...newTracks]);
    setCurrentIndex((idx) => (idx < 0 && newTracks.length > 0 ? 0 : idx));
  }, []);

  /** 인덱스 곡 제거 (재생 중이면 다음/이전 처리) */
  const removeTrack = useCallback(
    (index: number) => {
      setTracks((prev) => {
        const next = prev.filter((_, i) => i !== index);
        const wasCurrent = currentIndex === index;
        const newIndex =
          next.length === 0
            ? -1
            : currentIndex > index
              ? currentIndex - 1
              : currentIndex >= next.length
                ? next.length - 1
                : currentIndex;
        setTimeout(() => {
          setCurrentIndex(newIndex);
          if (wasCurrent) {
            unloadSound();
            setIsPlaying(false);
            if (next.length > 0) loadAndPlay(next[newIndex], false);
          }
        }, 0);
        return next;
      });
    },
    [currentIndex, unloadSound, loadAndPlay]
  );

  /** 플레이리스트 비우기 및 재생 중지 */
  const clearPlaylist = useCallback(() => {
    unloadSound();
    setTracks([]);
    setCurrentIndex(-1);
    setIsPlaying(false);
    setPosition(0);
    setDuration(0);
  }, [unloadSound]);

  playNextRef.current = playNext;

  useEffect(() => {
    return () => {
      unloadSound();
    };
  }, [unloadSound]);

  const value: PlayerContextValue = {
    tracks,
    currentTrack,
    currentIndex,
    isPlaying,
    position,
    duration,
    isLoading,
    error,
    play,
    pause,
    togglePlayPause,
    playNext,
    playPrev,
    seek,
    selectTrack,
    setQueue,
    addTracks,
    removeTrack,
    clearPlaylist,
  };

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
}

/** 플레이어 컨텍스트 훅 (Provider 내부에서만 사용) */
export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
