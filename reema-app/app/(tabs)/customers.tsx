/**
 * Customers Screen
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, FlatList, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter }         from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header }            from '@/components/ui/Header';
import { SearchInput }       from '@/components/ui/SearchInput';
import { CustomerCard }      from '@/components/cards/CustomerCard';
import { EmptyState }        from '@/components/ui/EmptyState';
import { spacing }           from '@/theme/spacing';
import { shadows }           from '@/theme/shadows';
import { useDebounce }       from '@/hooks/useDebounce';

import { customersApiService } from '@/services/customers.service';
import { useAppTheme }       from '@/theme/themeContext';

export default function CustomersScreen() {
  const colors = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [allCustomers, setAllCustomers] = useState<import('@/types').Customer[]>([]);
  const debounced = useDebounce(search, 300);

  const loadCustomers = async () => {
    try {
      const res = await customersApiService.getAll({ pageSize: 200 });
      setAllCustomers(res.items); // always update, even if empty
    } catch { /* API failed */ }
  };

  useEffect(() => { loadCustomers(); }, []);

  const filtered = useMemo(() => {
    const q = debounced.toLowerCase();
    return allCustomers.filter((c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone?.includes(q) ||
      c.email?.toLowerCase().includes(q)
    );
  }, [debounced, allCustomers]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="العملاء" />

      <View style={{
        backgroundColor:  colors.surface,
        paddingHorizontal: spacing[4],
        paddingVertical:   spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
      }}>
        <SearchInput value={search} onChangeText={setSearch} placeholder="ابحث عن عميل..." />
      </View>

      {filtered.length === 0 ? (
        <EmptyState icon="people-outline" title="لا يوجد عملاء" message="لا توجد نتائج مطابقة" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{
            padding:      spacing[4],
            gap:          spacing[2],
            paddingBottom: insets.bottom + spacing[6],
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); loadCustomers().finally(() => setRefreshing(false)); }}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item, index }) => (
            <CustomerCard
              customer={item}
              index={index}
              onPress={() => router.push(`/customers/${item.id}` as any)}
            />
          )}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push('/customers/form')}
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
