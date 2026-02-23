import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { Track } from '@/types';

const COLORS = {
  surface: '#1a1a2e',
  card: '#16213e',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

interface PlaylistItemProps {
  track: Track;
  index: number;
  isActive: boolean;
  onPress: (index: number) => void;
  onRemove?: (index: number) => void;
}

/** 플레이리스트 한 곡 행 (탭 시 재생, 옵션 제거) */
export function PlaylistItem({
  track,
  index,
  isActive,
  onPress,
  onRemove,
}: PlaylistItemProps) {
  const title = track?.name ?? `곡 ${index + 1}`;

  return (
    <Pressable
      style={({ pressed }) =>
        [
          styles.row,
          isActive && styles.rowActive,
          pressed && styles.rowPressed,
        ] as StyleProp<ViewStyle>
      }
      onPress={() => onPress(index)}
    >
      <View style={styles.artwork}>
        <Text style={styles.artworkIcon}>♪</Text>
      </View>
      <View style={styles.info}>
        <Text
          style={[styles.title, isActive && styles.titleActive]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {isActive ? '재생 중' : '재생하려면 탭'}
        </Text>
      </View>
      {onRemove != null && (
        <TouchableOpacity
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.removeBtn}
          onPress={() => onRemove(index)}
        >
          <Text style={styles.removeText}>×</Text>
        </TouchableOpacity>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  rowActive: {
    backgroundColor: 'rgba(233, 69, 96, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  rowPressed: {
    opacity: 0.85,
  },
  artwork: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(233, 69, 96, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  artworkIcon: {
    fontSize: 24,
    color: COLORS.primary,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  titleActive: {
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textDim,
    marginTop: 2,
  },
  removeBtn: {
    padding: 8,
    marginLeft: 4,
  },
  removeText: {
    fontSize: 22,
    color: COLORS.textDim,
    fontWeight: '300',
  },
});
