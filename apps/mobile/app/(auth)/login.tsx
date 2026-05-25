/* eslint-disable */
import { useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native'
import { Link, router } from 'expo-router'
import { supabase } from '../../lib/supabase'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('入力エラー', 'メールアドレスとパスワードを入力してください')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setLoading(false)
    if (error) {
      Alert.alert('ログイン失敗', error.message)
    } else {
      router.replace('/(tabs)')
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo area */}
        <View style={styles.logoArea}>
          <Text style={styles.logoIcon}>🎞</Text>
          <Text style={styles.logoTitle}>Memory Cinema</Text>
          <Text style={styles.logoTagline}>YOUR LIFE. CINEMATIC.</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.heading}>ログイン</Text>

          <View style={styles.field}>
            <Text style={styles.label}>メールアドレス</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#444"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>パスワード</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#444"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
          </View>

          <Link href="/(auth)/forgot-password" asChild>
            <TouchableOpacity style={styles.forgotLink}>
              <Text style={styles.forgotText}>パスワードを忘れた場合</Text>
            </TouchableOpacity>
          </Link>

          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.primaryBtnText}>ログイン</Text>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>または</Text>
            <View style={styles.dividerLine} />
          </View>

          <Link href="/(auth)/register" asChild>
            <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.8}>
              <Text style={styles.secondaryBtnText}>新規アカウント作成</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <Text style={styles.terms}>
          ログインすることで、
          <Text style={styles.termsLink}>利用規約</Text>および
          <Text style={styles.termsLink}>プライバシーポリシー</Text>に同意したものとみなされます。
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  scroll: { flexGrow: 1, paddingHorizontal: 28, paddingTop: 72, paddingBottom: 40 },
  logoArea: { alignItems: 'center', marginBottom: 48 },
  logoIcon: { fontSize: 52, marginBottom: 12 },
  logoTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#C9A84C',
    letterSpacing: 2,
    marginBottom: 4,
  },
  logoTagline: { fontSize: 11, color: '#555', letterSpacing: 3 },
  form: {
    backgroundColor: '#12121A',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1E1E2E',
  },
  heading: { fontSize: 22, fontWeight: '700', color: '#F5F5F0', marginBottom: 24 },
  field: { marginBottom: 16 },
  label: { fontSize: 12, color: '#888', letterSpacing: 1, marginBottom: 8, fontWeight: '600' },
  input: {
    backgroundColor: '#0A0A0F',
    borderWidth: 1,
    borderColor: '#1E1E2E',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#F5F5F0',
    fontSize: 16,
  },
  forgotLink: { alignSelf: 'flex-end', marginBottom: 24 },
  forgotText: { color: '#C9A84C', fontSize: 13 },
  primaryBtn: {
    backgroundColor: '#C9A84C',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  btnDisabled: { opacity: 0.6 },
  primaryBtnText: { color: '#000', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#1E1E2E' },
  dividerText: { color: '#444', fontSize: 12, marginHorizontal: 12 },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#C9A84C',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#C9A84C', fontSize: 16, fontWeight: '600' },
  terms: {
    marginTop: 28,
    fontSize: 12,
    color: '#444',
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: { color: '#665533' },
})
