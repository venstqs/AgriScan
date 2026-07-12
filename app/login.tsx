// AgriScan — Login Screen (Firebase)
// Email/password auth with farming tips and mottos.

import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, Radius, FontSize, Fonts, Shadow } from '../constants/Colors';
import { StylizedLeafLogo } from '../components/Icons';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

const FARMING_TIPS = [
  "Tip: Scan leaves early in the morning for best lighting.",
  "Motto: Healthy crops, wealthy harvest.",
  "Tip: Make sure the diseased area is centered in the camera.",
  "Motto: Empowering Filipino farmers through AI.",
  "Tip: Avoid harsh shadows on the leaf when scanning.",
  "Did you know? AgriScan works 100% offline in the fields."
];

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex(prev => (prev + 1) % FARMING_TIPS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setLoading(false);
      navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    } catch (error: any) {
      // If user doesn't exist, try to sign up automatically for simplicity
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        handleSignUp();
      } else {
        setLoading(false);
        Alert.alert('Login Failed', error.message);
      }
    }
  };

  const handleSignUp = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      setLoading(false);
      navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    } catch (error: any) {
      setLoading(false);
      Alert.alert('Registration Failed', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <View style={styles.logoBadge}>
              <StylizedLeafLogo color={Colors.teal} size={48} />
            </View>
            <Text style={styles.title}>AgriScan</Text>
            <Text style={styles.subtitle}>Protect your crops with AI</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="farmer@example.com"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                  editable={!loading}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                />
              </View>

              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnText}>Sign In / Register</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.tipBox}>
            <Text style={styles.tipText} key={tipIndex}>
              {FARMING_TIPS[tipIndex]}
            </Text>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#222B27' }, // Deep Olive Green background
  keyboardView: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.lg },
  logoContainer: { alignItems: 'center', marginBottom: Spacing.xl },
  logoBadge: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  title: { fontFamily: Fonts.headingExtra, fontSize: 32, color: '#FFFFFF', marginBottom: 8 },
  subtitle: { fontFamily: Fonts.regular, fontSize: FontSize.md, color: '#BAD1C2', textAlign: 'center' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    ...Shadow.elevated,
  },
  form: { gap: Spacing.md },
  inputGroup: { gap: 8 },
  label: { fontFamily: Fonts.semiBold, fontSize: FontSize.sm, color: '#19201D' },
  input: {
    backgroundColor: '#F4F6F5', // Off-white card input
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, height: 52,
    fontFamily: Fonts.regular, fontSize: FontSize.md, color: '#19201D',
  },
  btn: {
    backgroundColor: '#4FA095', // Sea Teal button
    borderRadius: Radius.md, height: 52,
    alignItems: 'center', justifyContent: 'center', marginTop: Spacing.sm,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { fontFamily: Fonts.bold, fontSize: FontSize.md, color: '#FFFFFF', letterSpacing: 0.5 },
  tipBox: {
    marginTop: Spacing.xl, padding: Spacing.md, borderRadius: Radius.lg,
    backgroundColor: '#2D3B36', // Muted Surface Green
    minHeight: 80, justifyContent: 'center',
  },
  tipText: {
    fontFamily: Fonts.semiBold, fontSize: FontSize.sm, color: '#BAD1C2',
    textAlign: 'center', lineHeight: 20,
  }
});
