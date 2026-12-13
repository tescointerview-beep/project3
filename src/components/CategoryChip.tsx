import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {COLORS, RADII, SPACING, TYPOGRAPHY} from '../domain';

interface CategoryChipProps {
  label: string;
  icon?: string;
  accentColor?: string;
  selected?: boolean;
  onPress: () => void;
  variant?: 'pill' | 'tile';
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  label,
  icon,
  accentColor = COLORS.primaryLight,
  selected = false,
  onPress,
  variant = 'pill',
}) => {
  if (variant === 'tile') {
    return (
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={onPress}
        style={[
          styles.tile,
          {backgroundColor: accentColor},
          selected && styles.tileSelected,
        ]}>
        {icon ? <Text style={styles.tileIcon}>{icon}</Text> : null}
        <Text numberOfLines={2} style={styles.tileLabel}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.pill, selected && styles.pillSelected]}>
      {icon ? (
        <View style={styles.pillIconWrap}>
          <Text style={styles.pillIcon}>{icon}</Text>
        </View>
      ) : null}
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
  },
  pillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pillIconWrap: {
    marginRight: SPACING.xs,
  },
  pillIcon: {
    fontSize: 14,
  },
  pillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  pillTextSelected: {
    color: COLORS.white,
  },
  tile: {
    width: 96,
    height: 92,
    borderRadius: RADII.lg,
    padding: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tileSelected: {
    borderColor: COLORS.primary,
  },
  tileIcon: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  tileLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
});
