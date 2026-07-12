// AgriScan — Philippine Plant Library v3
// Clean iOS whitish-green design with Philippine crop data
// Expandable detail cards, crop image thumbnails, full treatment modals

import React, { useState, useMemo, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ScrollView, Image, Alert, Animated, Modal,
  SafeAreaView as RNSafeAreaView, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, Shadow, FontSize, Fonts } from '../../constants/Colors';
import { DISEASE_MAP, DiseaseInfo, PH_CROPS, CROP_IMAGES } from '../../ml/diseaseMap';
import { SearchIcon, EyeIcon, FlaskIcon, LeafIcon, StylizedLeafLogo, ShieldIcon, CheckIcon, AlertIcon } from '../../components/Icons';
import Svg, { Path, Circle, Line, G } from 'react-native-svg';

// ── Spring Scale Button ────────────────────────────────────────────────────────
const ScaleButton = ({ onPress, style, children, disabled }: {
  onPress: () => void; style?: any; children: React.ReactNode; disabled?: boolean;
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn  = () => Animated.spring(scale, { toValue: 0.95, friction: 8, tension: 60, useNativeDriver: true }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1.0,  friction: 5, tension: 40, useNativeDriver: true }).start();
  return (
    <TouchableOpacity onPress={onPress} onPressIn={onIn} onPressOut={onOut} activeOpacity={1} disabled={disabled}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
};

// ── Severity helpers ───────────────────────────────────────────────────────────
const severityColor = (s: string) => {
  switch (s) {
    case 'healthy':  return Colors.tealLight;
    case 'mild':     return Colors.mild;
    case 'moderate': return Colors.moderate;
    case 'severe':   return Colors.severe;
    default:         return Colors.sage;
  }
};

const severityBg = (s: string) => {
  switch (s) {
    case 'healthy':  return 'rgba(52, 199, 89, 0.08)';
    case 'mild':     return 'rgba(255, 204, 0, 0.08)';
    case 'moderate': return 'rgba(255, 149, 0, 0.08)';
    case 'severe':   return 'rgba(255, 59, 48, 0.08)';
    default:         return Colors.cream;
  }
};

// ── Crop accent color mapping ──────────────────────────────────────────────────
const cropAccent = (crop: string): { bg: string; border: string; text: string } => {
  const map: Record<string, { bg: string; border: string; text: string }> = {
    Tomato:   { bg: 'rgba(255, 87, 34, 0.08)',  border: 'rgba(255, 87, 34, 0.25)',  text: '#BF360C' },
    Corn:     { bg: 'rgba(255, 193, 7, 0.10)',  border: 'rgba(255, 193, 7, 0.30)',  text: '#E65100' },
    Potato:   { bg: 'rgba(121, 85, 72, 0.08)',  border: 'rgba(121, 85, 72, 0.25)',  text: '#4E342E' },
    Eggplant: { bg: 'rgba(103, 58, 183, 0.08)', border: 'rgba(103, 58, 183, 0.25)', text: '#4527A0' },
    Pepper:   { bg: 'rgba(244, 67, 54, 0.08)',  border: 'rgba(244, 67, 54, 0.25)',  text: '#B71C1C' },
    Banana:   { bg: 'rgba(255, 235, 59, 0.10)', border: 'rgba(255, 235, 59, 0.35)', text: '#827717' },
    Mango:    { bg: 'rgba(255, 152, 0, 0.08)',  border: 'rgba(255, 152, 0, 0.25)',  text: '#E65100' },
    Cassava:  { bg: 'rgba(141, 110, 99, 0.08)', border: 'rgba(141, 110, 99, 0.25)', text: '#3E2723' },
    Rice:     { bg: 'rgba(139, 195, 74, 0.10)', border: 'rgba(139, 195, 74, 0.30)', text: '#33691E' },
    Cabbage:  { bg: 'rgba(0, 150, 136, 0.08)',  border: 'rgba(0, 150, 136, 0.25)',  text: '#004D40' },
  };
  return map[crop] || { bg: Colors.cream, border: Colors.borderNavy, text: Colors.textBody };
};

// ── Detail Modal ───────────────────────────────────────────────────────────────
const DetailModal = ({ item, visible, onClose }: {
  item: DiseaseInfo | null;
  visible: boolean;
  onClose: () => void;
}) => {
  if (!item) return null;
  const sevColor = severityColor(item.severity);
  const accent   = cropAccent(item.crop);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={modal.overlay}>
        <Pressable style={modal.backdrop} onPress={onClose} />
        <View style={modal.sheet}>
          {/* Handle */}
          <View style={modal.handle} />

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={modal.scrollContent}>
            {/* Crop Image */}
            <View style={modal.imageContainer}>
              <Image
                source={item.imageUrl ? { uri: item.imageUrl } : (CROP_IMAGES[item.crop] || require('../../assets/images/dataset-placeholder.jpg'))}
                style={modal.image}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.55)']}
                style={modal.imageOverlay}
              >
                <Text style={modal.imageOverlayCrop}>{item.crop.toUpperCase()} · {item.cropEmoji}</Text>
                <Text style={modal.imageOverlayName}>{item.label}</Text>
              </LinearGradient>
            </View>

            {/* Badges row */}
            <View style={modal.badgesRow}>
              <View style={[modal.sevBadge, { backgroundColor: sevColor + '15', borderColor: sevColor + '40' }]}>
                {item.severity === 'healthy'
                  ? <CheckIcon color={sevColor} size={12} />
                  : <AlertIcon color={sevColor} size={12} />}
                <Text style={[modal.sevBadgeText, { color: sevColor }]}>{item.severity.toUpperCase()}</Text>
              </View>
              <View style={[modal.cropBadge, { backgroundColor: accent.bg, borderColor: accent.border }]}>
                <Text style={[modal.cropBadgeText, { color: accent.text }]}>{item.localName}</Text>
              </View>
            </View>

            {/* Description */}
            <Text style={modal.sectionLabel}>DESCRIPTION</Text>
            <View style={modal.infoCard}>
              <Text style={modal.infoText}>{item.description}</Text>
            </View>

            {/* Philippine Context */}
            <Text style={modal.sectionLabel}>🇵🇭 PHILIPPINE CONTEXT</Text>
            <View style={modal.infoCard}>
              <Text style={modal.infoText}>{item.philippineContext}</Text>
            </View>

            {/* Symptoms */}
            <Text style={modal.sectionLabel}>VISUAL SYMPTOMS</Text>
            <View style={[modal.infoCard, { backgroundColor: 'rgba(255, 149, 0, 0.05)', borderColor: 'rgba(255, 149, 0, 0.20)' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <EyeIcon color={Colors.moderate} size={16} />
                <Text style={[modal.infoText, { flex: 1 }]}>{item.symptoms}</Text>
              </View>
            </View>

            {/* Treatment */}
            <Text style={modal.sectionLabel}>TREATMENT PLAN</Text>
            <View style={modal.treatGrid}>
              <View style={[modal.treatCard, { backgroundColor: 'rgba(46, 125, 50, 0.05)', borderColor: Colors.borderNavy }]}>
                <Text style={modal.treatCardTitle}>⚡ Immediate (Organic)</Text>
                <Text style={modal.treatCardText}>{item.organicTreatment}</Text>
              </View>
              <View style={[modal.treatCard, { backgroundColor: 'rgba(0, 122, 255, 0.04)', borderColor: 'rgba(0, 122, 255, 0.15)' }]}>
                <Text style={modal.treatCardTitle}>💊 Chemical Remedy</Text>
                <Text style={modal.treatCardText}>{item.chemicalTreatment}</Text>
              </View>
              <View style={[modal.treatCard, { backgroundColor: Colors.cream, borderColor: Colors.borderCream }]}>
                <Text style={modal.treatCardTitle}>🌱 Prevention</Text>
                <Text style={modal.treatCardText}>{item.prevention}</Text>
              </View>
            </View>
          </ScrollView>

          {/* Close Button */}
          <View style={modal.footer}>
            <ScaleButton style={modal.closeBtn} onPress={onClose}>
              <Text style={modal.closeBtnText}>Close</Text>
            </ScaleButton>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const modal = StyleSheet.create({
  overlay:    { flex: 1, justifyContent: 'flex-end' },
  backdrop:   { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '92%',
    paddingBottom: 34,
    ...Shadow.elevated,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignSelf: 'center', marginTop: 10, marginBottom: 4,
  },
  scrollContent: { paddingBottom: 20 },
  imageContainer: { height: 200, overflow: 'hidden', borderTopLeftRadius: 0, borderTopRightRadius: 0 },
  image:  { width: '100%', height: '100%' },
  imageOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 90, justifyContent: 'flex-end',
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm,
  },
  imageOverlayCrop: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontFamily: Fonts.bold, letterSpacing: 1 },
  imageOverlayName: { color: '#FFFFFF', fontSize: FontSize.xl, fontFamily: Fonts.headingExtra, lineHeight: 26 },

  badgesRow: { flexDirection: 'row', gap: Spacing.sm, padding: Spacing.lg, paddingBottom: 0 },
  sevBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1,
  },
  sevBadgeText: { fontFamily: Fonts.bold, fontSize: 10, letterSpacing: 0.5 },
  cropBadge: {
    borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1,
  },
  cropBadgeText: { fontFamily: Fonts.semiBold, fontSize: 10, letterSpacing: 0.3 },

  sectionLabel: {
    fontFamily: Fonts.bold, fontSize: 9, color: Colors.textMuted,
    letterSpacing: 1.2, marginTop: Spacing.md,
    marginHorizontal: Spacing.lg, marginBottom: 6,
  },
  infoCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.navyMid,
    borderRadius: Radius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.borderNavy,
  },
  infoText: { fontFamily: Fonts.regular, fontSize: FontSize.sm, color: Colors.textBody, lineHeight: 20 },

  treatGrid: { marginHorizontal: Spacing.lg, gap: Spacing.sm },
  treatCard: { borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1 },
  treatCardTitle: { fontFamily: Fonts.bold, fontSize: FontSize.sm, color: Colors.textPrimary, marginBottom: 4 },
  treatCardText:  { fontFamily: Fonts.regular, fontSize: FontSize.sm, color: Colors.textBody, lineHeight: 19 },

  footer: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  closeBtn: {
    backgroundColor: Colors.teal, borderRadius: Radius.lg,
    paddingVertical: 14, alignItems: 'center',
    ...Shadow.elevated,
  },
  closeBtnText: { fontFamily: Fonts.bold, fontSize: FontSize.md, color: '#FFFFFF' },
});

