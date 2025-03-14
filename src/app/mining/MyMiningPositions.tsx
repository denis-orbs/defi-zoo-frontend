import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import React, { useState } from 'react'

import { AddStakeButton, UnstakeButton } from '@/app/mining/ActionButtons'
import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/table/ServerTable'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { PreMiningPool } from '@/state/preMining/types'
import { InfoIcon } from '@/svgs'

import { miningPositionsSortOptions } from './sortOptions'

interface MyMiningPositionsProps {
  pools: PreMiningPool[]
  isInactive: boolean
  searchText?: string
}

// Function to sort data server-side
function sortServerData(data, currentSort) {
  if (!data || !currentSort) return data

  return [...data].sort((a, b) => {
    if (currentSort.value === 'value') {
      return currentSort.isDesc ? b._value - a._value : a._value - b._value
    }
    if (currentSort.value === 'apr') {
      return currentSort.isDesc ? b._apr - a._apr : a._apr - b._apr
    }
    if (currentSort.value === 'rewards') {
      return currentSort.isDesc ? b._rewards - a._rewards : a._rewards - b._rewards
    }
    return 0
  })
}

// Function to filter pools by search text
function filterPoolsBySearch(pools, searchText) {
  if (!searchText) return pools

  const lowerSearchText = searchText.toLowerCase()
  return pools.filter(pool => {
    const symbol = pool.symbol?.toLowerCase() || ''
    const withSpace = symbol.replace('/', ' ')
    const withComma = symbol.replace('/', ',')

    return (
      symbol.includes(lowerSearchText) || withSpace.includes(lowerSearchText) || withComma.includes(lowerSearchText)
    )
  })
}

export default function MyMiningPositions({ pools, isInactive, searchText = '' }: MyMiningPositionsProps) {
  const t = useTranslations()
  const [currentSort] = useState({
    ...miningPositionsSortOptions[2],
    isDesc: miningPositionsSortOptions[2].isDesc ?? true,
  })
  const [currentPage] = useState(1)

  // Filter pools to only show those with staked positions
  const stakedPools = pools.filter(pool => pool.account?.stakedBalance && pool.account.stakedBalance.gt(0))

  // Apply search filter
  const filteredPools = filterPoolsBySearch(stakedPools, searchText)

  // Format the data for the table
  const formatPoolsData = poolsData =>
    poolsData.map(pool => {
      const totalStakedBN = pool.account?.stakedBalance || new BigNumber(0)
      const totalStakedNum = Number(totalStakedBN.dividedBy(1e18).toString())
      const totalStakedUsdNum = Number(
        totalStakedBN
          .dividedBy(1e18)
          .times(pool.lpPrice || 0)
          .toString(),
      )

      const earnedAmount = pool.account?.earnings || new BigNumber(0)
      const earnedNum = Number(earnedAmount.dividedBy(1e18).toString())
      const earnedUsdNum = earnedNum * (pool.rewardTokenPrice || 0)

      return {
        position: (
          <div className='flex items-center gap-3'>
            {pool.type?.toLowerCase() === 'yieldiq' ? (
              <Image
                src={pool.depositToken === pool.token0?.symbol ? pool.token0?.logoURI : pool.token1?.logoURI}
                alt='token'
                width={28}
                height={28}
                className='rounded-full'
              />
            ) : (
              <IconGroup
                className='-space-x-2'
                classNames={{
                  image: 'outline-2 w-7 h-7',
                }}
                logo1={pool?.token0?.logoURI}
                logo2={pool?.token1?.logoURI}
              />
            )}
            <div className='flex flex-col'>
              <TextHeading>{pool?.symbol}</TextHeading>
              <Paragraph className='text-sm'>{t(pool.type || 'LP')}</Paragraph>
            </div>
          </div>
        ),
        apr: (
          <div className='flex items-center gap-1'>
            <Paragraph className='font-semibold text-primary-500'>
              {(Number(pool.allocPoint || 0) / 100).toFixed(2)}x
            </Paragraph>
          </div>
        ),
        value: (
          <div className='flex items-center gap-1'>
            <Paragraph>${formatAmount(totalStakedUsdNum)}</Paragraph>
            <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`value-${pool.pid}`} />
            <CustomTooltip id={`value-${pool.pid}`}>
              <div className='flex flex-col gap-1'>
                <div className='flex items-start justify-between gap-2'>
                  <span>{formatAmount(totalStakedNum)}</span>
                  <Paragraph>LP Tokens</Paragraph>
                </div>
              </div>
            </CustomTooltip>
          </div>
        ),
        rewards: (
          <div className='flex items-center gap-1'>
            <Paragraph>${formatAmount(earnedUsdNum)}</Paragraph>
            <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`rewards-${pool.pid}`} />
            <CustomTooltip id={`rewards-${pool.pid}`}>
              <div className='flex flex-col gap-1'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='flex items-start justify-start gap-2'>
                    <Image
                      className='size-4 rounded-full'
                      src={pool.rewardToken?.logoURI}
                      alt={pool.rewardToken?.symbol}
                      width={16}
                      height={16}
                    />
                    <span>{formatAmount(earnedNum)}</span>
                  </div>
                  <Paragraph>{pool.rewardToken?.symbol}</Paragraph>
                </div>
              </div>
            </CustomTooltip>
          </div>
        ),
        actions: (
          <div className='flex w-full items-center gap-2'>
            <AddStakeButton pool={pool} />
            <UnstakeButton pool={pool} />
          </div>
        ),
        // Raw values for sorting
        _value: totalStakedUsdNum,
        _apr: Number(pool.allocPoint || 0) / 100,
        _rewards: earnedUsdNum,
      }
    })

  const formattedData = formatPoolsData(filteredPools)
  const sortedData = sortServerData(formattedData, currentSort)

  if (!filteredPools || filteredPools.length === 0) {
    // If we have staked pools but none match the search
    if (stakedPools.length > 0 && searchText) {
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
            : "You don't have any active staked positions. Stake your LP tokens to earn mining rewards."}
        </Paragraph>
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-4'>
      <ServerTable
        sortOptions={miningPositionsSortOptions}
        data={sortedData}
        currentSort={currentSort}
        currentPage={currentPage}
        totalItems={filteredPools.length}
        pageSize={10}
        translations={{}}
        useClientPagination
      />
    </div>
  )
}
