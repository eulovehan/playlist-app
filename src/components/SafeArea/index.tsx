import React, { type ReactNode } from 'react';
import { View, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type SafeAreaEdge = 'top' | 'bottom' | 'left' | 'right';

interface SafeAreaProps {
  /** 적용할 safe area 방향 (기본: 상단·하단) */
  edges?: SafeAreaEdge[];
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * 기기별 노치·홈 인디케이터 등에 대응하는 공통 SafeArea 래퍼.
 * edges에 지정한 방향만큼 inset을 padding으로 적용합니다.
 */
export function SafeArea({
  edges = ['top', 'bottom'],
  children,
  style,
}: SafeAreaProps) {
  const insets = useSafeAreaInsets();

  const paddingStyle: ViewStyle = {};
  if (edges.includes('top')) paddingStyle.paddingTop = insets.top;
  if (edges.includes('bottom')) paddingStyle.paddingBottom = insets.bottom;
  if (edges.includes('left')) paddingStyle.paddingLeft = insets.left;
  if (edges.includes('right')) paddingStyle.paddingRight = insets.right;

  return <View style={[styles.container, paddingStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
