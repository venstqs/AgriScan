// AgriScan — Scan Logbook v3
// iOS whitish-green theme, filterable, animated rows, delete confirmation
// Fully functional: loads from Supabase, shows severity, confidence, notes

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, Animated, TextInput, Modal, Pressable, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, Shadow, FontSize, Fonts } from '../../constants/Colors';
import { TrashIcon, LeafIcon, StylizedLeafLogo, AlertIcon, CheckIcon, LogsIcon, SearchIcon } from '../../components/Icons';
import { getScanHistory, deleteScanRecord, clearScanHistory, ScanRecord } from '../../ml/storage';
import Svg, { Path, Circle } from 'react-native-svg';

// ── Severity helpers ──────────────────────────────────────────────────────────
const getSevColor = (s: string) => {
  switch (s) {
    case 'healthy':  return Colors.tealLight;
    case 'mild':     return Colors.mild;
    case 'moderate': return Colors.moderate;
    case 'severe':   return Colors.severe;
    default:         return Colors.sage;
  }
};

const getSevBg = (s: string) => {
  switch (s) {
    case 'healthy':  return 'rgba(52,199,89,0.08)';
    case 'mild':     return 'rgba(255,204,0,0.08)';
    case 'moderate': return 'rgba(255,149,0,0.08)';
    case 'severe':   return 'rgba(255,59,48,0.08)';
    default:         return Colors.cream;
  }
};

// ── Spring Scale Button ───────────────────────────────────────────────────────
const ScaleButton = ({ onPress, style, children }: { onPress: () => void; style?: any; children: React.ReactNode }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn  = () => Animated.spring(scale, { toValue: 0.95, friction: 8, tension: 60, useNativeDriver: true }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1.0,  friction: 5, tension: 40, useNativeDriver: true }).start();
  return (
    <TouchableOpacity onPress={onPress} onPressIn={onIn} onPressOut={onOut} activeOpacity={1}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
};

