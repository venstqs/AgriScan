// AgriScan — Root App Layout v3
// iOS-style floating tab bar with custom SVG icons

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Rect, Line, Polyline } from 'react-native-svg';
import { Colors } from '../constants/Colors';

// Screens
import HomeScreen    from './(tabs)/index';
import ScanScreen    from './(tabs)/scan';
import HistoryScreen from './(tabs)/history';
import LibraryScreen from './(tabs)/library';
import AboutScreen   from './(tabs)/about';

// ── Custom SVG Tab Icons ────────────────────────────────────────────────────

const HomeTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <Polyline points="9 22 9 12 15 12 15 22" />
  </Svg>
);

const ScanTabIcon = ({ color, size, focused }: { color: string; size: number; focused: boolean }) => (
  <View style={focused ? tabStyles.scanIconFocused : tabStyles.scanIconBase}>
    <Svg width={size - 2} height={size - 2} viewBox="0 0 24 24" fill="none" stroke={focused ? '#FFFFFF' : color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <Circle cx="12" cy="13" r="4" />
    </Svg>
  </View>
);

const HistoryTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <Line x1="16" y1="2" x2="16" y2="6" />
    <Line x1="8" y1="2" x2="8" y2="6" />
    <Line x1="3" y1="10" x2="21" y2="10" />
    <Line x1="8" y1="14" x2="12" y2="14" />
    <Line x1="8" y1="18" x2="12" y2="18" />
  </Svg>
);

const LibraryTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    <Line x1="10" y1="8" x2="16" y2="8" />
    <Line x1="10" y1="12" x2="16" y2="12" />
  </Svg>
);

const ProfileTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <Circle cx="12" cy="7" r="4" />
  </Svg>
);

const Tab = createBottomTabNavigator();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Tab.Navigator
          safeAreaInsets={{ bottom: 0 }}
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor:   Colors.teal,
            tabBarInactiveTintColor: Colors.textMuted,
            tabBarLabelStyle: styles.tabLabel,
            tabBarBackground: () => (
              <View style={styles.tabBarBg} />
            ),
          }}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              tabBarLabel: 'Home',
              tabBarIcon: ({ color, focused }) => (
                <HomeTabIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
              ),
            }}
          />
          <Tab.Screen
            name="Scan"
            component={ScanScreen}
            options={{
              tabBarLabel: '',
              tabBarIcon: ({ color, focused }) => (
                <ScanTabIcon color={Colors.textMuted} size={26} focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="History"
            component={HistoryScreen}
            options={{
              tabBarLabel: 'Logs',
              tabBarIcon: ({ color, focused }) => (
                <HistoryTabIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
              ),
            }}
          />
          <Tab.Screen
            name="Library"
            component={LibraryScreen}
            options={{
              tabBarLabel: 'Library',
              tabBarIcon: ({ color, focused }) => (
                <LibraryTabIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
              ),
            }}
          />
          <Tab.Screen
            name="About"
            component={AboutScreen}
            options={{
              tabBarLabel: 'Profile',
              tabBarIcon: ({ color, focused }) => (
                <ProfileTabIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const tabStyles = StyleSheet.create({
  scanIconBase: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    borderWidth: 2,
    borderColor: Colors.teal + '20',
  },
  scanIconFocused: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: Colors.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});

const styles = StyleSheet.create({
  tabBar: {
    position:        'absolute',
    bottom:          Platform.OS === 'ios' ? 24 : 16,
    alignSelf:       'center',
    width:           320, // Centered and fixed width pill
    backgroundColor: 'transparent',
    borderTopWidth:  0,
    elevation:       0,
    height:          64,
  },
  tabBarBg: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFFFFF',
    borderRadius:    32, // Fully circular/pill shaped
    borderWidth:     1,
    borderColor:     'rgba(46, 125, 50, 0.15)',
    shadowColor:     'rgba(46, 125, 50, 0.15)',
    shadowOffset:    { width: 0, height: 6 },
    shadowOpacity:   1,
    shadowRadius:    16,
    elevation:       8,
  },
  tabLabel: {
    fontSize:    9,
    fontWeight:  '600',
    marginTop:   0,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
});
