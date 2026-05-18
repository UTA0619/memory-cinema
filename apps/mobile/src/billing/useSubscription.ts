/* eslint-disable */
/**
 * useSubscription — convenience hook for subscription state and actions.
 * Wraps RevenueCat context with package loading.
 */

import { useCallback, useEffect, useState } from 'react'
import Purchases, { type PurchasesOfferings, type PurchasesPackage } from 'react-native-purchases'
import { useRevenueCat, type SubscriptionTier } from './RevenueCatProvider'

export interface UseSubscriptionResult {
  /** Current subscription tier: 'free' | 'plus' | 'pro' */
  tier: SubscriptionTier
  /** True while fetching customer info or offerings */
  isLoading: boolean
  /** Available packages from the default offering */
  packages: PurchasesPackage[]
  /** Purchase a specific package; returns true on success */
  purchasePackage: (pkg: PurchasesPackage) => Promise<boolean>
  /** Restore previous purchases */
  restorePurchases: () => Promise<void>
}

export function useSubscription(): UseSubscriptionResult {
  const {
    currentEntitlement,
    isLoading: infoLoading,
    purchasePackage,
    restorePurchases,
  } = useRevenueCat()
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null)
  const [offeringsLoading, setOfferingsLoading] = useState(true)

  useEffect(() => {
    Purchases.getOfferings()
      .then((o) => setOfferings(o))
      .catch((err) => {
        console.error(
          JSON.stringify({ level: 'error', msg: 'rc_offerings_failed', err: String(err) }),
        )
      })
      .finally(() => setOfferingsLoading(false))
  }, [])

  const packages: PurchasesPackage[] = offerings?.current?.availablePackages ?? []

  const handlePurchase = useCallback(
    async (pkg: PurchasesPackage): Promise<boolean> => {
      return purchasePackage(pkg)
    },
    [purchasePackage],
  )

  return {
    tier: currentEntitlement,
    isLoading: infoLoading || offeringsLoading,
    packages,
    purchasePackage: handlePurchase,
    restorePurchases,
  }
}
