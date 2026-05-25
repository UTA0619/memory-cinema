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

export default function RegisterScreen() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('入力エラー', 'すべての項目を入力してください')
      return
    }
    if (password.length < 8) {
      Alert.alert('パスワードエラー', 'パスワードは8文字以上で設定してください')
      return
    }
    if (password !== confirmPassword) {
      Alert.alert('パスワードエラー', 'パスワードが一致しません')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim(), display_name: name.trim() },
      },
    })
    setLoading(false)

    if (error) {
      Alert.alert('登録失敗', error.message)
    } else {
      Alert.alert(
        '確認メールを送信しました',
        `${email} に確認リンクを送りました。メールを確認してアカウントを有効化してください。`,
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }],
      )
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
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.heading}>新規登録</Text>
          <Text style={styles.subtitle}>あなたの映画的な思い出の旅を始めましょう</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>お名前</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="山田 太郎"
              placeholderTextColor="#444"
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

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
            <Text style={styles.label}>パスワード（8文字以上）</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#444"
              secureTextEntry
              returnKeyType="next"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>パスワード確認</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              placeholderTextColor="#444"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleRegister}
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.primaryBtnText}>アカウントを作成</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.terms}>
          登録することで、
          <Text style={styles.termsLink}>利用規約</Text>および
          <Text style={styles.termsLink}>プライバシーポリシー</Text>に同意したものとみなされます。
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  scroll: { flexGrow: 1, paddingHorizontal: 28, paddingTop: 60, paddingBottom: 40 },
  header: { marginBottom: 32 },
  backBtn: { marginBottom: 20 },
  backText: { color: '#C9A84C', fontSize: 15 },
  heading: { fontSize: 28, fontWeight: '700', color: '#F5F5F0', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#666', lineHeight: 20 },
  form: {
    backgroundColor: '#12121A',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1E1E2E',
  },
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
  primaryBtn: {
    backgroundColor: '#C9A84C',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  btnDisabled: { opacity: 0.6 },
  primaryBtnText: { color: '#000', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  terms: { marginTop: 24, fontSize: 12, color: '#444', textAlign: 'center', lineHeight: 18 },
  termsLink: { color: '#665533' },
})
