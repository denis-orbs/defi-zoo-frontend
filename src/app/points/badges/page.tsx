'use client'

import Image from 'next/image'
import { useAccount } from 'wagmi'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { Paragraph, TextHeading } from '@/components/typography'
import { type Badge, type UserBadge, useBadges, useUserBadges } from '@/hooks/useBadges'
import { cn } from '@/lib/utils'

function BadgeCard({ badge, userBadge }: { badge: Badge; userBadge?: UserBadge }) {
  const isOwned = userBadge?.owned || false
  const isEligible = userBadge?.eligible || false

  const getStatusColor = () => {
    if (isOwned) return 'border-primary-500 bg-primary-900/20'
    return 'border-neutral-600 bg-neutral-800/50'
  }

  const getStatusText = () => {
    if (isOwned) return 'Claimed'
    return 'Claim'
  }

  return (
    <Box className={cn('border-2 backdrop-blur-[4px] transition-all duration-200 hover:scale-105', getStatusColor())}>
      <div className='flex flex-col items-center gap-2 text-center'>
        <div className='mb-4'>
          <Image
            width={128}
            height={128}
            src={badge.image}
            alt={badge.name}
            className='h-32 w-32 rounded-full object-cover'
            onError={e => {
              e.currentTarget.src = 'https://via.placeholder.com/64x64/666666/ffffff?text=?'
            }}
          />
        </div>

        <TextHeading className='text-lg'>{badge.name}</TextHeading>
        <div className='mb-3 flex gap-2'>
          <span className='rounded-full bg-neutral-700 px-2 py-1 text-[10px] text-neutral-300'>{badge.type}</span>
          <span className='rounded-full bg-neutral-700 px-2 py-1 text-[10px] text-neutral-300'>{badge.category}</span>
        </div>
        <Paragraph className='mb-3 text-sm text-neutral-300'>{badge.description}</Paragraph>

        <PrimaryButton className='w-full p-2 text-sm' disabled={isOwned || !isEligible}>
          {getStatusText()}
        </PrimaryButton>

        {badge.minPoints > 0 && (
          <Paragraph className='mt-2 text-xs text-neutral-400'>Min Points: {badge.minPoints}</Paragraph>
        )}
      </div>
    </Box>
  )
}

// Loading Skeleton Component
function BadgeCardSkeleton() {
  return (
    <Box className='border-2 border-neutral-600 bg-neutral-800/50'>
      <div className='flex flex-col items-center text-center'>
        <div className='mb-4 h-16 w-16 animate-pulse rounded-full bg-neutral-700' />
        <div className='mb-2 h-6 w-32 animate-pulse rounded bg-neutral-700' />
        <div className='mb-3 h-4 w-48 animate-pulse rounded bg-neutral-700' />
        <div className='mb-3 flex gap-2'>
          <div className='h-6 w-16 animate-pulse rounded-full bg-neutral-700' />
          <div className='h-6 w-20 animate-pulse rounded-full bg-neutral-700' />
        </div>
        <div className='h-4 w-24 animate-pulse rounded bg-neutral-700' />
      </div>
    </Box>
  )
}

export default function BadgesPage() {
  const { address, isConnected } = useAccount()

  const { data: badges, isLoading: badgesLoading, error: badgesError } = useBadges()

  const { data: userBadges, isLoading: userBadgesLoading, error: userBadgesError } = useUserBadges(address || '')

  const isLoading = badgesLoading || (isConnected && userBadgesLoading)
  const hasError = badgesError || userBadgesError

  // Merge badges with user status
  const badgesWithStatus =
    badges?.map(badge => {
      const userBadge = userBadges?.find(ub => ub.nftId === badge.nftId)
      return {
        badge,
        userBadge: userBadge || {
          ...badge,
          owned: false,
          eligible: false,
          balance: '0',
        },
      }
    }) || []

  return (
    <div className='flex flex-col gap-8'>
      <div className='flex flex-col items-start justify-start'>
        <TextHeading className='mb-2 text-xl md:text-2xl'>Badges</TextHeading>
        <Paragraph className='max-w-2xl text-sm text-neutral-400'>
          Unlock badges by completing various activities and achievements in the DeFi ecosystem
        </Paragraph>
      </div>

      {!isConnected && (
        <div className='flex flex-col items-center gap-2 rounded-xl bg-neutral-800/50 p-2 backdrop-blur-[4px]'>
          <Paragraph className='text-neutral-200'>
            Connect your wallet to see your badge status and eligibility
          </Paragraph>
          <ConnectButton className='p-2 text-sm' />
        </div>
      )}

      {/* Error State */}
      {hasError && (
        <div className='rounded-xl border border-red-500 bg-red-900/20 p-2 text-center backdrop-blur-[4px]'>
          <Paragraph className='text-error-400'>Failed to load badges. Please try again later.</Paragraph>
          {badgesError && <Paragraph className='mt-2 text-sm text-error-400'>Error: {badgesError.message}</Paragraph>}
          {userBadgesError && (
            <Paragraph className='mt-2 text-sm text-error-400'>User Error: {userBadgesError.message}</Paragraph>
          )}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {Array.from({ length: 6 }).map((_, index) => (
            <BadgeCardSkeleton key={index} />
          ))}
        </div>
      )}

      {/* Badges Grid */}
      {!isLoading && !hasError && badgesWithStatus.length > 0 && (
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {badgesWithStatus.map(({ badge, userBadge }) => (
            <BadgeCard key={badge.nftId} badge={badge} userBadge={userBadge} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !hasError && badgesWithStatus.length === 0 && (
        <div className='flex flex-col items-center justify-center py-20 text-center'>
          <TextHeading className='mb-4 text-xl'>No Badges Available</TextHeading>
          <Paragraph className='text-neutral-400'>
            No badges are currently available. Check back later for new achievements!
          </Paragraph>
        </div>
      )}
    </div>
  )
}
