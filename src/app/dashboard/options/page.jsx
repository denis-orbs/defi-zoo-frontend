'use client'

import React from 'react'

import { Info } from '@/components/alert'
import { SecondaryButton, TertiaryButton } from '@/components/buttons/Button'
import { useProject } from '@/context/ProjectProvider'
import { useNftFeesClaim } from '@/hooks/useTheNft'
import useWallet from '@/hooks/useWallet'
import { goToDoc } from '@/lib/utils'

import VeTokenPage from './vetoken'
import NotConnected from '../NotConnected'

export default function OptionsPage() {
  const { account } = useWallet()
  const { onHarvest, pending } = useNftFeesClaim()
  const { currentProject } = useProject()

  return (
    <div className='flex flex-col gap-10'>
      <div className='flex flex-col gap-6'>
        <h2>{currentProject.title}</h2>
        <Info className='justify-between bg-primary-900/20 lg:p-8'>
          <div className='flex items-center gap-4'>
            <div className='flex flex-col gap-2'>
              <p className='hidden text-xl font-medium lg:block'>
                {currentProject.oToken.name} is the Emissions Options Token for the {currentProject.title} Ecosystem
              </p>
              <p className='text-xs md:text-base'>
                - Redeem for {currentProject.token.name}: Exchange {currentProject.oToken.name} for{' '}
                {currentProject.token.name} at a discounted rate.
              </p>
              <p className='text-xs md:text-base'>
                - Redeem for {currentProject.veToken.name}: Exchange {currentProject.oToken.name} for{' '}
                {currentProject.veToken.name} with 1:1 rate.
              </p>
              <p className='text-xs md:text-base'>
                - Redeem {currentProject.bToken.name} (bribe {currentProject.veToken.name}) for{' '}
                {currentProject.veToken.name}
              </p>
            </div>
          </div>
          <div className='flex flex-col space-y-2'>
            <TertiaryButton
              className='min-w-fit text-xs md:text-base'
              onClick={() => {
                // TODO: Update to dynamic docs
                goToDoc('https://docs.thena.fi/thena/the-tokenomics/vethe')
              }}
            >
              Earn {currentProject.oToken.name}
            </TertiaryButton>
            <SecondaryButton
              className='min-w-fit text-xs md:text-base'
              disabled={pending || !account}
              onClick={() => {
                onHarvest()
              }}
            >
              Claim {currentProject.oToken.name}
            </SecondaryButton>
          </div>
        </Info>
      </div>
      {account ? <VeTokenPage /> : <NotConnected />}
    </div>
  )
}
