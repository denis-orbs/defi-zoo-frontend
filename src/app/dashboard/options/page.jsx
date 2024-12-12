'use client'

import project, { options } from 'project.config'
import React from 'react'

import { Info } from '@/components/alert'
import { SecondaryButton, TertiaryButton } from '@/components/buttons/Button'
import { useNftFeesClaim } from '@/hooks/useTheNft'
import useWallet from '@/hooks/useWallet'

import VeTokenPage from './vetoken'
import NotConnected from '../NotConnected'

export default function OptionsPage() {
  const { account } = useWallet()
  const { onHarvest, pending } = useNftFeesClaim()

  return (
    <div className='flex flex-col gap-10'>
      <div className='flex flex-col gap-6'>
        <h2>{project.veName}</h2>
        <Info className='justify-between bg-primary-900/20 lg:p-8'>
          <div className='flex items-center gap-4'>
            <div className='flex flex-col gap-2'>
              <p className='hidden text-xl font-medium lg:block'>
                {options.otokenName} is the Emissions Options Token for the {project.projectTitle} Ecosystem
              </p>
              <p className='text-xs md:text-base'>
                - Redeem for {project.tokenName}: Exchange {options.otokenName} for {options.tokenName} at a discounted
                rate.
              </p>
              <p className='text-xs md:text-base'>
                - Redeem for {project.veName}: Exchange {options.otokenName} for {project.veName} with 1:1 rate.
              </p>
              <p className='text-xs md:text-base'>
                - Redeem {options.btokenName} (bribe {project.veName}) for {project.veName}
              </p>
            </div>
          </div>
          <div className='flex flex-col space-y-2'>
            <TertiaryButton
              className='min-w-fit text-xs md:text-base'
              onClick={() => {
                window.open('https://element.market/collections/thenian', '_blank')
              }}
            >
              Earn {options.otokenName}
            </TertiaryButton>
            <SecondaryButton
              className='min-w-fit text-xs md:text-base'
              disabled={pending || !account}
              onClick={() => {
                onHarvest()
              }}
            >
              Claim {options.otokenName}
            </SecondaryButton>
          </div>
        </Info>
      </div>
      {account ? <VeTokenPage /> : <NotConnected />}
    </div>
  )
}
