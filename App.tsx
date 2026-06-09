import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AddLeadModal } from './src/components/AddLeadModal';
import { BottomTabBar } from './src/components/BottomTabBar';
import { FollowUpsScreen } from './src/components/FollowUpsScreen';
import { KanbanScreen } from './src/components/KanbanScreen';
import { ScreenPager, ScreenPagerHandle } from './src/components/ScreenPager';
import { DataProvider } from './src/context/DataContext';
import { colors } from './src/lib/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [activeIndex, setActiveIndex] = useState(1);
  const [addVisible, setAddVisible] = useState(false);
  const pagerRef = useRef<ScreenPagerHandle>(null);

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  const goToPage = (index: number) => {
    setActiveIndex(index);
    pagerRef.current?.setPage(index);
  };

  const app = (
    <SafeAreaProvider>
      <DataProvider>
        <StatusBar style="dark" />
        <View style={styles.root}>
          <ScreenPager
            ref={pagerRef}
            initialPage={1}
            activeIndex={activeIndex}
            onPageChange={setActiveIndex}
          >
            <KanbanScreen />
            <FollowUpsScreen />
          </ScreenPager>

          <BottomTabBar
            activeIndex={activeIndex}
            onTabPress={goToPage}
            onAddPress={() => setAddVisible(true)}
          />

          <AddLeadModal
            visible={addVisible}
            onClose={() => setAddVisible(false)}
          />
        </View>
      </DataProvider>
    </SafeAreaProvider>
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      {Platform.OS === 'web' ? (
        <View style={styles.webShell}>
          <View style={styles.webFrame}>{app}</View>
        </View>
      ) : (
        app
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  webShell: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
  },
  webFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
});