// ── Compact Crop Section Header ────────────────────────────────────────────────
const CropSectionHeader = ({ crop, count }: { crop: string; count: number }) => {
  const accent = cropAccent(crop);
  return (
    <View style={[sh.row, { backgroundColor: accent.bg, borderColor: accent.border }]}>
      <Text style={sh.emoji}>{DISEASE_MAP[Object.values(DISEASE_MAP).find(d => d.crop === crop)?.id ?? 0]?.cropEmoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[sh.cropName, { color: accent.text }]}>{crop}</Text>
        <Text style={sh.subtext}>{Object.values(DISEASE_MAP).find(d => d.crop === crop)?.localName?.split(' ').slice(1).join(' ') || ''}</Text>
      </View>
      <View style={[sh.countBadge, { backgroundColor: accent.border }]}>
        <Text style={[sh.countText, { color: accent.text }]}>{count}</Text>
      </View>
    </View>
  );
};
const sh = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.lg, marginTop: Spacing.md, marginBottom: 6,
    borderRadius: Radius.md, padding: Spacing.sm,
    borderWidth: 1, gap: 8,
  },
  emoji: { fontSize: 20 },
  cropName: { fontFamily: Fonts.bold, fontSize: FontSize.md, letterSpacing: 0.3 },
  subtext:  { fontFamily: Fonts.regular, fontSize: 10, color: Colors.textMuted, marginTop: 1 },
  countBadge: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full,
  },
  countText: { fontFamily: Fonts.bold, fontSize: 11 },
});

