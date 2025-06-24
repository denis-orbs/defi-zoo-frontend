'use client'

import Image from 'next/image'
import React from 'react'
import { useAccount } from 'wagmi'

import { SecondaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { useProject } from '@/context/ProjectProvider'

export default function AirdropPage() {
  const { currentProject } = useProject()
  const { address: account } = useAccount()
  return (
    <div className='relative flex flex-col items-center gap-4'>
      <div className='flex flex-col' style={{ position: 'absolute', zIndex: -1, width: '100%' }}>
        <Image width={1043} height={296} className='w-full' src='/projects/catex/claimCover.png' alt='cover claim' />
      </div>
      <div className='mt-[105px] flex w-full max-w-[650px] flex-col gap-6 rounded-lg border-2 border-neutral-800 bg-neutral-900 p-4 lg:p-8'>
        <div className='flex flex-col gap-4'>
          <h1 className='text-3xl font-bold text-neutral-100 md:text-4xl'>veCATX Airdrop 🪂</h1>
          <p className='max-w-3xl text-sm text-neutral-300 lg:text-base'>
            Users Airdrop $CATX/veCATX 12% of the initial supply to be distributed to regular users of existing ve-like
            protocols.{' '}
            <a
              className='text-primary-500 hover:text-primary-400'
              target='_blank'
              rel='noopener noreferrer'
              href={`${currentProject.socials.docs}/tokenomics/tokens/ecatx-pre-mining-token`}
            >
              Learn More
            </a>
          </p>
        </div>
        {account ? (
          <div className='flex flex-col items-center justify-between gap-3 rounded-lg border-2 border-neutral-400 p-3 lg:flex-row lg:gap-0'>
            <div className='flex flex-col text-center lg:text-left'>
              <span className='text-md font-bold text-neutral-200'>0 veCATX</span>
              <span className='text-xs text-neutral-200'>Claimable</span>
            </div>
            <div className='flex flex-col text-center lg:text-left'>
              <span className='text-md font-bold text-neutral-200'>8000 veCATX</span>
              <span className='text-xs text-neutral-200'>Claimed</span>
            </div>
            <SecondaryButton className='flex w-[70px] items-center justify-center gap-2 rounded-lg border-2 border-primary-700 bg-primary-950 p-3'>
              <span className='font-semibold text-secondary-200'>Claim</span>
            </SecondaryButton>
          </div>
        ) : (
          <div className='flex items-center justify-center'>
            <ConnectButton className='h-12 w-[200px] w-full text-lg' />
          </div>
        )}

        <div className='flex flex-col items-center justify-center gap-3 rounded-lg bg-primary-950 p-3'>
          <div className='flex w-full items-center justify-center'>
            <span className='text-sm font-medium text-secondary-200'>veCATX {'>'} Locked CATX</span>
          </div>
          <div className='flex w-full items-center justify-between'>
            <span className='text-xs font-medium text-secondary-200'>8000</span>
            <span className='text-right text-xs font-medium text-secondary-200 lg:text-left'>
              veCATX Locked for 24 months Max Locked
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
