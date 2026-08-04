/**
 * Image Viewer Modal - عرض الصورة بالحجم الكامل
 */

import React, { useState } from 'react';
import {
  View, Image, Modal, TouchableOpacity, Dimensions,
  StyleSheet, Text, ScrollView, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import type { ProductImage } from '@/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ImageViewerModalProps {
  visible: boolean;
  images: ProductImage[];
  initialIndex?: number;
  onClose: () => void;
}

export function ImageViewerModal({
  visible,
  images,
  initialIndex = 0,
  onClose,
}: ImageViewerModalProps) {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const currentImage = images[currentIndex];
  
  // Dynamic colors based on theme
  const overlayBg = colors.overlay;
  const textColor = '#FFFFFF'; // Always white for contrast on dark overlay

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <StatusBar backgroundColor="rgba(0,0,0,0.95)" barStyle="light-content" translucent />
      
      <View style={[styles.container, { backgroundColor: overlayBg }]}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + spacing[2] }]}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={8}
          >
            <Ionicons name="close" size={28} color={textColor} />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <Text style={[textStyles.labelLarge, { color: textColor }]}>
              {currentIndex + 1} / {images.length}
            </Text>
            {currentImage?.imageType === 'variant' && currentImage.variantName && (
              <Text style={[textStyles.caption, { color: textColor, opacity: 0.7 }]}>
                {currentImage.variantName}
              </Text>
            )}
          </View>

          <View style={{ width: 28 }} />
        </View>

        {/* Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: currentImage?.imageUrl }}
            style={styles.image}
            resizeMode="contain"
          />

          {/* Navigation Buttons */}
          {currentIndex > 0 && (
            <TouchableOpacity
              onPress={handlePrevious}
              style={[styles.navButton, styles.navButtonLeft]}
            >
              <Ionicons name="chevron-back" size={32} color={textColor} />
            </TouchableOpacity>
          )}

          {currentIndex < images.length - 1 && (
            <TouchableOpacity
              onPress={handleNext}
              style={[styles.navButton, styles.navButtonRight]}
            >
              <Ionicons name="chevron-forward" size={32} color={textColor} />
            </TouchableOpacity>
          )}
        </View>

        {/* Thumbnails */}
        <View style={[styles.thumbnailsContainer, { paddingBottom: insets.bottom + spacing[2] }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailsScroll}
          >
            {images.map((img, index) => (
              <TouchableOpacity
                key={img.imageId}
                onPress={() => setCurrentIndex(index)}
                style={[
                  styles.thumbnail,
                  currentIndex === index && styles.thumbnailActive,
                ]}
              >
                <Image
                  source={{ uri: img.imageUrl }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />
                {img.imageType === 'main' && (
                  <View style={styles.thumbnailBadge}>
                    <Ionicons name="star" size={10} color={textColor} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Caption */}
        {currentImage?.caption && (
          <View style={[styles.captionContainer, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <Text style={[textStyles.bodySmall, { color: textColor, textAlign: 'center' }]}>
              {currentImage.caption}
            </Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    alignItems: 'center',
    gap: spacing[0.5],
  },
  imageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.6,
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -25,
  },
  navButtonLeft: {
    left: spacing[4],
  },
  navButtonRight: {
    right: spacing[4],
  },
  thumbnailsContainer: {
    paddingTop: spacing[3],
  },
  thumbnailsScroll: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  thumbnailActive: {
    borderColor: '#FFFFFF',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captionContainer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[2],
  },
});
