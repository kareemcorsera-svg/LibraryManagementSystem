/**
 * AppLogo — Pure React Native logo (no SVG dependency)
 * Book icon with decorative elements
 */

import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AppLogoProps {
  size?:     number;
  showText?: boolean;
  mono?:     boolean;
  textColor?: string;
}

export function AppLogo({ size = 80, showText = false, mono = false, textColor }: AppLogoProps) {
  const primary    = mono ? 'rgba(255,255,255,0.9)' : '#C7005A';
  const bgColor    = mono ? 'rgba(255,255,255,0.15)' : '#FFF0F6';
  const borderClr  = mono ? 'rgba(255,255,255,0.35)' : '#F8D5E5';
  const iconColor  = mono ? '#ffffff' : '#C7005A';
  const txtColor   = textColor ?? (mono ? '#ffffff' : '#1F2937');
  const iconSize   = size * 0.48;

  return (
    <View style={{ alignItems: 'center', gap: size * 0.12 }}>
      {/* Outer ring */}
      <View style={{
        width:           size,
        height:          size,
        borderRadius:    size / 2,
        backgroundColor: bgColor,
        borderWidth:     2,
        borderColor:     borderClr,
        alignItems:      'center',
        justifyContent:  'center',
      }}>
        {/* Inner glow ring */}
        <View style={{
          width:           size * 0.82,
          height:          size * 0.82,
          borderRadius:    size * 0.41,
          backgroundColor: mono ? 'rgba(255,255,255,0.1)' : 'rgba(199,0,90,0.08)',
          alignItems:      'center',
          justifyContent:  'center',
        }}>
          <Ionicons name="book" size={iconSize} color={iconColor} />
        </View>

        {/* Small sparkle top-right */}
        <View style={{
          position:        'absolute',
          top:             size * 0.08,
          right:           size * 0.1,
          width:           size * 0.16,
          height:          size * 0.16,
          borderRadius:    size * 0.08,
          backgroundColor: mono ? 'rgba(255,255,255,0.5)' : '#EFC84A',
          alignItems:      'center',
          justifyContent:  'center',
        }}>
          <Text style={{ fontSize: size * 0.09, color: mono ? '#fff' : '#C7005A' }}>✦</Text>
        </View>
      </View>

      {showText && (
        <Text style={{
          fontSize:      size * 0.22,
          fontWeight:    '700',
          color:         txtColor,
          letterSpacing: 0.5,
          textAlign:     'center',
        }}>
          مكتبة ريما
        </Text>
      )}
    </View>
  );
}
