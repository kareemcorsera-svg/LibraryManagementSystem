import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons }  from '@expo/vector-icons';
import { Header }    from '@/components/ui/Header';
import { Card }      from '@/components/ui/Card';
import { Avatar }    from '@/components/ui/Avatar';
import { Badge }     from '@/components/ui/Badge';
import { Button }    from '@/components/ui/Button';
import { textStyles } from '@/theme/typography';
import { spacing }    from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { shadows }    from '@/theme/shadows';
import { useAuthStore } from '@/store/authStore';
import { formatDate }   from '@/utils';
import { useAppTheme }  from '@/theme/themeContext';
import api from '@/services/api';

export default function ProfileScreen() {
  const colors = useAppTheme();
  const insets   = useSafeAreaInsets();
  const { user } = useAuthStore();

  const [pwdOpen, setPwdOpen]         = useState(false);
  const [currentPwd, setCurrentPwd]   = useState('');
  const [newPwd, setNewPwd]           = useState('');
  const [confirmPwd, setConfirmPwd]   = useState('');
  const [saving, setSaving]           = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]         = useState(false);

  if (!user) return null;

  const roleLabel = user.role === 'admin' ? 'مدير النظام'
    : user.role === 'cashier' ? 'كاشير'
    : 'مسؤول المخزن';

  const handleChangePassword = async () => {
    if (!currentPwd || !newPwd || !confirmPwd) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول'); return;
    }
    if (newPwd.length < 6) {
      Alert.alert('خطأ', 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل'); return;
    }
    if (newPwd !== confirmPwd) {
      Alert.alert('خطأ', 'كلمة المرور الجديدة وتأكيدها غير متطابقتين'); return;
    }
    setSaving(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: currentPwd,
        newPassword:     newPwd,
      });
      Alert.alert('تم', 'تم تغيير كلمة المرور بنجاح');
      setPwdOpen(false);
      setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
    } catch (e: any) {
      Alert.alert('خطأ', e?.response?.data?.message || 'فشل في تغيير كلمة المرور');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="الملف الشخصي" showBack />
      <ScrollView
        contentContainerStyle={{
          padding: spacing[4], gap: spacing[4],
          paddingBottom: insets.bottom + spacing[6],
          alignItems: 'center',
        }}
      >
        {/* Avatar */}
        <View style={{ alignItems: 'center', gap: spacing[2], paddingVertical: spacing[4] }}>
          <Avatar name={user.name} size="2xl" />
          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>{user.name}</Text>
          <Badge label={roleLabel} variant="primary" />
        </View>

        {/* Info */}
        <Card style={{ width: '100%', gap: spacing[3] }}>
          {[
            { icon: 'mail-outline',     label: 'البريد الإلكتروني', value: user.email },
            { icon: 'call-outline',     label: 'الهاتف',            value: user.phone ?? 'غير محدد' },
            { icon: 'calendar-outline', label: 'تاريخ الانضمام',   value: formatDate(user.createdAt) },
          ].map(({ icon, label, value }) => (
            <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[textStyles.bodySmall, { color: colors.textPrimary }]}>{value}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{label}</Text>
                <Ionicons name={icon as any} size={16} color={colors.textTertiary} />
              </View>
            </View>
          ))}
        </Card>

        {/* Change password button */}
        <TouchableOpacity
          onPress={() => setPwdOpen(true)}
          style={{
            width:          '100%',
            flexDirection:  'row',
            alignItems:     'center',
            justifyContent: 'space-between',
            backgroundColor: colors.surface,
            borderRadius:   componentRadius.card,
            padding:        spacing[4],
            borderWidth:    1,
            borderColor:    colors.border,
            ...shadows.card,
          }}
        >
          <Ionicons name="chevron-back" size={18} color={colors.textTertiary} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>تغيير كلمة المرور</Text>
            <View style={{
              width: 40, height: 40, borderRadius: 20,
              backgroundColor: `${colors.warning}18`,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.warning} />
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Change Password Modal */}
      <Modal visible={pwdOpen} transparent animationType="fade" onRequestClose={() => setPwdOpen(false)}>
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: spacing[5] }}
          activeOpacity={1}
          onPress={() => setPwdOpen(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={{
              backgroundColor: colors.surface,
              borderRadius:    componentRadius.modal,
              padding:         spacing[6],
              gap:             spacing[4],
              ...shadows.xl,
            }}>
              {/* Header */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <TouchableOpacity onPress={() => setPwdOpen(false)}>
                  <Ionicons name="close" size={22} color={colors.textSecondary} />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                  <Text style={[textStyles.h4, { color: colors.textPrimary }]}>تغيير كلمة المرور</Text>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.warning} />
                </View>
              </View>

              {/* Current password */}
              <View style={{ gap: spacing[1] }}>
                <Text style={[textStyles.labelSmall, { color: colors.textSecondary, textAlign: 'right' }]}>
                  كلمة المرور الحالية *
                </Text>
                <View style={{
                  flexDirection: 'row', alignItems: 'center',
                  borderWidth: 1.5, borderColor: currentPwd ? colors.primary : colors.border,
                  borderRadius: componentRadius.input, backgroundColor: colors.surfaceSubtle,
                  paddingHorizontal: spacing[3], height: 48,
                }}>
                  <TouchableOpacity onPress={() => setShowCurrent(v => !v)} hitSlop={8}>
                    <Ionicons name={showCurrent ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textTertiary} />
                  </TouchableOpacity>
                  <TextInput
                    value={currentPwd}
                    onChangeText={setCurrentPwd}
                    secureTextEntry={!showCurrent}
                    placeholder="••••••••"
                    placeholderTextColor={colors.textTertiary}
                    style={{ flex: 1, color: colors.textPrimary, textAlign: 'right', fontSize: 15 }}
                  />
                </View>
              </View>

              {/* New password */}
              <View style={{ gap: spacing[1] }}>
                <Text style={[textStyles.labelSmall, { color: colors.textSecondary, textAlign: 'right' }]}>
                  كلمة المرور الجديدة *
                </Text>
                <View style={{
                  flexDirection: 'row', alignItems: 'center',
                  borderWidth: 1.5, borderColor: newPwd ? colors.primary : colors.border,
                  borderRadius: componentRadius.input, backgroundColor: colors.surfaceSubtle,
                  paddingHorizontal: spacing[3], height: 48,
                }}>
                  <TouchableOpacity onPress={() => setShowNew(v => !v)} hitSlop={8}>
                    <Ionicons name={showNew ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textTertiary} />
                  </TouchableOpacity>
                  <TextInput
                    value={newPwd}
                    onChangeText={setNewPwd}
                    secureTextEntry={!showNew}
                    placeholder="••••••••"
                    placeholderTextColor={colors.textTertiary}
                    style={{ flex: 1, color: colors.textPrimary, textAlign: 'right', fontSize: 15 }}
                  />
                </View>
              </View>

              {/* Confirm new password */}
              <View style={{ gap: spacing[1] }}>
                <Text style={[textStyles.labelSmall, { color: colors.textSecondary, textAlign: 'right' }]}>
                  تأكيد كلمة المرور *
                </Text>
                <View style={{
                  flexDirection: 'row', alignItems: 'center',
                  borderWidth: 1.5,
                  borderColor: confirmPwd ? (confirmPwd === newPwd ? colors.success : colors.error) : colors.border,
                  borderRadius: componentRadius.input, backgroundColor: colors.surfaceSubtle,
                  paddingHorizontal: spacing[3], height: 48,
                }}>
                  <Ionicons
                    name={confirmPwd ? (confirmPwd === newPwd ? 'checkmark-circle' : 'close-circle') : 'lock-closed-outline'}
                    size={18}
                    color={confirmPwd ? (confirmPwd === newPwd ? colors.success : colors.error) : colors.textTertiary}
                  />
                  <TextInput
                    value={confirmPwd}
                    onChangeText={setConfirmPwd}
                    secureTextEntry
                    placeholder="••••••••"
                    placeholderTextColor={colors.textTertiary}
                    style={{ flex: 1, color: colors.textPrimary, textAlign: 'right', fontSize: 15 }}
                  />
                </View>
              </View>

              <Button
                label="تغيير كلمة المرور"
                onPress={handleChangePassword}
                variant="primary"
                fullWidth
                loading={saving}
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
