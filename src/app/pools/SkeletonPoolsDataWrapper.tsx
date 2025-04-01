import SkeletonServerTable from '@/components/serverTable/SkeletonServerTable'

import ProjectPools from './ProjectPools'

export default function SkeletonPoolsDataWrapper() {
  // Define the sort options to match your actual table
  const sortOptions = [
    { value: 'pool', label: 'Pool', width: 'w-[25%]', minWidth: 'min-w-[200px]' },
    { value: 'apr', label: 'APR', width: 'w-[15%]' },
    { value: 'liquidity', label: 'TVL', width: 'w-[15%]' },
    { value: 'volume', label: 'Volume (24h)', width: 'w-[15%]' },
    { value: 'fees', label: 'Fees', width: 'w-[15%]' },
    { value: 'actions', label: '', width: 'w-[15%]', justify: 'justify-end', disabled: true },
  ]

  return (
    <div className='flex flex-col gap-4'>
      <ProjectPools pools={[]} isLoading />

      <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
        <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
          {/* Static skeleton for search input */}
          <div className='h-10 w-full animate-pulse rounded bg-neutral-800 lg:w-[220px]' />

          {/* Static skeleton for dropdown */}
          <div className='h-10 w-full animate-pulse rounded bg-neutral-800 lg:w-[220px]' />

          {/* Static skeleton for strategy selection */}
          <div className='flex h-10 items-center gap-1'>
            {['All', 'Gamma', 'Defiedge', 'Ichi'].map((_, idx) => (
              <div key={idx} className='h-10 w-[80px] animate-pulse rounded bg-neutral-800' />
            ))}
          </div>

          {/* Static skeleton for toggle */}
          <div className='flex h-10 items-center gap-2'>
            <div className='h-6 w-10 animate-pulse rounded-full bg-neutral-800' />
            <div className='h-5 w-24 animate-pulse rounded bg-neutral-800' />
          </div>
        </div>

        {/* Static skeleton for view selection */}
        <div className='flex items-center justify-end'>
          <div className='flex h-10 w-[250px] animate-pulse rounded bg-neutral-800'>
            <div className='h-full w-1/2 border-r border-neutral-700' />
            <div className='h-full w-1/2' />
          </div>
        </div>
      </div>

      {/* Use our skeleton server table component */}
      <SkeletonServerTable sortOptions={sortOptions} rowCount={5} />
    </div>
  )
}