// ── Record Detail Modal ───────────────────────────────────────────────────────
const RecordDetailModal = ({ record, visible, onClose, onDelete }: {
  record: ScanRecord | null;
  visible: boolean;
  onClose: () => void;
  onDelete: (id: string) => void;
}) => {
  if (!record) return null;
  const sevColor = getSevColor(record.severity);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={dm.overlay}>
        <Pressable style={dm.backdrop} onPress={onClose} />
        <View style={dm.sheet}>
          <View style={dm.handle} />

          {/* Image (if available) */}
          {record.imageUri ? (
            <View style={dm.imageBox}>
              <Image source={{ uri: record.imageUri }} style={dm.image} resizeMode="cover" />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)']} style={dm.imageOverlay}>
                <Text style={dm.imageLabel}>{record.crop.toUpperCase()} · {record.date}</Text>
              </LinearGradient>
            </View>
          ) : (
            <View style={[dm.imageBox, dm.imagePlaceholder]}>
              <LeafIcon color={Colors.teal + '40'} size={48} />
            </View>
          )}

          <View style={dm.body}>
            {/* Header */}
            <View style={dm.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={dm.diseaseTitle}>{record.disease}</Text>
                <Text style={dm.cropSub}>{record.crop.toUpperCase()}</Text>
              </View>
              <View style={[dm.sevBadge, { backgroundColor: sevColor + '15', borderColor: sevColor + '40' }]}>
                {record.severity === 'healthy'
                  ? <CheckIcon color={sevColor} size={11} />
                  : <AlertIcon color={sevColor} size={11} />}
                <Text style={[dm.sevText, { color: sevColor }]}>{record.severity.toUpperCase()}</Text>
              </View>
            </View>

            {/* Stats row */}
            <View style={dm.statsRow}>
              <View style={dm.statCard}>
                <Text style={[dm.statVal, { color: Colors.teal }]}>{(record.confidence * 100).toFixed(1)}%</Text>
                <Text style={dm.statLbl}>Confidence</Text>
              </View>
              <View style={dm.statCard}>
                <Text style={dm.statVal}>{record.date}</Text>
                <Text style={dm.statLbl}>Date Scanned</Text>
              </View>
              <View style={dm.statCard}>
                <Text style={dm.statVal}>{record.time}</Text>
                <Text style={dm.statLbl}>Time</Text>
              </View>
            </View>

            {/* Notes */}
            {record.notes ? (
              <View style={dm.notesBox}>
                <Text style={dm.notesLabel}>📝 Field Notes</Text>
                <Text style={dm.notesText}>{record.notes}</Text>
              </View>
            ) : null}

            {/* Actions */}
            <View style={dm.actions}>
              <ScaleButton style={dm.closeBtn} onPress={onClose}>
                <Text style={dm.closeBtnText}>Close</Text>
              </ScaleButton>
              <ScaleButton
                style={dm.deleteBtn}
                onPress={() => {
                  onClose();
                  Alert.alert('Delete Record', 'Remove this scan log?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => onDelete(record.id) },
                  ]);
                }}
              >
                <View style={dm.deleteBtnInner}>
                  <TrashIcon color={Colors.severe} size={16} />
                  <Text style={dm.deleteBtnText}>Delete</Text>
                </View>
              </ScaleButton>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const dm = StyleSheet.create({
  overlay:  { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    maxHeight: '85%', ...Shadow.elevated,
  },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.15)', alignSelf: 'center', marginTop: 10 },
  imageBox:        { height: 180, overflow: 'hidden' },
  image:           { width: '100%', height: '100%' },
  imagePlaceholder:{ backgroundColor: Colors.navyMid, alignItems: 'center', justifyContent: 'center' },
  imageOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
    justifyContent: 'flex-end', paddingHorizontal: Spacing.lg, paddingBottom: 10,
  },
  imageLabel: { color: 'rgba(255,255,255,0.85)', fontFamily: Fonts.bold, fontSize: 11, letterSpacing: 0.8 },

  body: { padding: Spacing.lg, gap: Spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  diseaseTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.xl, color: Colors.textPrimary },
  cropSub:      { fontFamily: Fonts.bold, fontSize: 10, color: Colors.textMuted, letterSpacing: 0.8, marginTop: 2 },
  sevBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, alignSelf: 'flex-start',
  },
  sevText: { fontFamily: Fonts.bold, fontSize: 10, letterSpacing: 0.5 },

  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: {
    flex: 1, backgroundColor: Colors.navyMid, borderRadius: Radius.md,
    padding: Spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: Colors.borderNavy,
  },
  statVal: { fontFamily: Fonts.headingExtra, fontSize: FontSize.md, color: Colors.textPrimary },
  statLbl: { fontFamily: Fonts.semiBold, fontSize: 9, color: Colors.textMuted, marginTop: 2, letterSpacing: 0.4 },

  notesBox: {
    backgroundColor: Colors.cream, borderRadius: Radius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.borderCream,
  },
  notesLabel: { fontFamily: Fonts.bold, fontSize: FontSize.xs, color: Colors.teal, marginBottom: 4 },
  notesText:  { fontFamily: Fonts.regular, fontSize: FontSize.sm, color: Colors.textBody, lineHeight: 19 },

  actions: { flexDirection: 'row', gap: Spacing.sm, marginTop: 4 },
  closeBtn: {
    flex: 1, backgroundColor: Colors.teal, borderRadius: Radius.lg,
    paddingVertical: 13, alignItems: 'center', ...Shadow.card,
  },
  closeBtnText: { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: '#FFFFFF' },
  deleteBtn: {
    flex: 0.45, backgroundColor: 'rgba(255,59,48,0.07)', borderRadius: Radius.lg,
    paddingVertical: 13, alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(255,59,48,0.20)',
  },
  deleteBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  deleteBtnText:  { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: Colors.severe },
});

