import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** 루트 스택 화면별 파라미터 타입 */
export type RootStackParamList = {
  MainTabs: undefined;
  PlaylistDetail: { playlistId: string; playlistName?: string };
  NowPlaying: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

/* eslint-disable @typescript-eslint/no-namespace, @typescript-eslint/no-empty-object-type */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
/* eslint-enable @typescript-eslint/no-namespace, @typescript-eslint/no-empty-object-type */
