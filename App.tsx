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
import { HomeScreen } from './src/components/HomeScreen';
import { KanbanScreen } from './src/components/KanbanScreen';
import { ProfileScreen } from './src/components/ProfileScreen';
import { ScheduleFollowUpModal } from './src/components/ScheduleFollowUpModal';
import { ScreenPager, ScreenPagerHandle } from './src/components/ScreenPager';
import {
  AppNavigationProvider,
  TAB,
} from './src/context/AppNavigationContext';
import { DataProvider } from './src/context/DataContext';
import { TeamProvider } from './src/context/TeamContext';
import { colors } from './src/lib/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [activeIndex, setActiveIndex] = useState(TAB.home);
  const [addLeadVisible, setAddLeadVisible] = useState(false);
  const [scheduleVisible, setScheduleVisible] = useState(false);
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

  const handleAddPress = () => {
    if (activeIndex === TAB.followUps) {
      setScheduleVisible(true);
    } else {
      setAddLeadVisible(true);
    }
  };

  const app = (
    <SafeAreaProvider>
      <TeamProvider>
        <DataProvider>
          <AppNavigationProvider goToTab={goToPage}>
            <StatusBar style="dark" />
            <View style={styles.root}>
              <ScreenPager
                ref={pagerRef}
                initialPage={TAB.home}
                activeIndex={activeIndex}
                onPageChange={setActiveIndex}
              >
                <HomeScreen />
                <KanbanScreen />
                <FollowUpsScreen />
                <ProfileScreen />
              </ScreenPager>

              <BottomTabBar
                activeIndex={activeIndex}
                onTabPress={goToPage}
                onAddPress={handleAddPress}
              />

              <AddLeadModal
                visible={addLeadVisible}
                onClose={() => setAddLeadVisible(false)}
              />

              <ScheduleFollowUpModal
                visible={scheduleVisible}
                onClose={() => setScheduleVisible(false)}
              />
            </View>
          </AppNavigationProvider>
        </DataProvider>
      </TeamProvider>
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