// ── Animated History Row ──────────────────────────────────────────────────────
const HistoryRow = ({
  item, index, onPress, onDelete,
}: { item: ScanRecord; index: number; onPress: () => void; onDelete: (id: string) => void }) => {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 300, delay: Math.min(index * 50, 300), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, delay: Math.min(index * 50, 300), useNativeDriver: true }),
    ]).start();
  }, []);

  const sevColor = getSevColor(item.severity);
  const sevBgColor = getSevBg(item.severity);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <ScaleButton style={styles.historyRow} onPress={onPress}>
        {/* Left severity strip */}
        <View style={[styles.rowStripe, { backgroundColor: sevColor }]} />

        {/* Leaf icon */}
        <View style={[styles.iconBox, { backgroundColor: sevBgColor, borderColor: sevColor + '30' }]}>
          <LeafIcon color={sevColor} size={22} />
        </View>

        {/* Content */}
        <View style={styles.rowContent}>
          <View style={styles.rowTop}>
            <Text style={styles.rowDisease} numberOfLines={1}>{item.disease}</Text>
            <View style={[styles.rowSevBadge, { backgroundColor: sevColor + '15', borderColor: sevColor + '35' }]}>
              <Text style={[styles.rowSevText, { color: sevColor }]}>
                {item.severity.charAt(0).toUpperCase() + item.severity.slice(1)}
              </Text>
            </View>
          </View>
          <Text style={styles.rowCrop}>{item.crop}</Text>
          <View style={styles.rowMeta}>
            <Text style={styles.rowDate}>{item.date} · {item.time}</Text>
            <Text style={[styles.rowConf, { color: Colors.teal }]}>{(item.confidence * 100).toFixed(0)}%</Text>
          </View>
          {item.notes ? (
            <View style={styles.notesBadge}>
              <Text style={styles.notesBadgeText} numberOfLines={1}>📝 {item.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Chevron */}
        <View style={styles.chevron}>
          <Text style={styles.chevronText}>›</Text>
        </View>
      </ScaleButton>
    </Animated.View>
  );
};

