'use client'

import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'

// Import sortOptions directly from a constant file to avoid circular dependencies
import { sortOptions } from './sortOptions'

// Create skeleton data that matches the structure of your real data
const createSkeletonData = (count = 5) =>
  Array(count)
    .fill(null)
    .map(() => ({
      pool: (
        <div className='flex items-center gap-3'>
          <div className='flex -space-x-2'>
            <div className='h-7 w-7 animate-pulse rounded-full bg-primary-500/30' />
            <div className='h-7 w-7 animate-pulse rounded-full bg-primary-500/30' />
          </div>
          <div className='h-5 w-20 animate-pulse rounded-md bg-primary-500/30' />
        </div>
      ),
      multiplier: (
        <div className='flex items-center'>
          <div className='h-5 w-12 animate-pulse rounded-md bg-primary-500/30' />
        </div>
      ),
      apr: (
        <div className='flex items-center'>
          <div className='h-5 w-14 animate-pulse rounded-md bg-primary-500/30' />
        </div>
      ),
      totalStaked: (
        <div className='flex flex-col items-start'>
          <div className='space-y-1.5'>
            <div className='h-5 w-24 animate-pulse rounded-md bg-primary-500/30' />
            <div className='h-3.5 w-20 animate-pulse rounded-md bg-primary-500/20' />
          </div>
        </div>
      ),
      myStake: (
        <div className='flex items-center'>
          <div className='h-8 w-16 animate-pulse rounded-md bg-primary-500/30' />
        </div>
      ),
    }))

export default function PoolsTableSkeleton() {
  // Update sortOptions to remove the Earnings column
  const updatedSortOptions = sortOptions.filter(option => option.value !== 'earnings')

  const defaultSort: SortOption = {
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[10%]',
    isDesc: true,
  }

  return (
    <div>
      <Table
        sortOptions={updatedSortOptions}
        data={createSkeletonData()}
        sort={defaultSort}
        setSort={(_: SortOption) => {
          /* Empty function */
        }}
        currentPage={1}
        setCurrentPage={() => {}}
      />
    </div>
  )
}
