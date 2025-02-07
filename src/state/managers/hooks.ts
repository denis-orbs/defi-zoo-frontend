import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { useGauges } from '@/state/pools'

import { fetchAutoVoters, fetchManagers } from './queries'
import { Manager } from './types'

/**
 * Hook to fetch and manage manager data
 * @returns {Object} Query object containing:
 * @returns {Manager[]} data - List of managers
 * @returns {boolean} isLoading - Loading state
 */
export function useManagers() {
  const chainId = useChainId()
  const { data: gauges } = useGauges()

  const { data: managers, isLoading } = useQuery<Manager[], Error>({
    queryKey: ['managers', chainId, gauges],
    queryFn: () => fetchManagers({ chainId, gauges }),
    enabled: Boolean(chainId && gauges?.length > 0),
    staleTime: 60_000, // 60 seconds
    placeholderData: prev => prev,
  })

  return {
    data: managers ?? [],
    isLoading,
  }
}

/**
 * Hook to fetch and manage auto voter data
 * @returns {Object} Query object containing:
 * @returns {Manager[]} data - List of auto voters
 * @returns {boolean} isLoading - Loading state
 */
export function useAutoVoters() {
  const chainId = useChainId()
  const { data: gauges } = useGauges()

  const { data: autoVoters, isLoading } = useQuery<Manager[], Error>({
    queryKey: ['autoVoters', chainId, gauges],
    queryFn: () => fetchAutoVoters({ chainId, gauges }),
    enabled: Boolean(chainId && gauges?.length > 0),
    staleTime: 60_000, // 60 seconds
    placeholderData: prev => prev,
  })

  return {
    data: autoVoters ?? [],
    isLoading,
  }
}
