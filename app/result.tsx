// AgriScan — Result Screen v3
// iOS whitish-green theme, Philippine local names, full treatment detail

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  Animated, Alert, Platform, TextInput, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, Shadow, FontSize, Fonts } from '../constants/Colors';
import { InferenceResult } from '../ml/agriscan';
import { BackIcon, ShieldIcon, EyeIcon, SaveIcon, ScanIcon, ShareIcon, AlertIcon, CheckIcon } from '../components/Icons';
import { saveScanRecord } from '../ml/storage';

const { width: SCREEN_W } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const imageHeight = isWeb ? 260 : SCREEN_W * 0.58;

interface RouteParams {
  imageUri: string;
  result: InferenceResult;
}

// ── Spring Scale Button ───────────────────────────────────────────────────────
const ScaleButton = ({ onPress, style, children }: { onPress: () => void; style?: any; children: React.ReactNode }) => {
  const scaleValue = useRef(new Animated.Value(1)).current;
  const handlePressIn  = () => Animated.spring(scaleValue, { toValue: 0.94, friction: 8, tension: 60, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scaleValue, { toValue: 1.0, friction: 5, tension: 40, useNativeDriver: true }).start();
  return (
    <TouchableOpacity onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut} activeOpacity={1}>
      <Animated.View style={[style, { transform: [{ scale: scaleValue }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

// ── Severity Badge ─────────────────────────────────────────────────────────────
const sevColor = (s: string) => {
  if (s === 'healthy')  return Colors.tealLight;
  if (s === 'mild')     return Colors.mild;
  if (s === 'moderate') return Colors.moderate;
  if (s === 'severe')   return Colors.severe;
  return Colors.sage;
};

const SeverityBadge = ({ severity }: { severity: string }) => {
  const color = sevColor(severity);
  return (
    <View style={[styles.badge, { backgroundColor: color + '18', borderColor: color + '45' }]}>
      {severity === 'healthy'
        ? <CheckIcon color={color} size={11} />
        : <AlertIcon color={color} size={11} />}
      <Text style={[styles.badgeText, { color }]}>{severity.toUpperCase()}</Text>
    </View>
  );
};

// ── Animated Confidence Bar ────────────────────────────────────────────────────
const ConfidenceBar = ({ label, confidence, rank }: { label: string; confidence: number; rank: number }) => {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(widthAnim, { toValue: confidence, duration: 700 + rank * 180, delay: rank * 100, useNativeDriver: false }),
      Animated.timing(fadeAnim,  { toValue: 1,          duration: 400,              delay: rank * 100, useNativeDriver: true }),
    ]).start();
  }, []);

  const barColor = rank === 0 ? Colors.teal : rank === 1 ? Colors.surface : Colors.sage;

  return (
    <Animated.View style={[styles.confItem, { opacity: fadeAnim }]}>
      <View style={styles.confHeader}>
        <Text style={styles.confLabel} numberOfLines={1}>{label}</Text>
        <Text style={[styles.confPct, { color: barColor }]}>{(confidence * 100).toFixed(1)}%</Text>
      </View>
      <View style={styles.confTrack}>
        <Animated.View
          style={[styles.confFill, {
            backgroundColor: barColor,
            width: widthAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          }]}
        />
      </View>
    </Animated.View>
  );
};

// ── Treatment Panel ────────────────────────────────────────────────────────────
const TreatmentPanel = ({ info }: { info: any }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={styles.treatmentPanel}>
      <TouchableOpacity style={styles.treatmentHeader} onPress={() => setExpanded(!expanded)} activeOpacity={0.7}>
        <View style={styles.treatTitleRow}>
          <ShieldIcon color={Colors.teal} size={18} />
          <Text style={styles.treatmentTitle}>Treatment Plan</Text>
        </View>
        <Text style={styles.treatToggle}>{expanded ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.treatBody}>
          {[
            { emoji: '⚡', title: 'Immediate Action', text: info.organicTreatment,    bgColor: 'rgba(79, 160, 149, 0.08)',  borderColor: 'rgba(79, 160, 149, 0.2)' },
            { emoji: '💊', title: 'Chemical Remedy',  text: info.chemicalTreatment,   bgColor: 'rgba(186, 209, 194, 0.06)', borderColor: 'rgba(186, 209, 194, 0.12)' },
            { emoji: '🌱', title: 'Prevention',       text: info.prevention,           bgColor: 'rgba(186, 209, 194, 0.06)', borderColor: Colors.border },
          ].map(section => (
            <View key={section.title} style={[styles.treatSection, { backgroundColor: section.bgColor, borderColor: section.borderColor }]}>
              <Text style={styles.treatSectionTitle}>{section.emoji}  {section.title}</Text>
              <Text style={styles.treatText}>{section.text}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

// ── Main Result Screen ─────────────────────────────────────────────────────────
export default function ResultScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute();
  const { imageUri, result } = route.params as RouteParams;
  const { topPrediction, top3, inferenceTimeMs } = result;
  const info = topPrediction.info;

  const [notes, setNotes]       = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Slide-up entrance animation
  const slideAnim = useRef(new Animated.Value(40)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 50, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSave = async () => {
    try {
      await saveScanRecord({
        crop: info.crop,
        disease: info.label,
        severity: info.severity,
        confidence: topPrediction.confidence,
        imageUri,
        notes: notes.trim() || undefined,
      });
      Alert.alert('Saved!', 'Scan record added to your logbook.', [
        { text: 'View Logs', onPress: () => navigation.navigate('History') },
        { text: 'OK', style: 'cancel' },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not save the scan record.');
    }
  };

  const handleShare = () => {
    const report = `AGRISCAN REPORT\n---------------\nDate: ${new Date().toLocaleDateString()}\nCrop: ${info.crop}\nDiagnosis: ${info.label}\nConfidence: ${(topPrediction.confidence * 100).toFixed(1)}%\nSeverity: ${info.severity.toUpperCase()}\n\n${info.description}`;
    Alert.alert('Diagnostic Report', report.substring(0, 300) + '...', [{ text: 'OK', style: 'cancel' }]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <BackIcon color={Colors.cream} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Result</Text>
        <View style={styles.backBtn} />
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Leaf image with overlay */}
        <View style={styles.imageCard}>
          <Image source={{ uri: imageUri }} style={styles.leafImage} resizeMode="cover" />
          <LinearGradient
            colors={['transparent', 'rgba(25, 32, 29, 0.9)']}
            style={styles.imageOverlay}
          >
            <Text style={styles.imageOverlayText}>{info.crop.toUpperCase()} SPECIMEN</Text>
          </LinearGradient>
        </View>

        {/* Result Hero Card */}
        <View style={styles.resultCard}>
          <View style={[styles.resultSeverityBar, { backgroundColor: sevColor(info.severity) }]} />
          <View style={styles.resultCardGradient}>
            <View style={styles.resultCardTop}>
              <View style={styles.resultCardLeft}>
                <Text style={styles.cropEmoji}>{info.cropEmoji}</Text>
                <Text style={styles.cropLabel}>{info.crop.toUpperCase()}</Text>
                <Text style={styles.diseaseLabel}>{info.label}</Text>
                <Text style={styles.localName}>{info.localName}</Text>
                <SeverityBadge severity={info.severity} />
              </View>
              <View style={styles.confCircle}>
                <Text style={[styles.confBig, { color: sevColor(info.severity) }]}>
                  {(topPrediction.confidence * 100).toFixed(0)}
                </Text>
                <Text style={[styles.confBigSuffix, { color: sevColor(info.severity) }]}>%</Text>
                <Text style={styles.confBigLabel}>Confidence</Text>
              </View>
            </View>
            <Text style={styles.description}>{info.description}</Text>

            {/* Philippine context */}
            {'philippineContext' in info && (info as any).philippineContext ? (
              <View style={styles.phContextBox}>
                <Text style={styles.phContextTitle}>🇵🇭 Philippine Context</Text>
                <Text style={styles.phContextText}>{(info as any).philippineContext}</Text>
              </View>
            ) : null}

            <View style={styles.symptomsBox}>
              <View style={styles.symptomsTitleRow}>
                <EyeIcon color={Colors.moderate} size={14} />
                <Text style={styles.symptomsTitle}>Visual Symptoms</Text>
              </View>
              <Text style={styles.symptomsText}>{info.symptoms}</Text>
            </View>
          </View>
        </View>

        {/* Stats Chips — three distinct colors */}
        <View style={styles.statsRow}>
          <View style={[styles.statChip, { backgroundColor: Colors.navyGlass, borderColor: Colors.navyBorder }]}>
            <Text style={styles.statChipVal}>{inferenceTimeMs}ms</Text>
            <Text style={styles.statChipLabel}>Latency</Text>
          </View>
          <View style={[styles.statChip, { backgroundColor: Colors.tealGlass, borderColor: 'rgba(79,160,149,0.3)' }]}>
            <Text style={styles.statChipVal}>Local</Text>
            <Text style={styles.statChipLabel}>Processing</Text>
          </View>
          <View style={[styles.statChip, { backgroundColor: Colors.creamGlass, borderColor: Colors.borderCream }]}>
            <Text style={styles.statChipVal}>MobileNetV2</Text>
            <Text style={styles.statChipLabel}>AI Model</Text>
          </View>
        </View>

        {/* Field Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>FIELD NOTES</Text>
          <View style={[styles.sectionCard, isFocused && styles.sectionCardFocused]}>
            <TextInput
              style={styles.notesInput}
              placeholder="Add your field observations..."
              placeholderTextColor={Colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
          </View>
        </View>

        {/* Top-3 Confidence Bars */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TOP 3 PREDICTIONS</Text>
          <View style={styles.sectionCard}>
            {top3.map((pred: any, i: number) => (
              <ConfidenceBar
                key={i}
                rank={i}
                label={`${pred.info.crop} — ${pred.info.label}`}
                confidence={pred.confidence}
              />
            ))}
          </View>
        </View>

        {/* Treatment panel */}
        <View style={styles.section}>
          <TreatmentPanel info={info} />
        </View>

        {/* Action Buttons — Primary (Save) + Secondary (Scan Again) */}
        <View style={styles.actionsRow}>
          <ScaleButton style={styles.btnSave} onPress={handleSave}>
            <LinearGradient colors={Colors.gradientPrimary} style={styles.btnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <View style={styles.btnIconRow}>
                <SaveIcon color="#FFFFFF" size={16} />
                <Text style={styles.btnSaveText}>Save to Logs</Text>
              </View>
            </LinearGradient>
          </ScaleButton>

          <ScaleButton style={styles.btnScanAgain} onPress={() => navigation.goBack()}>
            <View style={styles.btnSecondary}>
              <View style={styles.btnIconRow}>
                <ScanIcon color={Colors.teal} size={16} />
                <Text style={styles.btnScanAgainText}>Scan Again</Text>
              </View>
            </View>
          </ScaleButton>
        </View>

        {/* Share */}
        <View style={styles.shareRow}>
          <ScaleButton style={styles.btnShare} onPress={handleShare}>
            <View style={styles.btnIconRow}>
              <ShareIcon color={Colors.textBody} size={16} />
              <Text style={styles.btnShareText}>Export Report</Text>
            </View>
          </ScaleButton>
        </View>

        <Text style={styles.disclaimer}>
          ⚠️ AgriScan uses a local AI model for classification. Always verify with a certified agronomist for treatment decisions.
        </Text>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.backgroundDark,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    ...Shadow.card,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: Colors.textPrimary, letterSpacing: 0.3 },

  scroll: { paddingBottom: 40, backgroundColor: Colors.background },

  // Image card
  imageCard: {
    margin: Spacing.lg,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    height: imageHeight,
    borderWidth: 1.2,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    ...Shadow.navy,
  },
  leafImage:    { width: '100%', height: '100%', opacity: 0.9 },
  imageOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, paddingHorizontal: 16, paddingBottom: 14, justifyContent: 'flex-end' },
  imageOverlayText: { color: '#FFFFFF', fontFamily: Fonts.headingExtra, fontSize: FontSize.sm, letterSpacing: 1.5 },

  // Result hero card
  resultCard: {
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.borderNavy,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    ...Shadow.navy,
  },
  resultSeverityBar: { height: 4 },
  resultCardGradient: { padding: Spacing.md },
  resultCardTop:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  resultCardLeft: { flex: 1, gap: 4 },
  cropEmoji:      { fontSize: 22 },
  cropLabel:      { fontSize: 10, color: Colors.teal, fontFamily: Fonts.bold, letterSpacing: 1 },
  diseaseLabel:   { fontSize: FontSize.xl, fontFamily: Fonts.headingExtra, color: Colors.textPrimary },
  localName:      { fontSize: FontSize.xs, color: Colors.teal, fontFamily: Fonts.semiBold, fontStyle: 'italic', marginBottom: 4 },
  confCircle: { alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  confBig:       { fontSize: FontSize.hero, fontFamily: Fonts.headingExtra, lineHeight: 38 },
  confBigSuffix: { fontSize: FontSize.md, fontFamily: Fonts.bold, marginTop: -6 },
  confBigLabel:  { fontSize: 9, color: Colors.textMuted, fontFamily: Fonts.semiBold, textAlign: 'center', marginTop: 2 },
  description:   { fontSize: FontSize.sm, color: Colors.textBody, fontFamily: Fonts.regular, lineHeight: 20, marginBottom: Spacing.sm },
  phContextBox: {
    backgroundColor: Colors.cream, borderRadius: Radius.md, padding: Spacing.sm,
    borderWidth: 1, borderColor: Colors.borderCream, marginBottom: Spacing.sm,
  },
  phContextTitle: { fontFamily: Fonts.bold, fontSize: FontSize.xs, color: Colors.teal, marginBottom: 4 },
  phContextText:  { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textBody, lineHeight: 18 },
  symptomsBox:   { backgroundColor: 'rgba(255, 149, 0, 0.05)', borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1, borderColor: 'rgba(255, 149, 0, 0.18)' },
  symptomsTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  symptomsTitle:    { fontSize: FontSize.sm, fontFamily: Fonts.bold, color: Colors.textPrimary },
  symptomsText:     { fontSize: FontSize.sm, color: Colors.textBody, fontFamily: Fonts.regular, lineHeight: 20 },

  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderRadius: Radius.full, paddingVertical: 4, paddingHorizontal: 10, borderWidth: 1, gap: 5 },
  badgeText: { fontSize: 9, fontFamily: Fonts.bold, letterSpacing: 0.5 },

  // Stats
  statsRow: { flexDirection: 'row', marginHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.md },
  statChip: { flex: 1, borderRadius: Radius.md, padding: Spacing.sm, alignItems: 'center', borderWidth: 1.2, backgroundColor: Colors.navy, borderColor: Colors.borderNavy },
  statChipVal:   { fontSize: FontSize.xs, fontFamily: Fonts.bold, color: Colors.textPrimary },
  statChipLabel: { fontSize: 8, color: Colors.textMuted, fontFamily: Fonts.semiBold, marginTop: 2, letterSpacing: 0.5 },

  // Sections
  section:     { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  sectionTitle:{ fontSize: FontSize.xs, fontFamily: Fonts.bold, color: Colors.textMuted, marginBottom: Spacing.sm, letterSpacing: 1 },
  sectionCard: {
    backgroundColor: Colors.navy,
    borderColor: Colors.borderNavy,
    borderWidth: 1.2,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadow.card,
  },
  sectionCardFocused: { borderColor: Colors.teal },

  // Notes
  notesInput: {
    backgroundColor: Colors.navyMid,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderWidth: 1.2,
    borderRadius: Radius.md,
    minHeight: 72,
    padding: Spacing.sm,
    color: Colors.textPrimary,
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    textAlignVertical: 'top',
  },

  // Confidence bars
  confItem:  { gap: 6 },
  confHeader:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  confLabel: { flex: 1, fontSize: FontSize.sm, color: Colors.textBody, fontFamily: Fonts.semiBold, marginRight: 8 },
  confPct:   { fontSize: FontSize.sm, fontFamily: Fonts.bold },
  confTrack: { height: 7, backgroundColor: Colors.navyLight, borderRadius: Radius.full, overflow: 'hidden' },
  confFill:  { height: '100%', borderRadius: Radius.full },

  // Treatment panel
  treatmentPanel: { backgroundColor: Colors.navy, borderRadius: Radius.lg, borderWidth: 1.2, borderColor: Colors.borderNavy, overflow: 'hidden', ...Shadow.card },
  treatmentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: 'rgba(0, 0, 0, 0.05)', backgroundColor: Colors.navyMid },
  treatTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  treatmentTitle:{ fontSize: FontSize.md, fontFamily: Fonts.headingExtra, color: Colors.textPrimary },
  treatToggle:   { fontSize: 11, color: Colors.textBody, fontFamily: Fonts.bold },
  treatBody:     { padding: Spacing.md, gap: Spacing.sm },
  treatSection:  { borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1 },
  treatSectionTitle: { fontSize: FontSize.sm, fontFamily: Fonts.bold, color: Colors.textPrimary, marginBottom: 4 },
  treatText:         { fontSize: FontSize.sm, color: Colors.textBody, fontFamily: Fonts.regular, lineHeight: 20 },

  // Action buttons
  actionsRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.md, marginBottom: Spacing.md },
  btnSave:     { flex: 1, borderRadius: Radius.lg, overflow: 'hidden', ...Shadow.card },
  btnScanAgain:{ flex: 1, borderRadius: Radius.lg, overflow: 'hidden' },
  btnGrad:     { paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  btnSecondary:{
    backgroundColor: Colors.navy,
    borderWidth: 1.2,
    borderColor: Colors.teal,
    borderRadius: Radius.lg,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.card,
  },
  btnIconRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  btnSaveText:     { color: '#FFFFFF', fontFamily: Fonts.bold, fontSize: FontSize.sm },
  btnScanAgainText:{ color: Colors.teal, fontFamily: Fonts.bold, fontSize: FontSize.sm },

  shareRow:   { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  btnShare: {
    backgroundColor: Colors.navy,
    borderColor: Colors.borderNavy,
    borderWidth: 1.2,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    ...Shadow.card,
  },
  btnShareText: { color: Colors.textBody, fontFamily: Fonts.bold, fontSize: FontSize.sm },

  disclaimer: { marginHorizontal: Spacing.lg, marginBottom: Spacing.lg, fontSize: 9, color: Colors.textMuted, textAlign: 'center', lineHeight: 16, fontStyle: 'italic' },
});
