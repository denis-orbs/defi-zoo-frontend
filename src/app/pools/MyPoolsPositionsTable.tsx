import BigNumber from 'bignumber.js'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { AddLiquidityButton, PositionActionButtons } from '@/app/pools/ActionButtons'
import { manageSortOptions } from '@/app/pools/poolConstants'
import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import ServerTable from '@/components/serverTable'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount, ZERO_VALUE } from '@/lib/utils'
import { useOptionsToken } from '@/state/assets'
import { Pair } from '@/state/pairs/types'
import { InfoIcon } from '@/svgs'

// i18n translation keys
// t('Pool')
// t('APR')
// t('Value')
// t('Rewards')

// Function to filter pairs by search text
function filterPairsBySearch(pairs: Pair[], searchText: string): Pair[] {
  if (!searchText) return pairs
  const lowerSearchText = searchText.toLowerCase()
  return pairs.filter(pair => {
    const symbol = pair.symbol?.toLowerCase() || ''
    const withSpace = symbol.replace('/', ' ')
    const withComma = symbol.replace('/', ',')

    return (
      symbol.includes(lowerSearchText) || withSpace.includes(lowerSearchText) || withComma.includes(lowerSearchText)
    )
  })
}

interface MyPoolsPositionsTableProps {
  pairs: Pair[] // Accept pairs from parent
  searchText?: string
  pageSize?: number
  currentPage?: number
  currentSort?: string
  isDescSort?: boolean
  currentTab?: string
}

