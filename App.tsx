import React, { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { View, StyleSheet, Animated } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { MusicStoreProvider } from '@/context/MusicStoreContext';
import { PlaylistsProvider } from '@/context/PlaylistsContext';
import { PlayerProvider } from '@/context/PlayerContext';
import { RootStack } from '@/navigation/RootStack';
import { AppSplashScreen } from '@/components/AppSplashScreen';

// 네이티브 스플래시를 앱이 준비될 때까지 유지
SplashScreen.preventAutoHideAsync();

/** 앱 루트: 플레이어 컨텍스트 + 네비게이션 스택 */
export default function App() {
  const [appReady, setAppReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const splashOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setAppReady(true);
  }, []);

  useEffect(() => {
    if (!appReady) return;
    // 네이티브 스플래시를 숨기고 커스텀 스플래시로 이어짐
    SplashScreen.hideAsync();
  }, [appReady]);

  useEffect(() => {
    if (!appReady) return;
    // 커스텀 스플래시를 2초간 보여준 뒤 페이드아웃
    const hideTimer = setTimeout(() => {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(() => setShowSplash(false));
    }, 2000);
    return () => clearTimeout(hideTimer);
  }, [appReady, splashOpacity]);

  return (
    <SafeAreaProvider>
      <MusicStoreProvider>
        <PlaylistsProvider>
          <PlayerProvider>
            <View style={styles.container}>
              <StatusBar style="light" />
              {showSplash ? (
                <Animated.View style={[styles.splashWrap, { opacity: splashOpacity }]}>
                  <AppSplashScreen />
                </Animated.View>
              ) : null}
              {!showSplash ? (
                <NavigationContainer>
                  <RootStack />
                </NavigationContainer>
              ) : null}
            </View>
          </PlayerProvider>
        </PlaylistsProvider>
      </MusicStoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  splashWrap: {
    ...StyleSheet.absoluteFillObject,
  },
});
