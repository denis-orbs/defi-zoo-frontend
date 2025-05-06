'use client'

import { motion, useAnimate } from 'framer-motion'
import Image from 'next/image'
import { useEffect } from 'react'

import { Paragraph } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { cn } from '@/lib/utils'

import { FeatureCard } from '../FeatureCard'

const MotionFeatureCard = motion(FeatureCard)

function StakeAndEarnCard({ className, coinPair, arr, netReturn, tvl, netReturn30d }) {
  const { currentProject } = useProject()

  if (!currentProject) return null

  return (
    <MotionFeatureCard
      className={cn(
        'relative z-40 min-w-[220px] rounded-md bg-neutral-950/60 backdrop-blur-[40px]',
        'before:bg-[linear-gradient(180deg,_var(--primary-500)_0%,_var(--primary-500/0)_100%)] before:opacity-0 md:min-w-[255.74px] md:rounded-lg',
        'after:bg-[linear-gradient(180deg,_var(--primary-500/12)_0%,_var(--primary-500/0)_100%)]',
        'before:duration-500',
        'before:opacity-100 before:group-hover:opacity-100 before:lg:opacity-0',
        'ring-1 ring-primary-500/0',
        'hover:shadow-[0_0_30px_2px_var(--primary-500/30)] hover:ring-primary-500/50',
        '[--x-multiplier:-3] [--y-multiplier:3]',
        'cursor-pointer',
        className,
      )}
      onClick={() => window.open(currentProject.branding.docs, '_blank')}
    >
      <div className='flex items-center gap-1'>
        <div className='relative mr-4 md:mr-5'>
          {coinPair.icons?.firstToken && (
            <Image
              src={coinPair.icons.firstToken}
              className='h-4 w-4 rounded-full md:h-5 md:w-5 md:translate-y-0.5'
              alt={coinPair.name.split('/')[0]}
              width={20}
              height={20}
            />
          )}
          {coinPair.icons?.secondToken && (
            <Image
              src={coinPair.icons.secondToken}
              className='absolute -right-3 top-0 h-4 w-4 rounded-full md:-right-4 md:h-6 md:w-6'
              alt={coinPair.name.split('/')[1]}
              width={24}
              height={24}
            />
          )}
        </div>
        <Paragraph className='text-xs font-semibold text-neutral-50'>{coinPair.name}</Paragraph>
      </div>
      <div className='mt-4 border-t border-t-neutral-800 pt-4'>
        <div className='flex items-center justify-between space-y-2'>
          <Paragraph className='text-[10px] text-neutral-50'>ARR</Paragraph>
          <Paragraph className='text-xs font-medium text-success-500'>{arr}%</Paragraph>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-[10px] text-neutral-50'>Net return</Paragraph>
          <Paragraph className='text-xs font-medium text-neutral-50'>${netReturn}</Paragraph>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-[10px] text-neutral-50'>TVL</Paragraph>
          <Paragraph className='text-xs font-medium text-neutral-50'>${tvl}</Paragraph>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-[10px] text-neutral-50'>Net return (30d)</Paragraph>
          <Paragraph className='text-xs font-medium text-neutral-50'>${netReturn30d}</Paragraph>
        </div>
      </div>
    </MotionFeatureCard>
  )
}

