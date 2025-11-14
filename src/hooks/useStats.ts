import { useQuery } from '@tanstack/react-query'
import { unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import { CONTRACTS, serviceUrls } from '@/config'
import { useAssets } from '@/state/assets'

interface StatsData {
  tvl: number
  marketCap: number
  volume24h?: number
  price?: number
}

export function useStats() {
  const chainId = useChainId()
  const { data: assets } = useAssets()

  return useQuery<StatsData>({
    queryKey: ['stats', chainId, assets],
    queryFn: async () => {
      const response = await fetch(`${serviceUrls[chainId].backend}/stats`)
      if (!response.ok) {
        throw new Error('Failed to fetch stats')
      }
      const responseData = await response.json()

      const data = responseData.success ? responseData.data?.totalStats || {} : {}

      let marketCap = data.marketCap || 0
      if (chainId === unichain.id) {
        try {
          const supplyResponse = await fetch(`${serviceUrls[chainId].backend}/stats/supply/circulating`)
          if (supplyResponse.ok) {
            const supplyData = await supplyResponse.json()

            const circulatingSupply = typeof supplyData === 'number' ? supplyData : 0
            let catxPrice = 0
            if (assets && assets.length > 0) {
              const catxAsset = assets.find(
                asset => asset.address.toLowerCase() === CONTRACTS.protocolToken[chainId]?.toLowerCase(),
              )
              if (catxAsset?.price) {
                catxPrice = catxAsset.price
              }
            }

            marketCap = circulatingSupply * catxPrice
          }
        } catch (error) {
          console.error('Failed to fetch circulating supply:', error)
          marketCap = data.marketCap || 0
        }
      }

      return {
        tvl: data.tvlUSD || 0,
        marketCap,
        volume24h: data.volumeUSD || 0,
        price: data.price || 0,
        ...data,
      }
    },
    refetchInterval: 60000, // Refetch every minute
    staleTime: 30000, // Consider data stale after 30 seconds
  })
}
