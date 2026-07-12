// AgriScan — Storage Layer (Firebase-backed)
// Auth and scan history operations using Firebase.

import { auth, db } from '../lib/firebase';
import { collection, doc, addDoc, getDocs, deleteDoc, query, where, orderBy, serverTimestamp } from 'firebase/firestore';
import { signOut as firebaseSignOut } from 'firebase/auth';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface UserSession {
  id: string;
  fullName: string;
  email: string;
}

export interface ScanRecord {
  id: string;
  crop: string;
  disease: string;
  severity: 'healthy' | 'mild' | 'moderate' | 'severe';
  confidence: number;
  date: string;
  time: string;
  imageUri: string;
  notes?: string;
}

// ── Session Helpers ─────────────────────────────────────────────────────────────

export const getSession = async (): Promise<UserSession | null> => {
  const user = auth.currentUser;
  if (!user) return null;
  return {
    id: user.uid,
    fullName: user.displayName || 'Farmer',
    email: user.email || '',
  };
};

export const signOut = async (): Promise<void> => {
  await firebaseSignOut(auth);
};

// ── Scan History Helpers ───────────────────────────────────────────────────────

const formatRecord = (id: string, data: any): ScanRecord => {
  // Fallback to current date if timestamp is missing or pending
  const created = data.createdAt ? data.createdAt.toDate() : new Date();

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateStr = `${months[created.getMonth()]} ${created.getDate()}, ${created.getFullYear()}`;

  let hours = created.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const minutes = created.getMinutes().toString().padStart(2, '0');
  const timeStr = `${hours}:${minutes} ${ampm}`;

  return {
    id: id,
    crop: data.crop,
    disease: data.disease,
    severity: data.severity,
    confidence: data.confidence,
    date: dateStr,
    time: timeStr,
    imageUri: data.imageUri || '',
    notes: data.notes || undefined,
  };
};

export const getScanHistory = async (): Promise<ScanRecord[]> => {
  try {
    const user = auth.currentUser;
    if (!user) return [];

    const historyRef = collection(db, 'scan_history');
    const q = query(historyRef, where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => formatRecord(doc.id, doc.data()));
  } catch (e) {
    console.error('getScanHistory error:', e);
    return [];
  }
};

export const saveScanRecord = async (
  record: Omit<ScanRecord, 'id' | 'date' | 'time'>
): Promise<ScanRecord> => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const historyRef = collection(db, 'scan_history');
  const docRef = await addDoc(historyRef, {
    userId: user.uid,
    crop: record.crop,
    disease: record.disease,
    severity: record.severity,
    confidence: record.confidence,
    imageUri: record.imageUri,
    notes: record.notes || null,
    createdAt: serverTimestamp(),
  });

  return formatRecord(docRef.id, {
    ...record,
    createdAt: { toDate: () => new Date() } // optimistic local date
  });
};

export const deleteScanRecord = async (id: string): Promise<boolean> => {
  try {
    await deleteDoc(doc(db, 'scan_history', id));
    return true;
  } catch (e) {
    console.error('deleteScanRecord error:', e);
    return false;
  }
};

export const clearScanHistory = async (): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user) return false;

    const historyRef = collection(db, 'scan_history');
    const q = query(historyRef, where('userId', '==', user.uid));
    const snapshot = await getDocs(q);

    const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref));
    await Promise.all(deletePromises);
    
    return true;
  } catch (e) {
    console.error('clearScanHistory error:', e);
    return false;
  }
};
