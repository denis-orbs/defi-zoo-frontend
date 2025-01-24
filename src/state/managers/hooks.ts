import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { useGauges } from '@/state/pools'

import { fetchManagers } from './queries'
import { Manager } from './types'

export function useManagers() {
  const chainId = useChainId()
  const { data: gauges } = useGauges()
  const { data: managers, isLoading: isManagersLoading } = useQuery<Manager[], Error>({
    queryKey: ['managers', chainId],
    queryFn: () => fetchManagers({ chainId, gauges }),
    enabled: Boolean(chainId),
    staleTime: 60_000, // 1 minute
  })

  return {
    data: managers ?? [],
    isLoading: isManagersLoading,
  }
}