export function StakeAndEarn({ noAnimation }) {
  const [scope, animate] = useAnimate()
  const { currentProject } = useProject()

  useEffect(() => {
    if (!currentProject || noAnimation) return

    const animateCards = (isReversed = false) => {
      animate(
        '.stake-and-earn-card-1',
        {
          rotate: isReversed ? '0deg' : '-2deg',
          x: isReversed ? 'calc(var(--x-multiplier) * 10px)' : 'calc(var(--x-multiplier) * 18px)',
          y: isReversed ? 'calc(var(--y-multiplier) * 10px)' : 'calc(var(--y-multiplier) * 18px)',
        },
        {
          duration: 0.8,
          ease: 'backOut',
        },
      )
      animate(
        '.stake-and-earn-card-2',
        {
          rotate: isReversed ? '0deg' : '3deg',
          x: isReversed ? 'calc(var(--x-multiplier) * 10px)' : 'calc(var(--x-multiplier) * 18px)',
          y: isReversed ? 'calc(var(--y-multiplier) * 10px)' : 'calc(var(--y-multiplier) * 18px)',
        },
        {
          duration: 0.8,
          ease: 'backOut',
        },
      )
      animate(
        '.stake-and-earn-card-3',
        {
          rotate: isReversed ? '0deg' : '10deg',
          x: isReversed ? 'calc(var(--x-multiplier) * 10px)' : 'calc(var(--x-multiplier) * 18px)',
          y: isReversed ? 'calc(var(--y-multiplier) * 10px)' : 'calc(var(--y-multiplier) * 18px)',
        },
        {
          duration: 0.8,
          ease: 'backOut',
        },
      )
      animate(
        '.stake-and-earn-card-4',
        {
          rotate: isReversed ? '0deg' : '12deg',
          x: isReversed ? 'calc(var(--x-multiplier) * 10px)' : 'calc(var(--x-multiplier) * 18px)',
          y: isReversed ? 'calc(var(--y-multiplier) * 10px)' : 'calc(var(--y-multiplier) * 18px)',
        },
        {
          duration: 0.8,
          ease: 'backOut',
        },
      )
    }

    animateCards()

    const wrapper = document.getElementById('feature-wrapper')
    if (!wrapper) return

    const onMouseEnter = () => {
      animateCards()
    }

    const onMouseLeave = () => {
      animateCards(true)
    }

    wrapper.addEventListener('mouseenter', onMouseEnter)
    wrapper.addEventListener('mouseleave', onMouseLeave)
    return () => {
      wrapper.removeEventListener('mouseenter', onMouseEnter)
      wrapper.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [animate, currentProject, noAnimation])

  if (!currentProject) return null

  return (
    <motion.div ref={scope} className='mt-20 flex h-full w-full items-center justify-center lg:mt-0'>
      <StakeAndEarnCard
        coinPair={{
          name: `${currentProject.token.symbol}/${currentProject.veNft.symbol}`,
          icons: {
            firstToken: currentProject.token.logoURI,
            secondToken: currentProject.veNft.logoURI,
          },
        }}
        className={cn(
          'stake-and-earn-card-1',
          'translate-x-[calc(var(--x-multiplier)*18px)] translate-y-[calc(var(--y-multiplier)*12px)] rotate-[-2deg]',
        )}
        arr={2.1}
        netReturn={123.45}
        tvl='16.4M'
        netReturn30d={12.33}
      />
      <StakeAndEarnCard
        coinPair={{
          name: `${currentProject.token.symbol}/${currentProject.oToken.symbol}`,
          icons: {
            firstToken: currentProject.token.logoURI,
            secondToken: currentProject.oToken.logoURI,
          },
        }}
        arr={2.1}
        netReturn={123.45}
        tvl='16.4M'
        netReturn30d={12.33}
        className={cn(
          'stake-and-earn-card-2 absolute [--x-multiplier:-1] [--y-multiplier:1]',
          'translate-x-[calc(var(--x-multiplier)*18px)] translate-y-[calc(var(--y-multiplier)*8px)] rotate-[3deg]',
        )}
      />
      <StakeAndEarnCard
        coinPair={{
          name: `${currentProject.token.symbol}/${currentProject.bToken.symbol}`,
          icons: {
            firstToken: currentProject.token.logoURI,
            secondToken: currentProject.bToken.logoURI,
          },
        }}
        arr={2.1}
        netReturn={123.45}
        tvl='16.4M'
        netReturn30d={12.33}
        className={cn(
          'stake-and-earn-card-3 absolute [--x-multiplier:1] [--y-multiplier:-1]',
          'translate-x-[calc(var(--x-multiplier)*18px)] translate-y-[calc(var(--y-multiplier)*8px)] rotate-[10deg]',
        )}
      />
      <StakeAndEarnCard
        coinPair={{
          name: `${currentProject.nativeToken.symbol}/${currentProject.token.symbol}`,
          icons: {
            firstToken: currentProject.nativeToken.logoURI,
            secondToken: currentProject.token.logoURI,
          },
        }}
        className={cn(
          'stake-and-earn-card-4 absolute [--x-multiplier:3] [--y-multiplier:-3]',
          'translate-x-[calc(var(--x-multiplier)*18px)] translate-y-[calc(var(--y-multiplier)*13px)] rotate-[15deg]',
        )}
        arr={41.1}
        netReturn={123.45}
        tvl='16.4M'
        netReturn30d={12.33}
      />
    </motion.div>
  )
}
