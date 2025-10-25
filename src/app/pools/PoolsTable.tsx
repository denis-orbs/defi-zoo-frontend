import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import { sortOptions } from '@/app/pools/poolConstants'
import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/serverTable'
import { Paragraph, TextHeading } from '@/components/typography'
import UniApr from '@/components/uniApr'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { PoolType } from '@/constant'
import { formatAmount } from '@/lib/utils'
import { Pair } from '@/state/pairs/types'

import { AddLiquidityButton } from './ActionButtons'

// i18n translation keys
// t('Pool')
// t('APR')
// t('TVL')
// t('Volume (24h)')
// t('Fees')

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

// Format pair data for display
function formatPairData(
  pair: Pair,
  idx: number,
  isLoading: boolean,
  showAllDetails: boolean = true,
  existConcLiquidity: boolean = false,
  showMultiplierColumn: boolean = false,
) {
  // Use gauge TVL when showAllDetails is false, otherwise use overall pool TVL
  const totalLiquidity = showAllDetails
    ? pair.tvlUSD || 0
    : pair.subpools?.reduce((total, subpool) => {
        const gaugeTvl = subpool.gauge?.tvl ? Number(subpool.gauge.tvl) : 0
        return total + gaugeTvl
      }, 0) || 0

  const volume24h = pair.dayVolume || 0
  const feesGenerated = pair.dayFees || 0
  const apr = Number(pair.apr) || 0

  // Fixed unsafe optional chaining - added null check for subpools array
  const maxTotalApr =
    pair?.subpools && pair.subpools.length > 0
      ? Math.max(...pair.subpools.map(sub => Number(sub?.gauge?.apr) || 0))
      : Number(pair?.highApr) || 0

  // Calculate extra rewards APR using existing pattern
  const extraRewardsApr =
    pair?.subpools?.reduce((max, subpool) => {
      const subpoolExtraRewardsApr = (subpool?.extraRewards || [])
        .filter(reward => !reward.isFinished)
        .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)
      return Math.max(max, subpoolExtraRewardsApr)
    }, 0) || 0
  const noClick = pair?.highApr === 0 && pair?.points?.length === 0
  return {
    id: `pair-${pair.symbol}-${idx}`,
    symbol: pair.symbol,
    totalLiquidity,
    // Always include these properties, but may be undefined if not showing all details
    volume24h: showAllDetails ? volume24h : undefined,
    feesGenerated: showAllDetails ? feesGenerated : undefined,
    aprValue: apr,
    highApr: pair.highApr,
    extraRewardsApr,
    // Pre-formatted display components
    pool: (
      <div className='flex w-full items-center gap-3 '>
        {isLoading ? (
          <>
            <div className='h-7 w-7 animate-pulse rounded-full bg-neutral-800' />
            <div className='flex flex-col gap-1'>
              <div className='h-5 w-24 animate-pulse rounded bg-neutral-800' />
              <div className='h-4 w-16 animate-pulse rounded bg-neutral-800' />
            </div>
          </>
        ) : (
          <>
            <div className='min-w-[60px]'>
              <IconGroup
                className='-space-x-2'
                classNames={{
                  image: 'outline-2 w-7 h-7',
                }}
                logo1={pair?.token0?.logoURI}
                logo2={pair?.token1?.logoURI}
              />
            </div>
            <div className='flex flex-col gap-1 '>
              <TextHeading>{pair?.symbol}</TextHeading>
              <Paragraph className='text-sm'>
                {pair?.manager}{' '}
                {pair?.type === PoolType.INTEGRAL && !existConcLiquidity ? PoolType.CONCENTRATED : pair?.type}
              </Paragraph>
            </div>
          </>
        )}
      </div>
    ),
    apr: (
      <div className='flex items-center'>
        {pair?.apr === undefined ? (
          <div className='h-6 w-16 animate-pulse rounded bg-neutral-800' />
        ) : (
          <>
            <AprDisplay
              isPool
              apr={maxTotalApr}
              subPools={pair.subpools}
              boosted={pair?.subpools?.some(sub => (sub?.extraRewards || []).some(reward => !reward.isFinished))}
              noClick={noClick}
            />
          </>
        )}
      </div>
    ),
    extraApr: (
      <div className='flex items-center'>
        {pair?.subpools === undefined ? (
          <div className='h-6 w-16 animate-pulse rounded bg-neutral-800' />
        ) : (
          <>
            <UniApr apr={extraRewardsApr} />
          </>
        )}
      </div>
    ),
    ...(showMultiplierColumn && {
      multiplier: (
        <div className='flex items-center'>
          {pair?.maxMultiplier === undefined ? (
            <div className='h-6 w-20 animate-pulse rounded bg-neutral-800' />
          ) : (
            <div className='relative flex h-8 w-8 items-center justify-center rounded-full border border-primary-800/50 bg-primary-600/10 text-sm font-medium text-primary-400'>
              <p>x{pair?.maxMultiplier}</p>
            </div>
          )}
        </div>
      ),
    }),
    liquidity: (
      <div className='flex items-center'>
        {pair?.tvlUSD === undefined ? (
          <div className='h-6 w-20 animate-pulse rounded bg-neutral-800' />
        ) : (
          <Paragraph>${formatAmount(totalLiquidity)}</Paragraph>
        )}
      </div>
    ),
    // Conditionally include volume and fees display components
    ...(showAllDetails && {
      volume: (
        <div className='flex items-center'>
          {pair?.dayVolume === undefined ? (
            <div className='h-6 w-20 animate-pulse rounded bg-neutral-800' />
          ) : (
            <Paragraph>${formatAmount(volume24h)}</Paragraph>
          )}
        </div>
      ),
      fees: (
        <div className='flex items-center'>
          {pair?.dayFees === undefined ? (
            <div className='h-6 w-20 animate-pulse rounded bg-neutral-800' />
          ) : (
            <Paragraph>${formatAmount(feesGenerated)}</Paragraph>
          )}
        </div>
      ),
    }),
    actions: (
      <div className='flex w-full items-center justify-end'>
        <AddLiquidityButton pair={pair} />
      </div>
    ),
  }
}

