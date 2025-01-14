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
import { useClaimAll } from '@/hooks/useVeThe'
import useWallet from '@/hooks/useWallet'
import { formatAmount } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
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
  const { current } = useContext(rewardsContext)
  const { currentMutate } = current
  const { onClaimAll, pending: allPending } = useClaimAll()
  const t = useTranslations()
  const { data: protocolToken } = useProtocolToken()

  const { data: userVeNFTs } = useUserVeNFTs()
  const { data: veNFTRewards } = useGetVeNFTRewards({ veNft })

  const filteredVeTHEs = useMemo(
    () => userVeNFTs.sort((a, b) => b.amount?.minus(a.amount).toNumber()) ?? [], // Sort by position size
    [userVeNFTs],
  )

  const currentRewards = useMemo(
    () => [...(veNft ? filteredVeTHEs.filter(nft => nft.id === veNft.id) : []), ...(veNft ? veNFTRewards : [])],
    [veNFTRewards, veNft, filteredVeTHEs],
  )

  const totalUsd = useMemo(() => {
    let total = [...veNFTRewards].reduce((sum, curr) => sum.plus(curr.totalUsd), new BigNumber(0))
    total = total.plus(veNft?.rebase_amount?.times(protocolToken?.price))
    return total
  }, [veNFTRewards, veNft, protocolToken])

  useEffect(() => {
    if (!veNft && filteredVeTHEs.length > 0) {
      setVeNft(filteredVeTHEs[0])
    }
  }, [filteredVeTHEs, veNft])

  useEffect(() => {
    setVeNft(null)
  }, [chainId])

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
        <div className='flex flex-col gap-2'>
          <h2>{t('Rewards')}</h2>
          <Paragraph>Claim your voting incentives, fees and {currentProject.veNft.symbol} rebase here.</Paragraph>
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
                filteredVeTHEs.length > 0
                  ? filteredVeTHEs.map(item => ({
                      id: item.id,
                      label: `${currentProject.veNft.symbol} #${item.id}`,
                      value: item.id,
                    }))
                  : []
              }
              selected={veNft ? `${currentProject.veNft.symbol} #${veNft.id}` : ''}
              setSelected={ele => {
                if (ele?.id) {
                  setVeNft(filteredVeTHEs.find(nft => nft.id === ele.id) ?? null)
                }
              }}
              placeHolder={`Select ${currentProject.veNft.symbol}`}
              isLocale={false}
              isApproved
              approvedId={veNft?.id}
              setApprovedId={setVeNft}
            />
          </>
          <CurrentRewards rewards={currentRewards} veNft={veNft} />
        </>
      )}
    </div>
  )
}