// ── Disease Card ───────────────────────────────────────────────────────────────
const DiseaseCard = ({ item, onPress, index }: {
  item: DiseaseInfo;
  onPress: () => void;
  index: number;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const sevColor = severityColor(item.severity);
  const accent   = cropAccent(item.crop);

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1, duration: 350,
      delay: Math.min(index * 40, 300),
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <ScaleButton style={styles.card} onPress={onPress}>
        {/* Severity left stripe */}
        <View style={[styles.stripe, { backgroundColor: sevColor }]} />

        <View style={styles.cardInner}>
          {/* Crop image */}
          <Image
            source={item.imageUrl ? { uri: item.imageUrl } : (CROP_IMAGES[item.crop] || require('../../assets/images/dataset-placeholder.jpg'))}
            style={styles.cardImage}
            resizeMode="cover"
          />

          {/* Content */}
          <View style={styles.cardContent}>
            <View style={styles.cardTopRow}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.label}</Text>
              <View style={[styles.sevBadge, { backgroundColor: sevColor + '15', borderColor: sevColor + '40' }]}>
                <Text style={[styles.sevBadgeText, { color: sevColor }]}>
                  {item.severity.toUpperCase()}
                </Text>
              </View>
            </View>

            <Text style={styles.cardLocalName} numberOfLines={1}>{item.localName}</Text>
            <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

            {/* Bottom row */}
            <View style={styles.cardFooter}>
              <View style={[styles.cropTag, { backgroundColor: accent.bg, borderColor: accent.border }]}>
                <Text style={[styles.cropTagText, { color: accent.text }]}>{item.crop}</Text>
              </View>
              <View style={styles.viewMore}>
                <Text style={styles.viewMoreText}>View Details →</Text>
              </View>
            </View>
          </View>
        </View>
      </ScaleButton>
    </Animated.View>
  );
};

