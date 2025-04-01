import BigNumber from 'bignumber.js'
import React, { useMemo } from 'react'

import { PositionActionButtons } from '@/app/pools/ActionButtons'
import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import Points from '@/components/points'
import ServerTable from '@/components/serverTable'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { GAMMA_TYPES } from '@/constant'
import { formatAmount } from '@/lib/utils'
import { useOptionsToken } from '@/state/assets'
import { Pair } from '@/state/pairs/types'
import { InfoIcon } from '@/svgs'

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

// Define sort options for the table
const sortOptions = [
  { value: 'position', label: 'Pool', width: 'w-[25%]' },
  { value: 'apr', label: 'APR', width: 'w-[20%]' },
  { value: 'value', label: 'Value', width: 'w-[20%]' },
  { value: 'rewards', label: 'Rewards', width: 'w-[20%]' },
  { value: 'actions', label: '', width: 'w-[15%]', disabled: true },
]

interface MyPoolsPositionsTableProps {
  pairs: Pair[] // Accept pairs from parent
  searchText?: string
  pageSize?: number
  isInactive?: boolean
  currentPage?: number
  currentSort?: string
  isDescSort?: boolean
  currentTab?: string
}

export default function MyPoolsPositionsTable({
  pairs = [],
  searchText = '',
  pageSize = 10,
  isInactive = false,
  currentPage = 1,
  currentSort = 'value',
  isDescSort = true,
  currentTab,
}: MyPoolsPositionsTableProps) {
  const { data: optionsToken } = useOptionsToken()

  // Filter pairs to only show those with staked positions
  const positionsWithBalance = useMemo(
    () =>
      pairs.filter(pair =>
        pair.subpools?.some(pool => {
          const hasBalance = pool.account && pool.account.gaugeBalance?.gt(0)
          // Filter based on inactive state
          return isInactive ? !pool.gauge.isAlive && hasBalance : pool.gauge.isAlive && hasBalance
        }),
      ),
    [pairs, isInactive],
  )

  // Apply search filter
  const filteredPairs = useMemo(
    () => filterPairsBySearch(positionsWithBalance, searchText),
    [positionsWithBalance, searchText],
  )

  // Flatten pools data and format it
  const formattedPositions = useMemo(
    () =>
      filteredPairs.flatMap(
        (pair, pairIndex) =>
          pair.subpools
            ?.filter(pool => pool?.account && pool?.account?.gaugeBalance?.gt(0))
            .map((pool, subIndex) => {
              // Calculate total APR including extra rewards
              const extraRewardsApr = (pool?.extraRewards || [])
                .filter(reward => !reward.isFinished)
                .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)

              const totalApr = (Number(pool?.gauge?.apr) || 0) + extraRewardsApr

              return {
                id: `position-${pair.symbol}-${pairIndex}-${subIndex}`,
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
                    <InfoIcon
                      className='size-4 stroke-neutral-400'
                      data-tooltip-id={`rewards-${pool?.gauge?.address}`}
                    />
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
                actions: <PositionActionButtons pool={pool} />,
                // Add sorting fields
                _pairSymbol: pair.symbol,
                _aprValue: totalApr,
                _valueUsd: new BigNumber(pool?.account?.totalUsd || 0),
                _rewardsUsd: new BigNumber(pool?.account?.earnedUsd || 0),
              }
            }) || [],
      ),
    [filteredPairs, optionsToken],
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
  const tableSortOptions = sortOptions.map(option => ({
    value: option.value,
    label: option.label,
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
          <TextHeading className='mb-2 text-xl'>No Matching Positions</TextHeading>
          <Paragraph className='max-w-md text-neutral-400'>
            No positions match your search. Try a different search term.
          </Paragraph>
        </div>
      )
    }

    // Default no positions message
    return (
      <div className='flex flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center'>
        <TextHeading className='mb-2 text-xl'>
          {isInactive ? 'No Inactive Positions' : 'No Active Positions'}
        </TextHeading>
        <Paragraph className='max-w-md text-neutral-400'>
          {isInactive
            ? "You don't have any inactive staked positions."
            : "You don't have any active staked positions. Stake your LP tokens to earn rewards."}
        </Paragraph>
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
