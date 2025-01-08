'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useContext, useEffect, useMemo, useState } from 'react'

import { Info } from '@/components/alert'
import { TertiaryButton } from '@/components/buttons/Button'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import { Paragraph } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { rewardsContext } from '@/context/rewardsContext'
import usePrices from '@/hooks/usePrices'
import { useClaimAll } from '@/hooks/useVeThe'
import useWallet from '@/hooks/useWallet'
import { formatAmount } from '@/lib/utils'
import { useGetVeNFTRewards } from '@/state/rewards'
import { VeNFT } from '@/state/veNFT'
import useUserVeNFTs from '@/state/veNFT/hooks'
import { CoinsStackedIcon } from '@/svgs'

import CurrentRewards from './currentRewards'
import NotConnected from '../NotConnected'

export default function RewardsPage() {
  const [veNft, setVeNft] = useState<VeNFT | null>(null)
  const { account, chainId } = useWallet()
  const { currentProject } = useProject()
  const prices = usePrices()
  const { current } = useContext(rewardsContext)
  const { currentMutate } = current
  const { onClaimAll, pending: allPending } = useClaimAll()
  const t = useTranslations()
  const { data: userVeNFTs } = useUserVeNFTs({ chainId, account })
  const { data: veNFTRewards } = useGetVeNFTRewards({ chainId, account, veNft })

  const filteredVeTHEs = useMemo(() => userVeNFTs?.filter(ele => ele.rebase_amount.gt(0)) ?? [], [userVeNFTs])
  const currentRewards = useMemo(() => [...filteredVeTHEs, ...veNFTRewards], [filteredVeTHEs, veNFTRewards])

  const totalUsd = useMemo(() => {
    let total = [...veNFTRewards].reduce((sum, curr) => sum.plus(curr.totalUsd), new BigNumber(0))
    filteredVeTHEs.forEach(ele => {
      total = total.plus(ele.rebase_amount?.times(prices.THE))
    })
    return total
  }, [veNFTRewards, filteredVeTHEs, prices])

  useEffect(() => {
    setVeNft(userVeNFTs?.[0])
  }, [userVeNFTs])

  console.log(veNFTRewards)
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
        <div className='flex flex-col gap-2'>
          <h2>{t('Rewards')}</h2>
          <Paragraph>Claim your voting incentives, fees and {currentProject.veToken.name} rebase here.</Paragraph>
        </div>
        {account && (
          <Info className='flex w-auto justify-between lg:w-[550px] lg:p-8'>
            <div className='flex items-center gap-4'>
              <CoinsStackedIcon className='h-4 w-4 min-w-4 stroke-primary-600 lg:h-8 lg:w-8 lg:min-w-8' />
              <p className='text-base leading-tight lg:text-xl'>
                {t('Total Rewards:')} ${formatAmount(totalUsd)}
              </p>
            </div>
            <TertiaryButton
              className='min-w-fit'
              onClick={() => {
                onClaimAll(veNFTRewards, filteredVeTHEs, () => currentMutate())
              }}
              disabled={allPending || totalUsd.isZero()}
            >
              {t('Claim All')}
            </TertiaryButton>
          </Info>
        )}
      </div>
      {!account && <NotConnected />}
      {account && (
        <>
          <>
            <VeTheDropdown
              className='w-full lg:w-[220px]'
              data={
                userVeNFTs?.length > 0
                  ? userVeNFTs.map(item => ({
                      id: item.id,
                      label: `${currentProject.veToken.name} #${item.id}`,
                      value: item.id,
                    }))
                  : []
              }
              selected={veNft ? `${currentProject.veToken.name} #${veNft.id}` : ''}
              setSelected={ele => {
                console.log('Selected element:', ele)
                if (ele?.id) {
                  setVeNft(ele)
                }
              }}
              placeHolder={`Select ${currentProject.veToken.name}`}
              isLocale={false}
              isApproved
              approvedId={veNft?.id}
              setApprovedId={setVeNft}
            />
          </>
          <CurrentRewards rewards={currentRewards} currentMutate={currentMutate} veNft={veNft} />
        </>
      )}
    </div>
  )
}
