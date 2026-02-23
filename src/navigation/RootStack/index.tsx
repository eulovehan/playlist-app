import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { MainTabs } from '@/navigation/MainTabs';
import { PlaylistDetailScreen } from '@/screens/PlaylistDetailScreen';
import { NowPlayingScreen } from '@/screens/NowPlayingScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1a1a2e' },
        headerTintColor: '#eaeaea',
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#0f0f1a' },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PlaylistDetail"
        component={PlaylistDetailScreen}
        options={({ route }) => ({
          title: route.params.playlistName ?? '플레이리스트',
          headerBackTitle: '목록',
          headerTitleAlign: 'center',
        })}
      />
      <Stack.Screen
        name="NowPlaying"
        component={NowPlayingScreen}
        options={{
          title: '재생 중',
          headerBackTitle: '목록',
          headerTitleAlign: 'center',
        }}
      />
    </Stack.Navigator>
  );
}
