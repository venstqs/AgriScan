// AgriScan — About / Profile Screen v3
// iOS whitish-green theme, clean settings cards, user session info

import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Alert, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, Shadow, FontSize, Fonts } from '../../constants/Colors';
import { StylizedLeafLogo, ShieldIcon, LeafIcon, LogsIcon } from '../../components/Icons';
import { clearScanHistory, getSession, signOut } from '../../ml/storage';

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

// ── Settings Row ──────────────────────────────────────────────────────────────
const SettingRow = ({
  label, desc, value, onChange, isFirst, isLast,
}: {
  label: string; desc: string; value: boolean; onChange: (v: boolean) => void;
  isFirst?: boolean; isLast?: boolean;
}) => (
  <View style={[
    st.row,
    !isFirst && st.rowBorder,
    isFirst  && st.rowFirst,
    isLast   && st.rowLast,
  ]}>
    <View style={st.rowInfo}>
      <Text style={st.rowLabel}>{label}</Text>
      <Text style={st.rowDesc}>{desc}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ false: 'rgba(0,0,0,0.10)', true: Colors.teal }}
      thumbColor={'#FFFFFF'}
      ios_backgroundColor="rgba(0,0,0,0.10)"
    />
  </View>
);

const st = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 13, paddingHorizontal: Spacing.md, backgroundColor: Colors.surface,
  },
  rowFirst: { borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg },
  rowLast:  { borderBottomLeftRadius: Radius.lg, borderBottomRightRadius: Radius.lg },
  rowBorder:{ borderTopWidth: 1, borderTopColor: Colors.borderNavy },
  rowInfo:  { flex: 1, paddingRight: Spacing.md },
  rowLabel: { fontFamily: Fonts.semiBold, fontSize: FontSize.sm, color: Colors.textPrimary },
  rowDesc:  { fontFamily: Fonts.regular,  fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
});

// ── Info Row ──────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value, isFirst, isLast }: { label: string; value: string; isFirst?: boolean; isLast?: boolean }) => (
  <View style={[
    st.row,
    !isFirst && st.rowBorder,
    isFirst  && st.rowFirst,
    isLast   && st.rowLast,
  ]}>
    <Text style={[st.rowLabel, { color: Colors.textBody }]}>{label}</Text>
    <Text style={[st.rowLabel, { color: Colors.textPrimary }]}>{value}</Text>
  </View>
);

