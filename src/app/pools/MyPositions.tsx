'use client'

import BigNumber from 'bignumber.js'
import NextImage from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'

import AprDisplay from '@/components/apr'
import { EmphasisButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import Points from '@/components/points'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { GAMMA_TYPES } from '@/constant'
import { formatAmount } from '@/lib/utils'
import { useOptionsToken } from '@/state/assets'
import { Pair } from '@/state/pairs/types'
import { useClaimGaugeRewards } from '@/state/pools/hooks'
import { Pool } from '@/state/pools/types'
import { InfoIcon } from '@/svgs'

const sortOptions: SortOption[] = [
  {
    label: 'Position',
    value: 'position',
    width: 'lg:w-[30%]',
    isDesc: false,
  },
  {
    label: 'My APR',
    value: 'apr',
    width: 'lg:w-[20%]',
    isDesc: true,
  },
  {
    label: 'Value',
    value: 'value',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'Rewards',
    value: 'rewards',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: '',
    value: 'actions',
    width: 'lg:w-[20%]',
    disabled: true,
  },
]

interface MyPositionsProps {
  positionsWithBalance: Pair[]
  onManage: (pool: Pool) => void
}

export default function MyPositions({ positionsWithBalance, onManage }: MyPositionsProps) {
  const t = useTranslations()
  const { isPending, mutateAsync: onHarvest } = useClaimGaugeRewards()
  const [sort, setSort] = useState<SortOption>(sortOptions[2]) // Default to Value sorting
  const [currentPage, setCurrentPage] = useState(1)
  const [claimingPoolAddress, setClaimingPoolAddress] = useState<string | null>(null)
  const { data: optionsToken } = useOptionsToken()

  const handleClaim = useCallback(
    async pool => {
      try {
        setClaimingPoolAddress(pool.gauge.address)
        // Get extra reward token addresses that have non-zero amounts
        const extraRewardTokens = pool.account?.extraRewards
          ?.filter(reward => reward.amount.gt(0))
          .map(reward => reward.address)

        await onHarvest({
          gaugeAddress: pool.gauge.address,
          tokens: extraRewardTokens, // Pass extra reward tokens if they exist
        })
      } catch (error) {
        console.error('Failed to claim rewards:', error)
      } finally {
        setClaimingPoolAddress(null)
      }
    },
    [onHarvest],
  )

  const tableData = useMemo(() => {
    const data =
      positionsWithBalance?.flatMap(pair =>
        pair.subpools
          ?.filter(pool => pool?.account && pool?.account?.gaugeBalance?.gt(0))
          .map(pool => {
            // Calculate total APR including extra rewards
            const extraRewardsApr = (pool?.extraRewards || [])
              .filter(reward => !reward.isFinished)
              .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)

            const totalApr = (Number(pool?.gauge?.apr) || 0) + extraRewardsApr

            return {
              position: (
                <div className='flex items-center gap-3'>
                  <IconGroup
                    className='-space-x-2'
                    classNames={{
                      image: 'outline-2 w-7 h-7',
                    }}
                    logo1={pair?.token0?.logoURI}
                    logo2={pair?.token1?.logoURI}
                  />
                  <div className='flex flex-col'>
                    <TextHeading>{pair?.symbol}</TextHeading>
                    <Paragraph className='text-sm'>
                      {GAMMA_TYPES.includes(pool?.title) ? 'Gamma' : pool?.title}
                      {GAMMA_TYPES.includes(pool?.title) && ` - ${pool?.title}`}
                    </Paragraph>
                  </div>
                </div>
              ),
              apr: (
                <>
                  <AprDisplay
                    apr={`${formatAmount(totalApr, true)}%`}
                    poolAddress={pool?.address}
                    withTooltip
                    boosted={(pool?.extraRewards || []).some(reward => !reward.isFinished)}
                    rewardTokens={(() => {
                      const allRewards = []
                      if (pool?.extraRewards) {
                        for (const reward of pool.extraRewards) {
                          if (!reward.isFinished && reward.logoURI) {
                            allRewards.push({
                              logoURI: reward.logoURI,
                              symbol: reward.symbol,
                              apr: formatAmount(reward.apr, true),
                              isFinished: false,
                            })
                          }
                        }
                      }
                      return allRewards
                    })()}
                    tooltip={
                      <div className='flex flex-col gap-1'>
                        <div className='flex justify-between gap-2'>
                          <TextHeading className='text-xs'>Base APR</TextHeading>
                          <Paragraph className='text-xs'>{formatAmount(pool?.gauge?.apr)}%</Paragraph>
                        </div>

                        {(pool?.extraRewards || [])
                          .filter(reward => !reward.isFinished)
                          .map((reward, i) => (
                            <div key={i} className='flex justify-between gap-2'>
                              <div className='flex items-center gap-1'>
                                <NextImage
                                  src={reward.logoURI}
                                  alt={reward.symbol}
                                  width={14}
                                  height={14}
                                  className='rounded-full'
                                />
                                <span className='text-xs'>{reward.symbol}</span>
                              </div>
                              <span className='text-xs'>{formatAmount(reward.apr, true)}%</span>
                            </div>
                          ))}
                      </div>
                    }
                  />
                  <Points points={pool?.points || []} />
                </>
              ),
              value: (
                <div className='flex items-center gap-1'>
                  <Paragraph>${formatAmount(pool?.account?.totalUsd || 0)}</Paragraph>
                  <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`value-${pool?.gauge?.address}`} />
                  <CustomTooltip id={`value-${pool?.gauge?.address}`}>
                    <div className='flex flex-col gap-1'>
                      <div className='flex items-start justify-between gap-2'>
                        <div className='flex items-start justify-start gap-2'>
                          <NextImage
                            className='size-4 rounded-full'
                            src={pair?.token0?.logoURI}
                            alt={pair?.token0?.symbol}
                            width={16}
                            height={16}
                          />
                          <span>{formatAmount(pool?.account?.total0 || 0)}</span>
                        </div>
                        <Paragraph>{pair?.token0?.symbol}</Paragraph>
                      </div>
                      <div className='flex items-start justify-between gap-2'>
                        <div className='flex items-start justify-start gap-2'>
                          <NextImage
                            className='size-4 rounded-full'
                            src={pair?.token1?.logoURI}
                            alt={pair?.token1?.symbol}
                            width={16}
                            height={16}
                          />
                          <span>{formatAmount(pool?.account?.total1 || 0)}</span>
                        </div>
                        <Paragraph>{pair?.token1?.symbol}</Paragraph>
                      </div>
                    </div>
                  </CustomTooltip>
                </div>
              ),
              rewards: (
                <div className='flex items-center gap-1'>
                  <Paragraph>${formatAmount(pool?.account?.earnedUsd || 0)}</Paragraph>
                  <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`rewards-${pool?.gauge?.address}`} />
                  <CustomTooltip id={`rewards-${pool?.gauge?.address}`}>
                    <div className='flex flex-col gap-1'>
                      <div className='flex items-start justify-between gap-2'>
                        <div className='flex items-start justify-start gap-2'>
                          <NextImage
                            className='size-4 rounded-full'
                            src={optionsToken?.logoURI}
                            alt={optionsToken?.symbol}
                            width={16}
                            height={16}
                          />
                          <span>{formatAmount(pool?.account?.gaugeEarned || 0)}</span>
                        </div>
                        <Paragraph>{optionsToken?.symbol}</Paragraph>
                      </div>
                      {pool?.account?.extraRewards?.map((reward, index) =>
                        reward?.amount?.gt(0) ? (
                          <div key={index} className='flex items-start justify-between gap-2'>
                            <div className='flex items-start justify-start gap-2'>
                              <NextImage
                                className='size-4 rounded-full'
                                src={reward?.logoURI}
                                alt={reward?.symbol}
                                width={16}
                                height={16}
                              />
                              <span>{formatAmount(reward?.formattedAmount)}</span>
                            </div>
                            <Paragraph>{reward?.symbol}</Paragraph>
                          </div>
                        ) : null,
                      )}
                    </div>
                  </CustomTooltip>
                </div>
              ),
              actions: (
                <div className='flex w-full items-center gap-2'>
                  <EmphasisButton
                    className='flex-1'
                    onClick={() => onManage(pool)}
                    disabled={
                      (isPending && claimingPoolAddress === pool?.gauge?.address) || !pool?.account?.gaugeEarned?.gt(0)
                    }
                  >
                    {t('Add')}
                  </EmphasisButton>
                  <EmphasisButton
                    className='flex-1'
                    onClick={() => handleClaim(pool)}
                    isLoading={claimingPoolAddress === pool?.gauge?.address}
                    disabled={!pool?.account?.gaugeEarned?.gt(0) || claimingPoolAddress === pool?.gauge?.address}
                  >
                    {claimingPoolAddress === pool?.gauge?.address ? t('Claiming...') : t('Claim')}
                  </EmphasisButton>
                </div>
              ),
              _value: pool?.account?.totalUsd || new BigNumber(0),
              _apr: totalApr || 0,
              _rewards: pool?.account?.earnedUsd || new BigNumber(0),
            }
          }),
      ) || []

    // Sort the data
    if (sort) {
      data.sort((a, b) => {
        switch (sort.value) {
          case 'value':
            return sort.isDesc ? b._value.minus(a._value).toNumber() : a._value.minus(b._value).toNumber()
          case 'apr':
            return sort.isDesc ? b._apr - a._apr : a._apr - b._apr
          case 'rewards':
            return sort.isDesc ? b._rewards.minus(a._rewards).toNumber() : a._rewards.minus(b._rewards).toNumber()
          default:
            return 0
        }
      })
    }

    // Convert BigNumber values to strings after sorting
    return data.map(item => ({
      ...item,
      _value: item._value.toString(),
      _rewards: item._rewards.toString(),
      _apr: item._apr.toString(),
    }))
  }, [
    positionsWithBalance,
    sort,
    handleClaim,
    onManage,
    t,
    claimingPoolAddress,
    optionsToken?.logoURI,
    optionsToken?.symbol,
    isPending,
  ])

  if (!tableData.length) {
    return (
      <div className='flex flex-col items-center justify-center gap-2 py-8'>
        <TextHeading>{t('No Positions')}</TextHeading>
        <Paragraph>{t('You have no active positions')}</Paragraph>
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-4'>
      <Table
        sortOptions={sortOptions}
        data={tableData}
        sort={sort}
        setSort={setSort}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </div>
  )
}
