/**
 * Products Screen — Browse & manage products
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, ScrollView, FlatList,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter }         from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SearchInput }       from '@/components/ui/SearchInput';
import { ProductCard }       from '@/components/cards/ProductCard';
import { Badge }             from '@/components/ui/Badge';
import { EmptyState }        from '@/components/ui/EmptyState';
import { Header }            from '@/components/ui/Header';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { shadows }           from '@/theme/shadows';
import { componentRadius }   from '@/theme/radius';
import { useDebounce }       from '@/hooks/useDebounce';
import { useCartStore }      from '@/store/cartStore';

import { productsApiService } from '@/services/products.service';
import { useAppTheme }       from '@/theme/themeContext';

type Layout = 'grid' | 'list';

export default function ProductsScreen() {
  const colors = useAppTheme();
  const router          = useRouter();
  const insets          = useSafeAreaInsets();
  const { addItem }     = useCartStore();

  const [search, setSearch]           = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [layout, setLayout]           = useState<Layout>('grid');
  const [refreshing, setRefreshing]   = useState(false);
  const [allProducts, setAllProducts] = useState<import('@/types').Product[]>([]);
  const [apiCategories, setApiCategories] = useState<{ id: string; name: string }[]>([]);

  const debouncedSearch = useDebounce(search, 300);

  // Load from API
  const loadProducts = async () => {
    try {
      const [res, cats] = await Promise.all([
        productsApiService.getAll({ pageSize: 200 }),
        productsApiService.getCategories(),
      ]);
      setAllProducts(res.items);
      if (cats.length) setApiCategories(cats.map((c: any) => ({ id: c.id, name: c.nameEn ?? c.name ?? c.nameAr })));
    } catch { /* API failed — list stays empty */ }
  };

  useEffect(() => { loadProducts(); }, []);

  const filtered = useMemo(() => {
    return allProducts.filter((p) => {
      const matchSearch = !debouncedSearch ||
        p.name.includes(debouncedSearch) ||
        p.sku.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchCat = !selectedCat || p.categoryId === selectedCat;
      return matchSearch && matchCat;
    });
  }, [debouncedSearch, selectedCat, allProducts]);

  const categories = useMemo(() => [
    { id: null, name: 'الكل', count: allProducts.length },
    ...apiCategories
      .filter((c) => allProducts.some((p) => p.categoryId === c.id))
      .map((c) => ({
        id:    c.id,
        name:  c.name,
        count: allProducts.filter((p) => p.categoryId === c.id).length,
      })),
  ], [allProducts, apiCategories]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <Header
        title="المنتجات"
        actions={[
          {
            icon: layout === 'grid' ? 'list-outline' : 'grid-outline',
            onPress: () => setLayout((l) => l === 'grid' ? 'list' : 'grid'),
          },
        ]}
      />

      {/* Search */}
      <View style={{
        backgroundColor:  colors.surface,
        paddingHorizontal: spacing[4],
        paddingVertical:   spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
      }}>
        <SearchInput
          value={search}
          onChangeText={setSearch}
          placeholder="ابحث باسم المنتج أو الكود..."
        />
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{
          paddingHorizontal: spacing[4],
          paddingVertical:   spacing[2.5],
          flexDirection:     'row',
          alignItems:        'center',
          gap:               spacing[2],
        }}
      >
        {categories.map((cat) => {
          const active = selectedCat === cat.id;
          return (
            <TouchableOpacity
              key={String(cat.id)}
              onPress={() => setSelectedCat(cat.id)}
              activeOpacity={0.7}
              style={{
                flexDirection:     'row',
                alignItems:        'center',
                justifyContent:    'center',
                gap:               6,
                paddingHorizontal: 14,
                paddingVertical:   10,
                minHeight:         40,
                borderRadius:      20,
                backgroundColor:   active ? colors.primary : colors.surfaceElevated,
                borderWidth:       1.5,
                borderColor:       active ? colors.primary : colors.borderStrong,
                marginRight:       spacing[2],
              }}
            >
              <Text
                style={{
                  fontSize:    13,
                  fontWeight:  '600',
                  color:       active ? colors.primaryContrast : colors.textPrimary,
                  lineHeight:  18,
                  includeFontPadding: false,
                  textAlignVertical: 'center',
                }}
                numberOfLines={1}
              >
                {cat.name}
              </Text>
              <View style={{
                backgroundColor:   active ? 'rgba(255,255,255,0.3)' : colors.primaryLight,
                borderRadius:      10,
                paddingHorizontal: 6,
                paddingVertical:   2,
                minWidth:          20,
                alignItems:        'center',
              }}>
                <Text style={{
                  fontSize:   11,
                  fontWeight: '700',
                  color:      active ? colors.primaryContrast : colors.primary,
                  lineHeight: 16,
                  includeFontPadding: false,
                }}>
                  {cat.count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Results count */}
      <View style={{
        paddingHorizontal: spacing[4],
        paddingVertical:   spacing[2],
      }}>
        <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
          {filtered.length} منتج
        </Text>
      </View>

      {/* Products */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="cube-outline"
          title="لا توجد منتجات"
          message="لا توجد منتجات مطابقة لبحثك"
          actionLabel="إعادة تعيين"
          onAction={() => { setSearch(''); setSelectedCat(null); }}
        />
      ) : layout === 'grid' ? (
        <FlatList
          key="grid"
          data={filtered}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: spacing[3] }}
          contentContainerStyle={{
            padding:      spacing[4],
            gap:          spacing[3],
            paddingBottom: insets.bottom + spacing[6],
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); loadProducts().finally(() => setRefreshing(false)); }}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item, index }) => (
            <ProductCard
              product={item}
              layout="grid"
              index={index}
              onPress={() => router.push(`/products/${item.id}` as any)}
              onAddToCart={() => addItem(item)}
            />
          )}
        />
      ) : (
        <FlatList
          key="list"
          data={filtered}
          keyExtractor={(p) => p.id}
          numColumns={1}
          contentContainerStyle={{
            padding:      spacing[4],
            gap:          spacing[2],
            paddingBottom: insets.bottom + spacing[6],
          }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <ProductCard
              product={item}
              layout="list"
              index={index}
              onPress={() => router.push(`/products/${item.id}` as any)}
              onAddToCart={() => addItem(item)}
            />
          )}
        />
      )}

      {/* FAB — Add product */}
      <TouchableOpacity
        onPress={() => router.push('/products/form' as any)}
        style={{
          position:        'absolute',
          bottom:          insets.bottom + spacing[5],
          left:            spacing[5],
          width:           56,
          height:          56,
          borderRadius:    28,
          backgroundColor: colors.primary,
          alignItems:      'center',
          justifyContent:  'center',
          ...shadows.primary,
        }}
      >
        <Ionicons name="add" size={28} color={colors.primaryContrast} />
      </TouchableOpacity>
    </View>
  );
}
