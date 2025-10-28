import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { FeatureFlag, isFeatureEnabled, serviceUrls } from '@/config'

export interface PointsResult {
  headTimestamp: number
  blockNumber: number
  pointsPoolShare: number
  pointsPoolShareEffective: number
  totalPoints: number
  totalPerpsPoints: number
  totalSubmissionPoints: number
  breakdownByCampaign: Record<string, any>
}

export interface LeaderboardEntry {
  user: string
  chainId: number
  rank: number
  // Prefer totalPoints; keep combinedScore for backward compatibility during transition
  totalPoints: number
  combinedScore: number
  totalPerpsPoints: number
  totalSubmissionPoints?: number
  breakdownByCampaign: Record<string, any>
  fetchedAt: string | Date
  // Optional v2 cache fields (may be absent depending on schema persistence)
  headTimestamp?: number
  blockNumber?: number
  pointsPoolShare?: number
  pointsPoolShareEffective?: number
  normalizedPointsEffective?: number
}

export function usePointsLeaderboard(
  limit: number = 50,
  offset: number = 0,
  sortBy:
    | 'combinedScore'
    | 'totalSubmissionPoints'
    | 'totalPerpsPoints'
    | 'pointsPoolShareEffective'
    | 'totalPoints' = 'totalPoints',
) {
  const chainId = useChainId()

  return useQuery<LeaderboardEntry[]>({
    queryKey: ['points-leaderboard', chainId, limit, offset, sortBy],
    queryFn: async () => {
      try {
        const params = new URLSearchParams({
          chainId: chainId.toString(),
          limit: limit.toString(),
          offset: offset.toString(),
          sortBy,
        })

        const response = await fetch(`${serviceUrls[chainId].backend}/points/leaderboard?${params}`)

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()
        return data.results
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error)
        throw error
      }
    },
    refetchInterval: 60000, // Refetch every minute
    staleTime: 30000, // Consider data stale after 30 seconds
  })
}

export function useUserPoints(address: string, normalize: boolean = false, includePerps: boolean = true) {
  const chainId = useChainId()
  const pointsEnabled = isFeatureEnabled(chainId, FeatureFlag.Points)

  return useQuery<PointsResult>({
    queryKey: ['user-points', chainId, address, normalize, includePerps],
    queryFn: async () => {
      try {
        const params = new URLSearchParams({
          chainId: chainId.toString(),
          normalize: normalize.toString(),
          includePerps: includePerps.toString(),
        })

        const response = await fetch(`${serviceUrls[chainId].backend}/points/${address}?${params}`)

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()
        return data
      } catch (error) {
        console.error('Failed to fetch user points:', error)
        throw error
      }
    },
    enabled: !!address && pointsEnabled,
    refetchInterval: 60000,
    staleTime: 30000,
  })
}
