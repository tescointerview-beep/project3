import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {COLORS, Product, RADII, SPACING, TYPOGRAPHY} from '../domain';
import {QuantityStepper} from './QuantityStepper';

interface ProductCardProps {
  product: Product;
  cartQuantity: number;
  isMutating?: boolean;
  onPress: (product: Product) => void;
  onAdd: (productId: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  style?: StyleProp<ViewStyle>;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cartQuantity,
  isMutating = false,
  onPress,
  onAdd,
  onIncrement,
  onDecrement,
  style,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onPress(product)}
      style={[styles.card, style]}>
      <View style={[styles.artwork, {backgroundColor: product.imageColor}]}>
        {product.badgeText ? (
          <View
            style={[
              styles.badge,
              product.originalPrice ? styles.discountBadge : styles.organicBadge,
            ]}>
            <Text style={styles.badgeText}>{product.badgeText}</Text>
          </View>
        ) : null}
        <Text style={styles.emoji}>{product.icon}</Text>
      </View>

      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.brand}>
          {product.brand}
        </Text>
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.unit}>{product.unit}</Text>
          <Text style={styles.rating}>★ {product.rating.toFixed(1)}</Text>
        </View>

        <View style={styles.footer}>
          <View>
            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            {product.originalPrice ? (
              <Text style={styles.originalPrice}>
                ${product.originalPrice.toFixed(2)}
              </Text>
            ) : null}
          </View>

          {cartQuantity > 0 ? (
            <QuantityStepper
              compact
              quantity={cartQuantity}
              maxStock={product.stock}
              loading={isMutating}
              onIncrement={() => onIncrement(product.id)}
              onDecrement={() => onDecrement(product.id)}
            />
          ) : (
            <TouchableOpacity
              accessibilityLabel={`Add ${product.name} to cart`}
              disabled={isMutating || product.stock === 0}
              onPress={() => onAdd(product.id)}
              style={[
                styles.addButton,
                product.stock === 0 && styles.outOfStockButton,
              ]}>
              <Text style={styles.addButtonText}>
                {product.stock === 0 ? 'Sold' : '+ Add'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  artwork: {
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emoji: {
    fontSize: 44,
  },
  badge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  discountBadge: {
    backgroundColor: COLORS.secondary,
  },
  organicBadge: {
    backgroundColor: COLORS.primary,
  },
  badgeText: {
    ...TYPOGRAPHY.small,
    color: COLORS.white,
    fontSize: 10,
  },
  content: {
    padding: SPACING.md,
    flex: 1,
    justifyContent: 'space-between',
  },
  brand: {
    ...TYPOGRAPHY.small,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  name: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.textPrimary,
    minHeight: 40,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  unit: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  rating: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  price: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
  originalPrice: {
    ...TYPOGRAPHY.small,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  addButton: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockButton: {
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
  },
  addButtonText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
});
