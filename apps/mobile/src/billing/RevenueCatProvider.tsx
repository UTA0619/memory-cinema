/**
 * RevenueCatProvider — configures react-native-purchases and exposes
 * the current entitlement tier via context.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import Purchases, {
  type CustomerInfo,
  type PurchasesPackage,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';

// ── Types ─────────────────────────────────────────────────────────────────────

export type SubscriptionTier = 'free' | 'plus' | 'pro';

export interface RevenueCatContextValue {
  currentEntitlement: SubscriptionTier;
  customerInfo: CustomerInfo | null;
  isLoading: boolean;
  purchasePackage: (pkg: PurchasesPackage) => Promise<boolean>;
  restorePurchases: () => Promise<void>;
}

// ── Context ───────────────────────────────────────────────────────────────────

const RevenueCatContext = createContext<RevenueCatContextValue | null>(null);

// ── Helpers ───────────────────────────────────────────────────────────────────

const ENTITLEMENT_IDS: Record<SubscriptionTier, string> = {
  pro: 'pro_monthly',
  plus: 'plus_monthly',
  free: '', // sentinel — never queried
};

function deriveEntitlement(info: CustomerInfo): SubscriptionTier {
  const active = info.entitlements.active;
  if (active[ENTITLEMENT_IDS.pro]) return 'pro';
  if (active[ENTITLEMENT_IDS.plus]) return 'plus';
  return 'free';
}

// ── Provider ──────────────────────────────────────────────────────────────────

export interface RevenueCatProviderProps {
  children: React.ReactNode;
  /** Supabase user ID — used to identify the user in RevenueCat */
  userId?: string;
}

export function RevenueCatProvider({ children, userId }: RevenueCatProviderProps) {
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const apiKey =
      Platform.OS === 'ios'
        ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY!
        : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY!;

    if (__DEV__) {
      Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    }

    Purchases.configure({ apiKey });

    if (userId) {
      Purchases.logIn(userId).catch((err) => {
        console.error(JSON.stringify({ level: 'error', msg: 'rc_login_failed', err: String(err) }));
      });
    }

    // Fetch current customer info
    Purchases.getCustomerInfo()
      .then((info) => setCustomerInfo(info))
      .catch((err) => {
        console.error(JSON.stringify({ level: 'error', msg: 'rc_get_info_failed', err: String(err) }));
      })
      .finally(() => setIsLoading(false));

    // Subscribe to future updates
    const listener = Purchases.addCustomerInfoUpdateListener((info) => {
      setCustomerInfo(info);
    });

    return () => {
      listener.remove();
    };
  }, [userId]);

  const purchasePackage = useCallback(async (pkg: PurchasesPackage): Promise<boolean> => {
    try {
      const { customerInfo: updated } = await Purchases.purchasePackage(pkg);
      setCustomerInfo(updated);
      console.log(JSON.stringify({ level: 'info', msg: 'rc_purchase_success', pkg: pkg.identifier }));
      return true;
    } catch (err: unknown) {
      // UserCancelled is not a real error
      if ((err as { userCancelled?: boolean }).userCancelled) return false;
      console.error(JSON.stringify({ level: 'error', msg: 'rc_purchase_failed', err: String(err) }));
      return false;
    }
  }, []);

  const restorePurchases = useCallback(async () => {
    try {
      const updated = await Purchases.restorePurchases();
      setCustomerInfo(updated);
      console.log(JSON.stringify({ level: 'info', msg: 'rc_restore_success' }));
    } catch (err) {
      console.error(JSON.stringify({ level: 'error', msg: 'rc_restore_failed', err: String(err) }));
    }
  }, []);

  const currentEntitlement = useMemo<SubscriptionTier>(
    () => (customerInfo ? deriveEntitlement(customerInfo) : 'free'),
    [customerInfo],
  );

  const value = useMemo<RevenueCatContextValue>(
    () => ({ currentEntitlement, customerInfo, isLoading, purchasePackage, restorePurchases }),
    [currentEntitlement, customerInfo, isLoading, purchasePackage, restorePurchases],
  );

  return <RevenueCatContext.Provider value={value}>{children}</RevenueCatContext.Provider>;
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useRevenueCat(): RevenueCatContextValue {
  const ctx = useContext(RevenueCatContext);
  if (!ctx) {
    throw new Error('useRevenueCat must be used inside <RevenueCatProvider>');
  }
  return ctx;
}
