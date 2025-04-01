import SkeletonServerTable from '@/components/serverTable/SkeletonServerTable'

import ProjectPools from './ProjectPools'

export default function SkeletonPoolsDataWrapper() {
  // Define the sort options to match your actual table
  const sortOptions = [
    { value: 'pool', label: 'Pool', width: 'w-[25%]' },
    { value: 'apr', label: 'APR', width: 'w-[15%]' },
    { value: 'liquidity', label: 'TVL', width: 'w-[15%]' },
    { value: 'volume', label: 'Volume (24h)', width: 'w-[15%]' },
    { value: 'fees', label: 'Fees', width: 'w-[15%]' },
    { value: 'actions', label: '', width: 'w-[15%]' },
  ]

  return (
    <div className='flex flex-col gap-4'>
      <ProjectPools pools={[]} isLoading />

      <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
        <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
          {/* Static skeleton for search input */}
          <div className='h-[51px] w-full animate-pulse rounded-md bg-neutral-800 lg:w-[220px]' />

          {/* Static skeleton for dropdown */}
          <div className='h-[51px] w-full animate-pulse rounded-md bg-neutral-800 lg:w-[220px]' />

          {/* Static skeleton for toggle */}
          <div className='flex h-[51px] items-center gap-2'>
            <div className='h-6 w-10 animate-pulse rounded-full bg-neutral-800' />
            <div className='h-5 w-24 animate-pulse rounded-md bg-neutral-800' />
          </div>
        </div>

        {/* Static skeleton for view selection */}
        <div className='flex items-center justify-end'>
          <div className='flex h-[51px] w-[250px] animate-pulse rounded-md bg-neutral-800'>
            <div className='h-full w-1/2 border-r border-neutral-700' />
            <div className='h-full w-1/2' />
          </div>
        </div>
      </div>

      {/* Use our skeleton server table component with properly aligned columns */}
      <SkeletonServerTable sortOptions={sortOptions} rowCount={10} className='w-full' />
    </div>
  )
}
