import BigNumber from 'bignumber.js'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { zeroAddress } from 'viem'
import { useChainId } from 'wagmi'

import { IntegralPositionActionButtons, ManagePositionButton } from '@/app/pools/ActionButtons'
import IntegralSimplifiedInformation from '@/app/pools/IntegralSimplifiedInformation'
import { manageSortOptions } from '@/app/pools/poolConstants'
import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/serverTable'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { PoolType } from '@/constant'
import { mergeRewards } from '@/lib/rewards'
import { formatAmount, formatPoints, ZERO_VALUE } from '@/lib/utils'
import { useOptionsToken } from '@/state/assets'
import { Pair } from '@/state/pairs/types'
import { InfoIcon } from '@/svgs'

import TokenAmountRow from './TokenAmountRow'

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
  existConcLiquidity?: boolean
}

function PoolValueCell({ pool, pos, tooltipId }: { pool: any; pos: any; tooltipId: string }) {
  if (pool?.type === PoolType.INTEGRAL) {
    return <IntegralSimplifiedInformation poolId={pool?.address} tokenId={+pos.tokenId} />
  }

  return (
    <div className='flex items-center gap-1'>
      <Paragraph>${formatAmount(pos.totalUsd || 0)}</Paragraph>
      <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={tooltipId} />
      <CustomTooltip id={tooltipId}>
        <div className='flex flex-col gap-1'>
          <TokenAmountRow
            logoURI={pool?.token0?.logoURI}
            symbol={pool?.token0?.symbol}
            amount={pos.total0.toNumber()}
          />
          <TokenAmountRow
            logoURI={pool?.token1?.logoURI}
            symbol={pool?.token1?.symbol}
            amount={pos.total1.toNumber()}
          />
        </div>
      </CustomTooltip>
    </div>
  )
}

