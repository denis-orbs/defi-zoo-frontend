'use client'

import { useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

/**
 * useTableParams Hook
 *
 * Client-side hook for managing table state through URL parameters.
 * This hook enables server-rendered tables to have client-side interactions
 * without losing SEO benefits or requiring a full page reload.
 *
 * USAGE PATTERN:
 *
 * 1. Create a client wrapper component:
 *    ```tsx
 *    'use client'
 *
 *    import { useTableParams } from '@/components/serverTable/useTableParams'
 *    import ServerTable from '@/components/serverTable'
 *
 *    export default function ClientTableWrapper({ initialData }) {
 *      // Get table parameters from URL
 *      const {
 *        page,
 *        sort,
 *        isDesc,
 *        search,
 *        setPage,
 *        setSort
 *      } = useTableParams()
 *
 *      // Format data for display
 *      const formattedData = initialData.map(formatData)
 *
 *      return (
 *        <ServerTable
 *          data={formattedData}
 *          currentPage={page}
 *          currentSort={sort}
 *          isDescSort={isDesc}
 *        />
 *      )
 *    }
 *    ```
 *
 * 2. Pass initial data from server component:
 *    ```tsx
 *    // Server component
 *    import ClientTableWrapper from './ClientTableWrapper'
 *
 *    export default async function Page() {
 *      const data = await fetchData()
 *      return <ClientTableWrapper initialData={data} />
 *    }
 *    ```
 */

export interface TableParams {
  page: number // Current page number
  sort: string // Current sort column
  isDesc: boolean // Sort direction (true = descending)
  tab?: string // Active tab (optional)
  search?: string // Search text (optional)
}

export interface UseTableParamsOptions {
  defaultSort?: string
  defaultIsDesc?: boolean
  defaultTab?: string
  defaultPage?: number
}

export interface UseTableParamsResult extends TableParams {
  // Update functions
  updateParams: (updates: Partial<Record<keyof TableParams, string | number | boolean | null>>) => void
  setPage: (page: number) => void
  setSort: (sort: string, isDesc?: boolean) => void
  setTab: (tab: string) => void
  setSearch: (search: string) => void
  // Memoized URL generation
  generateUrl: (page?: number, sort?: string, isDesc?: boolean) => string
}

export function useTableParams(options: UseTableParamsOptions = {}): UseTableParamsResult {
  const { defaultSort = 'multiplier', defaultIsDesc = true, defaultTab = 'pools', defaultPage = 1 } = options

  const searchParams = useSearchParams()

  // Parse current URL parameters
  const page = parseInt(searchParams.get('page') || defaultPage.toString(), 10)
  const sort = searchParams.get('sort') || defaultSort
  const isDesc =
    searchParams.get('isDesc') !== 'false' && (searchParams.get('isDesc') || defaultIsDesc.toString()) === 'true'
  const tab = searchParams.get('tab') || defaultTab
  const search = searchParams.get('search') || ''

  /**
   * Updates URL parameters without full page reload using History API
   *
   * This function preserves existing parameters while updating
   * specified ones, and handles removing parameters when value is null.
   *
   * @param updates Object with parameters to update
   */
  const updateParams = useCallback(
    (updates: Partial<Record<keyof TableParams, string | number | boolean | null>>) => {
      const params = new URLSearchParams(searchParams.toString())

      // Process each update
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === '') {
          params.delete(key)
        } else {
          params.set(key, value.toString())
        }
      })

      // Use History API instead of router.push
      window.history.pushState(null, '', `?${params.toString()}`)
    },
    [searchParams],
  )

  /**
   * Sets the current page
   *
   * @param newPage Page number (removes parameter if page is 1)
   */
  const setPage = useCallback(
    (newPage: number) => {
      updateParams({ page: newPage === 1 ? null : newPage })
    },
    [updateParams],
  )

  /**
   * Sets the sort column and direction
   *
   * @param newSort Sort column
   * @param newIsDesc Sort direction (true = descending)
   */
  const setSort = useCallback(
    (newSort: string, newIsDesc: boolean = true) => {
      updateParams({
        sort: newSort,
        isDesc: newIsDesc,
        page: null, // Reset to page 1 when sorting changes
      })
    },
    [updateParams],
  )

  /**
   * Sets the active tab
   *
   * @param newTab Tab identifier
   */
  const setTab = useCallback(
    (newTab: string) => {
      updateParams({ tab: newTab })
    },
    [updateParams],
  )

  /**
   * Sets the search text
   *
   * @param newSearch Search text (removes parameter if empty)
   */
  const setSearch = useCallback(
    (newSearch: string) => {
      updateParams({
        search: newSearch || null,
        page: null, // Reset to page 1 when search changes
      })
    },
    [updateParams],
  )

  /**
   * Generates a URL with updated parameters
   *
   * @param newPage Page number (optional)
   * @param newSort Sort column (optional)
   * @param newIsDesc Sort direction (optional)
   * @returns URL string with parameters
   */
  const generateUrl = useCallback(
    (newPage?: number, newSort?: string, newIsDesc?: boolean) => {
      const params = new URLSearchParams(searchParams.toString())

      if (newPage !== undefined) {
        if (newPage === 1) {
          params.delete('page')
        } else {
          params.set('page', newPage.toString())
        }
      }

      if (newSort !== undefined) {
        params.set('sort', newSort)
        params.set('isDesc', (newIsDesc !== undefined ? newIsDesc : isDesc).toString())
      }

      return `?${params.toString()}`
    },
    [searchParams, isDesc],
  )

  return {
    page,
    sort,
    isDesc,
    tab,
    search,
    updateParams,
    setPage,
    setSort,
    setTab,
    setSearch,
    generateUrl,
  }
}
