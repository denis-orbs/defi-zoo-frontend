'use client'

import { Filter, Plus, Search } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'

import Box from '@/components/box'
import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import Input from '@/components/input'
import IntegralPoolsTable from '@/components/integral/pools/IntegralPoolsTable'
import { useTableParams } from '@/components/serverTable/useTableParams'
import { TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { useFilteredIntegralPools } from '@/state/integral/pools/hooks'
import { IntegralPoolListItem } from '@/state/integral/types'

interface ClientPoolsWrapperProps {
  initialPools: IntegralPoolListItem[]
}

export default function ClientPoolsWrapper({ initialPools }: ClientPoolsWrapperProps) {
  // Get table params from URL
  const {
    sort: currentSort,
    isDesc: isDescSort,
    page: currentPage,
    // updateParams: updateTableParams,
  } = useTableParams({
    defaultSort: 'tvlUSD',
    defaultIsDesc: true,
  })

  // Local state for filters
  const [searchTerm, setSearchTerm] = useState('')
  const [showOnlyMyPools, setShowOnlyMyPools] = useState(false)
  const [showOnlyFarming, setShowOnlyFarming] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  // Fetch and filter pools
  const { pools, loading, error, totalPools, filteredCount } = useFilteredIntegralPools({
    searchTerm,
    showOnlyMyPools,
    showOnlyFarming,
    sortBy: currentSort as keyof IntegralPoolListItem,
    sortDirection: isDescSort ? 'desc' : 'asc',
  })

  // Use initial pools if no data yet
  const displayPools = pools.length > 0 ? pools : initialPools

  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      {/* Header */}
      <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <TextHeading className='text-2xl font-bold lg:text-3xl'>Integral Pools</TextHeading>
          <p className='mt-1 text-sm text-neutral-400'>Provide liquidity and earn fees from trades</p>
        </div>

        <Link href='/integral/pool/create'>
          <PrimaryButton className='gap-2'>
            <Plus size={20} />
            Create Pool
          </PrimaryButton>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className='mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <Box className='p-4'>
          <p className='text-sm text-neutral-400'>Total Pools</p>
          <p className='mt-1 text-2xl font-bold'>{totalPools}</p>
        </Box>
        <Box className='p-4'>
          <p className='text-sm text-neutral-400'>Filtered Pools</p>
          <p className='mt-1 text-2xl font-bold'>{filteredCount}</p>
        </Box>
        <Box className='p-4'>
          <p className='text-sm text-neutral-400'>Total TVL</p>
          <p className='mt-1 text-2xl font-bold'>
            $
            {formatAmount(
              displayPools.reduce((sum, pool) => sum + ('tvlUSD' in pool ? pool.tvlUSD : 0), 0),
              true,
              2,
            )}
          </p>
        </Box>
        <Box className='p-4'>
          <p className='text-sm text-neutral-400'>24h Volume</p>
          <p className='mt-1 text-2xl font-bold'>
            $
            {formatAmount(
              displayPools.reduce((sum, pool) => sum + ('volume24USD' in pool ? pool.volume24USD : 0), 0),
              true,
              2,
            )}
          </p>
        </Box>
      </div>

      {/* Filters Section */}
      <Box className='mb-6 p-4'>
        <div className='flex flex-col gap-4'>
          {/* Search and Filter Toggle */}
          <div className='flex flex-col gap-4 sm:flex-row'>
            <div className='relative flex-1'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400' size={20} />
              <Input
                type='text'
                placeholder='Search by token name or symbol...'
                val={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='w-full pl-10'
              />
            </div>

            <SecondaryButton onClick={() => setShowFilters(!showFilters)} className='gap-2'>
              <Filter size={20} />
              Filters
              {(showOnlyMyPools || showOnlyFarming) && (
                <span className='ml-1 rounded-full bg-primary-600 px-2 py-0.5 text-xs'>
                  {(showOnlyMyPools ? 1 : 0) + (showOnlyFarming ? 1 : 0)}
                </span>
              )}
            </SecondaryButton>
          </div>

          {/* Expandable Filter Options */}
          {showFilters && (
            <div className='flex flex-wrap gap-4 border-t border-neutral-800 pt-4'>
              <label className='flex cursor-pointer items-center gap-2'>
                <input
                  type='checkbox'
                  checked={showOnlyMyPools}
                  onChange={e => setShowOnlyMyPools(e.target.checked)}
                  className='h-4 w-4 rounded border-neutral-600 bg-neutral-800 text-primary-600 focus:ring-primary-600'
                />
                <span className='text-sm'>My Pools Only</span>
              </label>

              <label className='flex cursor-pointer items-center gap-2'>
                <input
                  type='checkbox'
                  checked={showOnlyFarming}
                  onChange={e => setShowOnlyFarming(e.target.checked)}
                  className='h-4 w-4 rounded border-neutral-600 bg-neutral-800 text-primary-600 focus:ring-primary-600'
                />
                <span className='text-sm'>Active Farming Only</span>
              </label>

              {(showOnlyMyPools || showOnlyFarming) && (
                <button
                  type='button'
                  onClick={() => {
                    setShowOnlyMyPools(false)
                    setShowOnlyFarming(false)
                  }}
                  className='text-sm text-primary-600 hover:text-primary-500'
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </Box>

      {/* Pools Table */}
      <Box className='overflow-hidden'>
        {error ? (
          <div className='flex h-64 items-center justify-center'>
            <div className='text-center'>
              <p className='text-lg font-medium text-red-400'>Error loading pools</p>
              <p className='mt-1 text-sm text-neutral-500'>{error.message || 'Please try again later'}</p>
            </div>
          </div>
        ) : (
          <IntegralPoolsTable
            pools={displayPools as IntegralPoolListItem[]}
            currentSort={currentSort}
            isDescSort={isDescSort}
            currentPage={currentPage}
            loading={loading}
          />
        )}
      </Box>
    </div>
  )
}
