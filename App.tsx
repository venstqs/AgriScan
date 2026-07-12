// AgriScan — App Entry Point
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, Platform, StyleSheet, Animated, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors, Fonts, Shadow } from './constants/Colors';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold } from '@expo-google-fonts/outfit';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Screens
import LoginScreen     from './app/login';
import DashboardScreen from './app/(tabs)/index';
import ScanScreen      from './app/(tabs)/scan';
import HistoryScreen   from './app/(tabs)/history';
import LibraryScreen   from './app/(tabs)/library';
import AboutScreen     from './app/(tabs)/about';
import ResultScreen    from './app/result';

// Icons
import { HomeIcon, ScanIcon, LogsIcon, LibraryIcon, ProfileIcon } from './components/Icons';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ── Spring Icon Animation Wrapper ─────────────────────────────────────────────
const TabIconWrapper = ({ children, focused }: { children: React.ReactNode; focused: boolean }) => {
  const scaleValue = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.spring(scaleValue, {
      toValue: focused ? 1.28 : 1.0,
      friction: 5,
      tension: 50,
      useNativeDriver: true,
    }).start();
  }, [focused]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
      {children}
    </Animated.View>
  );
};

// ── Custom Scan Button (Raised Circle) ─────────────────────────────────────────
const CustomScanButton = ({ children, focused }: { children: React.ReactNode; focused: boolean }) => {
  return (
    <View style={styles.scanButtonWrapper}>
      <View style={[styles.scanButtonBase, focused && styles.scanButtonFocused]}>
        {children}
      </View>
    </View>
  );
};

// ── Bottom Tabs Navigator ──────────────────────────────────────────────────────
function TabNavigator() {
  return (
    <Tab.Navigator
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown:          false,
        tabBarStyle:          styles.tabBar,
        tabBarActiveTintColor:   Colors.teal,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle:     styles.tabLabel,
        tabBarItemStyle:      styles.tabBarItem,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIconWrapper focused={focused}>
              <HomeIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
            </TabIconWrapper>
          ),
          tabBarLabel: 'Home'
        }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <CustomScanButton focused={focused}>
              <ScanIcon color={focused ? '#FFFFFF' : Colors.teal} size={24} />
            </CustomScanButton>
          ),
          tabBarLabel: ''
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIconWrapper focused={focused}>
              <LogsIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
            </TabIconWrapper>
          ),
          tabBarLabel: 'Logs'
        }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIconWrapper focused={focused}>
              <LibraryIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
            </TabIconWrapper>
          ),
          tabBarLabel: 'Library'
        }}
      />
      <Tab.Screen
        name="About"
        component={AboutScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIconWrapper focused={focused}>
              <ProfileIcon color={focused ? Colors.teal : Colors.textMuted} size={22} />
            </TabIconWrapper>
          ),
          tabBarLabel: 'Profile'
        }}
      />
    </Tab.Navigator>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [fontsLoaded] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
    'Outfit-SemiBold': Outfit_600SemiBold,
    'Outfit-Bold': Outfit_700Bold,
    'Outfit-ExtraBold': Outfit_800ExtraBold,
  });

  const [session, setSession] = React.useState<any>(null);
  const [authChecked, setAuthChecked] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setSession(user);
      setAuthChecked(true);
    });
    return unsubscribe;
  }, []);

  if (!fontsLoaded || !authChecked) {
    // Loading splash
    return (
      <View style={{ flex: 1, backgroundColor: '#19201D', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.teal} />
      </View>
    );
  }

  const content = (
    <>
      <StatusBar style="dark" />
      <Stack.Navigator initialRouteName={session ? 'Tabs' : 'Login'} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login"  component={LoginScreen}  options={{ animation: 'fade' }} />
        <Stack.Screen name="Tabs"   component={TabNavigator} options={{ animation: 'fade' }} />
        <Stack.Screen
          name="Result"
          component={ResultScreen}
          options={{
            animation:        'slide_from_bottom',
            gestureEnabled:   true,
            gestureDirection: 'vertical',
          }}
        />
      </Stack.Navigator>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <SafeAreaProvider>
        <div style={webContainerStyle}>
          <div style={webCardStyle}>
            <NavigationContainer>
              {content}
            </NavigationContainer>
          </div>
        </div>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        {content}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

// Web container shell
const webContainerStyle: React.CSSProperties = {
  display: 'flex',
  flex: 1,
  width: '100vw',
  height: '100vh',
  backgroundColor: '#0A140F',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  fontFamily: 'system-ui, sans-serif',
};

const webCardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '450px',
  height: '100%',
  maxHeight: '900px',
  backgroundColor: Colors.background,
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
  borderRadius: '20px',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  border: '1.2px solid rgba(25, 32, 29, 0.12)',
};

const styles = StyleSheet.create({
  tabBar: {
    position:        'absolute',
    bottom:          0,
    left:            0,
    right:           0,
    backgroundColor: '#FFFFFF',
    borderTopWidth:  1.5,
    borderTopColor:  Colors.borderNavy,
    height:          Platform.OS === 'ios' ? 88 : 64,
    paddingBottom:   Platform.OS === 'ios' ? 24 : 8,
    paddingTop:      8,
    alignItems:      'center', // Helps center the tab item container
    justifyContent:  'center',
    elevation:       8,
    shadowColor:     '#000000',
    shadowOffset:    { width: 0, height: -4 },
    shadowOpacity:   0.05,
    shadowRadius:    12,
  },
  tabBarItem: {
    justifyContent:  'center',
    alignItems:      'center',
    maxWidth:        70, // Compresses the tabs towards the middle
  },
  tabLabel: {
    fontFamily: Fonts.semiBold,
    fontSize:   9,
    marginTop:  4,
  },
  scanButtonWrapper: {
    top: -24, // Push it up past the tab bar
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanButtonBase: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Shadow.elevated,
  },
  scanButtonFocused: {
    backgroundColor: Colors.teal,
    shadowColor: Colors.teal,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});
