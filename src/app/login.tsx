import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Container, Field, Page } from '../components/ui';
import { isSupabaseConfigured } from '../lib/supabase';
import { C } from '../lib/theme';
import { useAuth } from '../store/auth';

export default function Login() {
  const router = useRouter();
  const { session, name, isAdmin, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setMsg('');
    if (!email.includes('@') || password.length < 6) {
      setMsg('Email không hợp lệ hoặc mật khẩu dưới 6 ký tự');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'in') {
        await signIn(email.trim(), password);
        router.replace('/');
      } else {
        const r = await signUp(email.trim(), password, fullName.trim());
        if (r.needsConfirm) setMsg('Đã gửi email xác nhận. Vui lòng kiểm tra hộp thư rồi đăng nhập.');
        else router.replace('/');
      }
    } catch (e) {
      setMsg((e as Error).message);
    }
    setBusy(false);
  };

  if (session) {
    return (
      <Page>
        <Container style={{ marginTop: 48, maxWidth: 520 }}>
          <Text style={{ fontSize: 26, fontWeight: '900' }}>XIN CHÀO, {name.toUpperCase()}</Text>
          <Text style={{ color: C.muted, marginVertical: 8 }}>{session.user.email}</Text>
          <Button label="Đơn hàng của tôi" onPress={() => router.push('/orders')} style={{ marginTop: 16 }} />
          {isAdmin ? <Button label="Trang quản trị" variant="orange" onPress={() => router.push('/admin')} style={{ marginTop: 12 }} /> : null}
          <Button label="Đăng xuất" variant="outline" onPress={async () => { await signOut(); router.replace('/'); }} style={{ marginTop: 12 }} />
        </Container>
      </Page>
    );
  }

  return (
    <Page>
      <Container style={{ marginTop: 48, maxWidth: 520 }}>
        <View style={{ flexDirection: 'row', marginBottom: 20 }}>
          {(['in', 'up'] as const).map((m) => (
            <Pressable key={m} onPress={() => setMode(m)} style={{ marginRight: 24 }}>
              <Text style={{ fontSize: 26, fontWeight: '800', color: mode === m ? C.black : '#aaa' }}>{m === 'in' ? 'ĐĂNG NHẬP' : 'ĐĂNG KÝ'}</Text>
            </Pressable>
          ))}
        </View>
        {!isSupabaseConfigured ? (
          <Text style={{ color: C.red, marginBottom: 12 }}>Chưa cấu hình Supabase (.env) nên chưa thể đăng nhập — đang ở chế độ demo.</Text>
        ) : null}
        {mode === 'up' ? <Field label="Họ tên" value={fullName} onChangeText={setFullName} /> : null}
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Field label="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry onSubmitEditing={submit} />
        {msg ? <Text style={{ color: msg.startsWith('Đã gửi') ? C.green : C.red, marginBottom: 10 }}>{msg}</Text> : null}
        <Button label={mode === 'in' ? 'Đăng nhập' : 'Tạo tài khoản'} loading={busy} onPress={submit} />
      </Container>
    </Page>
  );
}
