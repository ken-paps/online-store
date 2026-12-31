import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii } from '@/theme';

interface CategoryPillProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

export function CategoryPill({ label, active, onPress }: CategoryPillProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, active ? styles.activePill : styles.inactivePill]}
    >
      <Text style={[styles.text, active ? styles.activeText : styles.inactiveText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    marginRight: 8,
  },
  activePill: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  inactivePill: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
  activeText: {
    color: '#FFFFFF',
  },
  inactiveText: {
    color: colors.textSecondary,
  },
});
