import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { FeatureFlag, isFeatureEnabled, serviceUrls } from '@/config'

export interface PointsResult {
  headTimestamp: number
  blockNumber: number
  pointsPoolShare: number
  pointsPoolShareEffective: number
  normalizedPointsEffective?: number
  totalPerpsPoints: number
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

// Mock data for leaderboard
/*
const MOCK_LEADERBOARD_DATA: LeaderboardEntry[] = [
  { address: '0x602C...bD81', points: 10567, rank: 1, activeTraders: 7, volumeGenerated: 5575.17 },
  { address: '0x981F...4C7B', points: 6022, rank: 2, activeTraders: 5, volumeGenerated: 3965.72 },
  { address: '0x347C...b378', points: 3703, rank: 3, activeTraders: 3, volumeGenerated: 2536.63 },
  { address: '0xbe07...c3d4', points: 1222, rank: 4, activeTraders: 2, volumeGenerated: 2439.97 },
  { address: '0x6bE8...E359', points: 1190, rank: 5, activeTraders: 1, volumeGenerated: 1429.04 },
  { address: '0x754d...d6f5', points: 896, rank: 6, activeTraders: 1, volumeGenerated: 1240.06 },
  { address: '0x1f79...BE86', points: 792, rank: 7, activeTraders: 1, volumeGenerated: 1136.67 },
  { address: '0xde6c...8564', points: 748, rank: 8, activeTraders: 1, volumeGenerated: 1107.51 },
  { address: '0x4d5d...CFD9', points: 732, rank: 9, activeTraders: 1, volumeGenerated: 1102.87 },
  { address: '0x173...8f0d', points: 708, rank: 10, activeTraders: 1, volumeGenerated: 954.49 },
  { address: '0xa2b3...c4d5', points: 619, rank: 11, activeTraders: 2, volumeGenerated: 890.32 },
  { address: '0xe6f7...8901', points: 552, rank: 12, activeTraders: 1, volumeGenerated: 756.84 },
  { address: '0x2345...6789', points: 461, rank: 13, activeTraders: 1, volumeGenerated: 689.21 },
  { address: '0xabcd...ef01', points: 414, rank: 14, activeTraders: 2, volumeGenerated: 634.55 },
  { address: '0x9876...5432', points: 367, rank: 15, activeTraders: 1, volumeGenerated: 578.9 },
  { address: '0x1122...3344', points: 337, rank: 16, activeTraders: 1, volumeGenerated: 523.77 },
  { address: '0x5566...7788', points: 284, rank: 17, activeTraders: 1, volumeGenerated: 467.33 },
  { address: '0x9900...aabb', points: 232, rank: 18, activeTraders: 1, volumeGenerated: 398.12 },
  { address: '0xccdd...eeff', points: 176, rank: 19, activeTraders: 1, volumeGenerated: 334.89 },
  { address: '0x0011...2233', points: 100, rank: 20, activeTraders: 1, volumeGenerated: 267.45 },
]
*/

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

export function useUserPoints(address: string, normalize: boolean = true, includePerps: boolean = true) {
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
