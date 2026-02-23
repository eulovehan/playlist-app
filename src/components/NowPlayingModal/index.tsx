import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';
import type { Track } from '@/types';

const COLORS = {
  bg: '#0f0f1a',
  card: '#1a1a2e',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

/** ms를 "m:ss" 형식으로 변환 */
function formatTime(ms: number): string {
  if (!ms || Number.isNaN(ms)) return '0:00';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

interface NowPlayingModalProps {
  visible: boolean;
  onClose: () => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (millis: number) => void;
}

/** 재생 중 모달 (슬라이더·컨트롤, 닫기 시 onClose) — 스택 대신 모달로 쓸 때 사용 */
export function NowPlayingModal({
  visible,
  onClose,
  currentTrack,
  isPlaying,
  position,
  duration,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
}: NowPlayingModalProps) {
  const [sliderValue, setSliderValue] = useState(0);
  const [sliding, setSliding] = useState(false);

  useEffect(() => {
    if (!sliding && duration > 0) setSliderValue(position / duration);
  }, [position, duration, sliding]);

  /** 시크 완료 시 위치 반영 */
  const handleSlidingComplete = (value: number) => {
    setSliding(false);
    const millis = value * duration;
    onSeek(millis);
  };

  if (!currentTrack) return null;

  const title = currentTrack.name ?? '알 수 없는 곡';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>▼ 닫기</Text>
          </TouchableOpacity>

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
            <TouchableOpacity style={styles.controlBtn} onPress={onPrev}>
              <Text style={styles.controlIcon}>⏮</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.playBtn} onPress={onTogglePlay}>
              <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlBtn} onPress={onNext}>
              <Text style={styles.controlIcon}>⏭</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get('window');
const artworkSize = Math.min(width * 0.7, 280);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'android' ? 32 : 40,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  closeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  closeText: {
    fontSize: 14,
    color: COLORS.textDim,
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