export default function MyPoolsPositionsTable({
  pairs = [],
  searchText = '',
  pageSize = 10,
  currentPage = 1,
  currentSort = 'value',
  isDescSort = true,
  currentTab,
}: MyPoolsPositionsTableProps) {
  const { data: optionsToken } = useOptionsToken()
  const { t } = useTranslation()
  const { currentProject } = useProject()
  const isMerklRewardsEnabled = isFeatureEnabled(currentProject.chain.id, FeatureFlag.MerklRewards)

  // Filter pairs to only show those with staked positions
  const positionsWithBalance = useMemo(
    () =>
      pairs.filter(pair => {
        const hasSubpoolBalance = pair.subpools?.some(pool => {
          const hasGaugeBalance = pool.account && pool.account.gaugeBalance?.gt(0)
          const hasLpBalance = isMerklRewardsEnabled && pool.account && Number(pool.account.lpBalance) > 0
          return (pool.gauge?.isAlive && hasGaugeBalance) || hasLpBalance
        })

        const hasUserPoolBalance =
          pair.userPool &&
          (new BigNumber(pair.userPool?.account?.lpBalance || 0).gt(0) ||
            new BigNumber(pair.userPool?.account?.gaugeBalance || 0).gt(0))

        return hasSubpoolBalance || hasUserPoolBalance
      }),
    [pairs, isMerklRewardsEnabled],
  )

  // Apply search filter
  const filteredPairs = useMemo(
    () => filterPairsBySearch(positionsWithBalance, searchText),
    [positionsWithBalance, searchText],
  )

  // Flatten pools data and format it
  const formattedPositions = useMemo(
    () =>
      filteredPairs.flatMap((pair, pairIndex) => {
        const allPools = [...(pair.subpools || []), ...(pair.userPool ? [pair.userPool] : [])]
        const uniquePools = allPools.filter(
          (pool, index, self) => index === self.findIndex(p => p.address.toLowerCase() === pool.address.toLowerCase()),
        )
        return uniquePools
          .filter(pool => {
            const hasGaugeBalance = pool?.account?.gaugeBalance?.gt(0)
            const hasLpBalance = new BigNumber(pool?.account?.lpBalance || 0).gt(0)
            return hasGaugeBalance || hasLpBalance
          })
          .map((pool, subIndex) => {
            const extraRewardsApr = (pool?.extraRewards || [])
              .filter(reward => !reward.isFinished)
              .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)

            const totalApr = (Number(pool?.gauge?.apr) || 0) + extraRewardsApr
            const hasBoost = pool?.extraRewards?.some(reward => !reward.isFinished)
            const actions =
              pair.subpools && pair.subpools.length > 0 ? (
                <PositionActionButtons pool={pool} />
              ) : (
                <AddLiquidityButton pair={pair} />
              )
            const fees0 = pool.account.token0claimable?.times(pool.token0.price) || ZERO_VALUE
            const fees1 = pool.account.token1claimable?.times(pool.token1.price) || ZERO_VALUE
            const feesInUsd = fees0.plus(fees1).plus(pool.account.earnedUsd || 0)
            return {
              id: `position-${pair.symbol}-${pairIndex}-${subIndex}`,
              position: (
                <div className='flex items-center gap-3'>
                  <IconGroup
                    className='-space-x-2'
                    classNames={{ image: 'outline-2 w-7 h-7' }}
                    logo1={pair?.token0?.logoURI}
                    logo2={pair?.token1?.logoURI}
                  />
                  <div className='flex flex-col'>
                    <TextHeading>{pair?.symbol}</TextHeading>
                    <Paragraph className='text-sm'>{pool?.title}</Paragraph>
                  </div>
                </div>
              ),
              apr: (
                <AprDisplay
                  apr={pool?.gauge?.apr}
                  extraRewards={pool?.extraRewards}
                  points={pool?.points}
                  boosted={hasBoost}
                />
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
                  <Paragraph>${formatAmount(feesInUsd || 0)}</Paragraph>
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
              actions,
              _pairSymbol: pair.symbol,
              _aprValue: totalApr,
              _valueUsd: new BigNumber(pool?.account?.totalUsd || 0),
              _rewardsUsd: new BigNumber(feesInUsd || 0),
            }
          })
      }),
    [filteredPairs, isMerklRewardsEnabled, optionsToken?.logoURI, optionsToken?.symbol],
  )

  // Sort the positions
  const sortedPositions = useMemo(
    () =>
      [...formattedPositions].sort((a, b) => {
        if (currentSort === 'value') {
          return isDescSort ? b._valueUsd.minus(a._valueUsd).toNumber() : a._valueUsd.minus(b._valueUsd).toNumber()
        }
        if (currentSort === 'apr') {
          return isDescSort ? b._aprValue - a._aprValue : a._aprValue - b._aprValue
        }
        if (currentSort === 'rewards') {
          return isDescSort
            ? b._rewardsUsd.minus(a._rewardsUsd).toNumber()
            : a._rewardsUsd.minus(b._rewardsUsd).toNumber()
        }
        if (currentSort === 'position') {
          return isDescSort
            ? b._pairSymbol?.localeCompare(a._pairSymbol || '')
            : a._pairSymbol?.localeCompare(b._pairSymbol || '')
        }
        return 0
      }),
    [formattedPositions, currentSort, isDescSort],
  )

  // Pagination
  const totalItems = sortedPositions.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const validPage = Math.min(Math.max(1, currentPage), totalPages)
  const paginatedPositions = sortedPositions.slice((validPage - 1) * pageSize, validPage * pageSize)

  // Prepare sort options for the table
  const tableSortOptions = manageSortOptions.map(option => ({
    value: option.value,
    label: option.label ? t(option.label) : '',
    width: option.width,
    disabled: option.disabled || false,
    justify: option.value === 'actions' ? 'justify-end' : 'justify-start',
    minWidth: option.value === 'position' ? 'min-w-[200px]' : '',
  }))

  // Clean the data for ServerTable by removing non-ReactNode properties
  const cleanedPaginatedPositions = paginatedPositions.map(({ id, position, apr, value, rewards, actions }) => ({
    id,
    position,
    apr,
    value,
    rewards,
    actions,
  }))

  // Show a message if no positions are found
  if (!filteredPairs || filteredPairs.length === 0) {
    // If we have staked pools but none match the search
    if (positionsWithBalance.length > 0 && searchText) {
      return (
        <div className='flex flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center'>
          <TextHeading className='mb-2 text-xl'>{t('noMatchingPositions')}</TextHeading>
          <Paragraph className='max-w-md text-neutral-400'>{t('noMatchingPositionsDescription')}</Paragraph>
        </div>
      )
    }

    // Default no positions message
    return (
      <div className='flex flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center'>
        <TextHeading className='mb-2 text-xl'>{t('noActivePositions')}</TextHeading>
        <Paragraph className='max-w-md text-neutral-400'>{t('noActivePositionsDescription')}</Paragraph>
      </div>
    )
  }

  return (
    <div className='my-pools-positions-table-container'>
      <ServerTable
        sortOptions={tableSortOptions}
        data={cleanedPaginatedPositions}
        currentSort={currentSort}
        isDescSort={isDescSort}
        currentPage={validPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalItems={totalItems}
        currentTab={currentTab}
      />
    </div>
  )
}
