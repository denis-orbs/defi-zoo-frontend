import Link from 'next/link'
import React from 'react'

import { SortOption } from '@/components/table/SortOption'
import { cn } from '@/lib/utils'
import { ArrowDownIcon, ArrowLeftIcon } from '@/svgs'

import { TextHeading } from '../typography'

/**
 * ServerTable Component
 *
 * A hybrid server/client compatible table component that renders tabular data
 * with sorting and pagination capabilities. This component works with URL parameters
 * to manage table state, making it SEO-friendly and shareable.
 *
 * USAGE PATTERN:
 *
 * 1. Server Component:
 *    - Fetches initial data
 *    - Passes data to client wrapper
 *
 * 2. Client Wrapper:
 *    - Uses useTableParams() hook to get URL parameters
 *    - Processes and formats data for display
 *    - Passes formatted data to ServerTable
 *
 * 3. ServerTable:
 *    - Renders the table with headers, rows, and pagination
 *    - Handles URL-based navigation
 *
 * KEY FEATURES:
 * - Responsive design for mobile/desktop
 * - URL-based sorting and pagination
 * - Support for custom cell rendering
 * - Loading state indicators
 */

// Cell components for pagination
interface PaginateCellProps {
  children: React.ReactNode
  className?: string
  active?: boolean
  href?: string
  disabled?: boolean
  onClick?: () => void // Client-side navigation handler that uses History API instead of full page navigation
}

function PaginateCell({ children, className, active, href, disabled, onClick }: PaginateCellProps) {
  const cellContent = (
    <div
      className={cn(
        'flex h-8 w-fit min-w-6 items-center justify-center stroke-neutral-300 px-[2px] text-neutral-300',
        'hover:bg-neutral-700 hover:stroke-neutral-200 hover:text-neutral-200',
        'outline outline-2 outline-offset-4 outline-transparent',
        'cursor-pointer rounded transition-all duration-150 ease-out',
        'text-sm active:outline-focus',
        active && 'bg-neutral-800',
        disabled && 'cursor-not-allowed hover:bg-inherit active:outline-none active:outline-transparent',
        className,
      )}
      onClick={!disabled ? onClick : undefined}
    >
      {children}
    </div>
  )

  if (href && !disabled && !onClick) {
    return (
      <Link href={href} scroll={false}>
        {cellContent}
      </Link>
    )
  }

  return <li role='presentation'>{cellContent}</li>
}

// Table cell component
interface TableCellProps {
  children: React.ReactNode
  className?: string
}

function TableCell({ children, className, ...rest }: TableCellProps) {
  return (
    <div
      className={cn('flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5', className)}
      {...rest}
    >
      {children}
    </div>
  )
}

/**
 * Main ServerTable component props
 */
interface TableProps {
  // Core table data and configuration
  className?: string
  sortOptions: SortOption[] // Column definitions
  data: Array<{
    // Pre-formatted data with React components
    [key: string]: string | number | React.ReactNode
  }>
  currentSort: string // Current sort column
  isDescSort: boolean // Sort direction

  // Pagination
  currentPage?: number
  totalPages?: number
  pageSize?: number
  totalItems?: number

  // Display options
  notAction?: boolean // Hide action column
  hidePagination?: boolean // Hide pagination controls
  tableBasic?: boolean // Use basic table styling
  hightLightIndex?: number // Row to highlight
  hightLightById?: string // Row ID to highlight
  bgHightLight?: string // Highlight background color
  defaultHead?: { [key: string]: string | number | React.ReactNode } // Default header row
  translations?: Record<string, string> // Translations for labels
  currentTab?: string // New prop to explicitly specify the active tab
  initialLoadingRows?: number // Number of rows to reserve space for during initial load
  rowHeight?: number // Height of each row in pixels
  showMobileDropdowns?: boolean // Whether to show dropdowns for hidden columns on mobile

  // Row interaction
  onRowClick?: (rowData: any, rowIndex: number) => void // Callback when a row is clicked
}

/**
 * ServerTable Component
 *
 * This is the main table component that renders:
 * - Table headers with sort controls
 * - Table rows with formatted data
 * - Pagination controls
 *
 * It works with URL parameters to manage state without full page reloads.
 */
