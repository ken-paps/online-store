import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiFetch } from '@/lib/api';
import { formatKes } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Toast } from '@/components/Toast';
import { colors, radii, spacing } from '@/theme';
import type { Product } from '@/types/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { favoriteIds, toggleFavorite, addToCart } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: 'dark' | 'error' } | null>(null);

  const showToast = (msg: string, tone: 'dark' | 'error' = 'dark') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{ data: Product }>(`/products/${id}`);
        setProduct(res.data);
        setSelectedSize(res.data.sizes[0] ?? 'One Size');
        setSelectedColor(res.data.colors[0] ?? 'Default');
      } catch (err: any) {
        setError(err?.message || 'Unable to load product.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleAddToBag = async () => {
    if (!product) return;
    if (!user) {
      showToast('Please sign in first to add items', 'error');
      setTimeout(() => router.push('/(tabs)/profile'), 600);
      return;
    }

    setAdding(true);
    try {
      await addToCart({
        product_id: product.id,
        size: selectedSize,
        color: selectedColor,
        quantity: 1,
      });
      showToast(`Added ${product.name} to bag`);
    } catch (err: any) {
      showToast(err?.message || 'Could not add to bag', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleFavorite = async () => {
    if (!product) return;
    if (!user) {
      showToast('Sign in to save to wishlist', 'error');
      return;
    }
    try {
      const added = await toggleFavorite(product.id);
      showToast(added ? 'Saved to Wishlist' : 'Removed from Wishlist');
    } catch (err: any) {
      showToast(err?.message || 'Could not update wishlist', 'error');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Product not found.'}</Text>
        <Button title="Go Back" onPress={() => router.back()} style={{ marginTop: 16 }} />
      </View>
    );
  }

  const isFav = favoriteIds.has(product.id);
  const stockLabel =
    product.stock_qty <= 0
      ? 'Out of stock'
      : product.stock_qty <= 5
        ? `Only ${product.stock_qty} left`
        : 'In stock';

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Image Gallery */}
        <View style={styles.galleryWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setActiveImage(idx);
            }}
          >
            {product.images.map((uri, idx) => (
              <Image
                key={`${uri}-${idx}`}
                source={{ uri }}
                style={styles.heroImage}
                resizeMode="cover"
              />
            ))}
          </ScrollView>

          <Pressable onPress={handleFavorite} style={styles.favBtn}>
            <Ionicons
              name={isFav ? 'heart' : 'heart-outline'}
              size={22}
              color={isFav ? colors.accent : colors.text}
            />
          </Pressable>

          {product.images.length > 1 && (
            <View style={styles.dots}>
              {product.images.map((_, idx) => (
                <View
                  key={idx}
                  style={[styles.dot, activeImage === idx && styles.dotActive]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.body}>
          <View style={styles.metaRow}>
            {product.category?.name ? (
              <Text style={styles.category}>{product.category.name.toUpperCase()}</Text>
            ) : null}
            <Badge
              label={stockLabel}
              tone={
                product.stock_qty <= 0
                  ? 'danger'
                  : product.stock_qty <= 5
                    ? 'accent'
                    : 'success'
              }
            />
          </View>

          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{formatKes(product.price_kes)}</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Size Selector */}
          <Text style={styles.label}>SIZE</Text>
          <View style={styles.chipsRow}>
            {product.sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <Pressable
                  key={size}
                  onPress={() => setSelectedSize(size)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {size}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Color Selector */}
          <Text style={styles.label}>COLOR</Text>
          <View style={styles.chipsRow}>
            {product.colors.map((color) => {
              const active = selectedColor === color;
              return (
                <Pressable
                  key={color}
                  onPress={() => setSelectedColor(color)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {color}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          title={
            product.stock_qty <= 0
              ? 'Out of Stock'
              : `Add to Bag · ${formatKes(product.price_kes)}`
          }
          disabled={product.stock_qty <= 0}
          loading={adding}
          onPress={handleAddToBag}
        />
      </View>

      <Toast message={toast?.msg ?? null} tone={toast?.tone} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  errorText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  galleryWrap: {
    position: 'relative',
    backgroundColor: colors.surfaceMuted,
  },
  heroImage: {
    width: SCREEN_WIDTH,
    height: 410,
  },
  favBtn: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.lg,
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  dotActive: {
    width: 18,
    backgroundColor: '#FFFFFF',
  },
  body: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: colors.textMuted,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.text,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.textMuted,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  bottomBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
