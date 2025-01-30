import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { useGauges } from '@/state/pools'

import { fetchAutoVoters, fetchManagers } from './queries'
import { Manager } from './types'

export function useManagers() {
  const chainId = useChainId()
  const { data: gauges } = useGauges()
  const { data: managers, isLoading: isManagersLoading } = useQuery<Manager[], Error>({
    queryKey: ['managers', chainId, gauges],
    queryFn: () => fetchManagers({ chainId, gauges }),
    enabled: true,
  })

  return {
    data: managers ?? [],
    isLoading: isManagersLoading,
  }
}

export function useAutoVoters() {
  const chainId = useChainId()
  const { data: gauges } = useGauges()
  const { data: autoVoters, isLoading: isAutoVotersLoading } = useQuery<Manager[], Error>({
    queryKey: ['autoVoters', chainId, gauges],
    queryFn: () => fetchAutoVoters({ chainId, gauges }),
    enabled: true,
  })

  return {
    data: autoVoters ?? [],
    isLoading: isAutoVotersLoading,
  }
}
