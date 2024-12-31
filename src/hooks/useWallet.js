import { useMemo } from 'react'
import { useAccount, useChainId } from 'wagmi'

import { SUPPORTED_CHAIN_IDS } from '@/config/types'

export default function useWallet() {
  const { address, isConnected, connector } = useAccount()
  const chainId = useChainId()
  return useMemo(
    () => ({
      account: address,
      isWrong: chainId && !SUPPORTED_CHAIN_IDS.includes(chainId),
      active: isConnected,
      connector,
      chainId,
    }),
    [address, isConnected, chainId, connector],
  )
}
