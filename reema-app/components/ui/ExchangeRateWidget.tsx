/**
 * ExchangeRateWidget — USD/SYP live rate display + converter modal
 * Mirrors Topbar.tsx logic from rima-library-system
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, Modal,
  TextInput, ScrollView, ActivityIndicator,
} from 'react-native';
import { Ionicons }        from '@expo/vector-icons';
import { useAppTheme }     from '@/theme/themeContext';
import { useExchangeRate } from '@/hooks/useExchangeRate';
import { textStyles }      from '@/theme/typography';
import { spacing }         from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { shadows }         from '@/theme/shadows';

// ── Currency Converter Modal ──────────────────────────────────
function ConverterModal({
  visible, onClose, rate, isManual, onSetManual, onClearManual,
}: {
  visible: boolean;
  onClose: () => void;
  rate: number | null;
  isManual: boolean;
  onSetManual: (r: number) => void;
  onClearManual: () => void;
}) {
  const colors = useAppTheme();
  const [amount, setAmount]         = useState('');
  const [direction, setDir]         = useState<'syp_to_usd' | 'usd_to_syp'>('syp_to_usd');
  const [manualInput, setManualInput] = useState('');
  const [editingRate, setEditingRate] = useState(false);

  const parsed  = parseFloat(amount) || 0;
  const result  = rate
    ? direction === 'syp_to_usd'
      ? parsed / rate
      : parsed * rate
    : null;

  const toggle = useCallback(() => {
    setDir((d) => d === 'syp_to_usd' ? 'usd_to_syp' : 'syp_to_usd');
    setAmount('');
  }, []);

  const handleSaveRate = useCallback(() => {
    const v = parseFloat(manualInput);
    if (!v || v <= 0) return;
    onSetManual(v);
    setManualInput('');
    setEditingRate(false);
  }, [manualInput, onSetManual]);

  const fromLabel = direction === 'syp_to_usd' ? 'ليرة سورية'  : 'دولار أمريكي';
  const toLabel   = direction === 'syp_to_usd' ? 'دولار أمريكي' : 'ليرة سورية';
  const fromFlag  = direction === 'syp_to_usd' ? '🇸🇾' : '🇺🇸';
  const toFlag    = direction === 'syp_to_usd' ? '🇺🇸' : '🇸🇾';

  const quickValues = direction === 'syp_to_usd'
    ? [100_000, 500_000, 1_000_000]
    : [1, 5, 10];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* Backdrop */}
      <TouchableOpacity
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: spacing[5] }}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <View style={{
            backgroundColor: colors.surface,
            borderRadius:    componentRadius.modal,
            overflow:        'hidden',
            ...shadows.xl,
          }}>
            {/* Header */}
            <View style={{
              flexDirection:    'row',
              alignItems:       'center',
              justifyContent:   'space-between',
              padding:          spacing[4],
              borderBottomWidth: 1,
              borderBottomColor: colors.borderLight,
            }}>
              <TouchableOpacity onPress={onClose} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
              <Text style={[textStyles.h4, { color: colors.textPrimary }]}>محول العملات</Text>
            </View>

            <ScrollView contentContainerStyle={{ padding: spacing[4], gap: spacing[4] }}>

              {/* ── Rate display + manual edit ── */}
              <View style={{
                backgroundColor: isManual ? colors.warningLight ?? colors.primaryLighter : colors.primaryLighter,
                borderRadius:    componentRadius.cardSm,
                padding:         spacing[3],
                gap:             spacing[2],
              }}>
                {/* Row: label + badge */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
                    {isManual && (
                      <View style={{
                        backgroundColor: colors.warning ?? colors.primary,
                        borderRadius:    99,
                        paddingHorizontal: spacing[2],
                        paddingVertical:   1,
                      }}>
                        <Text style={[textStyles.labelSmall, { color: '#fff', fontSize: 10 }]}>يدوي</Text>
                      </View>
                    )}
                    <TouchableOpacity
                      onPress={() => setEditingRate((e) => !e)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                      hitSlop={8}
                    >
                      <Ionicons
                        name={editingRate ? 'checkmark-outline' : 'pencil-outline'}
                        size={14}
                        color={colors.primary}
                      />
                      <Text style={[textStyles.caption, { color: colors.primary }]}>
                        {editingRate ? 'إغلاق' : 'تعديل'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={[textStyles.caption, { color: colors.textTertiary }]}>سعر الصرف الحالي</Text>
                </View>

                {/* Current rate value */}
                {rate ? (
                  <Text style={[textStyles.labelLarge, { color: colors.primary, textAlign: 'right' }]}>
                    1 $ = {rate.toLocaleString('ar-SY')} ل.س
                  </Text>
                ) : (
                  <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
                    جاري التحميل...
                  </Text>
                )}

                {/* Manual rate input — shown when editingRate */}
                {editingRate && (
                  <View style={{ gap: spacing[2], paddingTop: spacing[1] }}>
                    <View style={{ height: 1, backgroundColor: colors.borderLight }} />
                    <Text style={[textStyles.labelSmall, { color: colors.textSecondary, textAlign: 'right' }]}>
                      أدخل سعر الصرف يدوياً (ل.س لكل دولار)
                    </Text>
                    <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                      <TouchableOpacity
                        onPress={handleSaveRate}
                        style={{
                          paddingHorizontal: spacing[3],
                          paddingVertical:   spacing[2],
                          borderRadius:      componentRadius.buttonSm,
                          backgroundColor:   colors.primary,
                          justifyContent:    'center',
                        }}
                      >
                        <Text style={[textStyles.labelSmall, { color: colors.primaryContrast }]}>حفظ</Text>
                      </TouchableOpacity>
                      <TextInput
                        value={manualInput}
                        onChangeText={setManualInput}
                        keyboardType="numeric"
                        placeholder={rate ? String(Math.round(rate)) : 'مثال: 14000'}
                        placeholderTextColor={colors.textTertiary}
                        style={{
                          flex:              1,
                          height:            40,
                          borderWidth:       1.5,
                          borderColor:       manualInput ? colors.primary : colors.border,
                          borderRadius:      componentRadius.input,
                          backgroundColor:   colors.surfaceSubtle,
                          paddingHorizontal: spacing[3],
                          color:             colors.textPrimary,
                          textAlign:         'right',
                          fontSize:          16,
                        }}
                      />
                    </View>
                    {isManual && (
                      <TouchableOpacity
                        onPress={() => { onClearManual(); setEditingRate(false); }}
                        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}
                      >
                        <Text style={[textStyles.caption, { color: colors.error }]}>
                          حذف السعر اليدوي والجلب تلقائياً
                        </Text>
                        <Ionicons name="refresh-outline" size={13} color={colors.error} />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>

              {/* From input */}
              <View style={{ gap: spacing[1.5] }}>
                <Text style={[textStyles.labelMedium, { color: colors.textSecondary, textAlign: 'right' }]}>
                  {fromFlag} {fromLabel}
                </Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  placeholder="أدخل المبلغ..."
                  placeholderTextColor={colors.textTertiary}
                  style={{
                    height:            52,
                    borderWidth:       1.5,
                    borderColor:       amount ? colors.primary : colors.border,
                    borderRadius:      componentRadius.input,
                    backgroundColor:   colors.surfaceSubtle,
                    paddingHorizontal: spacing[4],
                    color:             colors.textPrimary,
                    textAlign:         'right',
                    fontSize:          18,
                    fontWeight:        'bold',
                  }}
                />
              </View>

              {/* Toggle direction */}
              <TouchableOpacity
                onPress={toggle}
                style={{
                  flexDirection:   'row',
                  alignItems:      'center',
                  justifyContent:  'center',
                  gap:             spacing[2],
                  paddingVertical: spacing[2],
                  borderRadius:    componentRadius.full,
                  borderWidth:     1,
                  borderColor:     colors.border,
                  backgroundColor: colors.surfaceMuted,
                  marginHorizontal: spacing[8],
                }}
              >
                <Ionicons name="swap-horizontal-outline" size={16} color={colors.primary} />
                <Text style={[textStyles.labelSmall, { color: colors.primary }]}>تبديل الاتجاه</Text>
              </TouchableOpacity>

              {/* Result */}
              <View style={{ gap: spacing[1.5] }}>
                <Text style={[textStyles.labelMedium, { color: colors.textSecondary, textAlign: 'right' }]}>
                  {toFlag} {toLabel}
                </Text>
                <View style={{
                  height:            52,
                  borderWidth:       1.5,
                  borderColor:       colors.primary + '60',
                  borderRadius:      componentRadius.input,
                  backgroundColor:   colors.primaryLighter,
                  paddingHorizontal: spacing[4],
                  justifyContent:    'center',
                  alignItems:        'flex-end',
                }}>
                  {result !== null && parsed > 0 ? (
                    <Text style={[textStyles.h3, { color: colors.primary }]}>
                      {direction === 'syp_to_usd'
                        ? result.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
                        : result.toLocaleString('ar-SY', { maximumFractionDigits: 0 })
                      }
                    </Text>
                  ) : (
                    <Text style={[textStyles.caption, { color: colors.textTertiary }]}>النتيجة تظهر هنا</Text>
                  )}
                </View>
              </View>

              {/* Quick reference */}
              {rate && (
                <View style={{ gap: spacing[2] }}>
                  <View style={{ height: 1, backgroundColor: colors.borderLight }} />
                  <Text style={[textStyles.labelSmall, { color: colors.textTertiary, textAlign: 'right' }]}>
                    مرجع سريع
                  </Text>
                  <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                    {quickValues.map((v) => (
                      <TouchableOpacity
                        key={v}
                        onPress={() => setAmount(String(v))}
                        style={{
                          flex:            1,
                          paddingVertical: spacing[2],
                          borderRadius:    componentRadius.buttonSm,
                          backgroundColor: colors.surfaceMuted,
                          borderWidth:     1,
                          borderColor:     colors.border,
                          alignItems:      'center',
                        }}
                      >
                        <Text style={[textStyles.labelSmall, { color: colors.textSecondary }]}>
                          {direction === 'syp_to_usd'
                            ? v.toLocaleString('ar-SY')
                            : `$${v}`
                          }
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

// ── Exchange Rate Widget (compact, for topbar) ────────────────
export function ExchangeRateWidget() {
  const colors = useAppTheme();
  const { rate, loading, error, isManual, refresh, setManualRate, clearManualRate } = useExchangeRate();
  const [converterOpen, setConverterOpen] = useState(false);

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {/* Rate pill — tap to open converter */}
        <TouchableOpacity
          onPress={() => setConverterOpen(true)}
          activeOpacity={0.8}
          style={{
            flexDirection:     'row',
            alignItems:        'center',
            gap:               spacing[1],
            backgroundColor:   colors.surfaceMuted,
            borderWidth:       1,
            borderColor:       isManual ? colors.warning ?? colors.primary : colors.border,
            borderRadius:      componentRadius.full,
            paddingHorizontal: spacing[2],
            paddingVertical:   4,
          }}
        >
          <Ionicons
            name={isManual ? 'pencil-outline' : 'trending-up-outline'}
            size={12}
            color={isManual ? colors.warning ?? colors.primary : colors.primary}
          />
          <Text style={[textStyles.caption, { color: colors.textSecondary }]}>$=</Text>
          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ width: 32 }} />
          ) : error ? (
            <Text style={[textStyles.caption, { color: colors.error }]}>اضغط للإدخال</Text>
          ) : (
            <Text style={[textStyles.labelSmall, { color: colors.primary }]}>
              {rate?.toLocaleString('ar-SY')} ل.س
            </Text>
          )}
        </TouchableOpacity>

        {/* Refresh — hidden if manual */}
        {!isManual && (
          <TouchableOpacity
            onPress={refresh}
            hitSlop={8}
            style={{
              width:           26,
              height:          26,
              borderRadius:    13,
              alignItems:      'center',
              justifyContent:  'center',
              backgroundColor: colors.surfaceMuted,
            }}
          >
            <Ionicons name="refresh-outline" size={13} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      <ConverterModal
        visible={converterOpen}
        onClose={() => setConverterOpen(false)}
        rate={rate}
        isManual={isManual}
        onSetManual={setManualRate}
        onClearManual={clearManualRate}
      />
    </>
  );
}
