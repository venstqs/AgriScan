// AgriScan — Scan Screen v2
// Navy control bar, cream shutter, teal corners, animated scan state

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
  Alert, Animated, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, Radius, Shadow, FontSize, Fonts } from '../../constants/Colors';
import { mockInference, InferenceResult } from '../../ml/agriscan';
import { BackIcon, ScanIcon } from '../../components/Icons';
import Svg, { Rect, Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { CameraView, useCameraPermissions } from 'expo-camera';

// ── Spring Scale Button ───────────────────────────────────────────────────────
const ScaleButton = ({ onPress, style, children }: { onPress: () => void; style?: any; children: React.ReactNode }) => {
  const scaleValue = useRef(new Animated.Value(1)).current;
  const handlePressIn  = () => Animated.spring(scaleValue, { toValue: 0.90, friction: 7, tension: 80, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scaleValue, { toValue: 1.0, friction: 4, tension: 40, useNativeDriver: true }).start();
  return (
    <TouchableOpacity onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut} activeOpacity={1}>
      <Animated.View style={[style, { transform: [{ scale: scaleValue }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function ScanScreen() {
  const navigation = useNavigation<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);

  // Guide text fade animation
  const guideOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse guide text
    Animated.loop(
      Animated.sequence([
        Animated.timing(guideOpacity, { toValue: 0.45, duration: 1400, useNativeDriver: true }),
        Animated.timing(guideOpacity, { toValue: 1.0,  duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Photo library access is needed to scan saved images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) processImage(result.assets[0].uri);
  };

  const handleShutter = async () => {
    if (isLoading) return;
    if (cameraRef.current) {
      setIsLoading(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
        if (photo?.uri) processImage(photo.uri);
      } catch {
        Alert.alert('Capture Error', 'Failed to capture frame.');
      } finally {
        setIsLoading(false);
      }
    } else {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Camera Permission Required', 'AgriScan needs camera access.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.85 });
      if (!result.canceled && result.assets[0]) processImage(result.assets[0].uri);
    }
  };

  const processImage = async (uri: string) => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1600));
      const result: InferenceResult = mockInference(uri);
      navigation.navigate('Result', { imageUri: uri, result });
    } catch {
      Alert.alert('Error', 'Failed to analyze specimen. Please check framing.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.teal} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.hudBtn}>
            <BackIcon color={Colors.textPrimary} size={18} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Specimen Scan</Text>
          <View style={styles.hudBtn} />
        </View>
        <View style={styles.permissionContainer}>
          <View style={styles.permissionCard}>
            <View style={styles.permIconCircle}>
              <ScanIcon color={Colors.teal} size={36} />
            </View>
            <Text style={styles.permTitle}>Camera Access Required</Text>
            <Text style={styles.permDesc}>
              AgriScan uses your device camera to run offline leaf pathogen classification. Camera access is required to scan specimens.
            </Text>
            <TouchableOpacity onPress={requestPermission} style={styles.permBtn}>
              <LinearGradient colors={['#2D3B36', '#19201D']} style={styles.permBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={styles.permBtnText}>GRANT CAMERA ACCESS</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleGallery} style={styles.galleryBtn}>
              <Text style={styles.galleryBtnText}>UPLOAD FROM GALLERY</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.viewfinder}>

        {/* Live Camera */}
        <CameraView style={styles.cameraView} ref={cameraRef} facing="back" animateShutter />

        {/* Top control bar overlay */}
        <LinearGradient
          colors={['rgba(25, 32, 29, 0.85)', 'transparent']}
          style={styles.topGradient}
          pointerEvents="box-none"
        >
          <View style={styles.controlHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.hudBtn}>
              <BackIcon color="#FFFFFF" size={18} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Leaf Classifier</Text>
            <View style={{ width: 44 }} />
          </View>
        </LinearGradient>

        {/* Corner bracket reticle — cream colored */}
        <View style={styles.hudContainer} pointerEvents="none">
          <View style={styles.cornerContainer}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
        </View>

        {/* Bottom navy control panel */}
        <LinearGradient
          colors={['transparent', 'rgba(25, 32, 29, 0.92)', '#19201D']}
          style={styles.bottomGradient}
          pointerEvents="box-none"
        >
          <View style={styles.bottomControls}>
            {/* Guide text */}
            <Animated.Text style={[styles.guideText, { opacity: isLoading ? 1 : guideOpacity }]}>
              {isLoading ? '⊙  ANALYZING SPECIMEN...' : '⊙  POSITION LEAF IN RETICLE'}
            </Animated.Text>

            {/* Shutter row */}
            <View style={styles.shutterRow}>
              {/* Gallery button */}
              <TouchableOpacity onPress={handleGallery} style={styles.sideBtn} activeOpacity={0.7}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <Rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <Path d="M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  <Path d="M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
                </Svg>
              </TouchableOpacity>

              {/* Main shutter — cream + teal */}
              <ScaleButton onPress={handleShutter} style={styles.shutterOuter}>
                {isLoading ? (
                  <ActivityIndicator size="small" color={Colors.primaryDark} />
                ) : (
                  <View style={styles.shutterInner} />
                )}
              </ScaleButton>

              {/* Info button */}
              <TouchableOpacity
                onPress={() => Alert.alert('Scan Tips',
                  '1. Focus on one leaf spot or lesion.\n2. Keep camera 5–10cm from leaf.\n3. Ensure bright natural lighting.',
                )}
                style={styles.sideBtn}
                activeOpacity={0.7}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 16, fontFamily: Fonts.bold }}>?</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#000000' },
  loadingContainer:{ flex: 1, backgroundColor: Colors.backgroundDark, alignItems: 'center', justifyContent: 'center' },
  viewfinder:      { flex: 1, position: 'relative', overflow: 'hidden' },
  cameraView:      { width: '100%', height: '100%', position: 'absolute' },

  // Permission screen
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.backgroundDark,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(186, 209, 194, 0.1)',
  },
  headerTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: Colors.textPrimary, letterSpacing: 0.3 },
  permissionContainer: { flex: 1, justifyContent: 'center', padding: Spacing.lg, backgroundColor: Colors.background },
  permissionCard: {
    backgroundColor: Colors.navy,
    borderWidth: 1.2,
    borderColor: Colors.borderNavy,
    borderRadius: 24,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadow.navy,
  },
  permIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(79, 160, 149, 0.05)',
    borderWidth: 2,
    borderColor: 'rgba(79, 160, 149, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  permTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: '#19201D', textAlign: 'center', marginBottom: Spacing.sm },
  permDesc: { fontFamily: Fonts.regular, fontSize: FontSize.sm, color: '#62756C', textAlign: 'center', lineHeight: 20, marginBottom: Spacing.xl },
  permBtn:  { borderRadius: 16, overflow: 'hidden', width: '100%', marginBottom: Spacing.sm, ...Shadow.navy },
  permBtnGrad: { height: 50, alignItems: 'center', justifyContent: 'center' },
  permBtnText: { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: '#FFFFFF', letterSpacing: 1 },
  galleryBtn: {
    backgroundColor: '#F4F6F5',
    borderRadius: 16,
    height: 50,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(25, 32, 29, 0.1)',
  },
  galleryBtnText: { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: '#19201D', letterSpacing: 1 },

  // Camera overlays
  hudBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(25, 32, 29, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(25, 32, 29, 0.15)',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 100,
    justifyContent: 'flex-start',
  },
  controlHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Platform.OS === 'ios' ? 10 : 36,
  },
  hudContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 },
  cornerContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  corner: { position: 'absolute', width: 44, height: 44, borderColor: '#FFFFFF' },
  cornerTL: { top: '26%', left: Spacing.xl, borderTopWidth: 3, borderLeftWidth: 3 },
  cornerTR: { top: '26%', right: Spacing.xl, borderTopWidth: 3, borderRightWidth: 3 },
  cornerBL: { bottom: '26%', left: Spacing.xl, borderBottomWidth: 3, borderLeftWidth: 3 },
  cornerBR: { bottom: '26%', right: Spacing.xl, borderBottomWidth: 3, borderRightWidth: 3 },

  // Bottom navy panel
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 220,
    zIndex: 100,
    justifyContent: 'flex-end',
  },
  bottomControls: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 130 : 104,
    paddingHorizontal: Spacing.lg,
  },
  guideText: {
    fontFamily: Fonts.bold,
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 1.8,
    marginBottom: 20,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 16,
  },
  sideBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(25, 32, 29, 0.65)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.card,
  },
  shutterOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.navy,
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: Colors.teal,
  },
});