// ── Main Library Screen ────────────────────────────────────────────────────────
export default function LibraryScreen() {
  const [search, setSearch]         = useState('');
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [modalItem, setModalItem]   = useState<DiseaseInfo | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const allDiseases = useMemo(() =>
    Object.values(DISEASE_MAP), []);

  const filtered = useMemo(() => {
    return allDiseases.filter(d => {
      const matchCrop   = selectedCrop === 'All' || d.crop === selectedCrop;
      const q = search.toLowerCase();
      const matchSearch = !search || (
        d.label.toLowerCase().includes(q) ||
        d.crop.toLowerCase().includes(q) ||
        d.localName.toLowerCase().includes(q) ||
        d.severity.toLowerCase().includes(q)
      );
      return matchCrop && matchSearch;
    });
  }, [search, selectedCrop, allDiseases]);

  const cropFilters = ['All', ...PH_CROPS];

  const openModal = useCallback((item: DiseaseInfo) => {
    setModalItem(item);
    setModalVisible(true);
  }, []);

  // Group by crop for "All" view section headers
  const renderItem = ({ item, index }: { item: DiseaseInfo; index: number }) => (
    <DiseaseCard item={item} index={index} onPress={() => openModal(item)} />
  );

  const stats = useMemo(() => ({
    total:   allDiseases.length,
    crops:   PH_CROPS.length,
    severe:  allDiseases.filter(d => d.severity === 'severe').length,
    healthy: allDiseases.filter(d => d.severity === 'healthy').length,
  }), [allDiseases]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBadge}>
            <StylizedLeafLogo color={Colors.teal} size={20} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Plant Library</Text>
            <Text style={styles.headerSub}>PHILIPPINE CROP DISEASE REFERENCE</Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {/* Stats strip */}
        <View style={styles.statsStrip}>
          {[
            { val: stats.total,   label: 'Diseases' },
            { val: stats.crops,   label: 'Crops' },
            { val: stats.severe,  label: 'Severe' },
            { val: stats.healthy, label: 'Healthy' },
          ].map((s, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={styles.statVal}>{s.val}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <SearchIcon color={Colors.textMuted} size={16} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search disease, crop, or local name..."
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

        {/* Crop Filter Pills */}
        <View style={styles.filterRow}>
          {cropFilters.map(crop => {
            const isActive = selectedCrop === crop;
            return (
              <TouchableOpacity
                key={crop}
                style={[
                  styles.filterPill,
                  isActive ? styles.filterPillActive : styles.filterPillInactive
                ]}
                onPress={() => setSelectedCrop(crop)}
                activeOpacity={0.75}
              >
                {crop !== 'All' && (
                  <Text style={{ fontSize: 13 }}>
                    {Object.values(DISEASE_MAP).find(d => d.crop === crop)?.cropEmoji || '🌿'}
                  </Text>
                )}
                <Text style={[styles.filterText, isActive ? styles.filterTextActive : styles.filterTextInactive]}>
                  {crop}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Catalog count */}
        <View style={styles.catalogMeta}>
          <Text style={styles.catalogLabel}>
            {selectedCrop === 'All' ? 'ALL PHILIPPINE CROPS' : selectedCrop.toUpperCase()}
          </Text>
          <Text style={styles.catalogCount}>{filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}</Text>
        </View>

        {/* Disease List */}
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <LeafIcon color="rgba(46, 125, 50, 0.2)" size={48} />
              <Text style={styles.emptyTitle}>No results found</Text>
              <Text style={styles.emptyText}>Try a different crop filter or search term.</Text>
            </View>
          )}
        />
      </View>

      {/* Detail Modal */}
      <DetailModal
        item={modalItem}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  content:   { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.backgroundDark,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Shadow.card,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 38, height: 38, borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.borderNavy,
    ...Shadow.card,
  },
  headerTitle: { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: Colors.textPrimary, letterSpacing: 0.3 },
  headerSub:   { fontFamily: Fonts.bold, fontSize: 8, color: Colors.teal, letterSpacing: 1, marginTop: 1 },

  // Stats strip
  statsStrip: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderNavy,
    ...Shadow.card,
  },
  statItem:  { flex: 1, alignItems: 'center' },
  statVal:   { fontFamily: Fonts.headingExtra, fontSize: FontSize.xl, color: Colors.teal },
  statLabel: { fontFamily: Fonts.semiBold, fontSize: 9, color: Colors.textMuted, marginTop: 2, letterSpacing: 0.5 },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Spacing.lg,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.borderNavy,
    height: 46,
    gap: 8,
    ...Shadow.card,
  },
  searchInput: { flex: 1, fontSize: FontSize.sm, color: Colors.textPrimary, fontFamily: Fonts.regular, height: 46 },
  clearBtn:    { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.navyLight, alignItems: 'center', justifyContent: 'center' },
  clearBtnText:{ fontSize: 10, color: Colors.textMuted, fontFamily: Fonts.bold },

  // Filter pills
  filterRow:      { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: Spacing.lg, paddingHorizontal: Spacing.lg },
  filterPill:     { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  filterPillActive:   { backgroundColor: Colors.teal, borderColor: Colors.teal },
  filterPillInactive: { backgroundColor: Colors.surface, borderColor: Colors.borderNavy },
  filterText:     { fontFamily: Fonts.semiBold, fontSize: 11 },
  filterTextActive:   { color: '#FFFFFF' },
  filterTextInactive: { color: Colors.textBody },

  // Catalog meta
  catalogMeta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm, marginTop: 4,
  },
  catalogLabel: { fontFamily: Fonts.bold, fontSize: 9, color: Colors.textMuted, letterSpacing: 1 },
  catalogCount: { fontFamily: Fonts.bold, fontSize: FontSize.xs, color: Colors.teal },

  listContent: { paddingHorizontal: Spacing.lg, paddingBottom: 120 },

  // Disease card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.borderNavy,
    flexDirection: 'row',
    overflow: 'hidden',
    ...Shadow.card,
  },
  stripe:     { width: 4, backgroundColor: Colors.teal },
  cardInner:  { flexDirection: 'row', flex: 1, padding: Spacing.sm, gap: Spacing.sm },
  cardImage:  { width: 76, height: 76, borderRadius: Radius.md, backgroundColor: Colors.navyMid },
  cardContent:{ flex: 1, gap: 3 },
  cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 },
  cardTitle:  { fontFamily: Fonts.bold, fontSize: FontSize.md, color: Colors.textPrimary, flex: 1, lineHeight: 20 },
  sevBadge: {
    borderRadius: Radius.sm, paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, alignSelf: 'flex-start',
  },
  sevBadgeText: { fontFamily: Fonts.bold, fontSize: 8, letterSpacing: 0.5 },
  cardLocalName:{ fontFamily: Fonts.semiBold, fontSize: FontSize.xs, color: Colors.teal, fontStyle: 'italic' },
  cardDesc:   { fontFamily: Fonts.regular, fontSize: FontSize.xs, color: Colors.textBody, lineHeight: 16, opacity: 0.85 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  cropTag: {
    borderRadius: Radius.sm, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1,
  },
  cropTagText: { fontFamily: Fonts.bold, fontSize: 8, letterSpacing: 0.4 },
  viewMore:    {},
  viewMoreText:{ fontFamily: Fonts.bold, fontSize: 9, color: Colors.teal, letterSpacing: 0.3 },

  // Empty
  emptyState:  { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 70, gap: 12 },
  emptyTitle:  { fontFamily: Fonts.headingExtra, fontSize: FontSize.lg, color: Colors.textPrimary },
  emptyText:   { fontFamily: Fonts.regular, fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center' },
});
