type AddressItem = {
  address: string
  [key: string]: any
}

type Pool = AddressItem & {
  isFusion?: boolean
  gauge?: {
    address: string
    bribe: string
    isAlive?: boolean
    [key: string]: any
  }
}

/**
 * Verifies items against a trusted list by comparing addresses
 * @param items - List of items to verify
 * @param trustedList - List of trusted items from GitHub
 * @returns Only the items that exist in the trusted list
 */
export function sanityCheck<T extends AddressItem>(items: T[], trustedList: AddressItem[]): T[] {
  // Create a Set of lowercase trusted addresses for O(1) lookup
  const trustedAddresses = new Set(trustedList.map(item => item.address.toLowerCase()))

  // Find items that don't exist in trusted list
  const invalidItems = items.filter(item => !trustedAddresses.has(item.address.toLowerCase()))

  // Log warning if any discrepancies found
  if (invalidItems.length > 0) {
    // dont log the native asset being removed and re-added. Hot fix for load for now TODO: fix
    const invalidAddresses = invalidItems.filter(item => !item.isNative).map(item => item.address)
    if (invalidAddresses.length > 0) {
      console.warn('Security Warning: Found items not in trusted list:', invalidAddresses)
    }
  }

  // Return only verified items
  return items.filter(item => trustedAddresses.has(item.address.toLowerCase()))
}

/**
 * Verifies pools against trusted strategies and gauges
 * Only checks fusion pools and verifies their pool address, gauge address, and bribe address
 * @param pools - List of pools to verify
 * @param strategies - List of trusted strategies from GitHub
 * @param gauges - List of trusted gauges from GitHub
 * @returns Only the pools that pass verification (non-fusion pools are always included)
 */
export function poolSanityCheck<T extends Pool>(pools: T[], strategies: AddressItem[], gauges: AddressItem[]): T[] {
  // Create Sets of lowercase trusted addresses for O(1) lookup
  const trustedStrategies = new Set(strategies.map(s => s.address.toLowerCase()))
  const trustedGauges = new Set(gauges.map(g => g.gauge?.toLowerCase()).filter(Boolean))
  const trustedBribes = new Set(gauges.map(g => g.bribe?.toLowerCase()).filter(Boolean))

  // Filter out invalid fusion pools
  return pools.filter(pool => {
    // Keep non-fusion pools
    if (!pool.isFusion) return true

    // Keep pools with dead gauges
    if (pool.gauge?.isAlive === false) return true

    const isStrategyValid = trustedStrategies.has(pool.address.toLowerCase())
    const isGaugeValid = pool.gauge && trustedGauges.has(pool.gauge.address.toLowerCase())
    const isBribeValid = pool.gauge && trustedBribes.has(pool.gauge.bribe.toLowerCase())

    // If any validation fails, log warning and filter out the pool
    if (!isStrategyValid || !isGaugeValid || !isBribeValid) {
      console.warn('Security Warning: Invalid fusion pool addresses:', {
        pool: pool.address,
        isStrategyValid,
        gauge: pool.gauge?.address,
        isGaugeValid,
        bribe: pool.gauge?.bribe,
        isBribeValid,
      })
      return false
    }

    return true
  })
}
