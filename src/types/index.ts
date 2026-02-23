/** 재생 가능한 한 곡 정보 */
export interface Track {
  uri: string;
  name: string;
}

/** 사용자 플레이리스트 (곡은 보관함 uri로 참조) */
export interface Playlist {
  id: string;
  name: string;
  trackUris: string[];
}

/** usePlayer() / PlayerProvider가 제공하는 값 타입 */
export interface PlayerContextValue {
  tracks: Track[];
  currentTrack: Track | null;
  currentIndex: number;
  isPlaying: boolean;
  position: number;
  duration: number;
  isLoading: boolean;
  error: string | null;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  togglePlayPause: () => Promise<void>;
  playNext: () => void;
  playPrev: () => void;
  seek: (millis: number) => Promise<void>;
  selectTrack: (index: number) => void;
  setQueue: (tracks: Track[], startIndex?: number) => void;
  addTracks: (newTracks: Track[]) => void;
  removeTrack: (index: number) => void;
  clearPlaylist: () => void;
}
