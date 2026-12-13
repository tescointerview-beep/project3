import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {COLORS, CartItem, RADII, SPACING, TYPOGRAPHY} from '../domain';
import {QuantityStepper} from './QuantityStepper';

interface CartItemRowProps {
  item: CartItem;
  isMutating?: boolean;
  onPressProduct: (productId: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  isMutating = false,
  onPressProduct,
  onIncrement,
  onDecrement,
  onRemove,
}) => {
  const {product, quantity} = item;
  const lineTotal = product.price * quantity;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => onPressProduct(product.id)}
        style={[styles.thumb, {backgroundColor: product.imageColor}]}>
        <Text style={styles.emoji}>{product.icon}</Text>
      </TouchableOpacity>

      <View style={styles.details}>
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.titleWrap}
            onPress={() => onPressProduct(product.id)}>
            <Text numberOfLines={1} style={styles.name}>
              {product.name}
            </Text>
            <Text style={styles.meta}>
              {product.brand} · {product.unit}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityLabel={`Remove ${product.name}`}
            onPress={() => onRemove(product.id)}
            disabled={isMutating}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.lineTotal}>${lineTotal.toFixed(2)}</Text>
            <Text style={styles.unitPrice}>${product.price.toFixed(2)} each</Text>
          </View>

          <QuantityStepper
            compact
            quantity={quantity}
            maxStock={product.stock}
            loading={isMutating}
            onIncrement={() => onIncrement(product.id)}
            onDecrement={() => onDecrement(product.id)}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  emoji: {
    fontSize: 32,
  },
  details: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleWrap: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  name: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.textPrimary,
  },
  meta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  removeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: SPACING.sm,
  },
  lineTotal: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
  unitPrice: {
    ...TYPOGRAPHY.small,
    color: COLORS.textMuted,
  },
});
