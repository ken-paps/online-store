import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatKes } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Toast } from '@/components/Toast';
import { colors, radii, spacing } from '@/theme';

export default function BagScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    cartItems,
    cartSummary,
    refreshCart,
    updateCartQuantity,
    removeCartItem,
  } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshCart();
    } finally {
      setRefreshing(false);
    }
  };

  const handleStep = async (itemId: number, nextQty: number) => {
    setBusyId(itemId);
    try {
      if (nextQty <= 0) {
        await removeCartItem(itemId);
        showToast('Item removed from bag');
      } else {
        await updateCartQuantity(itemId, nextQty);
      }
    } catch (err: any) {
      showToast(err?.message || 'Could not update quantity');
    } finally {
      setBusyId(null);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Bag</Text>
        </View>
        <EmptyState
          icon="bag-outline"
          title="Sign in to view your bag"
          subtitle="Keep your items synced and check out quickly with M-Pesa."
          actionLabel="Sign In"
          onAction={() => router.push('/(tabs)/profile')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Bag</Text>
        <Text style={styles.subtitle}>
          {cartSummary.items_count} {cartSummary.items_count === 1 ? 'item' : 'items'}
        </Text>
      </View>

      <FlatList
        data={cartItems}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.text}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable onPress={() => router.push(`/product/${item.product.id}`)}>
              <Image
                source={{ uri: item.product.images[0] }}
                style={styles.image}
                resizeMode="cover"
              />
            </Pressable>

            <View style={styles.details}>
              <View style={styles.rowBetween}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.product.name}
                </Text>
                <Pressable
                  onPress={() => handleStep(item.id, 0)}
                  disabled={busyId === item.id}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                </Pressable>
              </View>

              <Text style={styles.meta}>
                Size {item.size} · {item.color}
              </Text>

              <View style={[styles.rowBetween, styles.bottomRow]}>
                <Text style={styles.price}>{formatKes(item.line_total_kes)}</Text>

                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => handleStep(item.id, item.quantity - 1)}
                    disabled={busyId === item.id}
                    style={styles.stepBtn}
                  >
                    <Ionicons name="remove" size={16} color={colors.text} />
                  </Pressable>
                  <Text style={styles.qty}>{item.quantity}</Text>
                  <Pressable
                    onPress={() => handleStep(item.id, item.quantity + 1)}
                    disabled={busyId === item.id}
                    style={styles.stepBtn}
                  >
                    <Ionicons name="add" size={16} color={colors.text} />
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="bag-outline"
            title="Your bag is empty"
            subtitle="Explore the latest collection and add pieces you love."
            actionLabel="Start Shopping"
            onAction={() => router.push('/(tabs)')}
          />
        }
      />

      {cartItems.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatKes(cartSummary.subtotal_kes)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery (Nairobi & environs)</Text>
            <Text style={styles.summaryValue}>{formatKes(cartSummary.delivery_fee_kes)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatKes(cartSummary.total_kes)}</Text>
          </View>
          <Button
            title={`Checkout · ${formatKes(cartSummary.total_kes)}`}
            onPress={() => router.push('/checkout')}
            style={{ marginTop: spacing.md }}
          />
        </View>
      )}

      <Toast message={toast} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  image: {
    width: 88,
    height: 104,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  details: {
    flex: 1,
    justifyContent: 'space-between',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  bottomRow: {
    marginTop: spacing.md,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    paddingHorizontal: 4,
    paddingVertical: 4,
    gap: 10,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    minWidth: 18,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  totalRow: {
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
});
