import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiFetch } from '@/lib/api';
import { formatKes, formatOrderDate } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { colors, radii, spacing } from '@/theme';
import type { Order } from '@/types/api';

function statusTone(status: Order['status']) {
  if (status === 'delivered' || status === 'paid') return 'success';
  if (status === 'shipped') return 'accent';
  return 'neutral';
}

export default function ProfileScreen() {
  const { user, login, register, logout } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Auth form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async (isRefresh = false) => {
    if (!user) return;
    if (isRefresh) setRefreshing(true);
    else setLoadingOrders(true);
    try {
      const res = await apiFetch<{ data: Order[] }>('/orders');
      setOrders(res.data);
    } catch {
      // handled gracefully by empty state
    } finally {
      setLoadingOrders(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadOrders();
    else setOrders([]);
  }, [user, loadOrders]);

  useFocusEffect(
    useCallback(() => {
      if (user) loadOrders();
    }, [user, loadOrders])
  );

  const handleAuth = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          password,
          password_confirmation: passwordConfirm,
        });
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setMode('login');
    setEmail('demo@nairobithreads.co.ke');
    setPassword('password');
    setAuthError(null);
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <Text style={styles.eyebrow}>ACCOUNT</Text>
            <Text style={styles.title}>
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </Text>
            <Text style={styles.subtitle}>
              {mode === 'login'
                ? 'Sign in to manage your bag, wishlist, and orders.'
                : 'Join Nairobi Threads for faster M-Pesa checkout.'}
            </Text>

            <View style={styles.switchRow}>
              <Pressable
                onPress={() => {
                  setMode('login');
                  setAuthError(null);
                }}
                style={[styles.switchBtn, mode === 'login' && styles.switchBtnActive]}
              >
                <Text style={[styles.switchText, mode === 'login' && styles.switchTextActive]}>
                  Sign In
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setMode('register');
                  setAuthError(null);
                }}
                style={[styles.switchBtn, mode === 'register' && styles.switchBtnActive]}
              >
                <Text style={[styles.switchText, mode === 'register' && styles.switchTextActive]}>
                  Register
                </Text>
              </Pressable>
            </View>

            <View style={styles.form}>
              {mode === 'register' && (
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Full name"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              )}
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email address"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
              {mode === 'register' && (
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Phone (e.g. 0712345678)"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              )}
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                style={styles.input}
              />
              {mode === 'register' && (
                <TextInput
                  value={passwordConfirm}
                  onChangeText={setPasswordConfirm}
                  placeholder="Confirm password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  style={styles.input}
                />
              )}

              {authError ? <Text style={styles.error}>{authError}</Text> : null}

              <Button
                title={mode === 'login' ? 'Sign In' : 'Create Account'}
                onPress={handleAuth}
                loading={submitting}
              />

              <Pressable onPress={fillDemo} style={styles.demoLink}>
                <Text style={styles.demoText}>
                  Use demo account (demo@nairobithreads.co.ke)
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadOrders(true)}
            tintColor={colors.text}
          />
        }
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            {user.phone ? <Text style={styles.userMeta}>{user.phone}</Text> : null}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Order History</Text>
          <Text style={styles.sectionCount}>{orders.length} orders</Text>
        </View>

        {loadingOrders ? (
          <ActivityIndicator style={{ marginVertical: 24 }} color={colors.text} />
        ) : orders.length === 0 ? (
          <View style={styles.emptyOrders}>
            <Ionicons name="receipt-outline" size={28} color={colors.textMuted} />
            <Text style={styles.emptyText}>No orders placed yet.</Text>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderTop}>
                <Text style={styles.orderNumber}>{order.order_number}</Text>
                <Badge label={order.status} tone={statusTone(order.status)} />
              </View>
              <Text style={styles.orderDate}>{formatOrderDate(order.created_at)}</Text>
              <Text style={styles.orderMeta}>
                {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · Ref:{' '}
                {order.payment_ref ?? 'Pending'}
              </Text>
              <View style={styles.orderBottom}>
                <Text style={styles.orderAddress} numberOfLines={1}>
                  {order.delivery_address}
                </Text>
                <Text style={styles.orderTotal}>{formatKes(order.total_kes)}</Text>
              </View>
            </View>
          ))
        )}

        <Button
          title="Sign Out"
          variant="outline"
          onPress={logout}
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  authScroll: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: colors.textMuted,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.xl,
  },
  switchRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    padding: 4,
    marginBottom: spacing.xl,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  switchBtnActive: {
    backgroundColor: colors.surface,
  },
  switchText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  switchTextActive: {
    color: colors.text,
  },
  form: {
    gap: spacing.md,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    height: 50,
    fontSize: 15,
    color: colors.text,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '500',
  },
  demoLink: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  demoText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  userEmail: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  userMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCount: {
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyOrders: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  orderCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 6,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  orderDate: {
    fontSize: 12,
    color: colors.textMuted,
  },
  orderMeta: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  orderAddress: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  orderTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
});
