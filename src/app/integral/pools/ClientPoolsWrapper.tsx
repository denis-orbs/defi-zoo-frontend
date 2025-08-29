'use client'

import { Plus, Search } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import Input from '@/components/input'
import IntegralPoolsTable from '@/components/integral/pools/IntegralPoolsTable'
import { useTableParams } from '@/components/serverTable/useTableParams'
import { TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { useFilteredIntegralPools } from '@/state/integral/pools/hooks'
import { IntegralPoolListItem } from '@/state/integral/types'

interface ClientPoolsWrapperProps {
  // kept for SSR hydration compatibility
  // eslint-disable-next-line react/no-unused-prop-types
  initialPools: IntegralPoolListItem[]
}

export default function ClientPoolsWrapper({ initialPools: _initialPools }: ClientPoolsWrapperProps) {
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
  const [showOnlyMyPools] = useState(false)
  const [showOnlyFarming] = useState(false)

  // Fetch and filter pools
  const { pools, loading, error } = useFilteredIntegralPools({
    searchTerm,
    showOnlyMyPools,
    showOnlyFarming,
    sortBy: currentSort as keyof IntegralPoolListItem,
    sortDirection: isDescSort ? 'desc' : 'asc',
  })

  // Always use filtered pools; show empty state when none
  const displayPools = pools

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
      <div className='mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2'>
        <Box className='p-4'>
          <p className='text-sm text-neutral-400'>TVL</p>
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
          </div>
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
