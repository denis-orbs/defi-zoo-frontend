import SkeletonServerTable from '@/components/serverTable/SkeletonServerTable'

import ProjectPools from './ProjectPools'

export default function SkeletonPoolsDataWrapper() {
  // Define sort options for the table
  const sortOptions = [
    { value: 'pool', label: 'Pool', width: 'w-[25%]', mobileWidth: 'w-full' },
    { value: 'apr', label: 'APR', width: 'w-[15%]', mobileWidth: 'w-1/2' },
    { value: 'liquidity', label: 'TVL', width: 'w-[15%]', mobileWidth: 'w-1/2' },
    { value: 'volume', label: 'Volume (24h)', width: 'w-[15%]', mobileDropdown: true },
    { value: 'fees', label: 'Fees', width: 'w-[15%]', mobileDropdown: true },
    { value: 'actions', label: '', width: 'w-[15%]', mobileWidth: 'w-full' },
  ]

  return (
    <div className='flex flex-col gap-4'>
      <ProjectPools pools={[]} isLoading />

      <div className='flex flex-col items-center justify-between gap-3 sm:gap-4 lg:flex-row'>
        <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
          {/* Static skeleton for search input */}
          <div className='h-[51px] w-full animate-pulse rounded-md bg-neutral-800 lg:w-[220px]' />

          {/* Static skeleton for dropdown */}
          <div className='h-[51px] w-full animate-pulse rounded-md bg-neutral-800 lg:w-[220px]' />

          {/* Static skeleton for toggle */}
          <div className='flex h-[30px] items-center gap-2 sm:h-[51px]'>
            <div className='h-6 w-10 animate-pulse rounded-full bg-neutral-800' />
            <div className='h-5 w-24 animate-pulse rounded-md bg-neutral-800' />
          </div>
        </div>

        {/* Static skeleton for view selection */}
        <div className='flex items-center justify-end'>
          <div className='flex h-[30px] w-[250px] animate-pulse rounded-md bg-neutral-800 sm:h-[51px]'>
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
