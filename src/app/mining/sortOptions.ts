import { SortOption } from '@/components/table/SortOption'

// Export sort options for use in other components
export const sortOptions: SortOption[] = [
  {
    label: 'Pool',
    value: 'pool',
    width: 'w-[30%]',
    mobileWidth: 'w-full',
    isDesc: true,
  },
  {
    label: 'Multiplier',
    value: 'multiplier',
    width: 'w-[15%]',
    mobileWidth: 'w-full',
    mobileDropdown: true,
    isDesc: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'w-[15%]',
    mobileWidth: 'w-1/2',
    isDesc: true,
  },
  {
    label: 'Total Staked',
    value: 'totalStaked',
    width: 'w-[25%]',
    mobileWidth: 'w-1/2',
    isDesc: true,
  },
  {
    label: '',
    value: 'myStake',
    width: 'w-[15%]',
    mobileWidth: 'w-full',
    isDesc: true,
  },
]

// Sort options for mining positions
export const miningPositionsSortOptions: SortOption[] = [
  {
    label: 'Position',
    value: 'position',
    width: 'w-[30%]',
    isDesc: false,
  },
  {
    label: 'My APR',
    value: 'apr',
    width: 'w-[15%]',
    isDesc: true,
  },
  {
    label: 'Value',
    value: 'value',
    width: 'w-[15%]',
    isDesc: true,
  },
  {
    label: 'Rewards',
    value: 'rewards',
    width: 'w-[17%]',
    isDesc: true,
  },
  {
    label: '',
    value: 'actions',
    width: 'w-[22%]',
    disabled: true,
  },
]
