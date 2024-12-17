type ZeroXString = `0x${string}`

export type EvmAddress = ZeroXString

/**
 * wagmi: "A contract hashed method call with encoded args.""
 *
 * https://wagmi.sh/core/api/actions/sendTransaction#data
 */
export type HexData = ZeroXString

/**
 * wagmi: "The transaction hash to wait for."
 *
 * https://wagmi.sh/core/api/actions/waitForTransactionReceipt#hash
 */
export type TxHash = ZeroXString

export type NetworkId = number
