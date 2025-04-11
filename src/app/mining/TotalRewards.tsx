'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { useAccount, useChainId } from 'wagmi'

import { SupportedChainIds } from '@/config/chains'
import { PROTOCOL_TOKEN } from '@/config/tokens'
import { formatAmount } from '@/lib/utils'
import { useUserTotalPendingRewards } from '@/state/preMining/hooks'

// Component to animate counting effect
function AnimatedNumber({ value }: { value: string }) {
  // Create a motion value for the number
  const count = useMotionValue(0)
  // Create a spring animation
  const animatedCount = useSpring(count, { stiffness: 100, damping: 30, duration: 0.8 })
  // Transform to display with proper formatting
  const display = useTransform(animatedCount, current => formatAmount(current, false, 2))

  useEffect(() => {
    const numericValue = parseFloat(value.replace(/,/g, ''))
    count.set(numericValue)
  }, [value, count])

  return <motion.span className='min-w-[30px] text-sm font-semibold text-white'>{display}</motion.span>
}

export default function TotalRewards() {
  const chainId = useChainId() as SupportedChainIds
  const { isConnected } = useAccount()
  const { data: totalPendingRewards } = useUserTotalPendingRewards()
  const token = PROTOCOL_TOKEN[chainId]

  const formattedRewards = formatAmount(totalPendingRewards, false, 2)
  const usdValue = token ? formatAmount(Number(totalPendingRewards) * token.price, true, 2) : '0'

  // Hide if user is not connected or has no rewards
  if (!isConnected || !totalPendingRewards || Number(totalPendingRewards) === 0) {
    return null
  }

  return (
    <motion.div
      className='mr-2 flex h-[42px] min-w-[100px] items-center gap-3 rounded-xl border border-neutral-800/50 bg-neutral-900/60 px-3 backdrop-blur-sm'
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className='flex items-center gap-2'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={token.logoURI} alt={token.symbol} className='h-5 w-5 rounded-full' />
        <div className='flex flex-col'>
          <div className='text-xs font-medium text-neutral-400'>Rewards</div>
          <div className='flex items-baseline gap-1'>
            <AnimatedNumber value={formattedRewards} />
            <span className='text-xs font-medium text-primary-400'>{token.eSymbol}</span>
            <span className='text-xs text-neutral-500'>≈ ${usdValue}</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
