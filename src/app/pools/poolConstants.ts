export const sortOptions = [
  { value: 'pool', label: 'Pool', width: 'w-[25%]', mobileWidth: 'w-full' },
  { value: 'apr', label: 'APR', width: 'w-[15%]', mobileWidth: 'w-1/2' },
  { value: 'liquidity', label: 'TVL', width: 'w-[15%]', mobileWidth: 'w-1/2' },
  { value: 'volume', label: 'Volume (24h)', width: 'w-[17.5%]', mobileDropdown: true },
  { value: 'fees', label: 'Fees', width: 'w-[12.5%]', mobileDropdown: true },
  { value: 'actions', label: '', width: 'w-[15%]', mobileWidth: 'w-full' },
]

export const manageSortOptions = [
  { value: 'position', label: 'Pool', width: 'w-[25%]' },
  { value: 'apr', label: 'APR', width: 'w-[20%]' },
  { value: 'value', label: 'Value', width: 'w-[20%]' },
  { value: 'rewards', label: 'Rewards', width: 'w-[20%]' },
  { value: 'actions', label: '', width: 'w-[15%]', disabled: true },
]
