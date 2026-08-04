/**
 * Barcode Scanner Screen
 */

import React, { useState } from 'react';
import { View, Text, Alert, Modal, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { BarcodeScanner } from '@/components/barcode/BarcodeScanner';
import { BarcodeManualInput } from '@/components/barcode/BarcodeManualInput';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { formatCurrency, getStockStatus, getStockStatusConfig } from '@/utils';
import { productsApiService } from '@/services/products.service';
import { useCartStore } from '@/store/cartStore';
import type { Product } from '@/types';

export default function BarcodeScannerScreen() {
  const colors = useAppTheme();
  const router = useRouter();
  const { addItem } = useCartStore();
  
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);

  const searchBarcode = async (barcode: string) => {
    console.log('Searching for barcode:', barcode);
    
    setIsLoading(true);
    try {
      // Search for product by barcode from API
      const product = await productsApiService.searchByBarcode(barcode);
      
      if (product) {
        setScannedProduct(product);
        setShowResult(true);
        setShowManualInput(false);
      } else {
        Alert.alert(
          'منتج غير موجود',
          `الباركود: ${barcode}\nلم يتم العثور على منتج بهذا الباركود`,
          [
            { text: 'حسناً', style: 'cancel' },
            { 
              text: 'إضافة منتج جديد', 
              onPress: () => {
                router.back();
                router.push('/products/form' as any);
              }
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ أثناء البحث عن المنتج');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScan = (barcode: string) => {
    searchBarcode(barcode);
  };

  const handleManualInput = (barcode: string) => {
    searchBarcode(barcode);
  };

  const handleAddToCart = () => {
    if (scannedProduct) {
      addItem(scannedProduct);
      Alert.alert('تم', 'تمت إضافة المنتج للسلة بنجاح');
      setShowResult(false);
      setScannedProduct(null);
    }
  };

  const handleViewProduct = () => {
    if (scannedProduct) {
      router.push(`/products/${scannedProduct.id}` as any);
    }
  };

  const handleClose = () => {
    setShowResult(false);
    setScannedProduct(null);
  };

  return (
    <View style={{ flex: 1 }}>
      {!showManualInput ? (
        <BarcodeScanner
          onScan={handleScan}
          onClose={() => router.back()}
        />
      ) : (
        <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: spacing[4] }}>
          <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
            <View style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: colors.primaryLight,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: spacing[3],
            }}>
              <Ionicons name="barcode-outline" size={40} color={colors.primary} />
            </View>
            <Text style={[textStyles.h3, { color: colors.textPrimary }]}>
              البحث عن منتج
            </Text>
            <Text style={[textStyles.bodySmall, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing[2] }]}>
              أدخل رقم الباركود أو استخدم الكاميرا
            </Text>
          </View>

          <BarcodeManualInput
            onSubmit={handleManualInput}
            onScanPress={() => setShowManualInput(false)}
          />

          <Button
            label="إغلاق"
            onPress={() => router.back()}
            variant="ghost"
            fullWidth
            style={{ marginTop: spacing[4] }}
          />
        </View>
      )}

      {/* Toggle Manual Input Button - Floating on Scanner */}
      {!showManualInput && (
        <View style={{
          position: 'absolute',
          bottom: spacing[8],
          left: spacing[4],
          right: spacing[4],
        }}>
          <Button
            label="إدخال يدوي"
            onPress={() => setShowManualInput(true)}
            variant="outline"
            fullWidth
            icon={<Ionicons name="keypad-outline" size={18} color={colors.primary} />}
            style={{
              backgroundColor: 'rgba(255,255,255,0.95)',
              borderColor: colors.primary,
            }}
          />
        </View>
      )}

      {/* Product Result Modal */}
      <Modal
        visible={showResult && !!scannedProduct}
        transparent
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'flex-end',
        }}>
          <View style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: spacing[6],
            gap: spacing[4],
            maxHeight: '80%',
          }}>
            {/* Header */}
            <View style={{ alignItems: 'center', gap: spacing[2] }}>
              <View style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: colors.successLight,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Ionicons name="checkmark-circle" size={40} color={colors.success} />
              </View>
              <Text style={[textStyles.h3, { color: colors.textPrimary }]}>
                تم العثور على المنتج!
              </Text>
            </View>

            {scannedProduct && (
              <Card style={{ gap: spacing[3] }}>
                {/* Product Name */}
                <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right' }]}>
                  {scannedProduct.name}
                </Text>

                {/* Barcode & SKU */}
                <View style={{ flexDirection: 'row', gap: spacing[2], justifyContent: 'flex-end' }}>
                  <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                    {scannedProduct.barcode}
                  </Text>
                  <Ionicons name="barcode-outline" size={16} color={colors.textTertiary} />
                </View>

                {/* Category */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>
                    {scannedProduct.categoryName}
                  </Text>
                  <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                    الفئة
                  </Text>
                </View>

                {/* Price */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={[textStyles.h3, { color: colors.primary }]}>
                    {formatCurrency(scannedProduct.price)}
                  </Text>
                  <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                    السعر
                  </Text>
                </View>

                {/* Stock Status */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', gap: spacing[2], alignItems: 'center' }}>
                    <Badge
                      label={getStockStatusConfig(colors)[getStockStatus(scannedProduct.stock, scannedProduct.minStock)].label}
                      style={{
                        backgroundColor: getStockStatusConfig(colors)[getStockStatus(scannedProduct.stock, scannedProduct.minStock)].bgColor,
                      }}
                    />
                    <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>
                      {scannedProduct.stock} {scannedProduct.unit}
                    </Text>
                  </View>
                  <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                    المخزون
                  </Text>
                </View>
              </Card>
            )}

            {/* Actions */}
            <View style={{ gap: spacing[3] }}>
              <Button
                label="إضافة للسلة"
                onPress={handleAddToCart}
                variant="primary"
                fullWidth
                icon={<Ionicons name="cart-outline" size={18} color={colors.primaryContrast} />}
              />
              
              <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                <Button
                  label="عرض التفاصيل"
                  onPress={handleViewProduct}
                  variant="outline"
                  style={{ flex: 1 }}
                />
                <Button
                  label="مسح آخر"
                  onPress={handleClose}
                  variant="outline"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
