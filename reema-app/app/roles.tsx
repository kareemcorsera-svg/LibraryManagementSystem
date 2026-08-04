/**
 * Roles & Permissions Screen
 */

import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons }          from '@expo/vector-icons';
import Animated              from 'react-native-reanimated';
import { Header }            from '@/components/ui/Header';
import { Card }              from '@/components/ui/Card';
import { Badge }             from '@/components/ui/Badge';
import { Checkbox }          from '@/components/ui/Checkbox';
import { BottomSheet }       from '@/components/ui/BottomSheet';
import { Avatar }            from '@/components/ui/Avatar';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { componentRadius }   from '@/theme/radius';
import { shadows }           from '@/theme/shadows';
import { useSlideUp, useStaggerItem } from '@/utils/animations';
import { DEFAULT_ROLES }     from '@/constants';
import type { Role, PermissionModule, PermissionAction } from '@/types';
import { useAppTheme } from '@/theme/themeContext';

const MODULE_LABELS: Record<PermissionModule, string> = {
  dashboard:  'لوحة التحكم',
  products:   'المنتجات',
  inventory:  'المخزون',
  sales:      'المبيعات',
  customers:  'العملاء',
  suppliers:  'الموردون',
  reports:    'التقارير',
  settings:   'الإعدادات',
  roles:      'الأدوار',
};

const ACTION_LABELS: Record<PermissionAction, string> = {
  view:   'عرض',
  create: 'إنشاء',
  edit:   'تعديل',
  delete: 'حذف',
  export: 'تصدير',
};

const ACTION_COLORS_KEYS = ['view', 'create', 'edit', 'delete', 'export'] as const;

function getActionColors(colors: ReturnType<typeof useAppTheme>): Record<PermissionAction, string> {
  return {
    view:   colors.info,
    create: colors.success,
    edit:   colors.warning,
    delete: colors.error,
    export: colors.secondary,
  };
}

function getRoleIcons(colors: ReturnType<typeof useAppTheme>): Record<string, { icon: string; color: string; bg: string }> {
  return {
    'role-admin':     { icon: 'shield-checkmark-outline', color: colors.primary, bg: colors.primaryLight },
    'role-cashier':   { icon: 'cash-outline',             color: colors.success,  bg: colors.successLight },
    'role-inventory': { icon: 'layers-outline',           color: colors.info,     bg: colors.infoLight },
  };
}

