import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMusicStore } from '@/context/MusicStoreContext';
import { usePlaylists } from '@/context/PlaylistsContext';
import { usePlayer } from '@/context/PlayerContext';
import { PlaylistItem } from '@/components/PlaylistItem';
import { SafeArea } from '@/components/SafeArea';
import { NowPlayingBar } from '@/components/NowPlayingBar';
import type { RootStackParamList } from '@/navigation/types';
import type { Track } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PlaylistDetail'>;

const COLORS = {
  bg: '#0f0f1a',
  surface: '#1a1a2e',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

export function PlaylistDetailScreen({ route, navigation }: Props) {
  const { playlistId } = route.params;
  const { tracks: storeTracks } = useMusicStore();
  const { playlists, addTracksToPlaylist, removeTrackFromPlaylist } = usePlaylists();
  const { currentTrack, isPlaying, togglePlayPause, setQueue } = usePlayer();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [addSearchQuery, setAddSearchQuery] = useState('');

  const playlist = useMemo(
    () => playlists.find((p) => p.id === playlistId) ?? null,
    [playlists, playlistId]
  );

  const trackList: Track[] = useMemo(() => {
    if (!playlist) return [];
    const map = new Map(storeTracks.map((t) => [t.uri, t]));
    return playlist.trackUris
      .map((uri) => map.get(uri))
      .filter((t): t is Track => t != null);
  }, [playlist, storeTracks]);

  const isPlayingThisList =
    currentTrack != null && trackList.some((t) => t.uri === currentTrack.uri);
  const playingIndex =
    currentTrack != null ? trackList.findIndex((t) => t.uri === currentTrack.uri) : -1;

  const addFromStore = (track: Track) => {
    addTracksToPlaylist(playlistId, [track.uri]);
    setAddModalVisible(false);
    setAddSearchQuery('');
  };

  const handleRemove = (track: Track) => {
    Alert.alert(
      '곡 제거',
      `"${track.name}"을(를) 이 플레이리스트에서 제거할까요?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '제거',
          style: 'destructive',
          onPress: () => removeTrackFromPlaylist(playlistId, track.uri),
        },
      ]
    );
  };

  const handlePlayAll = () => {
    if (trackList.length === 0) return;
    setQueue(trackList, 0);
    navigation.navigate('NowPlaying');
  };

  const onPressTrack = (index: number) => {
    if (isPlayingThisList && playingIndex === index) {
      navigation.navigate('NowPlaying');
      return;
    }
    setQueue(trackList, index);
    navigation.navigate('NowPlaying');
  };

  const notInPlaylist = storeTracks.filter(
    (t) => !playlist?.trackUris.includes(t.uri)
  );

  const filteredAddList = useMemo(() => {
    const q = addSearchQuery.trim().toLowerCase();
    if (!q) return notInPlaylist;
    return notInPlaylist.filter((t) => t.name.toLowerCase().includes(q));
  }, [notInPlaylist, addSearchQuery]);

  if (!playlist) {
    return (
      <SafeArea edges={['top', 'bottom']} style={[styles.container, styles.centered]}>
        <Text style={styles.textDim}>플레이리스트를 찾을 수 없습니다</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>돌아가기</Text>
        </TouchableOpacity>
      </SafeArea>
    );
  }

  return (
    <SafeArea edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{playlist.name}</Text>
        <Text style={styles.subtitle}>{trackList.length}곡</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setAddModalVisible(true)}
          >
            <Text style={styles.addBtnText}>+ 곡 추가</Text>
          </TouchableOpacity>
          {trackList.length > 0 && (
            <TouchableOpacity style={styles.playAllBtn} onPress={handlePlayAll}>
              <Text style={styles.playAllBtnText}>전체 재생</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {trackList.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>곡이 없습니다</Text>
          <Text style={styles.emptySubtitle}>
            "곡 추가"로 보관함의 곡을 이 플레이리스트에 넣으세요
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => setAddModalVisible(true)}
          >
            <Text style={styles.emptyBtnText}>곡 추가</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={trackList}
          keyExtractor={(item) => item.uri}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <PlaylistItem
              track={item}
              index={index}
              isActive={isPlayingThisList && playingIndex === index}
              onPress={onPressTrack}
              onRemove={() => handleRemove(item)}
            />
          )}
        />
      )}

      <Modal
        visible={addModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>곡 추가</Text>
              <TouchableOpacity onPress={() => { setAddModalVisible(false); setAddSearchQuery(''); }}>
                <Text style={styles.modalClose}>닫기</Text>
              </TouchableOpacity>
            </View>
            {notInPlaylist.length === 0 ? (
              <Text style={styles.modalEmpty}>
                추가할 수 있는 곡이 없습니다. 전체 음악에서 먼저 파일을 추가하세요.
              </Text>
            ) : (
              <>
                <TextInput
                  style={styles.modalSearch}
                  placeholder="곡 검색..."
                  placeholderTextColor={COLORS.textDim}
                  value={addSearchQuery}
                  onChangeText={setAddSearchQuery}
                />
                <FlatList
                  data={filteredAddList}
                  keyExtractor={(item) => item.uri}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.modalRow}
                      onPress={() => addFromStore(item)}
                    >
                      <Text style={styles.modalRowText} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.modalAddLabel}>+ 추가</Text>
                    </TouchableOpacity>
                  )}
                  style={styles.modalList}
                  ListEmptyComponent={
                    addSearchQuery.trim() ? (
                      <View style={styles.modalEmptySearch}>
                        <Text style={styles.modalEmptySearchText}>검색 결과가 없습니다</Text>
                      </View>
                    ) : null
                  }
                />
              </>
            )}
          </View>
        </View>
      </Modal>

      <NowPlayingBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={togglePlayPause}
        onPress={() => navigation.navigate('NowPlaying')}
      />
    </SafeArea>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.textDim, marginTop: 4 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  addBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  playAllBtn: { paddingVertical: 12, paddingHorizontal: 16 },
  playAllBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  listContent: { paddingVertical: 12, paddingBottom: 100 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: COLORS.textDim, textAlign: 'center', marginBottom: 24 },
  emptyBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  textDim: { color: COLORS.textDim, fontSize: 16 },
  backBtn: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 24 },
  backBtnText: { color: COLORS.primary, fontSize: 16, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  modalClose: { fontSize: 16, color: COLORS.primary },
  modalSearch: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: COLORS.text,
  },
  modalEmptySearch: { paddingVertical: 24, alignItems: 'center' },
  modalEmptySearchText: { fontSize: 14, color: COLORS.textDim },
  modalEmpty: {
    padding: 20,
    fontSize: 14,
    color: COLORS.textDim,
    textAlign: 'center',
  },
  modalList: { maxHeight: 320 },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  modalRowText: { flex: 1, fontSize: 15, color: COLORS.text, marginRight: 12 },
  modalAddLabel: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
});
