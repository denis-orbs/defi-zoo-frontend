import { useQuery } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'

import { usePools } from '@/state/pools/hooks'

import { enrichPoolsWithPreMiningData } from './queries'

export function usePreMiningPools() {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: pools, isLoading: isPoolsLoading } = usePools()

  console.log('pools', pools)
  const { data: preMiningPools, isLoading: isPreMiningLoading } = useQuery({
    queryKey: ['preMiningPools', chainId, pools],
    queryFn: () => enrichPoolsWithPreMiningData({ chainId, pools: pools || [] }),
    enabled: Boolean(pools) && !isPoolsLoading,
    placeholderData: prev => prev,
  })

  console.log('preMiningPools', preMiningPools)

  // const { data: userPreMiningPools, isLoading: isUserDataLoading } = useQuery({
  //   queryKey: ['preMiningPools', chainId, address],
  //   queryFn: () => fetchUserPreMiningData({ chainId, address: address!, pools: preMiningPools as PreMiningPool[] }),
  //   enabled: Boolean(preMiningPools) && Boolean(address) && !isPreMiningLoading,
  // })

  return {
    data: preMiningPools,
    isLoading: isPoolsLoading || isPreMiningLoading || Boolean(address),
  }
}
