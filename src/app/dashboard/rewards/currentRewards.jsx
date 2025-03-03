'use client'

import { useTranslations } from 'next-intl'
import React, { useMemo, useState } from 'react'

import { EmphasisButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import CircleImage from '@/components/image/CircleImage'
import Table from '@/components/table'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useClaimBribesAndFees, useClaimRebase } from '@/state/rewards'
import { InfoIcon } from '@/svgs'

import { NoRewards } from './NoRewards'

const sortOptions = [
  {
    label: 'ID',
    value: 'id',
    width: 'lg:w-[30%]',
    isDesc: true,
  },
  {
    label: 'Type of Reward',
    value: 'type',
    width: 'lg:w-[30%]',
    isDesc: true,
  },
  {
    label: 'Tokens',
    value: 'tokens',
    width: 'lg:flex-1',
    isDesc: true,
  },
  {
    label: '',
    value: 'action',
    width: 'lg:w-fit',
    disabled: true,
  },
]

export default function CurrentRewards({ rewards, veNft }) {
  const [currentPage, setCurrentPage] = useState(1)
  const [sort, setSort] = useState({})
  const [claimingId, setClaimingId] = useState(null)
  const { data: protocolToken } = useProtocolToken()
  const { mutateAsync: claimRebase, isPending: rebasePending } = useClaimRebase()
  const t = useTranslations()
  const { currentProject } = useProject()
  const { mutateAsync: claimBribesAndFees, isPending: isBribesAndFeesPending } = useClaimBribesAndFees()
  const hasRewards = useMemo(
    () => (rewards.length > 1 ? true : rewards.length === 1 ? !rewards[0].rebase_amount.isZero() : false),
    [rewards],
  )
  // const { data: bribeRewards } = useGetBribeRewards({ pool: rewards[0], veNft: currentProject.veToken })
  // const { data: feeRewards } = useGetFeeRewards({ pool: rewards[0], veNft: currentProject.veToken })

  const finalVeNFTs = useMemo(
    () =>
      rewards
        .map(pool => {
          const isVeNFT = pool && Number(pool.id) > 0
          if (isVeNFT && !pool.rebase_amount.isZero()) {
            const isDisabled = claimingId === pool.id || rebasePending
            return {
              id: (
                <div className='flex items-center gap-3'>
                  <CircleImage className='h-7 w-7' src={currentProject.branding.tokenLogo} alt='token logo' />
                  <TextHeading>
                    {`${currentProject.veNft.name}`} #{pool.id}
                  </TextHeading>
                </div>
              ),
              type: <Paragraph>{t('Rebase')}</Paragraph>,
              tokens: (
                <div className='flex items-center gap-1'>
                  <Paragraph>${formatAmount(pool.rebase_amount.times(protocolToken?.price ?? 0))}</Paragraph>
                  <InfoIcon className='h-4 w-4 stroke-neutral-400' data-tooltip-id={`vethe-${pool.id}`} />
                  <CustomTooltip className='min-w-[136px]' id={`vethe-${pool.id}`}>
                    {formatAmount(pool.rebase_amount)} {currentProject.token.symbol}
                  </CustomTooltip>
                </div>
              ),
              action: (
                <EmphasisButton
                  className={`w-full lg:w-fit ${
                    isDisabled ? 'cursor-not-allowed bg-neutral-700 opacity-50 hover:bg-neutral-700' : ''
                  }`}
                  onClick={() => {
                    if (isDisabled) return
                    setClaimingId(pool.id)
                    claimRebase(
                      { veNft: pool },
                      {
                        onSuccess: () => {
                          setClaimingId(null)
                        },
                        onError: () => setClaimingId(null),
                      },
                    )
                  }}
                  disabled={isDisabled}
                >
                  {claimingId === pool.id ? t('Claiming...') : t('Claim')}
                </EmphasisButton>
              ),
            }
          }
          if (!isVeNFT) {
            const isDisabled = claimingId === pool.address || isBribesAndFeesPending
            return {
              id: (
                <div className='flex items-center gap-3'>
                  <IconGroup
                    className='-space-x-2'
                    classNames={{
                      image: 'outline-2 w-7 h-7',
                    }}
                    logo1={pool.token0.logoURI}
                    logo2={pool.token1.logoURI}
                  />
                  <div className='flex flex-col'>
                    <TextHeading>{pool.symbol}</TextHeading>
                    <Paragraph className='text-sm'>{t(pool.title)}</Paragraph>
                  </div>
                </div>
              ),
              type: <Paragraph>{`${t('Incentives')} + ${t('Fees')}`}</Paragraph>,
              tokens: (
                <div className='flex items-center gap-1'>
                  <Paragraph>${formatAmount(pool.totalUsd)}</Paragraph>
                  <InfoIcon className='h-4 w-4 stroke-neutral-400' data-tooltip-id={`projected-${pool.address}`} />
                  <CustomTooltip className='min-w-[136px]' id={`projected-${pool.address}`}>
                    <div className='flex flex-col gap-1'>
                      {pool.rewards &&
                        pool.rewards.map((reward, index) => (
                          <p key={`reward-${index}`}>{`${formatAmount(reward.amount, false, 5)} ${reward.symbol}`}</p>
                        ))}
                    </div>
                  </CustomTooltip>
                </div>
              ),
              action: (
                <EmphasisButton
                  className={`w-full lg:w-fit ${
                    isDisabled ? 'cursor-not-allowed bg-neutral-700 opacity-50 hover:bg-neutral-700' : ''
                  }`}
                  onClick={() => {
                    if (isDisabled) return
                    setClaimingId(pool.address)
                    claimBribesAndFees(
                      { pool, veNft },
                      {
                        onSuccess: () => setClaimingId(null),
                        onError: () => setClaimingId(null),
                      },
                    )
                  }}
                  disabled={isDisabled}
                >
                  {claimingId === pool.address ? t('Claiming...') : t('Claim')}
                </EmphasisButton>
              ),
            }
          }
          return null
        })
        .filter(Boolean),
    [
      rewards,
      protocolToken?.price,
      t,
      claimingId,
      rebasePending,
      isBribesAndFeesPending,
      claimBribesAndFees,
      claimRebase,
      currentProject.branding.tokenLogo,
      currentProject.token.symbol,
      currentProject.veNft.name,
      veNft,
    ],
  )

  return hasRewards ? (
    <Table
      sortOptions={sortOptions}
      data={finalVeNFTs.map(pool => ({
        ...pool,
        action: React.cloneElement(pool.action, {
          disabled:
            (claimingId === pool.id && rebasePending) || (claimingId === pool.address && isBribesAndFeesPending),
        }),
      }))}
      sort={sort}
      setSort={setSort}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
    />
  ) : (
    <NoRewards />
  )
}
