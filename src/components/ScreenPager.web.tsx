import React, { forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, View } from 'react-native';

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
  function ScreenPager({ activeIndex, children }, ref) {
    useImperativeHandle(ref, () => ({
      setPage: () => {},
    }));

    const pages = React.Children.toArray(children);

    return (
      <View style={styles.pager}>
        {pages.map((child, index) => (
          <View
            key={index}
            style={[styles.page, index !== activeIndex && styles.hidden]}
          >
            {child}
          </View>
        ))}
      </View>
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
  hidden: {
    display: 'none',
  },
});
