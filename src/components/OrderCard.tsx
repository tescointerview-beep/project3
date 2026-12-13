import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {
  COLORS,
  DELIVERY_SLOT_OPTIONS,
  Order,
  OrderStatus,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../domain';

interface OrderCardProps {
  order: Order;
  cancelling?: boolean;
  onCancelOrder?: (orderId: string) => void;
  onReorderItem?: (productId: string) => void;
}

const STATUS_STYLE_MAP: Record<
  OrderStatus,
  {label: string; bg: string; fg: string}
> = {
  confirmed: {label: 'Confirmed', bg: COLORS.primaryLight, fg: COLORS.primaryDark},
  preparing: {label: 'Preparing', bg: COLORS.warningLight, fg: COLORS.warning},
  out_for_delivery: {
    label: 'Out for Delivery',
    bg: COLORS.secondaryLight,
    fg: COLORS.secondary,
  },
  delivered: {label: 'Delivered', bg: COLORS.successLight, fg: COLORS.success},
  cancelled: {label: 'Cancelled', bg: COLORS.dangerLight, fg: COLORS.danger},
};

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  cancelling = false,
  onCancelOrder,
  onReorderItem,
}) => {
  const statusConfig = STATUS_STYLE_MAP[order.status];
  const slotInfo = DELIVERY_SLOT_OPTIONS.find(s => s.id === order.deliverySlot);
  const formattedDate = new Date(order.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const canCancel = order.status === 'confirmed' || order.status === 'preparing';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderNumber}>Order {order.orderNumber}</Text>
          <Text style={styles.dateText}>
            {formattedDate} · {order.totalItems} items
          </Text>
        </View>

        <View style={[styles.statusBadge, {backgroundColor: statusConfig.bg}]}>
          <Text style={[styles.statusText, {color: statusConfig.fg}]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      <View style={styles.itemsList}>
        {order.items.slice(0, 3).map(item => (
          <TouchableOpacity
            key={item.productId}
            disabled={!onReorderItem}
            onPress={() => onReorderItem?.(item.productId)}
            style={styles.itemRow}>
            <Text style={styles.itemIcon}>{item.icon}</Text>
            <Text numberOfLines={1} style={styles.itemName}>
              {item.quantity}x {item.name}
            </Text>
            <Text style={styles.itemPrice}>${item.lineTotal.toFixed(2)}</Text>
          </TouchableOpacity>
        ))}
        {order.items.length > 3 ? (
          <Text style={styles.moreItems}>
            +{order.items.length - 3} more item(s)
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <View style={styles.footerMeta}>
          <Text style={styles.slotText}>
            {slotInfo?.label ?? 'Scheduled Delivery'}
          </Text>
          <Text style={styles.addressText} numberOfLines={1}>
            {order.shippingAddress.street}, {order.shippingAddress.city}
          </Text>
        </View>

        <View style={styles.totalWrap}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${order.pricing.total.toFixed(2)}</Text>
        </View>
      </View>

      {canCancel && onCancelOrder ? (
        <TouchableOpacity
          disabled={cancelling}
          onPress={() => onCancelOrder(order.id)}
          style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  orderNumber: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
  dateText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
  },
  statusText: {
    ...TYPOGRAPHY.small,
  },
  itemsList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  itemIcon: {
    fontSize: 16,
    marginRight: SPACING.sm,
  },
  itemName: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    marginRight: SPACING.sm,
  },
  itemPrice: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.textPrimary,
  },
  moreItems: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerMeta: {
    flex: 1,
    marginRight: SPACING.md,
  },
  slotText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  addressText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  totalWrap: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.textMuted,
  },
  totalValue: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryDark,
  },
  cancelButton: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.dangerLight,
    alignItems: 'center',
  },
  cancelButtonText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
    fontWeight: '700',
  },
});
