export const sortOptions = [
  { value: 'pool', label: 'Pool', width: 'lg:w-[22.5%] w-full' },
  { value: 'apr', label: 'APR', width: 'lg:w-[17.5%] w-1/2' },
  { value: 'extraApr', label: 'Reward APR', width: 'lg:w-[15%] w-1/2' },
  { value: 'multiplier', label: 'Multiplier', width: 'lg:w-[15%] w-1/2' },
  { value: 'liquidity', label: 'TVL', width: 'lg:w-[15%] w-1/2' },
  { value: 'volume', label: 'Volume (24h)', width: 'lg:w-[17.5%]', mobileDropdown: true },
  { value: 'fees', label: 'Fees', width: 'lg:w-[12.5%]', mobileDropdown: true },
  { value: 'actions', label: '', width: 'lg:w-[15%] w-full' },
]

export const manageSortOptions = [
  { value: 'position', label: 'Pool', width: 'lg:w-[25%] w-full' },
  { value: 'multiplier', label: 'Multiplier', width: 'lg:w-[15%] w-1/2' },
  { value: 'apr', label: 'APR', width: 'lg:w-[20%] w-1/2' },
  { value: 'value', label: 'Value', width: 'lg:w-[20%] w-1/2' },
  { value: 'rewards', label: 'Rewards', width: 'lg:w-[20%]', mobileDropdown: true },
  { value: 'points', label: 'Points', width: 'lg:w-[15%] w-1/2' },
  { value: 'actions', label: '', width: 'lg:w-[15%] w-full', disabled: true },
]
