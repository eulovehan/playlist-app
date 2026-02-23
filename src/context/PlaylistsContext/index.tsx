import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import type { Playlist } from '@/types';

const PLAYLISTS_FILE = `${FileSystem.documentDirectory ?? ''}playlists.json`;

type PlaylistsContextValue = {
  playlists: Playlist[];
  isLoading: boolean;
  createPlaylist: (name: string) => void;
  updatePlaylistName: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addTracksToPlaylist: (playlistId: string, uris: string[]) => void;
  removeTrackFromPlaylist: (playlistId: string, uri: string) => void;
  reorderPlaylistTracks: (playlistId: string, trackUris: string[]) => void;
  refresh: () => Promise<void>;
};

const PlaylistsContext = createContext<PlaylistsContextValue | null>(null);

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

async function loadPlaylists(): Promise<Playlist[]> {
  try {
    const exists = await FileSystem.getInfoAsync(PLAYLISTS_FILE);
    if (!exists.exists) return [];
    const raw = await FileSystem.readAsStringAsync(PLAYLISTS_FILE);
    const data = JSON.parse(raw) as { playlists?: Playlist[] };
    const list = Array.isArray(data?.playlists) ? data.playlists : [];
    return list.map((p) => ({
      id: p.id,
      name: p.name,
      trackUris: Array.isArray(p.trackUris) ? p.trackUris : [],
    }));
  } catch {
    return [];
  }
}

async function savePlaylists(playlists: Playlist[]): Promise<void> {
  await FileSystem.writeAsStringAsync(
    PLAYLISTS_FILE,
    JSON.stringify({ playlists })
  );
}

export function PlaylistsProvider({ children }: { children: ReactNode }) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await loadPlaylists();
    setPlaylists(list);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const persist = useCallback((next: Playlist[]) => {
    setPlaylists(next);
    savePlaylists(next);
  }, []);

  const createPlaylist = useCallback(
    (name: string) => {
      const next = [
        ...playlists,
        { id: generateId(), name: name.trim() || '새 플레이리스트', trackUris: [] },
      ];
      persist(next);
    },
    [playlists, persist]
  );

  const updatePlaylistName = useCallback(
    (id: string, name: string) => {
      const next = playlists.map((p) =>
        p.id === id ? { ...p, name: name.trim() || p.name } : p
      );
      persist(next);
    },
    [playlists, persist]
  );

  const deletePlaylist = useCallback(
    (id: string) => {
      persist(playlists.filter((p) => p.id !== id));
    },
    [playlists, persist]
  );

  const addTracksToPlaylist = useCallback(
    (playlistId: string, uris: string[]) => {
      const next = playlists.map((p) => {
        if (p.id !== playlistId) return p;
        const set = new Set(p.trackUris);
        uris.forEach((u) => set.add(u));
        return { ...p, trackUris: [...set] };
      });
      persist(next);
    },
    [playlists, persist]
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId: string, uri: string) => {
      const next = playlists.map((p) =>
        p.id === playlistId
          ? { ...p, trackUris: p.trackUris.filter((u) => u !== uri) }
          : p
      );
      persist(next);
    },
    [playlists, persist]
  );

  const reorderPlaylistTracks = useCallback(
    (playlistId: string, trackUris: string[]) => {
      const next = playlists.map((p) =>
        p.id === playlistId ? { ...p, trackUris } : p
      );
      persist(next);
    },
    [playlists, persist]
  );

  const value: PlaylistsContextValue = {
    playlists,
    isLoading,
    createPlaylist,
    updatePlaylistName,
    deletePlaylist,
    addTracksToPlaylist,
    removeTrackFromPlaylist,
    reorderPlaylistTracks,
    refresh,
  };

  return (
    <PlaylistsContext.Provider value={value}>{children}</PlaylistsContext.Provider>
  );
}

export function usePlaylists(): PlaylistsContextValue {
  const ctx = useContext(PlaylistsContext);
  if (!ctx) throw new Error('usePlaylists must be used within PlaylistsProvider');
  return ctx;
}