export default function MyPoolsPositionsTable({
  pairs = [],
  searchText = '',
  pageSize = 10,
  currentPage = 1,
  currentSort = 'value',
  isDescSort = true,
  currentTab,
  existConcLiquidity,
}: MyPoolsPositionsTableProps) {
  const { data: optionsToken } = useOptionsToken()
  const { t } = useTranslation()
  const chainId = useChainId()

  // Check if multiplier column should be shown
  const showMultiplierColumn = isFeatureEnabled(chainId, FeatureFlag.Points)

  // Filter pairs to only show those with staked positions
  const positionsWithBalance = useMemo(
    () =>
      pairs.filter(pair =>
        pair.subpools?.some(pool => {
          const positions = pool.positions?.length ? pool.positions : pool.account ? [pool.account] : []

          return positions.some(pos => {
            const hasGaugeBalance = pos?.gaugeBalance?.gt(0)
            const hasLpBalance = pos?.lpBalance?.gt(0)
            return (pool.gauge?.isAlive && hasGaugeBalance) || hasLpBalance
          })
        }),
      ),
    [pairs],
  )

  // Apply search filter
  const filteredPairs = useMemo(
    () => filterPairsBySearch(positionsWithBalance, searchText),
    [positionsWithBalance, searchText],
  )

  const allSubpools = filteredPairs.flatMap(
    pair =>
      pair.subpools?.map(pool => ({
        ...pool,
        pairSymbol: pair.symbol,
        pairAddress: pair.address,
      })) || [],
  )
  const uniqueSubpools = Array.from(new Map(allSubpools.map(pool => [pool.address, pool])).values())
  // Flatten pools data and format it
  const formattedPositions = useMemo(
    () =>
      uniqueSubpools.flatMap((pool, subIndex) => {
        const positions = pool.positions?.length ? pool.positions : pool.account ? [pool.account] : []
        return positions
          .filter(
            pos =>
              (pos?.gaugeBalance instanceof BigNumber && pos.gaugeBalance.gt(0)) ||
              (pos?.lpBalance instanceof BigNumber && pos.lpBalance.gt(0)),
          )
          .map((pos, posIndex) => {
            const extraRewardsApr = (pool?.extraRewards || [])
              .filter(reward => !reward.isFinished)
              .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)

            const totalApr = (Number(pool?.gauge?.apr) || 0) + extraRewardsApr
            const hasBoost = pool?.extraRewards?.some(reward => !reward.isFinished)
            const fees0 = pool.account?.token0claimable?.times(pool.token0.price) || ZERO_VALUE
            const fees1 = pool.account?.token1claimable?.times(pool.token1.price) || ZERO_VALUE
            const feesInUsd = fees0.plus(fees1)
            const earnedUsd = pos.earnedUsd.plus(feesInUsd)
            return {
              id: `position-${pool.pairSymbol}-${subIndex}`,
              position: (
                <div className='flex items-center gap-3'>
                  <IconGroup
                    className='-space-x-2'
                    classNames={{
                      image: 'outline-2 w-7 h-7',
                    }}
                    logo1={pool?.token0?.logoURI}
                    logo2={pool?.token1?.logoURI}
                  />
                  <div className='flex flex-col'>
                    <TextHeading>{pool?.symbol}</TextHeading>
                    <div className='flex items-center gap-2'>
                      <Paragraph className='text-sm'>
                        {pool?.type === PoolType.INTEGRAL && !existConcLiquidity ? PoolType.CONCENTRATED : pool?.title}
                      </Paragraph>
                      {pos.tokenId && <Paragraph className='text-sm'>#{pos.tokenId}</Paragraph>}
                    </div>
                  </div>
                </div>
              ),
              apr: (
                <div className='flex items-center'>
                  <AprDisplay
                    apr={pool?.gauge?.apr}
                    extraRewards={pool?.extraRewards}
                    points={pool?.points}
                    boosted={hasBoost}
                  />
                </div>
              ),
              ...(showMultiplierColumn && {
                multiplier: (
                  <div className='relative flex h-8 w-8 items-center justify-center rounded-full border border-primary-800/50 bg-primary-600/10 text-sm font-medium text-primary-400'>
                    <p>x{pool?.maxMultiplier}</p>
                  </div>
                ),
              }),
              value: <PoolValueCell pool={pool} pos={pos} tooltipId={`value-${posIndex}-${pool?.address}`} />,
              rewards:
                pool.type !== PoolType.INTEGRAL ? (
                  <div className='flex items-center gap-1'>
                    <Paragraph>${formatAmount(earnedUsd || 0)}</Paragraph>
                    <InfoIcon
                      className='size-4 stroke-neutral-400'
                      data-tooltip-id={`rewards-${posIndex}-${pool?.address}`}
                    />
                    <CustomTooltip id={`rewards-${posIndex}-${pool?.address}`}>
                      <div className='flex flex-col gap-1'>
                        {pool.gauge?.address !== zeroAddress && (
                          <TokenAmountRow
                            logoURI={optionsToken?.logoURI}
                            symbol={optionsToken?.symbol}
                            amount={pos.gaugeEarned.toNumber()}
                          />
                        )}
                        {pos.extraRewards.map((reward, index) => (
                          <TokenAmountRow
                            key={`pos-extrareward-${reward.address}-${index}`}
                            logoURI={reward?.logoURI}
                            symbol={reward?.symbol}
                            amount={reward?.formattedAmount}
                          />
                        ))}
                        <TokenAmountRow
                          logoURI={pool?.token0?.logoURI}
                          symbol={pool?.token0?.symbol}
                          amount={pool.account?.token0claimable.toNumber()}
                        />
                        <TokenAmountRow
                          logoURI={pool?.token1?.logoURI}
                          symbol={pool?.token1?.symbol}
                          amount={pool.account?.token1claimable.toNumber()}
                        />
                        {mergeRewards(pool.extraRewards).map(reward => (
                          <TokenAmountRow
                            key={`extrareward-${reward.tokenAddress}`}
                            logoURI={reward?.logoURI}
                            symbol={reward?.symbol}
                            amount={reward?.amount}
                          />
                        ))}
                      </div>
                    </CustomTooltip>
                  </div>
                ) : (
                  <IntegralSimplifiedInformation
                    poolId={pool?.address}
                    tokenId={+pos.tokenId}
                    typeInformation='rewards'
                    extraRewards={pool.extraRewards}
                  />
                ),
              ...(showMultiplierColumn && {
                points: <Paragraph>{formatPoints(pool.account?.pointsReward?.amount.toNumber() || 0)}</Paragraph>,
              }),
              actions:
                pool.type !== PoolType.INTEGRAL ? (
                  <ManagePositionButton pool={pool} />
                ) : (
                  <IntegralPositionActionButtons poolId={pool.address} tokenId={+pos.tokenId} pool={pool} />
                ),
              // Add sorting fields
              _pairSymbol: pool.pairSymbol,
              _aprValue: totalApr,
              _valueUsd: new BigNumber(pos.totalUsd || 0),
              _rewardsUsd: new BigNumber(pos.earnedUsd || 0),
              _pointsReward: new BigNumber(pool.account?.pointsReward?.amount || 0),
            }
          })
      }),
    [uniqueSubpools, optionsToken, existConcLiquidity, showMultiplierColumn],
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
        if (currentSort === 'points') {
          return isDescSort
            ? b._pointsReward.minus(a._pointsReward).toNumber()
            : a._pointsReward.minus(b._pointsReward).toNumber()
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

  // Filter sort options based on feature flags
  const filteredSortOptions = manageSortOptions.filter(option => {
    // Hide multiplier if showMultiplierColumn is false
    if (!showMultiplierColumn && option.value === 'multiplier') {
      return false
    }
    // Hide points if showMultiplierColumn is false
    if (!showMultiplierColumn && option.value === 'points') {
      return false
    }
    return true
  })

  // Prepare sort options for the table
  const tableSortOptions = filteredSortOptions.map(option => ({
    value: option.value,
    label: option.label ? t(option.label) : '',
    width: option.width,
    disabled: option.disabled || false,
    justify: option.value === 'actions' ? 'justify-end' : 'justify-start',
    minWidth: option.value === 'position' ? 'min-w-[200px]' : '',
  }))

  // Clean the data for ServerTable by removing non-ReactNode properties
  const cleanedPaginatedPositions = paginatedPositions.map(
    ({ id, position, apr, value, rewards, actions, ...rest }) => {
      const baseRow = { id, position, apr, value, rewards, actions }
      const conditionalRow = showMultiplierColumn
        ? { ...baseRow, multiplier: rest.multiplier, points: rest.points }
        : baseRow
      return conditionalRow
    },
  )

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
