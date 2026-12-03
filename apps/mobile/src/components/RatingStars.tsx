import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerHaptic, useAppStore } from '@/store/useAppStore';

interface RatingStarsProps {
  value: number;
  onChange?: (next: number) => void;
  size?: number;
}

/**
 * Interactive half-star rating selector (0.5 .. 5.0 steps) with haptic feedback.
 */
export function RatingStars({ value, onChange, size = 22 }: RatingStarsProps) {
  const { tokens } = useAppStore();

  const handleTap = (starIdx: number) => {
    if (!onChange) return;
    void triggerHaptic('light');
    // Tap full star -> if already full, toggle down to half-star!
    if (value === starIdx) onChange(starIdx - 0.5);
    else onChange(starIdx);
  };

  return (
    <View style={styles.row} accessibilityLabel={`Rating ${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((starIdx) => {
        const iconName =
          value >= starIdx
            ? 'star'
            : value >= starIdx - 0.5
              ? 'star-half'
              : 'star-outline';
        const active = value >= starIdx - 0.5;
        return (
          <TouchableOpacity
            key={starIdx}
            disabled={!onChange}
            onPress={() => handleTap(starIdx)}
            style={styles.touchTarget}
            accessibilityRole={onChange ? 'button' : 'text'}
            accessibilityLabel={`Rate ${starIdx} stars`}
          >
            <Ionicons
              name={iconName}
              size={size}
              color={active ? tokens.gold : tokens.textMuted}
            />
          </TouchableOpacity>
        );
      })}
      <Text style={[styles.label, { color: tokens.gold }]}>{value.toFixed(1)}★</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  touchTarget: {
    minWidth: 34,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '800',
  },
});
