'use client'

import { motion, useAnimate } from 'framer-motion'
import Image from 'next/image'
import { useEffect, useMemo } from 'react'

import { useAssets } from '@/state/assets'

import { CircularBg } from './CircularBg'
import { Stars } from './Stars'

export function ProjectCore() {
  const [scope, animate] = useAnimate()
  const { verifiedAssets: assets } = useAssets()

  // Wrap displayAssets initialization in useMemo
  const displayAssets = useMemo(
    () =>
      assets
        ? Object.values(assets)
            .filter(asset => asset?.logoURI)
            .sort(() => Math.random() - 0.5)
            .slice(0, 6)
        : [],
    [assets],
  ) // Only recompute when assets changes

  useEffect(() => {
    const animateIllustration = (isReversed = false) => {
      // animate circles
      animate(
        '.features-circle',
        {
          opacity: isReversed ? 0.15 : 0.25,
        },
        {
          duration: 0.6,
          ease: 'easeInOut',
        },
      )

      // animate the logo
      animate(
        '#feature-project-logo',
        {
          scale: isReversed ? 0.8 : 1,
          opacity: isReversed ? 0.8 : 1,
        },
        {
          duration: 0.6,
          type: 'spring',
          damping: 50,
          stiffness: 200,
        },
      )

      // Only animate social icons if they exist
      displayAssets.forEach((_, index) => {
        const iconId = `#social-icon-${index + 1}`
        const element = document.querySelector(iconId)
        if (element) {
          const animations = {
            1: { x: isReversed ? 20 : 0, y: isReversed ? -20 : 0, scale: isReversed ? 1.2 : 1 },
            2: { x: isReversed ? -20 : 0, y: isReversed ? -20 : 0, scale: isReversed ? 1.2 : 1 },
            3: { x: isReversed ? -25 : 0, y: isReversed ? 10 : 0, scale: isReversed ? 1.2 : 1 },
            4: { x: isReversed ? -25 : 0, y: isReversed ? 30 : 0, scale: isReversed ? 1.2 : 1 },
            5: { x: isReversed ? 10 : 0, y: isReversed ? 10 : 0, scale: isReversed ? 1.2 : 1 },
            6: { x: isReversed ? 10 : 0, y: isReversed ? -10 : 0, scale: isReversed ? 1.1 : 1 },
          }

          animate(iconId, animations[index + 1], {
            duration: 0.3 + index * 0.1,
            type: 'spring',
            damping: 40,
            stiffness: 200,
          })
        }
      })

      // stars
      const starsElement = document.querySelector('#feature-stars')
      if (starsElement) {
        animate(
          '#feature-stars',
          {
            scale: isReversed ? 0.8 : 1,
            opacity: isReversed ? 0.1 : 1,
          },
          {
            delay: !isReversed && 0.2,
            duration: 0.8,
            type: 'spring',
            damping: 60,
            stiffness: 100,
          },
        )
      }
    }

    animateIllustration()

    const wrapper = document.getElementById('feature-wrapper')

    const onMouseEnter = () => {
      animateIllustration()
    }

    const onMouseLeave = () => {
      animateIllustration(true)
    }

    // hover on scope to reverse animation
    wrapper.addEventListener('mouseenter', onMouseEnter)
    wrapper.addEventListener('mouseleave', onMouseLeave)
    return () => {
      wrapper.removeEventListener('mouseenter', onMouseEnter)
      wrapper.removeEventListener('mouseleave', onMouseLeave)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, displayAssets])
  return (
    <div ref={scope} className='relative mx-auto w-fit max-w-full'>
      {displayAssets[0]?.logoURI && (
        <motion.span
          initial={{
            x: 40,
            y: -40,
            scale: 1.2,
          }}
          id='social-icon-1'
          className='absolute bottom-4 left-20 inline-block overflow-hidden rounded-full'
        >
          <Image
            width={68}
            height={80}
            priority
            src={displayAssets[0].logoURI}
            alt={displayAssets[0].symbol || 'Asset'}
            className='rounded-full'
          />
        </motion.span>
      )}

      {displayAssets[1]?.logoURI && (
        <motion.span
          initial={{
            x: -40,
            y: -40,
            scale: 1.2,
          }}
          id='social-icon-2'
          className='absolute bottom-20 right-10 inline-block overflow-hidden rounded-full'
        >
          <Image
            width={44}
            height={44}
            priority
            src={displayAssets[1].logoURI}
            alt={displayAssets[1].symbol || 'Asset'}
            className='rounded-full'
          />
        </motion.span>
      )}

      {displayAssets[2]?.logoURI && (
        <motion.span
          initial={{
            x: -45,
            y: -10,
            scale: 1.2,
          }}
          id='social-icon-3'
          className='absolute bottom-48 right-4 inline-block overflow-hidden rounded-full'
        >
          <Image
            width={40}
            height={40}
            priority
            src={displayAssets[2].logoURI}
            alt={displayAssets[2].symbol || 'Asset'}
            className='rounded-full'
          />
        </motion.span>
      )}
      {displayAssets[3]?.logoURI && (
        <motion.span
          initial={{
            x: -45,
            y: 50,
            scale: 1.2,
          }}
          id='social-icon-4'
          className='absolute right-20 inline-block overflow-hidden rounded-full'
        >
          <Image
            width={53}
            height={53}
            priority
            src={displayAssets[3].logoURI}
            alt={displayAssets[3].symbol || 'Asset'}
            className='rounded-full'
          />
        </motion.span>
      )}
      {displayAssets[4]?.logoURI && (
        <motion.span
          initial={{
            x: 40,
            y: 40,
            scale: 1.2,
          }}
          id='social-icon-5'
          className='absolute left-20 top-4 inline-block overflow-hidden rounded-full'
        >
          <Image
            width={35}
            height={35}
            priority
            src={displayAssets[4].logoURI}
            alt={displayAssets[4].symbol || 'Asset'}
            className='rounded-full'
          />
        </motion.span>
      )}
      {displayAssets[5]?.logoURI && (
        <motion.span
          initial={{
            x: 30,
            y: 20,
            scale: 1.1,
          }}
          id='social-icon-6'
          className='absolute left-0 top-28 inline-block overflow-hidden rounded-full'
        >
          <Image
            width={64}
            height={64}
            priority
            src={displayAssets[5].logoURI}
            alt={displayAssets[5].symbol || 'Asset'}
            className='rounded-full'
          />
        </motion.span>
      )}

      <Stars />
      <CircularBg />
    </div>
  )
}