// ── Main History Screen ───────────────────────────────────────────────────────
export default function HistoryScreen() {
  const [records, setRecords]       = useState<ScanRecord[]>([]);
  const [filter, setFilter]         = useState('All');
  const [search, setSearch]         = useState('');
  const [loading, setLoading]       = useState(false);
  const [selectedRecord, setSelected] = useState<ScanRecord | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation<any>();

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getScanHistory();
      setRecords(data);
    } catch (e) {
      console.error('History load error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
    const unsub = navigation.addListener('focus', loadHistory);
    return unsub;
  }, [navigation, loadHistory]);

  const FILTERS = ['All', 'Severe', 'Moderate', 'Mild', 'Healthy'];

  const displayed = records.filter(r => {
    const matchFilter = filter === 'All' || r.severity === filter.toLowerCase();
    const q = search.toLowerCase();
    const matchSearch = !search || r.disease.toLowerCase().includes(q) || r.crop.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const handleDelete = async (id: string) => {
    const ok = await deleteScanRecord(id);
    if (ok) setRecords(prev => prev.filter(r => r.id !== id));
  };

  const handleClearAll = () => {
    Alert.alert('Clear All Logs', 'Delete all scan records? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All', style: 'destructive',
        onPress: async () => {
          const ok = await clearScanHistory();
          if (ok) setRecords([]);
          else Alert.alert('Error', 'Could not clear logs. Please try again.');
        },
      },
    ]);
  };

  const openRecord = (record: ScanRecord) => {
    setSelected(record);
    setModalVisible(true);
  };

  // Summary stats
  const severeCount  = records.filter(r => r.severity === 'severe').length;
  const healthyCount = records.filter(r => r.severity === 'healthy').length;
  const moderateCount= records.filter(r => r.severity === 'moderate').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBadge}>
            <LogsIcon color={Colors.teal} size={20} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Scan Logs</Text>
            <Text style={styles.headerSub}>{records.length} DIAGNOSTIC RECORDS</Text>
          </View>
        </View>
        {records.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.clearAllBtn} activeOpacity={0.7}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          {[
            { val: records.length, label: 'Total', color: Colors.teal, bg: Colors.cream },
            { val: severeCount,    label: 'Severe',  color: Colors.severe,   bg: 'rgba(255,59,48,0.07)' },
            { val: moderateCount,  label: 'Moderate',color: Colors.moderate, bg: 'rgba(255,149,0,0.07)' },
            { val: healthyCount,   label: 'Healthy', color: Colors.tealLight,bg: 'rgba(52,199,89,0.07)' },
          ].map((s, i) => (
            <View key={i} style={[styles.sumCard, { backgroundColor: s.bg, borderColor: s.color + '25' }]}>
              <Text style={[styles.sumVal, { color: s.color }]}>{s.val}</Text>
              <Text style={styles.sumLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <SearchIcon color={Colors.textMuted} size={15} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search disease or crop..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <View style={styles.clearBtn}>
                <Text style={styles.clearBtnText}>✕</Text>
              </View>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter Pills */}
        <View style={styles.filtersRow}>
          {FILTERS.map(f => {
            const isActive = filter === f;
            const color = f === 'Severe' ? Colors.severe : f === 'Moderate' ? Colors.moderate : f === 'Mild' ? Colors.mild : f === 'Healthy' ? Colors.tealLight : Colors.teal;
            return (
              <TouchableOpacity
                key={f}
                style={[
                  styles.filterPill,
                  isActive && { backgroundColor: color, borderColor: color },
                ]}
                onPress={() => setFilter(f)}
                activeOpacity={0.75}
              >
                <Text style={[styles.filterText, isActive && { color: '#FFFFFF' }]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Record count */}
        <View style={styles.countRow}>
          <Text style={styles.countText}>
            {displayed.length} {displayed.length === 1 ? 'record' : 'records'}
            {filter !== 'All' ? ` · ${filter}` : ''}
          </Text>
        </View>

        {/* List */}
        {displayed.length === 0 ? (
          <View style={styles.emptyState}>
            <LogsIcon color="rgba(46, 125, 50, 0.18)" size={52} />
            <Text style={styles.emptyTitle}>
              {records.length === 0 ? 'No scans yet' : 'No matching records'}
            </Text>
            <Text style={styles.emptyText}>
              {records.length === 0
                ? 'Run a leaf scan to start building your diagnostic log.'
                : 'Try changing the filter or search term.'}
            </Text>
            {records.length === 0 && (
              <ScaleButton
                style={styles.scanNowBtn}
                onPress={() => navigation.navigate('Scan')}
              >
                <Text style={styles.scanNowBtnText}>Start Scanning →</Text>
              </ScaleButton>
            )}
          </View>
        ) : (
          <FlatList
            data={displayed}
            keyExtractor={item => item.id}
            renderItem={({ item, index }) => (
              <HistoryRow
                item={item}
                index={index}
                onPress={() => openRecord(item)}
                onDelete={handleDelete}
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={{ height: Spacing.xs }} />}
            onRefresh={loadHistory}
            refreshing={loading}
          />
        )}
      </View>

      {/* Detail Modal */}
      <RecordDetailModal
        record={selectedRecord}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onDelete={(id) => {
          handleDelete(id);
          setModalVisible(false);
        }}
      />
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
  headerLeft:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 38, height: 38, borderRadius: Radius.md,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.borderNavy, ...Shadow.card,
  },
  headerTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: Colors.textPrimary, letterSpacing: 0.3 },
  headerSub:   { fontFamily: Fonts.bold, fontSize: 8, color: Colors.teal, letterSpacing: 1, marginTop: 1 },
  clearAllBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,59,48,0.07)',
    borderWidth: 1, borderColor: 'rgba(255,59,48,0.20)',
  },
  clearAllText: { fontFamily: Fonts.bold, fontSize: FontSize.xs, color: Colors.severe },

  // Summary
  summaryRow: { flexDirection: 'row', marginHorizontal: Spacing.lg, marginTop: Spacing.md, gap: Spacing.xs },
  sumCard: {
    flex: 1, borderRadius: Radius.md, paddingVertical: Spacing.sm, alignItems: 'center',
    borderWidth: 1.5, ...Shadow.card,
  },
  sumVal:   { fontFamily: Fonts.headingExtra, fontSize: FontSize.xl, lineHeight: 24 },
  sumLabel: { fontFamily: Fonts.bold, fontSize: 8, color: Colors.textMuted, marginTop: 2, letterSpacing: 0.4 },

  // Search
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.lg, marginTop: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, borderWidth: 1.5,
    borderColor: Colors.borderNavy, height: 44, gap: 8,
    ...Shadow.card,
  },
  searchInput: { flex: 1, fontSize: FontSize.sm, color: Colors.textPrimary, fontFamily: Fonts.regular, height: 44 },
  clearBtn:    { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.navyLight, alignItems: 'center', justifyContent: 'center' },
  clearBtnText:{ fontSize: 10, color: Colors.textMuted, fontFamily: Fonts.bold },

  // Filters
  filtersRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.lg,
    marginTop: Spacing.sm, gap: Spacing.xs, flexWrap: 'nowrap',
  },
  filterPill: {
    paddingVertical: 6, paddingHorizontal: 12,
    borderRadius: Radius.full, backgroundColor: Colors.surface,
    borderWidth: 1.5, borderColor: Colors.borderNavy,
  },
  filterText: { fontSize: 10, color: Colors.textBody, fontFamily: Fonts.semiBold, letterSpacing: 0.3 },

  // Count
  countRow: { paddingHorizontal: Spacing.lg, marginTop: 6, marginBottom: 2 },
  countText: { fontFamily: Fonts.semiBold, fontSize: 11, color: Colors.textMuted, letterSpacing: 0.3 },

  listContent: { paddingHorizontal: Spacing.lg, paddingBottom: 120, paddingTop: Spacing.xs },

  // History row
  historyRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg, borderWidth: 1.5,
    borderColor: Colors.borderNavy,
    overflow: 'hidden', ...Shadow.card,
  },
  rowStripe:  { width: 4, alignSelf: 'stretch' },
  iconBox: {
    width: 48, height: 48, borderRadius: Radius.md,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: Spacing.sm, marginVertical: Spacing.sm,
    borderWidth: 1.5,
  },
  rowContent: { flex: 1, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm, gap: 2 },
  rowTop:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowDisease: { fontFamily: Fonts.bold, fontSize: FontSize.md, color: Colors.textPrimary, flex: 1, marginRight: 6 },
  rowSevBadge: {
    borderRadius: Radius.sm, paddingHorizontal: 7, paddingVertical: 2,
    borderWidth: 1, alignSelf: 'flex-start',
  },
  rowSevText: { fontFamily: Fonts.bold, fontSize: 9, letterSpacing: 0.4 },
  rowCrop:    { fontFamily: Fonts.semiBold, fontSize: 11, color: Colors.textMuted, letterSpacing: 0.5 },
  rowMeta:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowDate:    { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textMuted },
  rowConf:    { fontFamily: Fonts.bold, fontSize: 10, letterSpacing: 0.4 },
  notesBadge: {
    backgroundColor: Colors.cream, borderRadius: Radius.sm, paddingHorizontal: 7, paddingVertical: 3,
    marginTop: 3, alignSelf: 'flex-start',
  },
  notesBadgeText: { fontFamily: Fonts.regular, fontSize: 9, color: Colors.textBody },

  chevron:     { paddingRight: Spacing.sm },
  chevronText: { fontSize: 22, color: Colors.textMuted, lineHeight: 28 },

  // Empty
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 60, paddingHorizontal: Spacing.xl },
  emptyTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: Colors.textPrimary },
  emptyText:  { fontFamily: Fonts.regular, fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 },
  scanNowBtn: {
    backgroundColor: Colors.teal, borderRadius: Radius.full,
    paddingVertical: 12, paddingHorizontal: 28, marginTop: 8, ...Shadow.elevated,
  },
  scanNowBtnText: { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: '#FFFFFF', letterSpacing: 0.5 },
});
