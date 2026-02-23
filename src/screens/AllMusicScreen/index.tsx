import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Alert,
  ActivityIndicator,
  Image,
  TextInput,
  Keyboard,
} from 'react-native';
import { useRef } from 'react';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import type { TabParamList } from '@/navigation/MainTabs';
import { useMusicStore } from '@/context/MusicStoreContext';
import { usePlayer } from '@/context/PlayerContext';
import { PlaylistItem } from '@/components/PlaylistItem';
import { SafeArea } from '@/components/SafeArea';
import { NowPlayingBar } from '@/components/NowPlayingBar';
import type { RootStackParamList } from '@/navigation/types';
import type { Track } from '@/types';

type Props = CompositeScreenProps<
  MaterialTopTabScreenProps<TabParamList, 'AllMusic'>,
  NativeStackScreenProps<RootStackParamList, 'MainTabs'>
>;

const COLORS = {
  bg: '#0f0f1a',
  surface: '#1a1a2e',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

/** 전체 음악 (앱 보관함 기준) */
export function AllMusicScreen({ navigation }: Props) {
  const { tracks, isLoading, error, removeTrackByUri } = useMusicStore();
  const { currentTrack, isPlaying, togglePlayPause, setQueue } = usePlayer();
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<TextInput>(null);

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter((t) => t.name.toLowerCase().includes(q));
  }, [tracks, searchQuery]);

  const isPlayingFromStore =
    currentTrack != null && tracks.some((t) => t.uri === currentTrack.uri);
  const playingIndexInStore =
    currentTrack != null ? tracks.findIndex((t) => t.uri === currentTrack.uri) : -1;

  const handleRemove = (track: Track) => {
    Alert.alert(
      '곡 제거',
      `"${track.name}"을(를) 보관함에서 제거할까요?`,
      [
        { text: '취소', style: 'cancel' },
        { text: '제거', style: 'destructive', onPress: () => removeTrackByUri(track.uri) },
      ]
    );
  };

  const handlePlayAll = () => {
    if (tracks.length === 0) return;
    setQueue(tracks, 0);
    navigation.navigate('NowPlaying');
  };

  const onPressTrack = (track: Track) => {
    const originalIndex = tracks.findIndex((t) => t.uri === track.uri);
    if (originalIndex < 0) return;
    if (isPlayingFromStore && playingIndexInStore === originalIndex) {
      navigation.navigate('NowPlaying');
      return;
    }
    setQueue(tracks, originalIndex);
    navigation.navigate('NowPlaying');
  };

  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
    <SafeArea edges={['bottom']} style={styles.container}>
      <View style={styles.tabTop}>
        <View style={styles.headerTitleRow}>
          <Image
            source={require('@assets/icon.png')}
            style={styles.headerIcon}
            resizeMode="cover"
          />
          <View style={styles.headerTitleBlock}>
            <Text style={styles.title}>전체 음악</Text>
            <Text style={styles.subtitle}>보관함 {tracks.length}곡</Text>
          </View>
        </View>

        <View style={styles.searchSection} pointerEvents="box-none">
          <Text style={styles.searchLabel}>보관함 파일 검색</Text>
          <TouchableWithoutFeedback
            onPress={() => {
              if (tracks.length > 0) {
                Keyboard.dismiss();
                searchInputRef.current?.focus();
              }
            }}
            accessible={false}
          >
            <View style={styles.searchRow} collapsable={false}>
              <TextInput
                ref={searchInputRef}
                style={[styles.searchInput, tracks.length === 0 && styles.searchInputDisabled]}
                placeholder="파일명 또는 곡 제목으로 검색"
                placeholderTextColor={COLORS.textDim}
                value={searchQuery}
                onChangeText={setSearchQuery}
                editable={tracks.length > 0}
                returnKeyType="search"
              />
              {hasSearchQuery ? (
                <TouchableOpacity
                  style={styles.searchClearBtn}
                  onPress={() => setSearchQuery('')}
                  hitSlop={12}
                >
                  <Text style={styles.searchClearText}>×</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </TouchableWithoutFeedback>
          {hasSearchQuery && (
            <Text style={styles.searchResultHint}>
              검색 결과 {filteredTracks.length}곡
            </Text>
          )}
        </View>

        {tracks.length > 0 ? (
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.playAllBtn} onPress={handlePlayAll}>
              <Text style={styles.playAllBtnText}>전체 재생</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      {error != null ? (
        <View style={styles.errorWrap}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : tracks.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <Image
              source={require('@assets/splash-icon.png')}
              style={styles.emptyIcon}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.emptyTitle}>저장된 곡이 없습니다</Text>
          <Text style={styles.emptySubtitle}>
            보관함에 곡이 없습니다
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTracks}
          keyExtractor={(item) => item.uri}
          renderItem={({ item }) => {
            const originalIndex = tracks.findIndex((t) => t.uri === item.uri);
            return (
              <PlaylistItem
                track={item}
                index={originalIndex}
                isActive={isPlayingFromStore && playingIndexInStore === originalIndex}
                onPress={() => onPressTrack(item)}
                onRemove={() => handleRemove(item)}
              />
            );
          }}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            searchQuery.trim() ? (
              <View style={styles.emptySearch}>
                <Text style={styles.emptySearchText}>검색 결과가 없습니다</Text>
              </View>
            ) : null
          }
        />
      )}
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
  tabTop: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerTitleBlock: { flex: 1 },
  headerIcon: { width: 44, height: 44, borderRadius: 12 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: COLORS.textDim, marginTop: 2 },
  searchSection: {
    marginTop: 20,
  },
  searchLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textDim,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
    paddingRight: 8,
    fontSize: 15,
    color: COLORS.text,
  },
  searchInputDisabled: {
    opacity: 0.6,
  },
  searchClearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchClearText: {
    fontSize: 18,
    color: COLORS.text,
    fontWeight: '300',
    lineHeight: 20,
  },
  searchResultHint: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 8,
    fontWeight: '500',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  playAllBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  playAllBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  emptySearch: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptySearchText: { fontSize: 15, color: COLORS.textDim },
  errorWrap: {
    margin: 16,
    padding: 12,
    backgroundColor: 'rgba(233, 69, 96, 0.2)',
    borderRadius: 8,
  },
  errorText: { color: COLORS.primary, fontSize: 14 },
  listContent: { paddingVertical: 12, paddingBottom: 100 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  emptySubtitle: { fontSize: 14, color: COLORS.textDim, textAlign: 'center' },
});
