import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Slider from '@react-native-community/slider';
import type { RootStackParamList } from '@/navigation/types';
import { SafeArea } from '@/components/SafeArea';
import { usePlayer } from '@/context/PlayerContext';

type Props = NativeStackScreenProps<RootStackParamList, 'NowPlaying'>;

const COLORS = {
  bg: '#0f0f1a',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

/** 밀리초를 "m:ss" 문자열로 변환 */
function formatTime(ms: number): string {
  if (!ms || Number.isNaN(ms)) return '0:00';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** 재생 중 전체 화면 (스택으로 푸시, 헤더 뒤로가기로 복귀) */
export function NowPlayingScreen(_props: Props) {
  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    togglePlayPause,
    playNext,
    playPrev,
    seek,
  } = usePlayer();
  const [sliderValue, setSliderValue] = useState(0);
  const [sliding, setSliding] = useState(false);

  useEffect(() => {
    if (!sliding && duration > 0) setSliderValue(position / duration);
  }, [position, duration, sliding]);

  const handleSlidingComplete = (value: number) => {
    setSliding(false);
    seek(value * duration);
  };

  if (!currentTrack) {
    return (
      <SafeArea edges={['top', 'bottom']} style={styles.container}>
        <Text style={styles.subtitle}>재생 중인 곡이 없습니다</Text>
      </SafeArea>
    );
  }

  const title = currentTrack.name ?? '알 수 없는 곡';

  return (
    <SafeArea edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.artworkWrap}>
        <View style={styles.artwork}>
          <Text style={styles.artworkIcon}>♪</Text>
        </View>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.subtitle}>MP3 플레이리스트</Text>

      <View style={styles.sliderWrap}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={1}
          value={sliderValue}
          onValueChange={(v) => {
            setSliding(true);
            setSliderValue(v);
          }}
          onSlidingComplete={handleSlidingComplete}
          minimumTrackTintColor={COLORS.primary}
          maximumTrackTintColor="rgba(255,255,255,0.2)"
          thumbTintColor={COLORS.primary}
        />
        <View style={styles.timeRow}>
          <Text style={styles.time}>{formatTime(position)}</Text>
          <Text style={styles.time}>{formatTime(duration)}</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={playPrev}>
          <Text style={styles.controlIcon}>⏮</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.playBtn} onPress={togglePlayPause}>
          <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlBtn} onPress={playNext}>
          <Text style={styles.controlIcon}>⏭</Text>
        </TouchableOpacity>
      </View>
    </SafeArea>
  );
}

const { width } = Dimensions.get('window');
const artworkSize = Math.min(width * 0.7, 280);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'android' ? 32 : 40,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  artworkWrap: {
    marginBottom: 24,
  },
  artwork: {
    width: artworkSize,
    height: artworkSize,
    borderRadius: 16,
    backgroundColor: 'rgba(233, 69, 96, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkIcon: {
    fontSize: 72,
    color: COLORS.primary,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
    paddingHorizontal: 16,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textDim,
    marginBottom: 28,
  },
  sliderWrap: {
    width: '100%',
    marginBottom: 20,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: -8,
  },
  time: {
    fontSize: 12,
    color: COLORS.textDim,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  controlBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlIcon: {
    fontSize: 24,
    color: COLORS.text,
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: 32,
    color: '#fff',
  },
});