interface PoolsTableProps {
  pairs: Pair[]
  searchText?: string
  pageSize?: number
  currentPage?: number
  currentSort?: string
  isDescSort?: boolean
  currentTab?: string
  existConcLiquidity?: boolean
}

export default function PoolsTable({
  pairs = [],
  searchText = '',
  pageSize = 10,
  currentPage = 1,
  currentSort = 'liquidity',
  isDescSort = true,
  currentTab,
  existConcLiquidity,
}: PoolsTableProps) {
  const { t } = useTranslation()
  const chainId = useChainId()

  // Check if all pool details should be shown (volume and fees columns)
  const showAllDetails = isFeatureEnabled(chainId, FeatureFlag.ShowAllPoolDetails)

  // Check if extra rewards column should be shown
  const showExtraRewardsColumn = isFeatureEnabled(chainId, FeatureFlag.ShowExtraRewardsColumn)

  // Check if multiplier column should be shown
  const showMultiplierColumn = isFeatureEnabled(chainId, FeatureFlag.Points)

  // Filter, format, and sort pairs
  const searchFilteredPairs = filterPairsBySearch(pairs, searchText)

  const formattedPairs = searchFilteredPairs.map(pair =>
    formatPairData(pair, 0, false, showAllDetails, existConcLiquidity, showMultiplierColumn),
  )

  // Sort the pairs
  const sortedPairs = [...formattedPairs].sort((a, b) => {
    if (currentSort === 'liquidity') {
      return isDescSort ? b.totalLiquidity - a.totalLiquidity : a.totalLiquidity - b.totalLiquidity
    }
    if (currentSort === 'volume' && showAllDetails) {
      return isDescSort ? (b.volume24h || 0) - (a.volume24h || 0) : (a.volume24h || 0) - (b.volume24h || 0)
    }
    if (currentSort === 'fees' && showAllDetails) {
      return isDescSort
        ? (b.feesGenerated || 0) - (a.feesGenerated || 0)
        : (a.feesGenerated || 0) - (b.feesGenerated || 0)
    }
    if (currentSort === 'apr') {
      return isDescSort ? Number(b.highApr) - Number(a.highApr) : Number(a.highApr) - Number(b.highApr)
    }
    if (currentSort === 'extraApr' && showExtraRewardsColumn) {
      return isDescSort
        ? Number(b.extraRewardsApr || 0) - Number(a.extraRewardsApr || 0)
        : Number(a.extraRewardsApr || 0) - Number(b.extraRewardsApr || 0)
    }
    if (currentSort === 'pool') {
      return isDescSort ? b.symbol?.localeCompare(a.symbol || '') : a.symbol?.localeCompare(b.symbol || '')
    }
    return 0
  })

  // Pagination
  const totalItems = sortedPairs.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const validPage = Math.min(Math.max(1, currentPage), totalPages)
  const paginatedPairs = sortedPairs.slice((validPage - 1) * pageSize, validPage * pageSize)

  // Filter sort options based on feature flags
  const filteredSortOptions = sortOptions.filter(option => {
    // Hide volume and fees if showAllDetails is false
    if (!showAllDetails && (option.value === 'volume' || option.value === 'fees')) {
      return false
    }
    // Hide extra rewards APR if showExtraRewardsColumn is false
    if (!showExtraRewardsColumn && option.value === 'extraApr') {
      return false
    }
    // Hide multiplier if showMultiplierColumn is false
    if (!showMultiplierColumn && option.value === 'multiplier') {
      return false
    }
    return true
  })

  // Prepare sort options for table with adjusted widths
  const tableSortOptions = filteredSortOptions.map(option => {
    let adjustedWidth = option.width

    // Handle width redistribution based on feature flags
    if (!showAllDetails && !showExtraRewardsColumn) {
      // Both volume/fees and extra rewards are hidden - redistribute 45% total
      switch (option.value) {
        case 'pool':
          adjustedWidth = 'lg:w-[35%] w-full' // was 22.5%, now +12.5%
          break
        case 'apr':
          adjustedWidth = 'lg:w-[30%] w-1/2' // was 17.5%, now +12.5%
          break
        case 'liquidity':
          adjustedWidth = 'lg:w-[25%] w-1/2' // was 15%, now +10%
          break
        case 'actions':
          adjustedWidth = 'lg:w-[10%] w-full' // was 15%, now -5%
          break
        default:
          adjustedWidth = option.width
      }
    } else if (!showAllDetails && showExtraRewardsColumn) {
      // Only volume/fees are hidden, extra rewards is shown - redistribute 30% total
      switch (option.value) {
        case 'pool':
          adjustedWidth = 'lg:w-[30%] w-full' // was 22.5%, now +2.5%
          break
        case 'apr':
          adjustedWidth = 'lg:w-[22.5%] w-1/2' // was 17.5%, now +2.5%
          break
        case 'extraApr':
          adjustedWidth = 'lg:w-[22.5%] w-1/2' // unchanged
          break
        case 'liquidity':
          adjustedWidth = 'lg:w-[15%] w-1/2' // was 15%, now +5%
          break
        case 'actions':
          adjustedWidth = 'lg:w-[10%] w-full' // was 15%, now +5%
          break
        default:
          adjustedWidth = option.width
      }
    } else if (showAllDetails && showMultiplierColumn) {
      console.log('showMultiplierColumn & all details', showMultiplierColumn && showAllDetails)
      // Only multiplier is shown, volume/fees are shown - redistribute 15% total
      switch (option.value) {
        case 'pool':
          adjustedWidth = 'lg:w-[25%] w-full' // was 22.5%, now +2.5%
          break
        case 'apr':
          adjustedWidth = 'lg:w-[20%] w-1/2' // was 17.5%, now +2.5%
          break
        case 'multiplier':
          adjustedWidth = 'lg:w-[15%] w-1/2' // was 15%, now +2.5%
          break
        case 'liquidity':
          adjustedWidth = 'lg:w-[17.5%] w-1/2' // was 15%, now +2.5%
          break
        case 'volume':
          adjustedWidth = 'lg:w-[20%]' // was 17.5%, now +2.5%
          break
        case 'fees':
          adjustedWidth = 'lg:w-[15%]' // was 12.5%, now +2.5%
          break
        case 'actions':
          adjustedWidth = 'lg:w-[10%] w-full' // was 15%, now +5%
          break
        default:
          adjustedWidth = option.width
      }
    } else if (showAllDetails && !showExtraRewardsColumn) {
      // Only extra rewards is hidden, volume/fees are shown - redistribute 15% total
      switch (option.value) {
        case 'pool':
          adjustedWidth = 'lg:w-[25%] w-full' // was 22.5%, now +2.5%
          break
        case 'apr':
          adjustedWidth = 'lg:w-[20%] w-1/2' // was 17.5%, now +2.5%
          break
        case 'liquidity':
          adjustedWidth = 'lg:w-[17.5%] w-1/2' // was 15%, now +2.5%
          break
        case 'volume':
          adjustedWidth = 'lg:w-[20%]' // was 17.5%, now +2.5%
          break
        case 'fees':
          adjustedWidth = 'lg:w-[15%]' // was 12.5%, now +2.5%
          break
        case 'actions':
          adjustedWidth = 'lg:w-[2.5%] w-full' // was 15%, now -12.5%
          break
        default:
          adjustedWidth = option.width
      }
    }

    return {
      value: option.value,
      label: option.label ? t(option.label) : '',
      width: adjustedWidth,
      disabled: option.value === 'actions',
      justify: option.value === 'actions' ? 'justify-end' : 'justify-start',
      mobileDropdown: option.mobileDropdown,
    }
  })

  return (
    <div className='pools-table-container'>
      <ServerTable
        sortOptions={tableSortOptions}
        data={paginatedPairs}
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
