import React, {useMemo, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  COLORS,
  DELIVERY_SLOT_OPTIONS,
  DeliverySlot,
  PAYMENT_METHOD_OPTIONS,
  PRICING_RULES,
  PaymentMethod,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../domain';
import {calculateOrderPricing} from '../services';
import {ErrorBanner, PrimaryButton} from '../components';
import {useCart, useOrders} from '../hooks';
import {RootStackParamList} from '../navigation/types';

type CheckoutNavProp = NativeStackNavigationProp<RootStackParamList, 'Checkout'>;

export const CheckoutScreen: React.FC = () => {
  const navigation = useNavigation<CheckoutNavProp>();
  const {items} = useCart();
  const {submitting, error, submitOrder, dismissError} = useOrders();

  const [fullName, setFullName] = useState('Alex Morgan');
  const [phone, setPhone] = useState('+1 (555) 234-8910');
  const [street, setStreet] = useState('742 Evergreen Terrace');
  const [apartment, setApartment] = useState('Apt 4B');
  const [city, setCity] = useState('San Francisco');
  const [postalCode, setPostalCode] = useState('94107');
  const [instructions, setInstructions] = useState('Leave at front concierge');
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot>('express_30m');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | undefined>(undefined);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const pricingPreview = useMemo(
    () => calculateOrderPricing(items, deliverySlot, appliedPromo),
    [items, deliverySlot, appliedPromo],
  );

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(undefined);
      setPromoFeedback(null);
      return;
    }
    if (PRICING_RULES.PROMO_CODES[code]) {
      const percent = Math.round(PRICING_RULES.PROMO_CODES[code] * 100);
      setAppliedPromo(code);
      setPromoFeedback(`Code ${code} applied (${percent}% off subtotal)`);
    } else {
      setAppliedPromo(undefined);
      setPromoFeedback('Invalid code. Try FRESH10 or SMART15');
    }
  };

  const handlePlaceOrder = async () => {
    setValidationError(null);
    if (
      !fullName.trim() ||
      !phone.trim() ||
      !street.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setValidationError('Please complete all required delivery address fields.');
      return;
    }

    const result = await submitOrder({
      shippingAddress: {
        fullName,
        phone,
        street,
        apartment,
        city,
        postalCode,
        instructions,
      },
      deliverySlot,
      paymentMethod,
      promoCode: appliedPromo,
    });

    if (result.meta.requestStatus === 'fulfilled') {
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'MainTabs',
            params: {screen: 'OrdersTab'},
          },
        ],
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {validationError ? (
            <ErrorBanner
              message={validationError}
              onDismiss={() => setValidationError(null)}
            />
          ) : null}
          {error ? <ErrorBanner message={error} onDismiss={dismissError} /> : null}

          {/* Delivery Address */}
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Full Name *</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              style={styles.input}
              placeholder="Recipient name"
            />

            <Text style={styles.fieldLabel}>Phone Number *</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
              placeholder="+1 (555) 000-0000"
            />

            <Text style={styles.fieldLabel}>Street Address *</Text>
            <TextInput
              value={street}
              onChangeText={setStreet}
              style={styles.input}
              placeholder="Street & building number"
            />

            <View style={styles.rowFields}>
              <View style={styles.halfField}>
                <Text style={styles.fieldLabel}>Apt / Suite</Text>
                <TextInput
                  value={apartment}
                  onChangeText={setApartment}
                  style={styles.input}
                  placeholder="Optional"
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.fieldLabel}>Postal Code *</Text>
                <TextInput
                  value={postalCode}
                  onChangeText={setPostalCode}
                  style={styles.input}
                  placeholder="94107"
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>City *</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              style={styles.input}
              placeholder="City"
            />

            <Text style={styles.fieldLabel}>Delivery Instructions</Text>
            <TextInput
              value={instructions}
              onChangeText={setInstructions}
              style={[styles.input, styles.lastInput]}
              placeholder="Gate code, drop-off notes..."
            />
          </View>

          {/* Delivery Slot */}
          <Text style={styles.sectionTitle}>Delivery Window</Text>
          <View style={styles.card}>
            {DELIVERY_SLOT_OPTIONS.map(slot => {
              const selected = deliverySlot === slot.id;
              return (
                <TouchableOpacity
                  key={slot.id}
                  onPress={() => setDeliverySlot(slot.id)}
                  style={[styles.optionRow, selected && styles.optionSelected]}>
                  <View style={styles.radioOuter}>
                    {selected ? <View style={styles.radioInner} /> : null}
                  </View>
                  <View style={styles.optionCopy}>
                    <Text style={styles.optionTitle}>{slot.label}</Text>
                    <Text style={styles.optionSubtitle}>{slot.etaText}</Text>
                  </View>
                  <Text style={styles.optionFee}>
                    {slot.extraFee > 0 ? `+$${slot.extraFee.toFixed(2)}` : 'Included'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Payment Method */}
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.card}>
            {PAYMENT_METHOD_OPTIONS.map(method => {
              const selected = paymentMethod === method.id;
              return (
                <TouchableOpacity
                  key={method.id}
                  onPress={() => setPaymentMethod(method.id)}
                  style={[styles.optionRow, selected && styles.optionSelected]}>
                  <View style={styles.radioOuter}>
                    {selected ? <View style={styles.radioInner} /> : null}
                  </View>
                  <View style={styles.optionCopy}>
                    <Text style={styles.optionTitle}>{method.label}</Text>
                    <Text style={styles.optionSubtitle}>{method.subtitle}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Promo Code */}
          <Text style={styles.sectionTitle}>Promo Code</Text>
          <View style={styles.card}>
            <View style={styles.promoRow}>
              <TextInput
                value={promoInput}
                onChangeText={setPromoInput}
                placeholder="Try FRESH10 or SMART15"
                autoCapitalize="characters"
                style={[styles.input, styles.promoInput]}
              />
              <TouchableOpacity
                onPress={handleApplyPromo}
                style={styles.applyPromoBtn}>
                <Text style={styles.applyPromoText}>Apply</Text>
              </TouchableOpacity>
            </View>
            {promoFeedback ? (
              <Text
                style={[
                  styles.promoFeedback,
                  appliedPromo ? styles.promoSuccess : styles.promoError,
                ]}>
                {promoFeedback}
              </Text>
            ) : null}
          </View>

          {/* Order Summary */}
          <Text style={styles.sectionTitle}>Order Summary ({items.length} items)</Text>
          <View style={styles.card}>
            <View style={styles.summaryLine}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryVal}>
                ${pricingPreview.pricing.subtotal.toFixed(2)}
              </Text>
            </View>
            {pricingPreview.pricing.discount > 0 ? (
              <View style={styles.summaryLine}>
                <Text style={styles.discountLabel}>
                  Promo ({pricingPreview.normalizedPromo})
                </Text>
                <Text style={styles.discountVal}>
                  −${pricingPreview.pricing.discount.toFixed(2)}
                </Text>
              </View>
            ) : null}
            <View style={styles.summaryLine}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryVal}>
                {pricingPreview.pricing.deliveryFee === 0
                  ? 'FREE'
                  : `$${pricingPreview.pricing.deliveryFee.toFixed(2)}`}
              </Text>
            </View>
            <View style={styles.summaryLine}>
              <Text style={styles.summaryLabel}>Tax (6%)</Text>
              <Text style={styles.summaryVal}>
                ${pricingPreview.pricing.tax.toFixed(2)}
              </Text>
            </View>
            <View style={styles.grandTotalLine}>
              <Text style={styles.grandTotalLabel}>Total Due</Text>
              <Text style={styles.grandTotalVal}>
                ${pricingPreview.pricing.total.toFixed(2)}
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title={`Place Order · $${pricingPreview.pricing.total.toFixed(2)}`}
            loading={submitting}
            disabled={items.length === 0}
            onPress={handlePlaceOrder}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    marginTop: SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  fieldLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    height: 42,
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
    marginBottom: SPACING.md,
  },
  lastInput: {
    marginBottom: 0,
  },
  rowFields: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfField: {
    flex: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  optionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primary,
  },
  optionCopy: {
    flex: 1,
  },
  optionTitle: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.textPrimary,
  },
  optionSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  optionFee: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  promoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  promoInput: {
    flex: 1,
    marginBottom: 0,
  },
  applyPromoBtn: {
    height: 42,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyPromoText: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.white,
  },
  promoFeedback: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.sm,
    fontWeight: '600',
  },
  promoSuccess: {
    color: COLORS.primary,
  },
  promoError: {
    color: COLORS.danger,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  summaryLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  summaryVal: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.textPrimary,
  },
  discountLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
  },
  discountVal: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.primary,
  },
  grandTotalLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    marginTop: SPACING.xs,
  },
  grandTotalLabel: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
  grandTotalVal: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primaryDark,
  },
  footer: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.lg,
  },
});
