import Selection from '@/components/selection'
import Table from '@/components/table'
import { Paragraph, TextHeading } from '@/components/typography'

// Define sort options directly in the loading component to match pools.tsx
const sortOptions = [
  {
    label: 'Pool',
    value: 'pool',
    width: 'lg:w-[30%]',
    isDesc: true,
  },
  {
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[10%]',
    isDesc: true,
  },
  {
    label: 'Total Staked',
    value: 'totalStaked',
    width: 'lg:w-[20%]',
    isDesc: true,
  },
  {
    label: 'My Stake',
    value: 'myStake',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
]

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

// Create view selections that match the real component
const viewSelections = [
  {
    label: 'Pools',
    active: true,
    onClickHandler: () => {},
  },
  {
    label: 'My Positions',
    active: false,
    onClickHandler: () => {},
  },
]

export default function MiningLoading() {
  return (
    <div className='flex flex-col gap-8'>
      <div className='flex flex-col gap-2'>
        <h1 className='text-4xl font-bold text-neutral-100 md:text-5xl'>Pre Mining</h1>
        <Paragraph className='max-w-3xl text-neutral-300'>
          Pair your tokens to provide liquidity. Stake the LP tokens to earn fees and participate in early mining.
        </Paragraph>
      </div>

      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <TextHeading className='text-xl'>Active Pools</TextHeading>
          <div className='flex w-full items-center gap-2 lg:w-auto'>
            <Selection className='flex-1 lg:w-[250px]' data={viewSelections} isFull />
          </div>
        </div>

        <div>
          <Table
            sortOptions={sortOptions}
            data={createSkeletonData()}
            sort={sortOptions[1]}
            setSort={() => {}}
            currentPage={1}
            setCurrentPage={() => {}}
          />
        </div>
      </div>
    </div>
  )
}
