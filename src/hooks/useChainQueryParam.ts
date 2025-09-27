import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useSwitchChain } from 'wagmi'

import { getChainIdByName, isWrongNetwork, SUPPORTED_CHAIN_IDS, SupportedChainIds } from '@/config/chains'

export function useChainQueryParam() {
  const searchParams = useSearchParams()
  const { switchChain } = useSwitchChain()

  useEffect(() => {
    const handleChainParam = async () => {
      const chainParam = searchParams.get('chain')
      const chainIdParam = searchParams.get('chainId')

      // If neither param exists, do nothing
      if (!chainParam && !chainIdParam) return

      let targetChainId: number | null = null

      if (chainIdParam) {
        // Try to parse chainId parameter
        const parsedChainId = parseInt(chainIdParam, 10)
        if (!isNaN(parsedChainId) && SUPPORTED_CHAIN_IDS.includes(parsedChainId as SupportedChainIds)) {
          targetChainId = parsedChainId as SupportedChainIds
        }
      } else if (chainParam) {
        // Try to match chain name using validation utility
        const chainId = getChainIdByName(chainParam)
        if (chainId !== null) {
          targetChainId = chainId
        }
      }

      // If we found a valid chain ID and it's different from current chain
      if (targetChainId && !isWrongNetwork(targetChainId)) {
        try {
          await switchChain({ chainId: targetChainId })
        } catch (error) {
          console.error('Failed to switch chain:', error)
        }
      }
    }

    handleChainParam()
  }, [searchParams, switchChain])
}
