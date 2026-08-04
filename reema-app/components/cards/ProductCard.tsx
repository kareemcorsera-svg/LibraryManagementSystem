/**
 * ProductCard — Product display card for grids and lists
 */

import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons }         from '@expo/vector-icons';
import Animated             from 'react-native-reanimated';
import { useStaggerItem }   from '@/utils/animations';
import { Badge }            from '@/components/ui/Badge';
import { useAppTheme }      from '@/theme/themeContext';
import { componentRadius }  from '@/theme/radius';
import { textStyles }       from '@/theme/typography';
import { spacing }          from '@/theme/spacing';
import { shadows }          from '@/theme/shadows';
import { formatCurrency, getStockStatus, getStockStatusConfig } from '@/utils';
import type { Product } from '@/types';

type CardLayout = 'grid' | 'list';

interface ProductCardProps {
  product:    Product;
  layout?:    CardLayout;
  index?:     number;
  onPress?:   () => void;
  onAddToCart?: () => void;
}

export function ProductCard({
  product,
  layout    = 'grid',
  index     = 0,
  onPress,
  onAddToCart,
}: ProductCardProps) {
  const colors = useAppTheme();
  const animStyle  = useStaggerItem(index, 60);
  const stockStatus = getStockStatus(product.stock, product.minStock);
  const stockCfg   = getStockStatusConfig(colors)[stockStatus];

  if (layout === 'list') {
    return (
      <Animated.View style={animStyle}>
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.85}
          style={{
            flexDirection:   'row',
            alignItems:      'center',
            backgroundColor: colors.surface,
            borderRadius:    componentRadius.cardSm,
            padding:         spacing[3],
            gap:             spacing[3],
            ...shadows.card,
          }}
        >
          <View style={{
            width:           56,
            height:          56,
            borderRadius:    componentRadius.image,
            backgroundColor: colors.surfaceMuted,
            overflow:        'hidden',
          }}>
            {product.image ? (
              <Image source={{ uri: product.image }} style={{ width: 56, height: 56 }} resizeMode="cover" />
            ) : (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="cube-outline" size={24} color={colors.textTertiary} />
              </View>
            )}
          </View>
          <View style={{ flex: 1, gap: 3, alignItems: 'flex-end' }}>
            <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]} numberOfLines={1}>
              {product.name}
            </Text>
            <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
              {product.sku} · {product.categoryName}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
              <Badge label={stockCfg.label} size="sm" style={{ backgroundColor: stockCfg.bgColor }} />
              <Text style={[textStyles.labelMedium, { color: colors.textSecondary }]}>
                {product.stock} {product.unit}
              </Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: spacing[1.5] }}>
            <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
              {formatCurrency(product.price)}
            </Text>
            {onAddToCart && (
              <TouchableOpacity
                onPress={onAddToCart}
                style={{
                  width: 32, height: 32, borderRadius: 16,
                  backgroundColor: colors.primary,
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Ionicons name="add" size={18} color={colors.primaryContrast} />
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[animStyle, { flex: 1 }]}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={{
          backgroundColor: colors.surface,
          borderRadius:    componentRadius.card,
          overflow:        'hidden',
          ...shadows.card,
        }}
      >
        <View style={{ aspectRatio: 1, backgroundColor: colors.surfaceMuted }}>
          {product.image ? (
            <Image source={{ uri: product.image }} style={{ flex: 1 }} resizeMode="cover" />
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="cube-outline" size={40} color={colors.textTertiary} />
            </View>
          )}
          {stockStatus !== 'in_stock' && (
            <View style={{
              position: 'absolute', top: spacing[2], right: spacing[2],
              backgroundColor: stockCfg.bgColor, borderRadius: 99,
              paddingHorizontal: spacing[1.5], paddingVertical: 2,
            }}>
              <Text style={[textStyles.labelSmall, { color: stockCfg.color }]}>
                {stockCfg.label}
              </Text>
            </View>
          )}
        </View>
        <View style={{ padding: spacing[3], gap: spacing[1] }}>
          <Text style={[textStyles.labelMedium, { color: colors.textPrimary }]} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
            {product.categoryName}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing[1] }}>
            <TouchableOpacity
              onPress={onAddToCart}
              style={{
                width: 30, height: 30, borderRadius: 15,
                backgroundColor: colors.primaryLight,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Ionicons name="add" size={16} color={colors.primary} />
            </TouchableOpacity>
            <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
              {formatCurrency(product.price)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
