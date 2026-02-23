import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AllMusicScreen } from '@/screens/AllMusicScreen';
import { PlaylistsListScreen } from '@/screens/PlaylistsListScreen';

export type TabParamList = {
  AllMusic: undefined;
  Playlists: undefined;
};

const Tab = createMaterialTopTabNavigator<TabParamList>();

const COLORS = {
  bg: '#0f0f1a',
  surface: '#1a1a2e',
  primary: '#e94560',
  text: '#eaeaea',
  textDim: '#a0a0a0',
};

export function MainTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          paddingTop: insets.top,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: 'rgba(255,255,255,0.08)',
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textDim,
        tabBarLabelStyle: { fontSize: 14, fontWeight: '600' },
        tabBarIndicatorStyle: { backgroundColor: COLORS.primary, height: 3 },
        tabBarPressColor: 'transparent',
      }}
    >
      <Tab.Screen
        name="AllMusic"
        component={AllMusicScreen}
        options={{ title: '전체 음악' }}
      />
      <Tab.Screen
        name="Playlists"
        component={PlaylistsListScreen}
        options={{ title: '플레이리스트' }}
      />
    </Tab.Navigator>
  );
}
