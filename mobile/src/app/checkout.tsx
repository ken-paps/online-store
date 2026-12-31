import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiFetch } from '@/lib/api';
import { formatKes } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { Button } from '@/components/Button';
import { colors, radii, spacing } from '@/theme';
import type { Order } from '@/types/api';

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { cartItems, cartSummary, refreshCart } = useStore();

  const [address, setAddress] = useState('');
  const [mpesaPhone, setMpesaPhone] = useState(user?.phone ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const handleCheckout = async () => {
    setError(null);
    if (address.trim().length < 5) {
      setError('Please enter your delivery estate, street, and apartment/house.');
      return;
    }
    if (!mpesaPhone.trim()) {
      setError('Please enter your M-Pesa phone number (e.g. 0712345678).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ data: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          delivery_address: address.trim(),
          mpesa_phone: mpesaPhone.trim(),
        }),
      });
      await refreshCart();
      setConfirmedOrder(res.data);
    } catch (err: any) {
      setError(err?.message || 'Could not place order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <View style={[styles.confirmScreen, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={38} color="#FFFFFF" />
        </View>
        <Text style={styles.confirmEyebrow}>ORDER CONFIRMED</Text>
        <Text style={styles.confirmTitle}>Thank you for shopping with us!</Text>
        <Text style={styles.confirmSubtitle}>
          Your simulated M-Pesa payment has been received and your order is being prepared.
        </Text>

        <View style={styles.receiptCard}>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Order Number</Text>
            <Text style={styles.receiptValue}>{confirmedOrder.order_number}</Text>
          </View>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>M-Pesa Ref</Text>
            <Text style={styles.receiptValue}>{confirmedOrder.payment_ref}</Text>
          </View>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Phone</Text>
            <Text style={styles.receiptValue}>{confirmedOrder.mpesa_phone}</Text>
          </View>
          <View style={[styles.receiptRow, styles.receiptTotalRow]}>
            <Text style={styles.receiptTotalLabel}>Total Paid</Text>
            <Text style={styles.receiptTotalValue}>
              {formatKes(confirmedOrder.total_kes)}
            </Text>
          </View>
        </View>

        <Button
          title="View Order History"
          onPress={() => router.replace('/(tabs)/profile')}
          style={{ width: '100%' }}
        />
        <Button
          title="Continue Shopping"
          variant="outline"
          onPress={() => router.replace('/(tabs)')}
          style={{ width: '100%', marginTop: spacing.sm }}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Delivery Details</Text>
        <Text style={styles.fieldLabel}>Delivery Address</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="e.g. Kilimani, Argwings Kodhek Rd, Apt 4B"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[styles.input, styles.textArea]}
        />

        <Text style={styles.sectionTitle}>M-Pesa Payment (Simulated)</Text>
        <Text style={styles.fieldLabel}>M-Pesa Phone Number</Text>
        <TextInput
          value={mpesaPhone}
          onChangeText={setMpesaPhone}
          placeholder="0712345678 or 254712345678"
          placeholderTextColor={colors.textMuted}
          keyboardType="phone-pad"
          style={styles.input}
        />

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary ({cartSummary.items_count} items)</Text>
          {cartItems.map((item) => (
            <View key={item.id} style={styles.summaryRow}>
              <Text style={styles.summaryLabel} numberOfLines={1}>
                {item.quantity}x {item.product.name} ({item.size})
              </Text>
              <Text style={styles.summaryValue}>{formatKes(item.line_total_kes)}</Text>
            </View>
          ))}
          <View style={[styles.summaryRow, styles.divider]}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatKes(cartSummary.subtotal_kes)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>{formatKes(cartSummary.delivery_fee_kes)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.divider]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatKes(cartSummary.total_kes)}</Text>
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          title={`Pay ${formatKes(cartSummary.total_kes)} via M-Pesa`}
          onPress={handleCheckout}
          loading={submitting}
          disabled={cartItems.length === 0}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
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
  textArea: {
    height: 88,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 8,
    marginTop: spacing.sm,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  summaryLabel: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  divider: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '500',
  },
  confirmScreen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  checkCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  confirmEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
    color: colors.success,
  },
  confirmTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  confirmSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 10,
    marginBottom: spacing.xl,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  receiptLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  receiptValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  receiptTotalRow: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  receiptTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  receiptTotalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.success,
  },
});
