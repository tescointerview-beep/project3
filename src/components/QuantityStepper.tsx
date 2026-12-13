import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLORS, RADII, SPACING, TYPOGRAPHY} from '../domain';

interface QuantityStepperProps {
  quantity: number;
  maxStock?: number;
  loading?: boolean;
  compact?: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantity,
  maxStock = 99,
  loading = false,
  compact = false,
  onIncrement,
  onDecrement,
}) => {
  const canIncrement = quantity < maxStock && !loading;

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <TouchableOpacity
        accessibilityLabel="Decrease quantity"
        onPress={onDecrement}
        disabled={loading}
        style={[styles.button, compact && styles.compactButton]}>
        <Text style={[styles.symbol, compact && styles.compactSymbol]}>
          {quantity <= 1 ? '−' : '−'}
        </Text>
      </TouchableOpacity>

      <View style={styles.valueContainer}>
        {loading ? (
          <ActivityIndicator size="small" color={COLORS.white} />
        ) : (
          <Text style={[styles.value, compact && styles.compactValue]}>
            {quantity}
          </Text>
        )}
      </View>

      <TouchableOpacity
        accessibilityLabel="Increase quantity"
        onPress={onIncrement}
        disabled={!canIncrement}
        style={[
          styles.button,
          compact && styles.compactButton,
          !canIncrement && styles.disabledButton,
        ]}>
        <Text style={[styles.symbol, compact && styles.compactSymbol]}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.sm,
    height: 36,
    overflow: 'hidden',
  },
  compactContainer: {
    height: 30,
  },
  button: {
    width: 34,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactButton: {
    width: 28,
  },
  disabledButton: {
    opacity: 0.45,
  },
  symbol: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  compactSymbol: {
    fontSize: 16,
  },
  valueContainer: {
    minWidth: 28,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.white,
  },
  compactValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.white,
    fontWeight: '700',
  },
});
