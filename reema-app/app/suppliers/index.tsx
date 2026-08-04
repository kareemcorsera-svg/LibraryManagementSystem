import React, { useState, useMemo, useEffect } from 'react';
import { View, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter }         from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header }            from '@/components/ui/Header';
import { SearchInput }       from '@/components/ui/SearchInput';
import { SupplierCard }      from '@/components/cards/SupplierCard';
import { EmptyState }        from '@/components/ui/EmptyState';
import { spacing }           from '@/theme/spacing';
import { shadows }           from '@/theme/shadows';
import { useDebounce }       from '@/hooks/useDebounce';

import { suppliersApiService } from '@/services/suppliers.service';
import { useAppTheme }       from '@/theme/themeContext';

export default function SuppliersScreen() {
  const colors = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const [search, setSearch]       = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [allSuppliers, setAllSuppliers] = useState<import('@/types').Supplier[]>([]);
  const debounced = useDebounce(search, 300);

  const loadSuppliers = async () => {
    try {
      const res = await suppliersApiService.getAll({ pageSize: 200 });
      if (res.items.length) setAllSuppliers(res.items);
    } catch { /* API failed — list stays empty */ }
  };

  useEffect(() => { loadSuppliers(); }, []);

  const filtered = useMemo(() =>
    allSuppliers.filter((s) =>
      !debounced || s.name.includes(debounced) || s.contactPerson?.includes(debounced)
    ), [debounced, allSuppliers]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="الموردون" showBack />
      <View style={{
        backgroundColor: colors.surface,
        paddingHorizontal: spacing[4], paddingVertical: spacing[3],
        borderBottomWidth: 1, borderBottomColor: colors.borderLight,
      }}>
        <SearchInput value={search} onChangeText={setSearch} placeholder="ابحث عن مورد..." />
      </View>

      {filtered.length === 0 ? (
        <EmptyState icon="business-outline" title="لا يوجد موردون" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ padding: spacing[4], gap: spacing[2], paddingBottom: insets.bottom + spacing[6] }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); loadSuppliers().finally(() => setRefreshing(false)); }}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item, index }) => (
            <SupplierCard supplier={item} index={index} onPress={() => router.push(`/suppliers/${item.id}` as any)} />
          )}
        />
      )}

      <TouchableOpacity
        onPress={() => router.push('/suppliers/form')}
        style={{ position: 'absolute', bottom: insets.bottom + spacing[5], left: spacing[5], width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadows.primary }}
      >
        <Ionicons name="add" size={28} color={colors.primaryContrast} />
      </TouchableOpacity>
    </View>
  );
}
