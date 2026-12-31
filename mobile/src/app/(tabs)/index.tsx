import React, { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, ImageBackground, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { SafeAreaView } from 'react-native-safe-area-context'
import { apiFetch } from '@/lib/api'
import { formatKes } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useStore } from '@/context/StoreContext'
import { CategoryPill } from '@/components/CategoryPill'
import { ProductCard } from '@/components/ProductCard'
import { EmptyState } from '@/components/EmptyState'
import { Toast } from '@/components/Toast'
import { colors, radii, spacing } from '@/theme'
import type { Category, PaginatedResponse, Product } from '@/types/api'

export default function HomeScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const { favoriteIds, cartSummary, toggleFavorite } = useStore()

  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [featured, setFeatured] = useState<Product | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2200)
  }

  const loadCatalog = useCallback(
    async (opts?: { isRefresh?: boolean }) => {
      if (opts?.isRefresh) setRefreshing(true)
      else setLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams({ per_page: '24', sort: 'newest' })
        if (activeCategory !== 'all') params.set('category', activeCategory)
        if (search.trim()) params.set('search', search.trim())

        const [catRes, prodRes] = await Promise.all([apiFetch<{ data: Category[] }>('/categories'), apiFetch<PaginatedResponse<Product>>(`/products?${params.toString()}`)])

        setCategories(catRes.data)
        setProducts(prodRes.data)

        if (activeCategory === 'all' && !search.trim()) {
          const hero = prodRes.data.find((p) => p.is_featured) ?? prodRes.data[0] ?? null
          setFeatured(hero)
        }
      } catch (err: any) {
        setError(err?.message || 'Unable to load products. Check your API URL.')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [activeCategory, search],
  )

  useEffect(() => {
    const timer = setTimeout(
      () => {
        loadCatalog()
      },
      search ? 300 : 0,
    )
    return () => clearTimeout(timer)
  }, [loadCatalog, search])

  const handleToggleFavorite = async (productId: number) => {
    if (!user) {
      showToast('Sign in on Profile to save items')
      return
    }
    try {
      const added = await toggleFavorite(productId)
      showToast(added ? 'Saved to Wishlist' : 'Removed from Wishlist')
    } catch (err: any) {
      showToast(err?.message || 'Could not update wishlist')
    }
  }

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      {/* Brand Bar */}
      <View style={styles.brandRow}>
        <View>
          <Text style={styles.brandEyebrow}>EST. NAIROBI</Text>
          <Text style={styles.brandTitle}>Nairobi Threads</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/bag')} style={styles.iconButton}>
          <Ionicons name="bag-outline" size={22} color={colors.text} />
          {cartSummary.items_count > 0 && (
            <View style={styles.topBadge}>
              <Text style={styles.topBadgeText}>{cartSummary.items_count > 99 ? '99+' : cartSummary.items_count}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput value={search} onChangeText={setSearch} placeholder="Search linen shirts, hoodies, sneakers..." placeholderTextColor={colors.textMuted} style={styles.searchInput} returnKeyType="search" />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Featured Hero Banner */}
      {featured && activeCategory === 'all' && !search.trim() && (
        <Pressable onPress={() => router.push(`/product/${featured.id}`)} style={styles.heroWrap}>
          <ImageBackground source={{ uri: featured.images[0] }} style={styles.heroImage} imageStyle={styles.heroImageInner}>
            <View style={styles.heroOverlay}>
              <Text style={styles.heroTag}>NEW DROP</Text>
              <Text style={styles.heroTitle}>{featured.name}</Text>
              <View style={styles.heroFooter}>
                <Text style={styles.heroPrice}>{formatKes(featured.price_kes)}</Text>
                <View style={styles.heroCta}>
                  <Text style={styles.heroCtaText}>Shop Now</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.text} />
                </View>
              </View>
            </View>
          </ImageBackground>
        </Pressable>
      )}

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
        <CategoryPill label="All" active={activeCategory === 'all'} onPress={() => setActiveCategory('all')} />
        {categories.map((cat) => (
          <CategoryPill key={cat.id} label={cat.name} active={activeCategory === cat.slug} onPress={() => setActiveCategory(cat.slug)} />
        ))}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{activeCategory === 'all' ? (search.trim() ? 'Search Results' : 'Curated Pieces') : (categories.find((c) => c.slug === activeCategory)?.name ?? 'Collection')}</Text>
        <Text style={styles.sectionCount}>{products.length} items</Text>
      </View>
    </View>
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={loading && !refreshing ? [] : products}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadCatalog({ isRefresh: true })} tintColor={colors.text} />}
        renderItem={({ item }) => <ProductCard product={item} isFavorite={favoriteIds.has(item.id)} onPress={() => router.push(`/product/${item.id}`)} onToggleFavorite={() => handleToggleFavorite(item.id)} />}
        ListEmptyComponent={
          loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={colors.text} />
            </View>
          ) : error ? (
            <EmptyState icon="cloud-offline-outline" title="Couldn't reach the store" subtitle={error} actionLabel="Try Again" onAction={() => loadCatalog()} />
          ) : (
            <EmptyState
              icon="shirt-outline"
              title="No pieces found"
              subtitle="Try adjusting your search or switching to another category."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearch('')
                setActiveCategory('all')
              }}
            />
          )
        }
      />
      <Toast message={toast} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerBlock: {
    paddingTop: spacing.sm,
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: colors.textMuted,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: colors.text,
  },
  iconButton: {
    position: 'relative',
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 46,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  heroWrap: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroImage: {
    height: 220,
    justifyContent: 'flex-end',
  },
  heroImageInner: {
    borderRadius: radii.lg,
  },
  heroOverlay: {
    padding: spacing.lg,
    backgroundColor: 'rgba(17,17,17,0.42)',
    gap: 6,
  },
  heroTag: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.6,
    color: '#F5EFE6',
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  heroPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  heroCtaText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  categoriesScroll: {
    paddingVertical: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  row: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  center: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  topBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  topBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
})
