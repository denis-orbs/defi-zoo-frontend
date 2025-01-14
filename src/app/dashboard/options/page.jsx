'use client'

import React from 'react'

import { Info } from '@/components/alert'
import { useProject } from '@/context/ProjectProvider'
import useWallet from '@/hooks/useWallet'

import VeTokenPage from './vetoken'
import NotConnected from '../NotConnected'

export default function OptionsPage() {
  const { account } = useWallet()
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
                - Redeem for {currentProject.veNft.symbol}: Exchange {currentProject.oToken.name} for{' '}
                {currentProject.veNft.symbol} with 1:1 rate.
              </p>
              <p className='text-xs md:text-base'>
                - Redeem {currentProject.bToken.name} (bribe {currentProject.veNft.symbol}) for{' '}
                {currentProject.veNft.symbol}
              </p>
            </div>
          </div>
        </Info>
      </div>
      {account ? <VeTokenPage /> : <NotConnected />}
    </div>
  )
}
