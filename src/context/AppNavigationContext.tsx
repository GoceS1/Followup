import React, { createContext, useContext } from 'react';

const AppNavigationContext = createContext<{
  goToTab: (index: number) => void;
} | null>(null);

export function AppNavigationProvider({
  goToTab,
  children,
}: {
  goToTab: (index: number) => void;
  children: React.ReactNode;
}) {
  return (
    <AppNavigationContext.Provider value={{ goToTab }}>
      {children}
    </AppNavigationContext.Provider>
  );
}

export function useAppNavigation() {
  const ctx = useContext(AppNavigationContext);
  if (!ctx) throw new Error('useAppNavigation must be used within AppNavigationProvider');
  return ctx;
}

/** Tab indices: 0 Home, 1 Pipeline, 2 Follow-Ups, 3 Profile */
export const TAB = {
  home: 0,
  pipeline: 1,
  followUps: 2,
  profile: 3,
} as const;
