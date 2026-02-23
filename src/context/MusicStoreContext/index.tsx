import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import type { Track } from '@/types';

const MUSICSTORE_DIR = `${FileSystem.documentDirectory ?? ''}musicstore/`;
const MANIFEST_FILE = `${MUSICSTORE_DIR}tracks.json`;

type MusicStoreContextValue = {
  tracks: Track[];
  isLoading: boolean;
  error: string | null;
  addTracksFromUris: (uris: { uri: string; name: string }[]) => Promise<void>;
  removeTrackByUri: (uri: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const MusicStoreContext = createContext<MusicStoreContextValue | null>(null);

function safeFilename(name: string, index: number): string {
  const base = name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'track';
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.')) : '.mp3';
  return `${Date.now()}_${index}_${base}${ext}`;
}

async function loadManifest(): Promise<Track[]> {
  try {
    const exists = await FileSystem.getInfoAsync(MANIFEST_FILE);
    if (!exists.exists) return [];
    const raw = await FileSystem.readAsStringAsync(MANIFEST_FILE);
    const data = JSON.parse(raw) as Track[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function saveManifest(tracks: Track[]): Promise<void> {
  await FileSystem.makeDirectoryAsync(MUSICSTORE_DIR, { intermediates: true });
  await FileSystem.writeAsStringAsync(MANIFEST_FILE, JSON.stringify(tracks));
}

export function MusicStoreProvider({ children }: { children: ReactNode }) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const list = await loadManifest();
      setTracks(list);
    } catch (e) {
      setError((e as Error)?.message ?? '목록을 불러올 수 없습니다.');
      setTracks([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTracksFromUris = useCallback(
    async (items: { uri: string; name: string }[]) => {
      setError(null);
      await FileSystem.makeDirectoryAsync(MUSICSTORE_DIR, { intermediates: true });
      const current = await loadManifest();
      const added: Track[] = [];
      for (let i = 0; i < items.length; i++) {
        const { uri, name } = items[i];
        const fileName = safeFilename(name, i);
        const destUri = MUSICSTORE_DIR + fileName;
        try {
          await FileSystem.copyAsync({ from: uri, to: destUri });
          added.push({ uri: destUri, name: name || fileName });
        } catch (e) {
          setError((e as Error)?.message ?? '파일 복사 실패');
        }
      }
      if (added.length > 0) {
        const next = [...current, ...added];
        await saveManifest(next);
        setTracks(next);
      }
    },
    []
  );

  const removeTrackByUri = useCallback(async (uri: string) => {
    setError(null);
    const current = await loadManifest();
    const next = current.filter((t) => t.uri !== uri);
    if (next.length === current.length) return;
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
    } catch {
      // 파일 삭제 실패해도 목록에서는 제거
    }
    await saveManifest(next);
    setTracks(next);
  }, []);

  const value: MusicStoreContextValue = {
    tracks,
    isLoading,
    error,
    addTracksFromUris,
    removeTrackByUri,
    refresh,
  };

  return (
    <MusicStoreContext.Provider value={value}>{children}</MusicStoreContext.Provider>
  );
}

export function useMusicStore(): MusicStoreContextValue {
  const ctx = useContext(MusicStoreContext);
  if (!ctx) throw new Error('useMusicStore must be used within MusicStoreProvider');
  return ctx;
}
