import { Paragraph, TextHeading } from '@/components/typography'

// Define sort options directly in the loading component instead of importing
const sortOptions = [
  {
    label: 'Pool',
    value: 'pool',
    width: 'lg:w-[30%]',
  },
  {
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[15%]',
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[10%]',
  },
  {
    label: 'Total Staked',
    value: 'totalStaked',
    width: 'lg:w-[20%]',
  },
  {
    label: 'My Stake',
    value: 'myStake',
    width: 'lg:w-[15%]',
  },
  {
    label: 'Earnings',
    value: 'earnings',
    width: 'lg:w-[10%]',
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

      <div>
        <TextHeading className='mb-4'>Liquidity Mining</TextHeading>
        {/* Skeleton table without using the Table component */}
        <div className='animate-pulse'>
          <div className='rounded-lg border border-neutral-800 bg-neutral-900'>
            {/* Header */}
            <div className='flex border-b border-neutral-800 p-4'>
              {sortOptions.map((option, index) => (
                <div key={index} className={option.width || 'flex-1'}>
                  <div className='h-6 w-20 rounded bg-gray-700' />
                </div>
              ))}
            </div>
            {/* Body */}
            {Array(5)
              .fill(0)
              .map((_, rowIndex) => (
                <div key={rowIndex} className='flex border-b border-neutral-800 p-4'>
                  {sortOptions.map((option, colIndex) => (
                    <div key={colIndex} className={option.width || 'flex-1'}>
                      <div className={`h-7 w-${colIndex === 0 ? '36' : '16'} rounded bg-gray-700`} />
                      {colIndex === 3 && <div className='mt-1 h-5 w-20 rounded bg-gray-700' />}
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </div>

      <div>
        <TextHeading className='mb-4'>Single Side Staking</TextHeading>
        {/* Skeleton table without using the Table component */}
        <div className='animate-pulse'>
          <div className='rounded-lg border border-neutral-800 bg-neutral-900'>
            {/* Header */}
            <div className='flex border-b border-neutral-800 p-4'>
              {sortOptions.map((option, index) => (
                <div key={index} className={option.width || 'flex-1'}>
                  <div className='h-6 w-20 rounded bg-gray-700' />
                </div>
              ))}
            </div>
            {/* Body */}
            {Array(3)
              .fill(0)
              .map((_, rowIndex) => (
                <div key={rowIndex} className='flex border-b border-neutral-800 p-4'>
                  {sortOptions.map((option, colIndex) => (
                    <div key={colIndex} className={option.width || 'flex-1'}>
                      <div className={`h-7 w-${colIndex === 0 ? '36' : '16'} rounded bg-gray-700`} />
                      {colIndex === 3 && <div className='mt-1 h-5 w-20 rounded bg-gray-700' />}
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
