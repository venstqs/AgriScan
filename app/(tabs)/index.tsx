// AgriScan — Home Dashboard v3
// iOS whitish-green theme, staggered entrance, live scan stats from Supabase

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, Shadow, FontSize, Fonts } from '../../constants/Colors';
import {
  SettingsIcon, ScanIcon, LogsIcon, LeafIcon, StylizedLeafLogo, ShieldIcon,
} from '../../components/Icons';
import { getScanHistory, ScanRecord } from '../../ml/storage';
import Svg, { Path, Circle, G } from 'react-native-svg';

// ── Animated Wrapper ──────────────────────────────────────────────────────────
const FadeSlide = ({ delay, children, style }: { delay: number; children: React.ReactNode; style?: any }) => {
  const fade  = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(18)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade,  { toValue: 1, duration: 480, delay, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 480, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: fade, transform: [{ translateY: slide }] }]}>
      {children}
    </Animated.View>
  );
};

// ── Spring Scale Button ───────────────────────────────────────────────────────
const ScaleButton = ({ onPress, style, children }: { onPress: () => void; style?: any; children: React.ReactNode }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn  = () => Animated.spring(scale, { toValue: 0.96, friction: 8, tension: 60, useNativeDriver: true }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1.0,  friction: 5, tension: 40, useNativeDriver: true }).start();
  return (
    <TouchableOpacity onPress={onPress} onPressIn={onIn} onPressOut={onOut} activeOpacity={1}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
};