export default function AboutScreen() {
  const navigation = useNavigation<any>();
  const [userData, setUserData] = useState<{ fullName: string; email: string } | null>(null);

  const [shutterSound,  setShutterSound]  = useState(true);
  const [autoSave,      setAutoSave]      = useState(true);
  const [highPrecision, setHighPrecision] = useState(true);
  const [notifications, setNotifications] = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();

    async function loadUser() {
      const s = await getSession();
      if (s) setUserData({ fullName: s.fullName, email: s.email });
    }
    loadUser();
    const unsub = navigation.addListener('focus', loadUser);
    return unsub;
  }, [navigation]);

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
          await signOut();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        }
      }
    ]);
  };

  const handleClearHistory = () => {
    Alert.alert('Clear Scan Logs', 'Delete all saved diagnostic records? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All', style: 'destructive',
        onPress: async () => {
          const ok = await clearScanHistory();
          Alert.alert(ok ? '✅ Logs Cleared' : '❌ Error', ok ? 'All records have been deleted.' : 'Failed to clear logs.');
        },
      },
    ]);
  };

  const displayName  = userData?.fullName || 'AgriScan User';
  const displayEmail = userData?.email    || 'Offline Mode';
  const initials = displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBadge}>
            <StylizedLeafLogo color={Colors.teal} size={20} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Profile</Text>
            <Text style={styles.headerSub}>SETTINGS & ABOUT</Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Profile Hero ── */}
          <Animated.View style={[styles.profileCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>{displayEmail}</Text>
            <View style={styles.nodeBadge}>
              <View style={styles.nodeDot} />
              <Text style={styles.nodeBadgeText}>AI MODEL ACTIVE</Text>
            </View>
          </Animated.View>

          {/* ── Model Info ── */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.sectionLabel}>MODEL INFORMATION</Text>
            <View style={[styles.card, { overflow: 'hidden' }]}>
              {[
                { label: 'AI Model',    value: 'MobileNetV2 INT8' },
                { label: 'Dataset',     value: 'PlantVillage + PH Crops' },
                { label: 'Classes',     value: '38+ Disease Classes' },
                { label: 'Accuracy',    value: '~92%' },
                { label: 'Inference',   value: '~150ms (On-Device)' },
                { label: 'Model Size',  value: '8.8 MB' },
                { label: 'App Version', value: '1.0.0' },
              ].map((row, i, arr) => (
                <InfoRow
                  key={row.label}
                  label={row.label}
                  value={row.value}
                  isFirst={i === 0}
                  isLast={i === arr.length - 1}
                />
              ))}
            </View>
          </Animated.View>

          {/* ── Supported Crops ── */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.sectionLabel}>PHILIPPINE CROPS SUPPORTED</Text>
            <View style={styles.cropsCard}>
              {[
                { emoji: '🍅', name: 'Kamatis',        en: 'Tomato' },
                { emoji: '🌽', name: 'Mais',            en: 'Corn' },
                { emoji: '🥔', name: 'Patatas',         en: 'Potato' },
                { emoji: '🍆', name: 'Talong',          en: 'Eggplant' },
                { emoji: '🌶️', name: 'Sili',            en: 'Pepper' },
                { emoji: '🍌', name: 'Saging',          en: 'Banana' },
                { emoji: '🥭', name: 'Mangga',          en: 'Mango' },
                { emoji: '🍠', name: 'Kamoteng Kahoy',  en: 'Cassava' },
                { emoji: '🌾', name: 'Palay',           en: 'Rice' },
                { emoji: '🥬', name: 'Repolyo',         en: 'Cabbage' },
              ].map((c, i) => (
                <View key={i} style={styles.cropItem}>
                  <Text style={styles.cropItemEmoji}>{c.emoji}</Text>
                  <Text style={styles.cropItemName}>{c.name}</Text>
                  <Text style={styles.cropItemEn}>{c.en}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* ── Settings ── */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.sectionLabel}>SETTINGS</Text>
            <View style={[styles.card, { overflow: 'hidden' }]}>
              {[
                { label: 'Shutter Sound',         desc: 'Play sound on capture',            val: shutterSound,  set: setShutterSound },
                { label: 'Auto-Save Scans',        desc: 'Save results to diagnostic logs',  val: autoSave,      set: setAutoSave },
                { label: 'High-Precision Mode',    desc: 'Run model at FP16 precision',      val: highPrecision, set: setHighPrecision },
                { label: 'Push Notifications',     desc: 'Alerts for disease risk forecasts',val: notifications, set: setNotifications },
              ].map((item, i, arr) => (
                <SettingRow
                  key={item.label}
                  label={item.label}
                  desc={item.desc}
                  value={item.val}
                  onChange={item.set}
                  isFirst={i === 0}
                  isLast={i === arr.length - 1}
                />
              ))}
            </View>
          </Animated.View>

          {/* ── Danger Zone ── */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.sectionLabel}>DATA & ACCOUNT</Text>
            <View style={[styles.card, { overflow: 'hidden' }]}>
              <ScaleButton style={[styles.dangerRow, { borderBottomWidth: 1, borderBottomColor: Colors.borderNavy }]} onPress={handleClearHistory}>
                <Text style={styles.dangerText}>🗑  Clear All Scan Logs</Text>
                <Text style={styles.dangerDesc}>Delete all diagnostic records permanently</Text>
              </ScaleButton>
              <ScaleButton style={styles.dangerRow} onPress={handleSignOut}>
                <Text style={styles.dangerText}>🚪 Sign Out</Text>
                <Text style={styles.dangerDesc}>Log out of your account</Text>
              </ScaleButton>
            </View>
          </Animated.View>

          {/* Footer */}
          <View style={styles.footer}>
            <StylizedLeafLogo color="rgba(46,125,50,0.20)" size={32} />
            <Text style={styles.footerTitle}>AgriScan</Text>
            <Text style={styles.footerSub}>
              AI-Powered Plant Disease Detection for Philippine Farmers{'\n'}
              Built for CALABARZON · Cordillera · Mindanao · Visayas
            </Text>
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  content:   { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md,
    backgroundColor: Colors.backgroundDark,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    ...Shadow.card,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 38, height: 38, borderRadius: Radius.md,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.borderNavy, ...Shadow.card,
  },
  headerTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: Colors.textPrimary, letterSpacing: 0.3 },
  headerSub:   { fontFamily: Fonts.bold, fontSize: 8, color: Colors.teal, letterSpacing: 1, marginTop: 1 },

  scroll: { paddingBottom: 120 },

  // Profile card
  profileCard: {
    margin: Spacing.lg, backgroundColor: Colors.surface, borderRadius: Radius.xl,
    padding: Spacing.xl, alignItems: 'center', borderWidth: 1.5,
    borderColor: Colors.borderNavy, gap: 6, ...Shadow.navy,
  },
  avatarCircle: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: Colors.cream, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: Colors.teal + '30', marginBottom: 4,
    ...Shadow.card,
  },
  avatarText:   { fontFamily: Fonts.headingExtra, fontSize: 28, color: Colors.teal },
  profileName:  { fontFamily: Fonts.headingExtra, fontSize: FontSize.xl, color: Colors.textPrimary },
  profileEmail: { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textMuted },
  nodeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4,
    backgroundColor: Colors.cream, borderRadius: Radius.full,
    paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: Colors.borderCream,
  },
  nodeDot:       { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.tealLight },
  nodeBadgeText: { fontFamily: Fonts.bold, fontSize: 9, color: Colors.teal, letterSpacing: 0.8 },

  // Sections
  sectionLabel: {
    fontFamily: Fonts.bold, fontSize: 11, color: Colors.textMuted,
    letterSpacing: 1, marginTop: Spacing.md, marginBottom: 6,
    paddingHorizontal: Spacing.lg,
  },
  card: {
    marginHorizontal: Spacing.lg,
    borderWidth: 1.5, borderColor: Colors.borderNavy,
    borderRadius: Radius.lg, ...Shadow.card,
  },

  // Crops grid
  cropsCard: {
    marginHorizontal: Spacing.lg, flexDirection: 'row', flexWrap: 'wrap',
    gap: Spacing.sm, backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: Spacing.md,
    borderWidth: 1.5, borderColor: Colors.borderNavy, ...Shadow.card,
  },
  cropItem: {
    width: '30%', alignItems: 'center', gap: 3,
    backgroundColor: Colors.navyMid, borderRadius: Radius.md, padding: Spacing.sm,
    borderWidth: 1, borderColor: Colors.borderNavy,
  },
  cropItemEmoji: { fontSize: 22 },
  cropItemName:  { fontFamily: Fonts.bold, fontSize: 9, color: Colors.teal, textAlign: 'center', letterSpacing: 0.2 },
  cropItemEn:    { fontFamily: Fonts.regular, fontSize: 8, color: Colors.textMuted, textAlign: 'center' },

  // Danger row
  dangerRow: {
    paddingVertical: 14, paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
  },
  dangerText: { fontFamily: Fonts.semiBold, fontSize: FontSize.sm, color: Colors.severe },
  dangerDesc: { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  // Footer
  footer: {
    alignItems: 'center', marginTop: Spacing.xl,
    marginBottom: Spacing.lg, gap: 6,
  },
  footerTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.md, color: 'rgba(46,125,50,0.40)' },
  footerSub:   { fontFamily: Fonts.regular, fontSize: 10, color: Colors.textMuted, textAlign: 'center', lineHeight: 16 },
});
