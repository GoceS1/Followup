import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import PagerView from 'react-native-pager-view';

export interface ScreenPagerHandle {
  setPage: (index: number) => void;
}

interface ScreenPagerProps {
  initialPage?: number;
  activeIndex: number;
  onPageChange: (index: number) => void;
  children: React.ReactNode;
}

export const ScreenPager = forwardRef<ScreenPagerHandle, ScreenPagerProps>(
  function ScreenPager({ initialPage = 0, activeIndex, onPageChange, children }, ref) {
    const pagerRef = useRef<PagerView>(null);

    useImperativeHandle(ref, () => ({
      setPage: (index: number) => {
        pagerRef.current?.setPage(index);
      },
    }));

    return (
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={initialPage}
        onPageSelected={(e) => onPageChange(e.nativeEvent.position)}
      >
        {React.Children.map(children, (child, index) => (
          <View key={index} style={styles.page}>
            {child}
          </View>
        ))}
      </PagerView>
    );
  }
);

const styles = StyleSheet.create({
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
});
