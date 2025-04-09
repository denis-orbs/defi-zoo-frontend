import { SortOption } from '@/components/table/SortOption'

// Export sort options for use in other components
export const sortOptions: SortOption[] = [
  {
    label: 'Pool',
    value: 'pool',
    width: 'lg:w-[30%] w-full',
    isDesc: true,
  },
  {
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[15%] w-full',
    isDesc: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[15%] w-1/2',
    isDesc: true,
  },
  {
    label: 'Total Staked',
    value: 'totalStaked',
    width: 'lg:w-[25%] w-1/2',
    isDesc: true,
  },
  {
    label: '',
    value: 'myStake',
    width: 'lg:w-[15%] w-full',
    isDesc: true,
  },
]

// Sort options for mining positions
export const miningPositionsSortOptions: SortOption[] = [
  {
    label: 'Position',
    value: 'position',
    width: 'lg:w-[30%] w-full',
    isDesc: false,
  },
  {
    label: 'My APR',
    value: 'apr',
    width: 'lg:w-[15%] w-1/2',
    isDesc: true,
  },
  {
    label: 'Value',
    value: 'value',
    width: 'lg:w-[15%] w-1/2',
    isDesc: true,
  },
  {
    label: 'Rewards',
    value: 'rewards',
    width: 'lg:w-[17%] w-full',
    isDesc: true,
  },
  {
    label: '',
    value: 'actions',
    width: 'lg:w-[22%] w-full',
    disabled: true,
  },
]
