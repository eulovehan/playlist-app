import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  Image,
} from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import { usePlaylists } from '@/context/PlaylistsContext';
import type { TabParamList } from '@/navigation/MainTabs';
import { SafeArea } from '@/components/SafeArea';
import { NowPlayingBar } from '@/components/NowPlayingBar';
import { usePlayer } from '@/context/PlayerContext';
import type { RootStackParamList } from '@/navigation/types';
import type { Playlist } from '@/types';

type Props = CompositeScreenProps<
  MaterialTopTabScreenProps<TabParamList, 'Playlists'>,
  NativeStackScreenProps<RootStackParamList, 'MainTabs'>
>;

const COLORS = {
  bg: '#0f0f1a',
  surface: '#1a1a2e',
  card: '#16213e',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

export function PlaylistsListScreen({ navigation }: Props) {
  const { playlists, createPlaylist, deletePlaylist } = usePlaylists();
  const { currentTrack, isPlaying, togglePlayPause } = usePlayer();
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    setNewName('');
    setModalVisible(true);
  };

  const submitCreate = () => {
    const name = newName.trim() || '새 플레이리스트';
    createPlaylist(name);
    setModalVisible(false);
  };

  const handleDelete = (p: Playlist) => {
    Alert.alert(
      '플레이리스트 삭제',
      `"${p.name}"을(를) 삭제할까요?`,
      [
        { text: '취소', style: 'cancel' },
        { text: '삭제', style: 'destructive', onPress: () => deletePlaylist(p.id) },
      ]
    );
  };

  return (
    <SafeArea edges={['bottom']} style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Image
            source={require('@assets/icon.png')}
            style={styles.headerIcon}
            resizeMode="cover"
          />
          <View>
            <Text style={styles.title}>플레이리스트</Text>
            <Text style={styles.subtitle}>{playlists.length}개</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={handleCreate}>
          <Text style={styles.addBtnText}>+ 새 플레이리스트</Text>
        </TouchableOpacity>
      </View>

      {playlists.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <Image
              source={require('@assets/splash-icon.png')}
              style={styles.emptyIcon}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.emptyTitle}>플레이리스트가 없습니다</Text>
          <Text style={styles.emptySubtitle}>
            "새 플레이리스트"로 만들고 곡을 추가하세요
          </Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={handleCreate}>
            <Text style={styles.emptyBtnText}>만들기</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate('PlaylistDetail', {
                  playlistId: item.id,
                  playlistName: item.name,
                })
              }
              onLongPress={() => handleDelete(item)}
              activeOpacity={0.8}
            >
              <View style={styles.cardArtwork}>
                <Text style={styles.cardIcon}>♪</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.cardSubtitle}>{item.trackUris.length}곡</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>새 플레이리스트 이름</Text>
            <TextInput
              style={styles.modalInput}
              value={newName}
              onChangeText={setNewName}
              placeholder="이름 입력"
              placeholderTextColor={COLORS.textDim}
              autoFocus
              onSubmitEditing={submitCreate}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalOk} onPress={submitCreate}>
                <Text style={styles.modalOkText}>만들기</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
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
  header: {
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerIcon: { width: 44, height: 44, borderRadius: 12 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: COLORS.textDim, marginTop: 2 },
  addBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  addBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  listContent: { padding: 16, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
  },
  cardArtwork: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(233, 69, 96, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardIcon: { fontSize: 24, color: COLORS.primary },
  cardInfo: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  cardSubtitle: { fontSize: 13, color: COLORS.textDim, marginTop: 2 },
  chevron: { fontSize: 24, color: COLORS.textDim, marginLeft: 8 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 140,
    height: 140,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  emptyIcon: { width: 100, height: 100 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: COLORS.textDim, textAlign: 'center', marginBottom: 24 },
  emptyBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 12 },
  modalInput: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalCancel: { paddingVertical: 10, paddingHorizontal: 16 },
  modalCancelText: { fontSize: 15, color: COLORS.textDim },
  modalOk: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  modalOkText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
