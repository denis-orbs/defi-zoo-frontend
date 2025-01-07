'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useContext, useMemo, useState } from 'react'

import { Info } from '@/components/alert'
import { TertiaryButton } from '@/components/buttons/Button'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import Selection from '@/components/selection'
import { Paragraph } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { rewardsContext } from '@/context/rewardsContext'
import usePrices from '@/hooks/usePrices'
import { useClaimAll } from '@/hooks/useVeThe'
import useWallet from '@/hooks/useWallet'
import { formatAmount } from '@/lib/utils'
import { useUserBalances } from '@/state/assets'
import { useConstantProducts, useFusions, useGauges, usePools } from '@/state/pools'
import { VeNFT } from '@/state/veNFT'
import useUserVeNFTs, { useUserVotingAccountInfo } from '@/state/veNFT/hooks'
import { CoinsStackedIcon } from '@/svgs'

import CurrentRewards from './currentRewards'
import NextRewards from './nextRewards'
import NotConnected from '../NotConnected'

export default function RewardsPage() {
  const [isExpected, setIsExpected] = useState(false)
  const [veNFT, setVeNFT] = useState<VeNFT | null>(null)
  const { account, chainId } = useWallet()
  const { currentProject } = useProject()
  const prices = usePrices()
  const { current, next } = useContext(rewardsContext)
  const { rewards: veRewards, currentMutate } = current
  const { rewards: expectedRewards } = next
  const { onClaimAll, pending: allPending } = useClaimAll()
  const t = useTranslations()

  const { data: pools } = usePools({ chainId })
  const { data: gauges } = useGauges({ chainId })
  const { data: fusions } = useFusions({ chainId })
  const { data: constantProducts } = useConstantProducts({ chainId })
  const { data: userBalances } = useUserBalances({ chainId, account })
  const { data: userVeNFTs } = useUserVeNFTs({ chainId, account })
  const { data: userVotingAccountInfo } = useUserVotingAccountInfo({ chainId, account })
  console.log('Pools', pools)
  console.log('Gauges', gauges)
  console.log('Fusions', fusions)
  console.log('Constant Products', constantProducts)
  console.log('User Balances', userBalances)
  console.log('veNFTs', userVeNFTs)
  console.log('User Voting Account Info', userVotingAccountInfo)
  const filteredVeTHEs = useMemo(() => userVeNFTs?.filter(ele => ele.rebase_amount.gt(0)) ?? [], [userVeNFTs])
  const currentRewards = useMemo(() => [...filteredVeTHEs, ...veRewards], [filteredVeTHEs, veRewards])

  const totalUsd = useMemo(() => {
    let total = [...veRewards].reduce((sum, curr) => sum.plus(curr.totalUsd), new BigNumber(0))
    filteredVeTHEs.forEach(ele => {
      total = total.plus(ele.rebase_amount?.times(prices.THE))
    })
    return total
  }, [veRewards, filteredVeTHEs, prices])

  const totalExpectedUsd = useMemo(
    () => expectedRewards.reduce((sum, curr) => sum.plus(curr.totalUsd), new BigNumber(0)),
    [expectedRewards],
  )

  const typeSelections = useMemo(
    () => [
      {
        label: 'Current Epoch',
        active: !isExpected,
        onClickHandler: () => {
          setIsExpected(false)
        },
      },
      {
        label: 'Next Epoch',
        active: isExpected,
        onClickHandler: () => {
          setIsExpected(true)
        },
      },
    ],
    [setIsExpected, isExpected],
  )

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
                {t('Total Rewards:')} ${formatAmount(isExpected ? totalExpectedUsd : totalUsd)}
              </p>
            </div>
            {!isExpected && (
              <TertiaryButton
                className='min-w-fit'
                onClick={() => {
                  onClaimAll(veRewards, filteredVeTHEs, () => currentMutate())
                }}
                disabled={allPending || totalUsd.isZero()}
              >
                {t('Claim All')}
              </TertiaryButton>
            )}
          </Info>
        )}
      </div>
      {!account && <NotConnected />}
      {account && (
        <>
          <>
            <Selection className='w-fit' data={typeSelections} />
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
              selected={veNFT ? `${currentProject.veToken.name} #${veNFT.id}` : ''}
              setSelected={ele => {
                console.log('Selected element:', ele)
                if (ele?.id) {
                  setVeNFT(ele)
                }
              }}
              placeHolder={`Select ${currentProject.veToken.name}`}
              isLocale={false}
              isApproved
              approvedId={veNFT?.id}
              setApprovedId={setVeNFT}
            />
          </>
          {isExpected ? (
            <NextRewards rewards={expectedRewards} />
          ) : (
            <CurrentRewards rewards={currentRewards} currentMutate={currentMutate} />
          )}
        </>
      )}
    </div>
  )
}
