import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { serviceUrls } from '@/config'

// Badge interfaces matching our API
export interface Badge {
  name: string
  nftId: string
  image: string
  description: string
  type: 'Tier' | 'Activity' | 'Partner'
  category: string
  minPoints: number
  totalMinted?: number
}

export interface UserBadge extends Badge {
  owned: boolean
  eligible: boolean
  balance: string
}

export interface BadgeCheckResponse {
  status: 'eligible' | 'not_eligible' | 'already_owned' | 'error'
  message?: string
  error?: string
  txHash?: string
}

export interface BadgeMetadata {
  name: string
  description: string
  image: string
  attributes: Array<{
    trait_type: string
    value: string | number
  }>
}

// Hook to fetch all available badges
export function useBadges(chainId?: number) {
  const currentChainId = useChainId()
  const activeChainId = chainId || currentChainId

  return useQuery<Badge[]>({
    queryKey: ['badges', activeChainId],
    queryFn: async () => {
      const chainIdParam = activeChainId ? `?chainId=${activeChainId}` : ''
      const response = await fetch(`${serviceUrls[activeChainId].backend}/badges${chainIdParam}`)

      if (!response.ok) {
        throw new Error(`Failed to fetch badges: ${response.status}`)
      }

      const data = await response.json()
      return data
    },
    refetchInterval: 60000, // Refetch every minute
    staleTime: 30000, // Consider data stale after 30 seconds
  })
}

// Hook to fetch specific badge metadata
export function useBadgeById(id: string, chainId?: number) {
  const currentChainId = useChainId()
  const activeChainId = chainId || currentChainId

  return useQuery<BadgeMetadata>({
    queryKey: ['badge', id, activeChainId],
    queryFn: async () => {
      const chainIdParam = activeChainId ? `?chainId=${activeChainId}` : ''
      const response = await fetch(`${serviceUrls[activeChainId].backend}/badges/${id}${chainIdParam}`)

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Badge with id ${id} not found`)
        }
        throw new Error(`Failed to fetch badge: ${response.status}`)
      }

      const data = await response.json()
      return data
    },
    enabled: !!id, // Only run query if id is provided
    refetchInterval: 60000,
    staleTime: 30000,
  })
}

// Hook to fetch user's badges
export function useUserBadges(address: string, chainId?: number) {
  const currentChainId = useChainId()
  const activeChainId = chainId || currentChainId

  return useQuery<UserBadge[]>({
    queryKey: ['user-badges', address, activeChainId],
    queryFn: async () => {
      if (!address) {
        throw new Error('Address is required')
      }

      const chainIdParam = activeChainId ? `?chainId=${activeChainId}` : ''
      const response = await fetch(`${serviceUrls[activeChainId].backend}/badges/user/${address}${chainIdParam}`)

      if (!response.ok) {
        throw new Error(`Failed to fetch user badges: ${response.status}`)
      }

      const data = await response.json()
      return data
    },
    enabled: !!address, // Only run query if address is provided
    refetchInterval: 60000,
    staleTime: 30000,
  })
}

// Hook to check badge eligibility
export function useBadgeEligibility(badgeId: string, address: string, chainId?: number) {
  const currentChainId = useChainId()
  const activeChainId = chainId || currentChainId

  return useQuery<BadgeCheckResponse>({
    queryKey: ['badge-eligibility', badgeId, address, activeChainId],
    queryFn: async () => {
      if (!address) {
        throw new Error('Address is required')
      }
      if (!badgeId) {
        throw new Error('Badge ID is required')
      }

      const chainIdParam = activeChainId ? `?chainId=${activeChainId}` : ''
      const response = await fetch(
        `${serviceUrls[activeChainId].backend}/badges/check/${badgeId}/${address}${chainIdParam}`,
      )

      if (!response.ok) {
        throw new Error(`Failed to check badge eligibility: ${response.status}`)
      }

      const data = await response.json()
      return data
    },
    enabled: !!address && !!badgeId, // Only run query if both address and badgeId are provided
    refetchInterval: 60000,
    staleTime: 30000,
  })
}

// Utility hook to get user's owned badges only
export function useUserOwnedBadges(address: string, chainId?: number) {
  const { data: userBadges, ...rest } = useUserBadges(address, chainId)

  const ownedBadges = userBadges?.filter(badge => badge.owned) || []

  return {
    data: ownedBadges,
    ...rest,
  }
}

// Utility hook to get user's eligible badges only
export function useUserEligibleBadges(address: string, chainId?: number) {
  const { data: userBadges, ...rest } = useUserBadges(address, chainId)

  const eligibleBadges = userBadges?.filter(badge => badge.eligible) || []

  return {
    data: eligibleBadges,
    ...rest,
  }
}
