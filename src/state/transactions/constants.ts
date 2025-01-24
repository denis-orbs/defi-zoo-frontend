/**
 * Time in milliseconds before a pending transaction is considered stale
 */
export const PENDING_STALE_TIME = 30_000 // 30 seconds

/**
 * Time in milliseconds before a final (confirmed/failed) transaction is considered stale
 */
export const FINAL_STALE_TIME = 10_000 // 10 seconds

/**
 * Percentage to increase gas estimate by (120 = 20% buffer)
 */
export const GAS_BUFFER_PERCENT = BigInt(120)

/**
 * Query key for transactions in React Query
 */
export const TRANSACTIONS_KEY = ['transactions'] as const
