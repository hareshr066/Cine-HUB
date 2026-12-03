import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { RADII, TOUCH_TARGET_MIN } from '@cine-hub/ui';

interface SpoilerBlurBoxProps {
  revealed: boolean;
  text: string;
  onUnlock: () => void;
  autoTagged?: boolean;
}

/**
 * Mobile Spoiler Shield wrapper using Reanimated fade-in reveal.
 * Masks spoiler text for unwatched users until they tap "I've watched it".
 */
export function SpoilerBlurBox({
  revealed,
  text,
  onUnlock,
  autoTagged,
}: SpoilerBlurBoxProps) {
  const { tokens } = useAppStore();

  if (revealed) {
    return (
      <Animated.View entering={FadeIn.duration(300)}>
        <Text style={[styles.bodyText, { color: tokens.text }]}>{text}</Text>
      </Animated.View>
    );
  }

  return (
    <View
      style={[
        styles.shieldBox,
        { backgroundColor: tokens.surfaceElevated, borderColor: tokens.gold },
      ]}
      accessibilityLabel="Spoiler shielded reaction"
    >
      <View style={styles.maskedLines}>
        <View style={[styles.maskBar, { width: '92%' }]} />
        <View style={[styles.maskBar, { width: '74%' }]} />
      </View>

      <View style={styles.shieldOverlay}>
        <View style={styles.row}>
          <Ionicons name="shield-checkmark" size={16} color={tokens.gold} />
          <Text style={[styles.shieldTitle, { color: tokens.text }]}>
            {autoTagged ? 'Auto-detected Spoiler Shield' : 'Spoiler Shield Active'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onUnlock}
          style={[styles.unlockBtn, { backgroundColor: tokens.gold }]}
          accessibilityRole="button"
          accessibilityLabel="Mark movie as watched to reveal spoilers"
        >
          <Ionicons name="eye" size={14} color="#000" />
          <Text style={styles.unlockText}>Tap “I’ve watched it” to reveal</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
  },
  shieldBox: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    minHeight: 82,
    justifyContent: 'center',
  },
  maskedLines: {
    gap: 8,
    opacity: 0.16,
  },
  maskBar: {
    height: 12,
    borderRadius: 6,
    backgroundColor: '#9CA3AF',
  },
  shieldOverlay: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shieldTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  unlockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: TOUCH_TARGET_MIN - 8,
    borderRadius: RADII.full,
  },
  unlockText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '800',
  },
});
