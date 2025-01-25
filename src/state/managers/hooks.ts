import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { useGauges } from '@/state/pools'

import { fetchManagers } from './queries'
import { Manager } from './types'

export function useManagers() {
  const chainId = useChainId()
  const { data: gauges } = useGauges()
  const { data: managers, isLoading: isManagersLoading } = useQuery<Manager[], Error>({
    queryKey: ['managers', chainId, gauges],
    queryFn: () => fetchManagers({ chainId, gauges }),
    staleTime: 10_000, // 10 second
    enabled: true,
    refetchInterval: 10_000,
  })

  return {
    data: managers ?? [],
    isLoading: isManagersLoading,
  }
}
