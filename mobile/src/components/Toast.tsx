import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '@/theme';

interface ToastProps {
  message: string | null;
  tone?: 'dark' | 'error';
}

export function Toast({ message, tone = 'dark' }: ToastProps) {
  if (!message) return null;

  return (
    <View style={styles.wrapper} pointerEvents="none">
      <View style={[styles.toast, tone === 'error' && styles.error]}>
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 24,
    alignItems: 'center',
    zIndex: 50,
  },
  toast: {
    backgroundColor: colors.text,
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
  error: {
    backgroundColor: colors.danger,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
