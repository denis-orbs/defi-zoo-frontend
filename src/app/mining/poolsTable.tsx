'use client'

import { useState } from 'react'

import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import { TextHeading } from '@/components/typography'
import { useProtocolToken } from '@/state/assets'
import { usePools } from '@/state/pools/hooks'
import { useUserPreMiningData } from '@/state/preMining/hooks'

import { formatPoolsData, sortPools } from './poolsUtils'
import { sortOptions } from './sortOptions'

export default function PoolsTable({ initialPools = [], onManage }) {
  // State for table pagination and sorting
  const [currentPage, setCurrentPage] = useState(1)
  const [sort, setSort] = useState<SortOption>({
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[10%]',
    isDesc: true,
  })
  const [singleSideCurrentPage, setSingleSideCurrentPage] = useState(1)
  const [singleSideSort, setSingleSideSort] = useState<SortOption>({
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[10%]',
    isDesc: true,
  })

  // Data fetching hooks
  const { data: queryPools, isLoading: isLoadingPools } = usePools()
  const { isLoading: isLoadingPreMining } = useUserPreMiningData()
  const { data: protocolTokens } = useProtocolToken()

  // Use server-provided pools until client-side hydration is complete
  const pools = queryPools && queryPools.length > 0 ? queryPools : initialPools

  // Separate pools into regular and single side (YieldIQ)
  const singleSidePools = pools?.filter(pool => pool.type?.toLowerCase() === 'yieldiq') || []
  const regularPools = pools?.filter(pool => pool.type?.toLowerCase() !== 'yieldiq') || []

  // Update sortOptions to remove the Earnings column
  const updatedSortOptions = sortOptions.filter(option => option.value !== 'earnings')

  // Sort first, then format
  const finalRegularPools = formatPoolsData(
    sortPools(regularPools, sort, protocolTokens?.price),
    isLoadingPreMining || isLoadingPools,
    protocolTokens?.price,
    onManage,
  )

  const finalSingleSidePools = formatPoolsData(
    sortPools(singleSidePools, singleSideSort, protocolTokens?.price),
    isLoadingPreMining || isLoadingPools,
    protocolTokens?.price,
    onManage,
  )

  // Create wrapper functions to handle the type conversion
  const handleSetSort = (newSort: SortOption) => {
    setSort(newSort)
  }

  const handleSetSingleSideSort = (newSort: SortOption) => {
    setSingleSideSort(newSort)
  }

  return (
    <>
      <div>
        <Table
          sortOptions={updatedSortOptions}
          data={finalRegularPools}
          sort={sort}
          setSort={handleSetSort}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      {finalSingleSidePools.length > 0 && (
        <div>
          <TextHeading className='mb-4'>Single Side Staking</TextHeading>
          <Table
            sortOptions={updatedSortOptions}
            data={finalSingleSidePools}
            sort={singleSideSort}
            setSort={handleSetSingleSideSort}
            currentPage={singleSideCurrentPage}
            setCurrentPage={setSingleSideCurrentPage}
          />
        </div>
      )}
    </>
  )
}