function RoleCard({ role, index, onPress }: { role: Role; index: number; onPress: () => void }) {
  const colors    = useAppTheme();
  const animStyle = useStaggerItem(index, 80);
  const ROLE_ICONS    = getRoleIcons(colors);
  const ACTION_COLORS = getActionColors(colors);
  const iconCfg   = ROLE_ICONS[role.id] ?? { icon: 'person-outline', color: colors.textSecondary, bg: colors.surfaceMuted };

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={{
          backgroundColor: colors.surface,
          borderRadius:    componentRadius.card,
          padding:         spacing[4],
          gap:             spacing[3],
          ...shadows.card,
        }}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1.5] }}>
            <Ionicons name="chevron-back" size={16} color={colors.textTertiary} />
            <View style={{ gap: 3, alignItems: 'flex-end' }}>
              <Badge label={`${role.userCount} مستخدم`} variant="neutral" size="sm" />
              {role.isSystem && <Badge label="نظام" variant="info" size="sm" />}
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <View style={{ alignItems: 'flex-end', gap: 2 }}>
              <Text style={[textStyles.h4, { color: colors.textPrimary }]}>{role.nameAr}</Text>
              <Text style={[textStyles.caption, { color: colors.textSecondary }]}>{role.description}</Text>
            </View>
            <View style={{
              width:           44,
              height:          44,
              borderRadius:    componentRadius.md,
              backgroundColor: iconCfg.bg,
              alignItems:      'center',
              justifyContent:  'center',
            }}>
              <Ionicons name={iconCfg.icon as any} size={22} color={iconCfg.color} />
            </View>
          </View>
        </View>

        {/* Permission modules */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[1.5], justifyContent: 'flex-end' }}>
          {role.permissions.map((p) => (
            <View
              key={p.module}
              style={{
                backgroundColor: colors.primaryLighter,
                borderRadius:    componentRadius.full,
                paddingHorizontal: spacing[2],
                paddingVertical:   2,
                flexDirection:   'row',
                alignItems:      'center',
                gap:             4,
              }}
            >
              <Text style={[textStyles.caption, { color: colors.primary }]}>
                {MODULE_LABELS[p.module as PermissionModule]}
              </Text>
              <Text style={[textStyles.caption, { color: colors.primaryDark, fontWeight: 'bold' }]}>
                {p.actions.length}
              </Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function PermissionsSheet({ role, visible, onClose }: { role: Role | null; visible: boolean; onClose: () => void }) {
  const colors        = useAppTheme();
  const ACTION_COLORS = getActionColors(colors);
  if (!role) return null;

  const ALL_MODULES: PermissionModule[] = [
    'dashboard', 'products', 'inventory', 'sales',
    'customers', 'suppliers', 'reports', 'settings', 'roles',
  ];
  const ALL_ACTIONS: PermissionAction[] = ['view', 'create', 'edit', 'delete', 'export'];

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={`صلاحيات: ${role.nameAr}`}
      scrollable
      snapHeight={620}
    >
      <View style={{ gap: spacing[3] }}>
        {/* Action header row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: spacing[2] }}>
            {ALL_ACTIONS.map((action) => (
              <View key={action} style={{ width: 44, alignItems: 'center' }}>
                <Text style={[textStyles.caption, { color: ACTION_COLORS[action], textAlign: 'center', fontSize: 9 }]}>
                  {ACTION_LABELS[action]}
                </Text>
              </View>
            ))}
          </View>
          <Text style={[textStyles.labelSmall, { color: colors.textSecondary }]}>الوحدة</Text>
        </View>

        {/* Divider */}
        <View style={{ height: 1, backgroundColor: colors.borderLight }} />

        {/* Permission rows */}
        {ALL_MODULES.map((module) => {
          const perm    = role.permissions.find((p) => p.module === module);
          return (
            <View
              key={module}
              style={{
                flexDirection:  'row',
                alignItems:     'center',
                justifyContent: 'space-between',
                paddingVertical: spacing[1],
              }}
            >
              {/* Checkboxes */}
              <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                {ALL_ACTIONS.map((action) => {
                  const hasAction = perm?.actions.includes(action) ?? false;
                  return (
                    <View key={action} style={{ width: 44, alignItems: 'center' }}>
                      <View style={{
                        width:           20,
                        height:          20,
                        borderRadius:    5,
                        borderWidth:     1.5,
                        borderColor:     hasAction ? ACTION_COLORS[action] : colors.border,
                        backgroundColor: hasAction ? `${ACTION_COLORS[action]}20` : 'transparent',
                        alignItems:      'center',
                        justifyContent:  'center',
                      }}>
                        {hasAction && (
                          <Ionicons name="checkmark" size={12} color={ACTION_COLORS[action]} />
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Module label */}
              <Text style={[textStyles.labelMedium, {
                color: perm ? colors.textPrimary : colors.textTertiary,
              }]}>
                {MODULE_LABELS[module]}
              </Text>
            </View>
          );
        })}
      </View>
    </BottomSheet>
  );
}

export default function RolesScreen() {
  const colors    = useAppTheme();
  const ROLE_ICONS = getRoleIcons(colors);
  const insets  = useSafeAreaInsets();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);

  const titleAnim = useSlideUp(0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="الأدوار والصلاحيات" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding:      spacing[4],
          gap:          spacing[4],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {/* Info banner */}
        <Animated.View style={titleAnim}>
          <View style={{
            flexDirection:   'row',
            alignItems:      'center',
            gap:             spacing[3],
            backgroundColor: colors.infoLight,
            borderRadius:    componentRadius.cardSm,
            padding:         spacing[3],
          }}>
            <View style={{ flex: 1, alignItems: 'flex-end', gap: 2 }}>
              <Text style={[textStyles.labelMedium, { color: colors.infoDark }]}>
                إدارة الأدوار والصلاحيات
              </Text>
              <Text style={[textStyles.caption, { color: colors.info }]}>
                اضغط على دور لعرض صلاحياته التفصيلية
              </Text>
            </View>
            <Ionicons name="shield-outline" size={28} color={colors.info} />
          </View>
        </Animated.View>

        {/* Role cards */}
        {DEFAULT_ROLES.map((role, i) => (
          <RoleCard
            key={role.id}
            role={role}
            index={i}
            onPress={() => {
              setSelectedRole(role);
              setSheetVisible(true);
            }}
          />
        ))}

        {/* Users summary */}
        <Animated.View style={useSlideUp(300)}>
          <Card style={{ gap: spacing[3] }}>
            <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right' }]}>
              إجمالي المستخدمين
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              {DEFAULT_ROLES.map((role) => {
                const iconCfg = ROLE_ICONS[role.id] ?? { icon: 'person-outline', color: colors.textSecondary, bg: colors.surfaceMuted };
                return (
                  <View key={role.id} style={{ alignItems: 'center', gap: spacing[1.5] }}>
                    <View style={{
                      width:           48,
                      height:          48,
                      borderRadius:    24,
                      backgroundColor: iconCfg.bg,
                      alignItems:      'center',
                      justifyContent:  'center',
                    }}>
                      <Ionicons name={iconCfg.icon as any} size={22} color={iconCfg.color} />
                    </View>
                    <Text style={[textStyles.h3, { color: iconCfg.color }]}>{role.userCount}</Text>
                    <Text style={[textStyles.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
                      {role.nameAr}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Card>
        </Animated.View>
      </ScrollView>

      <PermissionsSheet
        role={selectedRole}
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
      />
    </View>
  );
}