function ServerTable({
  className,
  sortOptions,
  data,
  currentSort,
  isDescSort,
  currentPage = 1,
  totalPages: externalTotalPages,
  notAction = false,
  hidePagination = false,
  tableBasic = false,
  pageSize = 10,
  totalItems: externalTotalItems,
  hightLightIndex = undefined,
  hightLightById = undefined,
  bgHightLight = 'bg-neutral-500',
  defaultHead = undefined,
  translations = {},
  currentTab,
  initialLoadingRows = 10,
  rowHeight = 44,
  showMobileDropdowns = true,
  onRowClick,
}: TableProps) {
  // Track if this is initial load
  const [initialLoad, setInitialLoad] = React.useState(true)
  // Track expanded rows in mobile view
  const [expandedRows, setExpandedRows] = React.useState<Record<number, boolean>>({})

  // Toggle row expansion for mobile dropdowns
  const toggleRowExpansion = (index: number) => {
    setExpandedRows(prev => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  // Reset expanded rows when pagination changes
  React.useEffect(() => {
    setExpandedRows({})
  }, [currentPage, currentSort, isDescSort])

  // Use initialLoadingRows if provided, otherwise fall back to pageSize
  const rowsToReserveSpaceFor = initialLoadingRows !== undefined ? initialLoadingRows : pageSize

  // Calculate initial table height based on row count and height
  const initialTableHeight = rowsToReserveSpaceFor * rowHeight

  React.useEffect(() => {
    // Mark initial load as complete after first render
    if (initialLoad) {
      // Small delay to ensure transition happens after hydration
      const timer = setTimeout(() => setInitialLoad(false), 100)
      return () => clearTimeout(timer)
    }
  }, [initialLoad])

  // Calculate total items and pages if not provided
  const totalItems = externalTotalItems !== undefined ? externalTotalItems : data.length
  const totalPages =
    externalTotalPages !== undefined ? externalTotalPages : Math.max(1, Math.ceil(totalItems / pageSize))

  // Ensure current page is within valid range
  const validPage = Math.min(Math.max(1, Number(currentPage) || 1), totalPages)

  // Apply pagination to data if not already paginated
  const paginatedData = externalTotalPages ? data : data.slice((validPage - 1) * pageSize, validPage * pageSize)

  /**
   * URL Generation Helper
   *
   * Creates URLs with the right parameters for sorting and pagination.
   * This preserves existing URL parameters while updating specific ones.
   */
  const generateUrl = (page: number, sort?: string, desc?: boolean) => {
    // Create a new URLSearchParams with the current query
    const searchParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')

    // Handle page parameter
    if (page !== 1) {
      searchParams.set('page', page.toString())
    } else {
      searchParams.delete('page')
    }

    // Handle sort parameters
    if (sort) {
      searchParams.set('sort', sort)
      searchParams.set('isDesc', desc ? 'true' : 'false')
    }

    // Override tab if explicitly provided
    if (currentTab) {
      searchParams.set('tab', currentTab)
    }

    return `?${searchParams.toString()}`
  }

  /**
   * History API Navigation
   *
   * Uses pushState to update URL without full page refresh
   */
  const navigateTo = (page: number, sort?: string, desc?: boolean) => {
    if (typeof window === 'undefined') return

    const url = generateUrl(page, sort, desc)
    window.history.pushState(null, '', url)
  }

  // Translate function
  const t = (key: string) => translations[key] || key

  const hasNoData = !initialLoad && paginatedData.length === 0

  // Calculate placeholder rows only if needed
  const needsPlaceholders = initialLoad || paginatedData.length < rowsToReserveSpaceFor
  const placeholderCount = needsPlaceholders ? Math.max(0, rowsToReserveSpaceFor - paginatedData.length) : 0
  const placeholderRows = Array(placeholderCount)
    .fill(null)
    .map(_ =>
      // Create an empty row object with the same structure as data rows
      sortOptions.reduce(
        (row, option) => {
          row[option.value] = <div style={{ height: `${rowHeight}px` }} />
          return row
        },
        {} as Record<string, React.ReactNode>,
      ),
    )

  return (
    <div className={cn('relative flex flex-col gap-3 rounded-xl bg-neutral-900 px-2 py-2 shadow-md lg:p-4', className)}>
      <div
        className={cn('overflow-visible transition-all duration-300 ease-in-out')}
        style={initialLoad ? { minHeight: `${initialTableHeight}px` } : undefined}
      >
        {' '}
        {/* Set min-height to accommodate 10 rows */}
        {tableBasic ? (
          // Basic table layout (traditional HTML table)
          <table className='w-full'>
            <thead>
              <tr>
                {sortOptions.map((option, idx) => (
                  <th
                    className={cn(
                      'gap-1',
                      !option.disabled && 'cursor-pointer',
                      option.width,
                      option.justify,
                      option.minWidth,
                    )}
                    key={`header-${idx}`}
                  >
                    <TableCell className={cn('flex items-center text-nowrap font-medium', option.justify)}>
                      {!option.disabled ? (
                        <button
                          type='button'
                          onClick={() => navigateTo(1, option.value, currentSort === option.value ? !isDescSort : true)}
                          className='flex cursor-pointer items-center gap-1 font-medium'
                        >
                          {option.label && typeof option.label === 'string' ? t(option.label) : option.label}
                          {currentSort === option.value && (
                            <ArrowDownIcon
                              className={cn(
                                'h-4 w-4 stroke-neutral-400 transition-all duration-150 ease-out',
                                isDescSort ? 'rotate-0' : 'rotate-180',
                              )}
                            />
                          )}
                        </button>
                      ) : (
                        <span>{option.label && typeof option.label === 'string' ? t(option.label) : option.label}</span>
                      )}
                    </TableCell>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='relative'>
              {hasNoData && (
                <tr>
                  <td colSpan={sortOptions.length} className='py-12 text-center'>
                    <div className='flex flex-col items-center justify-center gap-2'>
                      <p className='text-base text-neutral-400'>No pools for this selection</p>
                    </div>
                  </td>
                </tr>
              )}

              {/* Default header row (optional) */}
              {defaultHead && (
                <tr className={bgHightLight}>
                  {sortOptions.map((cell, cellIdx) => (
                    <td key={`${cell.value}-${cellIdx}`} className={cn(cell.minWidth)}>
                      <TableCell className={cn('flex flex-col text-nowrap lg:flex-row', cell.justify)}>
                        {defaultHead[cell.value]}
                      </TableCell>
                    </td>
                  ))}
                </tr>
              )}

              {/* Data rows */}
              {!hasNoData &&
                paginatedData.map((ele, eleIdx) => {
                  const rowClassName = cn(
                    onRowClick && 'cursor-pointer hover:bg-neutral-800/50',
                    ele.id === hightLightById ? bgHightLight : '',
                    eleIdx === hightLightIndex
                      ? 'table__animate-gradient from-gradient-primary-start to-gradient-primary-end bg-gradient-to-r'
                      : '',
                  )

                  const handleRowClick = () => {
                    if (onRowClick) {
                      onRowClick(ele, eleIdx)
                    }
                  }

                  if (hightLightById) {
                    return (
                      <tr
                        key={`table-row-${eleIdx}`}
                        id={`table-row-${eleIdx}`}
                        className={rowClassName}
                        onClick={handleRowClick}
                      >
                        {sortOptions.map((cell, cellIdx) => (
                          <td key={`${cell.value}-${cellIdx}`} className={cn(cell.minWidth)}>
                            <TableCell className={cn('flex flex-col text-nowrap lg:flex-row', cell.justify)}>
                              {ele[cell.value]}
                            </TableCell>
                          </td>
                        ))}
                      </tr>
                    )
                  }
                  return (
                    <tr
                      key={`table-row-${eleIdx}`}
                      id={`table-row-${eleIdx}`}
                      className={rowClassName}
                      onClick={handleRowClick}
                    >
                      {sortOptions.map((cell, cellIdx) => (
                        <td key={`${cell.value}-${cellIdx}`} className={cn(cell.minWidth)}>
                          <TableCell className={cn('flex flex-col text-nowrap lg:flex-row', cell.justify)}>
                            {ele[cell.value]}
                          </TableCell>
                        </td>
                      ))}
                    </tr>
                  )
                })}

              {/* Add placeholder rows with proper heights */}
              {!hasNoData &&
                placeholderRows.map((row, idx) => (
                  <tr
                    key={`placeholder-row-${idx}`}
                    className={cn(
                      'transition-opacity duration-300',
                      initialLoad ? 'opacity-0' : 'h-0 overflow-hidden opacity-0',
                    )}
                  >
                    {sortOptions.map((cell, cellIdx) => (
                      <td key={`placeholder-${cell.value}-${cellIdx}`} className={cn(cell.minWidth)}>
                        <TableCell className={cn('flex flex-col text-nowrap lg:flex-row', cell.justify)}>
                          {row[cell.value]}
                        </TableCell>
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          // Responsive/custom layout for mobile support
          <>
            {/* Table Headers (desktop only) */}
            <div className='hidden w-full min-w-max items-center border-b border-neutral-700 lg:flex'>
              {sortOptions.map((option, idx) => (
                <TableCell
                  className={cn('gap-1', !option.disabled && 'cursor-pointer', option.width, option.justify)}
                  key={`header-${idx}`}
                >
                  {!option.disabled ? (
                    <button
                      type='button'
                      onClick={() => navigateTo(1, option.value, currentSort === option.value ? !isDescSort : true)}
                      className='flex cursor-pointer items-center gap-1 font-medium'
                    >
                      {option.label && typeof option.label === 'string' ? t(option.label) : option.label}
                      {currentSort === option.value && (
                        <ArrowDownIcon
                          className={cn(
                            'h-4 w-4 stroke-neutral-400 transition-all duration-150 ease-out',
                            isDescSort ? 'rotate-0' : 'rotate-180',
                          )}
                        />
                      )}
                    </button>
                  ) : (
                    <span>{option.label && typeof option.label === 'string' ? t(option.label) : option.label}</span>
                  )}
                </TableCell>
              ))}
            </div>

            {/* Table Rows - responsive layout */}
            {hasNoData ? (
              <div className='flex w-full items-center justify-center py-12'>
                <div className='flex flex-col items-center justify-center gap-2'>
                  <p className='text-base text-neutral-400'>No pools for this selection</p>
                </div>
              </div>
            ) : (
              paginatedData.map((ele, eleIdx) => {
                // Check if there are any columns that should be in the mobile dropdown
                const hasMobileDropdownColumns = sortOptions.some(option => option.mobileDropdown === true)

                const handleRowClick = () => {
                  if (onRowClick) {
                    onRowClick(ele, eleIdx)
                  }
                }

                return (
                  <div
                    className={cn(
                      'flex w-full flex-wrap items-start rounded border-b border-neutral-800/70 lg:flex-nowrap lg:items-center lg:border-0',
                      'mb-1 bg-neutral-900 lg:mb-0 lg:pb-0',
                      onRowClick && 'cursor-pointer hover:bg-neutral-800/50',
                    )}
                    key={`table-row-${eleIdx}`}
                    onClick={handleRowClick}
                  >
                    {/* First column (always visible) */}
                    <TableCell
                      className={cn(
                        'flex',
                        sortOptions[0].width || 'w-full',
                        sortOptions[0].hiddenMobile ? 'max-lg:hidden' : 'flex',
                        'py-2 font-medium',
                      )}
                    >
                      {ele[sortOptions[0].value]}
                    </TableCell>

                    {/* Mobile columns (2-column layout) */}
                    <div className='flex w-full flex-wrap px-3 lg:hidden'>
                      {sortOptions.slice(1, sortOptions.length - (notAction ? 0 : 1)).map((cell, cellIdx) => {
                        if (cell.mobileDropdown) return null
                        if (cell.hiddenMobile) return null
                        return (
                          <TableCell
                            className={cn('flex flex-col', cell.width || 'w-1/2', 'px-0 py-1')}
                            key={`${cell.value}-${cellIdx}`}
                          >
                            <TextHeading className='text-xs uppercase text-neutral-500'>{t(cell.label)}</TextHeading>
                            {ele[cell.value]}
                          </TableCell>
                        )
                      })}
                    </div>

                    {/* Desktop middle columns */}
                    {sortOptions.slice(1, sortOptions.length - (notAction ? 0 : 1)).map((cell, cellIdx) => (
                      <TableCell
                        className={cn('hidden flex-row lg:flex', cell.width ? cell.width : '', 'gap-1 py-1.5')}
                        key={`desktop-${cell.value}-${cellIdx}`}
                      >
                        {ele[cell.value]}
                      </TableCell>
                    ))}

                    {/* Action/last column (always visible) */}
                    {!notAction && (
                      <TableCell
                        className={cn(
                          'flex flex-col',
                          sortOptions[sortOptions.length - 1].width || 'w-full',
                          'px-3 py-2 lg:mt-0 lg:justify-start',
                        )}
                      >
                        {ele[sortOptions[sortOptions.length - 1].value]}
                      </TableCell>
                    )}

                    {/* Mobile dropdown toggle if needed - integrated with card */}
                    {showMobileDropdowns && hasMobileDropdownColumns && (
                      <div className='flex w-full border-t border-neutral-800/50 lg:hidden'>
                        <button
                          type='button'
                          onClick={() => toggleRowExpansion(eleIdx)}
                          className='flex w-full items-center justify-center gap-1 py-1.5 text-xs text-neutral-500 transition-colors hover:text-neutral-400'
                        >
                          {expandedRows[eleIdx] ? 'Less info' : 'More info'}
                          <ArrowDownIcon
                            className={cn(
                              'h-3 w-3 stroke-current transition-transform duration-200',
                              expandedRows[eleIdx] ? 'rotate-180' : '',
                            )}
                          />
                        </button>
                      </div>
                    )}

                    {/* Mobile dropdown content */}
                    {showMobileDropdowns && (
                      <div
                        className={cn(
                          'w-full overflow-hidden border-t border-neutral-800/40 bg-neutral-900 lg:hidden',
                          'transition-all duration-200 ease-in-out',
                          expandedRows[eleIdx]
                            ? 'max-h-96 opacity-100'
                            : 'pointer-events-none max-h-0 border-t-0 opacity-0',
                        )}
                      >
                        {sortOptions
                          .filter(option => option.mobileDropdown === true)
                          .map((cell, cellIdx) => (
                            <div
                              key={`dropdown-${cell.value}-${cellIdx}`}
                              className='flex items-center justify-between px-4 py-2'
                            >
                              <TextHeading className='text-xs uppercase text-neutral-500'>{t(cell.label)}</TextHeading>
                              <div>{ele[cell.value]}</div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )
              })
            )}

            {/* Placeholder rows with custom height */}
            {!hasNoData &&
              placeholderRows.map((row, idx) => (
                <div
                  className={cn(
                    'flex w-full flex-wrap items-start rounded-lg border-transparent lg:flex-nowrap lg:items-center',
                    'transition-all duration-300',
                    initialLoad ? 'opacity-0' : 'h-0 overflow-hidden opacity-0',
                  )}
                  key={`placeholder-row-${idx}`}
                >
                  {sortOptions.map((cell, cellIdx) => (
                    <TableCell
                      className={cn('flex', cell.width, cellIdx === 0 ? 'w-full' : 'w-1/2')}
                      key={`placeholder-${cell.value}-${cellIdx}`}
                    >
                      {row[cell.value]}
                    </TableCell>
                  ))}
                </div>
              ))}
          </>
        )}
      </div>

      {/* Pagination controls */}
      {!hidePagination && totalPages > 0 && (
        <div className='mt-2 flex justify-center sm:justify-end'>
          <ul className='relative flex w-fit items-center justify-center gap-1.5 px-2 py-3 md:px-5 lg:justify-end lg:gap-2'>
            {/* Previous page button */}
            <PaginateCell
              disabled={validPage === 1}
              onClick={validPage > 1 ? () => navigateTo(validPage - 1, currentSort, isDescSort) : undefined}
            >
              <ArrowLeftIcon className={`h-4 w-4${validPage === 1 ? ' stroke-gray-700' : ''}`} />
            </PaginateCell>

            {/* Page number buttons - simple case */}
            {totalPages < 6 &&
              Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                <PaginateCell
                  key={`paginate-${pageNum}`}
                  active={validPage === pageNum}
                  onClick={() => navigateTo(pageNum, currentSort, isDescSort)}
                >
                  {pageNum}
                </PaginateCell>
              ))}

            {/* Page number buttons - complex case with ellipsis */}
            {totalPages >= 6 && (
              <>
                <PaginateCell active={validPage === 1} onClick={() => navigateTo(1, currentSort, isDescSort)}>
                  1
                </PaginateCell>
                <PaginateCell active={validPage === 2} onClick={() => navigateTo(2, currentSort, isDescSort)}>
                  2
                </PaginateCell>
                {validPage > 3 && <PaginateCell className='min-w-3 px-0'>...</PaginateCell>}
                {validPage > 2 && validPage < totalPages - 1 && (
                  <PaginateCell active onClick={() => navigateTo(validPage, currentSort, isDescSort)}>
                    {validPage}
                  </PaginateCell>
                )}
                {validPage < totalPages - 2 && <PaginateCell className='min-w-3 px-0'>...</PaginateCell>}
                <PaginateCell
                  active={validPage === totalPages - 1}
                  onClick={() => navigateTo(totalPages - 1, currentSort, isDescSort)}
                >
                  {totalPages - 1}
                </PaginateCell>
                <PaginateCell
                  active={validPage === totalPages}
                  onClick={() => navigateTo(totalPages, currentSort, isDescSort)}
                >
                  {totalPages}
                </PaginateCell>
              </>
            )}

            {/* Next page button */}
            <PaginateCell
              disabled={validPage === totalPages}
              onClick={validPage < totalPages ? () => navigateTo(validPage + 1, currentSort, isDescSort) : undefined}
            >
              <ArrowLeftIcon className={`h-4 w-4 rotate-180${validPage === totalPages ? ' stroke-gray-700' : ''}`} />
            </PaginateCell>
          </ul>
        </div>
      )}
    </div>
  )
}

export default ServerTable
