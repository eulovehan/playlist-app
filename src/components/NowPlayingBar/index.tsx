import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import type { Track } from '@/types';

const COLORS = {
  bar: '#0f0f1a',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

interface NowPlayingBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPress: () => void;
}

/** 하단 미니 재생 바 (탭 시 재생 화면으로 이동) */
export function NowPlayingBar({
  currentTrack,
  isPlaying,
  onTogglePlay,
  onPress,
}: NowPlayingBarProps) {
  if (!currentTrack) return null;

  const title = currentTrack.name ?? '알 수 없는 곡';

  return (
    <Pressable style={styles.bar} onPress={onPress}>
      <View style={styles.artwork}>
        <Text style={styles.artworkIcon}>♪</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle}>
          {isPlaying ? '재생 중' : '일시정지'}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.playBtn}
        onPress={onTogglePlay}
        hitSlop={12}
      >
        <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
      </TouchableOpacity>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: COLORS.bar,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  artwork: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: 'rgba(233, 69, 96, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  artworkIcon: {
    fontSize: 20,
    color: COLORS.primary,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textDim,
    marginTop: 2,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: 18,
    color: '#fff',
  },
});