// ── Severity dot color ─────────────────────────────────────────────────────────
const sevColor = (s: string) => {
  if (s === 'healthy')  return Colors.tealLight;
  if (s === 'mild')     return Colors.mild;
  if (s === 'moderate') return Colors.moderate;
  return Colors.severe;
};

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const [recentLogs, setRecentLogs] = useState<ScanRecord[]>([]);
  const [allLogs,    setAllLogs]    = useState<ScanRecord[]>([]);
  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.016, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.0,   duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    async function load() {
      const history = await getScanHistory();
      setAllLogs(history);
      setRecentLogs(history.slice(0, 3));
    }
    load();
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  const handleSettings = () => {
    Animated.sequence([
      Animated.timing(rotateAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: 0, duration: 0,   useNativeDriver: true }),
    ]).start();
    navigation.navigate('About');
  };

  const spin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  const totalScans   = allLogs.length;
  const healthyScans = allLogs.filter(r => r.severity === 'healthy').length;
  const severeScans  = allLogs.filter(r => r.severity === 'severe').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBadge}>
            <StylizedLeafLogo color={Colors.teal} size={22} />
          </View>
          <View>
            <Text style={styles.headerTitle}>AgriScan</Text>
            <Text style={styles.headerSub}>PLANT DISEASE AI · PHILIPPINES</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.settingsBtn} onPress={handleSettings} activeOpacity={0.7}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <SettingsIcon color={Colors.textBody} size={22} />
          </Animated.View>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Hero CTA Card ── */}
          <FadeSlide delay={0} style={styles.heroContainer}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <LinearGradient
                colors={['#2E7D32', '#1B5E20']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.heroCard}
              >
                {/* Top row */}
                <View style={styles.heroTopRow}>
                  <View style={styles.heroBadge}>
                    <Text style={styles.heroBadgeText}>🇵🇭 LOCAL AI</Text>
                  </View>
                  <View style={styles.heroLeafBadge}>
                    <LeafIcon color="rgba(255,255,255,0.6)" size={24} />
                  </View>
                </View>

                <Text style={styles.heroTitle}>{'Leaf Disease\nDetector'}</Text>
                <Text style={styles.heroDesc}>
                  Point your camera at a crop leaf for instant offline AI diagnosis. Supports 10 Philippine crops — no internet needed.
                </Text>

                <ScaleButton onPress={() => navigation.navigate('Scan')} style={styles.heroBtn}>
                  <View style={styles.heroBtnInner}>
                    <ScanIcon color="#2E7D32" size={16} />
                    <Text style={styles.heroBtnText}>LAUNCH SCANNER</Text>
                  </View>
                </ScaleButton>
              </LinearGradient>
            </Animated.View>
          </FadeSlide>

          {/* ── Quick Stats ── */}
          <FadeSlide delay={80} style={styles.statsRow}>
            {[
              { val: totalScans,   label: 'TOTAL SCANS',   color: Colors.teal },
              { val: healthyScans, label: 'HEALTHY',        color: Colors.tealLight },
              { val: severeScans,  label: 'SEVERE',          color: Colors.severe },
            ].map((s, i) => (
              <TouchableOpacity
                key={i}
                style={styles.statCard}
                onPress={() => navigation.navigate('History')}
                activeOpacity={0.8}
              >
                <Text style={[styles.statVal, { color: s.color }]}>{s.val}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </FadeSlide>

          {/* ── Quick Actions ── */}
          <FadeSlide delay={120} style={styles.section}>
            <Text style={styles.sectionTitle}>QUICK ACTIONS</Text>
            <View style={styles.actionsGrid}>
              {[
                {
                  icon: <ScanIcon color={Colors.teal} size={22} />,
                  label: 'Scan Leaf',
                  desc: 'AI disease detection',
                  bg: Colors.cream,
                  border: Colors.borderCream,
                  action: () => navigation.navigate('Scan'),
                },
                {
                  icon: <LogsIcon color={Colors.moderate} size={22} />,
                  label: 'View Logs',
                  desc: 'Diagnostic history',
                  bg: 'rgba(255,149,0,0.07)',
                  border: 'rgba(255,149,0,0.20)',
                  action: () => navigation.navigate('History'),
                },
                {
                  icon: <ShieldIcon color="#6750A4" size={22} />,
                  label: 'Library',
                  desc: '10 PH crops',
                  bg: 'rgba(103,80,164,0.06)',
                  border: 'rgba(103,80,164,0.15)',
                  action: () => navigation.navigate('Library'),
                },
                {
                  icon: <SettingsIcon color={Colors.textBody} size={22} />,
                  label: 'Settings',
                  desc: 'Profile & config',
                  bg: Colors.navyMid,
                  border: Colors.borderNavy,
                  action: () => navigation.navigate('About'),
                },
              ].map((a, i) => (
                <ScaleButton key={i} style={[styles.actionCard, { backgroundColor: a.bg, borderColor: a.border }]} onPress={a.action}>
                  <View style={styles.actionIcon}>{a.icon}</View>
                  <View style={styles.actionTextContent}>
                    <Text style={styles.actionLabel}>{a.label}</Text>
                    <Text style={styles.actionDesc}>{a.desc}</Text>
                  </View>
                </ScaleButton>
              ))}
            </View>
          </FadeSlide>

          {/* ── Recent Diagnostics ── */}
          <FadeSlide delay={180} style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>RECENT DIAGNOSTICS</Text>
              <TouchableOpacity onPress={() => navigation.navigate('History')} activeOpacity={0.7}>
                <Text style={styles.sectionMore}>View all ›</Text>
              </TouchableOpacity>
            </View>

            {recentLogs.length === 0 ? (
              <View style={styles.emptyCard}>
                <LogsIcon color="rgba(46,125,50,0.2)" size={36} />
                <Text style={styles.emptyText}>No scans yet</Text>
                <Text style={styles.emptySub}>Scan your first leaf to see results here.</Text>
              </View>
            ) : (
              <View style={styles.logsList}>
                {recentLogs.map((log, i) => (
                  <ScaleButton
                    key={log.id}
                    style={styles.logRow}
                    onPress={() => navigation.navigate('History')}
                  >
                    <View style={[styles.sevDot, { backgroundColor: sevColor(log.severity) }]} />
                    <View style={styles.logInfo}>
                      <Text style={styles.logDisease} numberOfLines={1}>{log.disease}</Text>
                      <Text style={styles.logCrop}>{log.crop}</Text>
                    </View>
                    <View style={styles.logMeta}>
                      <Text style={styles.logDate}>{log.date}</Text>
                      <Text style={[styles.logConf, { color: Colors.teal }]}>
                        {(log.confidence * 100).toFixed(0)}%
                      </Text>
                    </View>
                    <Text style={styles.logChevron}>›</Text>
                  </ScaleButton>
                ))}
              </View>
            )}
          </FadeSlide>

          {/* ── Scanning Guide ── */}
          <FadeSlide delay={240} style={styles.section}>
            <Text style={[styles.sectionTitle, { marginBottom: Spacing.sm }]}>SCANNING TIPS</Text>
            <View style={styles.guideGrid}>
              {[
                { n: '1', icon: '☀️', title: 'Good Lighting',   desc: 'Use bright natural daylight. Avoid harsh shadows on the leaf.' },
                { n: '2', icon: '🎯', title: 'Center the Leaf', desc: 'Position one leaf within the corner bracket reticle on screen.' },
                { n: '3', icon: '📏', title: 'Close Focus',     desc: 'Hold camera 5–10 cm from the leaf for sharp macro detail.' },
              ].map((step, i) => (
                <View key={i} style={styles.guideCard}>
                  <View style={styles.guideEmoji}>
                    <Text style={{ fontSize: 20 }}>{step.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.guideTitle}>{step.title}</Text>
                    <Text style={styles.guideDesc}>{step.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </FadeSlide>

          {/* ── Supported Crops Banner ── */}
          <FadeSlide delay={280} style={styles.section}>
            <Text style={[styles.sectionTitle, { marginBottom: Spacing.sm }]}>SUPPORTED PH CROPS</Text>
            <View style={styles.cropsRow}>
              {['🍅', '🌽', '🥔', '🍆', '🌶️', '🍌', '🥭', '🍠', '🌾', '🥬'].map((emoji, i) => (
                <View key={i} style={styles.cropEmoji}>
                  <Text style={{ fontSize: 22 }}>{emoji}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.cropNote}>
              Tomato · Corn · Potato · Eggplant · Pepper · Banana · Mango · Cassava · Rice · Cabbage
            </Text>
          </FadeSlide>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  content:   { flex: 1, backgroundColor: Colors.background },
  scroll:    { paddingBottom: 120 },

  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md,
    backgroundColor: Colors.backgroundDark,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    ...Shadow.card,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoBadge: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.borderNavy, ...Shadow.card,
  },
  headerTitle: { fontFamily: Fonts.headingExtra, fontSize: 20, color: Colors.textPrimary, letterSpacing: 0.3 },
  headerSub:   { fontFamily: Fonts.bold, fontSize: 8, color: Colors.teal, letterSpacing: 1, marginTop: 1 },
  settingsBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.borderNavy },

  // Hero
  heroContainer: { margin: Spacing.lg, borderRadius: Radius.xl, alignSelf: 'center', width: '92%', maxWidth: 420, ...Shadow.elevated },
  heroCard: { borderRadius: Radius.xl, padding: Spacing.xl, overflow: 'hidden', alignItems: 'center' },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md, width: '100%' },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: Radius.sm,
    paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  heroBadgeText: { fontFamily: Fonts.bold, fontSize: 9, color: '#FFFFFF', letterSpacing: 1 },
  heroLeafBadge: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center',
  },
  heroTitle: { fontFamily: Fonts.headingExtra, fontSize: 28, color: '#FFFFFF', lineHeight: 34, marginBottom: Spacing.sm, textAlign: 'center' },
  heroDesc:  { fontFamily: Fonts.regular, fontSize: FontSize.sm, color: 'rgba(255,255,255,0.82)', lineHeight: 20, marginBottom: Spacing.xl, textAlign: 'center' },
  heroBtn: {
    backgroundColor: '#FFFFFF', borderRadius: Radius.lg,
    paddingVertical: 14, paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center',
    ...Shadow.navy,
  },
  heroBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroBtnText:  { fontFamily: Fonts.bold, fontSize: 13, color: Colors.teal, letterSpacing: 1 },

  // Stats
  statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.xl, alignSelf: 'center', width: '100%', maxWidth: 420 },
  statCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.md,
    padding: Spacing.sm, borderWidth: 1.5, borderColor: Colors.borderNavy, alignItems: 'center', ...Shadow.card,
  },
  statVal:   { fontFamily: Fonts.headingExtra, fontSize: FontSize.xl, lineHeight: 24 },
  statLabel: { fontFamily: Fonts.bold, fontSize: 7, color: Colors.textMuted, letterSpacing: 0.8, marginTop: 2, textAlign: 'center' },

  // Sections
  section:          { paddingHorizontal: Spacing.lg, marginBottom: Spacing.xl, alignSelf: 'center', width: '100%', maxWidth: 420 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle:     { fontFamily: Fonts.bold, fontSize: FontSize.xs, color: Colors.textMuted, letterSpacing: 1.2, marginBottom: Spacing.sm, textAlign: 'center' },
  sectionMore:      { fontFamily: Fonts.bold, fontSize: FontSize.xs, color: Colors.teal },

  // Actions list
  actionsGrid: { flexDirection: 'column', gap: Spacing.sm, paddingHorizontal: Spacing.md },
  actionCard: {
    width: '100%', borderRadius: Radius.lg, padding: Spacing.md,
    borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, ...Shadow.card,
  },
  actionIcon:  { marginBottom: 0, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  actionTextContent: { flex: 1, gap: 2 },
  actionLabel: { fontFamily: Fonts.bold, fontSize: FontSize.md, color: Colors.textPrimary },
  actionDesc:  { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textMuted },

  // Empty
  emptyCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1.5, borderColor: Colors.borderNavy,
    paddingVertical: Spacing.xl, alignItems: 'center', gap: 8, ...Shadow.card,
  },
  emptyText: { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: Colors.textPrimary },
  emptySub:  { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center', paddingHorizontal: Spacing.lg },

  // Log rows
  logsList: { gap: Spacing.sm },
  logRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.md, borderWidth: 1.5, borderColor: Colors.borderNavy,
    ...Shadow.card,
  },
  sevDot:    { width: 10, height: 10, borderRadius: 5, marginRight: Spacing.md },
  logInfo:   { flex: 1 },
  logDisease:{ fontFamily: Fonts.bold, fontSize: FontSize.md, color: Colors.textPrimary },
  logCrop:   { fontFamily: Fonts.semiBold, fontSize: 10, color: Colors.textMuted, marginTop: 2 },
  logMeta:   { alignItems: 'flex-end', marginRight: 6 },
  logDate:   { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textMuted },
  logConf:   { fontFamily: Fonts.bold, fontSize: 11, marginTop: 2 },
  logChevron:{ fontSize: 20, color: Colors.textMuted },

  // Guide
  guideGrid:  { gap: Spacing.sm },
  guideCard: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1.5,
    borderColor: Colors.borderNavy, alignItems: 'center', gap: Spacing.md, ...Shadow.card,
  },
  guideEmoji: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.cream,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: Colors.borderCream,
  },
  guideTitle: { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: Colors.textPrimary, marginBottom: 2 },
  guideDesc:  { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textBody, lineHeight: 16 },

  // Crops
  cropsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  cropEmoji: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.borderNavy, ...Shadow.card,
  },
  cropNote: { fontFamily: Fonts.semiBold, fontSize: 10, color: Colors.textMuted, lineHeight: 16, textAlign: 'center' },
});
