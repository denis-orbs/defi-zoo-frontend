import { getActiveChainId } from '@/config'
import { SUPPORTED_CHAIN_IDS } from '@/config/chains'

/**
 * Gets the current chain ID from Wagmi config using the provided state,
 * verifies if it's supported, and falls back to active chain if needed.
 * Useful for server components that have access to the serialized state.
 *
 * @param serializedState Serialized Wagmi state (optional)
 * @returns A supported chain ID
 */
export function getSafeChainIdFromState(serializedState?: any): number {
  try {
    // Try to extract chain ID from serialized state
    if (serializedState && serializedState.chainId !== undefined && serializedState.chainId !== null) {
      const stateChainId = serializedState.chainId

      // Check if the chain ID is supported
      if (SUPPORTED_CHAIN_IDS.includes(stateChainId)) {
        return stateChainId
      }
    }

    // If not found or not supported, fall back to default
    return getActiveChainId()
  } catch (error) {
    console.warn('Error parsing chain ID from serialized state, using default:', error)
    return getActiveChainId()
  }
}
