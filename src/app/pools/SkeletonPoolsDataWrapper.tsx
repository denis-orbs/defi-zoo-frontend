import { sortOptions } from '@/app/pools/poolConstants'
import SkeletonServerTable from '@/components/serverTable/SkeletonServerTable'

export default function SkeletonPoolsDataWrapper() {
  return (
    <div className='flex flex-col gap-4'>
      IDO Countdown Skeleton
      <div className='flex flex-col gap-6 rounded-xl border border-neutral-800 bg-neutral-900 p-6'>
        <div className='flex flex-col items-center gap-4'>
          {/* Countdown timer skeleton */}
          <div className='flex flex-col items-center gap-2'>
            <div className='h-4 w-32 animate-pulse rounded bg-neutral-700' />
            <div className='flex gap-2'>
              {[...Array(4)].map((_, i) => (
                <div key={i} className='flex flex-col items-center'>
                  <div className='h-8 w-8 animate-pulse rounded-md bg-neutral-700' />
                  <div className='mt-1 h-2 w-2 animate-pulse rounded bg-neutral-700' />
                </div>
              ))}
            </div>
          </div>

          {/* Text skeleton */}
          <div className='text-center'>
            <div className='h-6 w-80 animate-pulse rounded bg-neutral-700' />
            <div className='mt-2 h-4 w-64 animate-pulse rounded bg-neutral-700' />
          </div>
        </div>
      </div>
      <div className='flex flex-col items-center justify-between gap-3 sm:gap-4 lg:flex-row'>
        <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
          {/* Static skeleton for search input */}
          <div className='h-[51px] w-full animate-pulse rounded-md bg-neutral-800 lg:w-[220px]' />

          {/* Static skeleton for dropdown */}
          <div className='h-[51px] w-full animate-pulse rounded-md bg-neutral-800 lg:w-[220px]' />

          {/* Toggle and view selection on same row for mobile */}
          <div className='flex w-full justify-between gap-2 lg:hidden'>
            {/* Mobile toggle skeleton */}
            <div className='flex h-[30px] items-center gap-2 sm:h-[51px]'>
              <div className='h-6 w-10 animate-pulse rounded-full bg-neutral-800' />
              <div className='h-5 w-24 animate-pulse rounded-md bg-neutral-800' />
            </div>

            {/* Mobile view selection skeleton */}
            <div className='flex h-[30px] w-[180px] animate-pulse rounded-md bg-neutral-800 sm:h-[51px]'>
              <div className='h-full w-1/2 border-r border-neutral-700' />
              <div className='h-full w-1/2' />
            </div>
          </div>

          {/* Desktop-only toggle skeleton */}
          <div className='hidden h-[30px] items-center gap-2 sm:h-[51px] lg:flex'>
            <div className='h-6 w-10 animate-pulse rounded-full bg-neutral-800' />
            <div className='h-5 w-24 animate-pulse rounded-md bg-neutral-800' />
          </div>
        </div>

        <div className='flex w-full flex-col gap-2 lg:w-auto lg:flex-row lg:items-center lg:justify-end'>
          {/* Desktop-only view selection skeleton */}
          <div className='hidden h-[30px] w-[250px] animate-pulse rounded-md bg-neutral-800 sm:h-[51px] lg:flex'>
            <div className='h-full w-1/2 border-r border-neutral-700' />
            <div className='h-full w-1/2' />
          </div>

          {/* Action button skeleton - full width on mobile */}
          <div className='h-[30px] w-full animate-pulse rounded-md bg-neutral-800 sm:h-[51px] lg:w-[185px]' />
        </div>
      </div>
      {/* Use our skeleton server table component with properly aligned columns */}
      <SkeletonServerTable sortOptions={sortOptions} rowCount={10} className='w-full' />
    </div>
  )
}
