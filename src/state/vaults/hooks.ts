import { useQuery } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'

import { useAssets } from '@/state/assets'

import { buildVaults, fetchUserVaultData, fetchVaults } from './queries'
import { Vault } from './types'

export function useVaults() {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: assets = [] } = useAssets()

  const { data: baseVaults, isLoading: isBaseLoading } = useQuery({
    queryKey: ['vaults', chainId],
    queryFn: () => fetchVaults({ chainId }),
    enabled: Boolean(chainId),
    staleTime: 600_000, // 10 minutes
  })

  const { data: userVaults, isLoading: isUserLoading } = useQuery({
    queryKey: ['vaults', chainId, 'user', address],
    queryFn: () => fetchUserVaultData({ chainId, address: address! }),
    enabled: Boolean(chainId && address && baseVaults?.length),
    staleTime: 60_000, // 1 minute
  })

  const { data: enrichedVaults, isLoading: isEnrichLoading } = useQuery<Vault[]>({
    queryKey: ['vaults', chainId, 'enriched', baseVaults, userVaults, assets],
    queryFn: () =>
      buildVaults({
        vaults: baseVaults || [],
        userVaults,
        assets,
      }),
    enabled: Boolean(chainId && baseVaults?.length && assets.length),
  })

  return {
    data: enrichedVaults ?? [],
    isLoading: isBaseLoading || isUserLoading || isEnrichLoading,
  }
}
