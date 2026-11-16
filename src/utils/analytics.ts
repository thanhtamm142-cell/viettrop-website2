import { CartItem, Product } from '../types';

export interface GA4EcommerceItem {
  item_id: string;
  item_name: string;
  item_brand: string;
  item_category: string;
  item_variant?: string;
  price: number;
  quantity: number;
  currency: 'AUD';
}

export interface GA4EcommercePayload {
  currency: 'AUD';
  value: number;
  coupon?: string;
  items: GA4EcommerceItem[];
}

declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown>>;
  }
}

const CURRENCY = 'AUD' as const;
const BRAND = 'VietTrop';
const DEDUPE_WINDOW_MS = 500;

const recentEvents = new Map<string, number>();

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function isDuplicateEvent(eventKey: string): boolean {
  const now = Date.now();
  const lastFired = recentEvents.get(eventKey);
  if (lastFired !== undefined && now - lastFired < DEDUPE_WINDOW_MS) {
    return true;
  }
  recentEvents.set(eventKey, now);
  return false;
}

function pushEcommerceEvent(
  eventName: 'view_item' | 'add_to_cart' | 'begin_checkout',
  ecommerce: GA4EcommercePayload
): void {
  if (typeof window === 'undefined') return;

  window.dataLayer = window.dataLayer || [];
  // Clear previous ecommerce object per Google Tag Manager GA4 specification
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({
    event: eventName,
    ecommerce,
  });
}

export function mapProductToGA4Item(product: Product, quantity: number): GA4EcommerceItem {
  return {
    item_id: product.id,
    item_name: product.name,
    item_brand: BRAND,
    item_category: product.categoryLabel,
    item_variant: product.weight,
    price: roundCurrency(product.price),
    quantity,
    currency: CURRENCY,
  };
}

/**
 * Fires GA4 `view_item` event when a user opens a product detail page.
 * Deduplicated within a short window to guard against React StrictMode double-mounts.
 */
export function trackViewItem(product: Product): void {
  const dedupeKey = `view_item:${product.id}`;
  if (isDuplicateEvent(dedupeKey)) return;

  const item = mapProductToGA4Item(product, 1);

  pushEcommerceEvent('view_item', {
    currency: CURRENCY,
    value: item.price,
    items: [item],
  });
}

/**
 * Fires GA4 `add_to_cart` event when a product is added to the shopping cart.
 */
export function trackAddToCart(product: Product, quantity: number): void {
  if (!product || quantity <= 0 || !Number.isFinite(quantity)) return;

  const safeQty = Math.floor(quantity);
  const item = mapProductToGA4Item(product, safeQty);

  pushEcommerceEvent('add_to_cart', {
    currency: CURRENCY,
    value: roundCurrency(product.price * safeQty),
    items: [item],
  });
}

/**
 * Fires GA4 `begin_checkout` event when a user enters the checkout page with cart items.
 * Deduplicated within a short window to guard against React StrictMode double-mounts.
 */
export function trackBeginCheckout(
  cartItems: CartItem[],
  value?: number,
  coupon?: string
): void {
  if (!cartItems || cartItems.length === 0) return;

  const itemsSignature = cartItems
    .map((ci) => `${ci.product.id}x${ci.quantity}`)
    .join(',');
  const dedupeKey = `begin_checkout:${itemsSignature}:${coupon || ''}`;
  if (isDuplicateEvent(dedupeKey)) return;

  const items = cartItems.map((ci) => mapProductToGA4Item(ci.product, ci.quantity));
  const computedSubtotal = cartItems.reduce(
    (sum, ci) => sum + ci.product.price * ci.quantity,
    0
  );
  const finalValue = roundCurrency(
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : computedSubtotal
  );

  const payload: GA4EcommercePayload = {
    currency: CURRENCY,
    value: finalValue,
    items,
  };

  if (coupon && coupon.trim()) {
    payload.coupon = coupon.trim();
  }

  pushEcommerceEvent('begin_checkout', payload);
}
