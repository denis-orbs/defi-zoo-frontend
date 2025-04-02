import React from 'react'

import { cn } from '@/lib/utils'
import { ArrowLeftIcon } from '@/svgs'

// Define types that match the actual ServerTable component
interface SortOption {
  value: string
  label: string | React.ReactNode
  width: string
  disabled?: boolean
  justify?: string
  minWidth?: string
  hiddenMobile?: boolean
}

interface SkeletonServerTableProps {
  className?: string
  sortOptions: SortOption[] // Use the same SortOption type as ServerTable
  rowCount?: number
  showPagination?: boolean
  tableBasic?: boolean
  rowHeight?: number // Row height prop
  paginationHeight?: number // Add pagination height prop
}

/**
 * SkeletonServerTable Component
 *
 * A server-compatible loading skeleton for the ServerTable component.
 * Maintains the same structure and styling as the real component but
 * with placeholder content that works in server components.
 */
export default function SkeletonServerTable({
  className,
  sortOptions,
  rowCount = 5,
  showPagination = true,
  tableBasic = false,
  rowHeight = 84, // Default row height
  paginationHeight = 56, // Default height for pagination controls
}: SkeletonServerTableProps) {
  // Calculate total height based on rows + pagination
  const totalHeight = rowCount * rowHeight + (showPagination ? paginationHeight : 0)

  // Render placeholder cell for table headers
  const renderHeaderCell = (option: SortOption, idx: number) => (
    <div
      key={`skeleton-header-${idx}`}
      className={cn(
        'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
        option.width,
        option.justify,
        option.minWidth,
      )}
    >
      {typeof option.label === 'string' ? (
        <span className='text-md text-neutral font-medium'>{option.label}</span>
      ) : (
        option.label
      )}
    </div>
  )

  // Render placeholder cell for table rows
  const renderRowCell = (option: SortOption, rowIdx: number, cellIdx: number) => {
    // Common styles for the cell container
    const cellStyles = { minHeight: `${rowHeight}px` }

    // Pool column (first column)
    if (option.value === 'pool') {
      return (
        <div
          key={`skeleton-cell-${rowIdx}-${cellIdx}`}
          className={cn(
            'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
            option.width,
            option.justify,
            option.minWidth,
            option.hiddenMobile ? 'max-lg:hidden' : 'flex',
          )}
          style={cellStyles}
        >
          <div className='flex items-center gap-3'>
            <div className='min-w-[60px]'>
              <div className='flex items-center -space-x-2'>
                <div className='h-7 w-7 animate-pulse rounded-full bg-neutral-800 outline outline-2 outline-primary-950' />
                <div className='z-1 h-7 w-7 animate-pulse rounded-full bg-neutral-800 outline outline-2 outline-primary-950' />
              </div>
            </div>
            <div className='flex flex-col gap-1'>
              <div className='h-5 w-24 animate-pulse rounded bg-neutral-800' />
              <div className='h-4 w-16 animate-pulse rounded bg-neutral-800' />
            </div>
          </div>
        </div>
      )
    }

    // APR column
    if (option.value === 'apr') {
      return (
        <div
          key={`skeleton-cell-${rowIdx}-${cellIdx}`}
          className={cn(
            'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
            option.width,
            option.justify,
            option.minWidth,
          )}
          style={cellStyles}
        >
          <div className='h-7 w-20 animate-pulse rounded-xl bg-primary-800/30' />
        </div>
      )
    }

    // TVL column
    if (option.value === 'liquidity') {
      return (
        <div
          key={`skeleton-cell-${rowIdx}-${cellIdx}`}
          className={cn(
            'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
            option.width,
            option.justify,
            option.minWidth,
          )}
          style={cellStyles}
        >
          <div className='h-5 w-20 animate-pulse rounded bg-neutral-800' />
        </div>
      )
    }

    // Volume column
    if (option.value === 'volume') {
      return (
        <div
          key={`skeleton-cell-${rowIdx}-${cellIdx}`}
          className={cn(
            'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
            option.width,
            option.justify,
            option.minWidth,
          )}
          style={cellStyles}
        >
          <div className='h-5 w-20 animate-pulse rounded bg-neutral-800' />
        </div>
      )
    }

    // Fees column
    if (option.value === 'fees') {
      return (
        <div
          key={`skeleton-cell-${rowIdx}-${cellIdx}`}
          className={cn(
            'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
            option.width,
            option.justify,
            option.minWidth,
          )}
          style={cellStyles}
        >
          <div className='h-5 w-16 animate-pulse rounded bg-neutral-800' />
        </div>
      )
    }

    // Actions column (Add button)
    if (option.value === 'actions') {
      return (
        <div
          key={`skeleton-cell-${rowIdx}-${cellIdx}`}
          className={cn(
            'flex items-center gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
            option.width,
            option.justify === 'justify-end' ? 'justify-center' : option.justify || 'justify-center',
            option.minWidth,
          )}
          style={cellStyles}
        >
          <div className='h-9 w-20 animate-pulse rounded bg-neutral-800' />
        </div>
      )
    }

    // Fallback for any other columns
    return (
      <div
        key={`skeleton-cell-${rowIdx}-${cellIdx}`}
        className={cn(
          'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
          option.width,
          option.justify,
          option.minWidth,
        )}
        style={cellStyles}
      >
        <div className='h-5 w-20 animate-pulse rounded bg-neutral-800' />
      </div>
    )
  }

  return (
    <div
      className={cn('relative flex flex-col gap-3 rounded-xl bg-neutral-900 px-2 py-3 lg:p-4', className)}
      style={{ minHeight: `${totalHeight}px` }}
    >
      <div className='overflow-visible'>
        {tableBasic ? (
          // Basic table layout (traditional HTML table)
          <table className='w-full'>
            <thead>
              <tr>
                {sortOptions.map((option, idx) => (
                  <th key={`skeleton-header-${idx}`} className={cn(option.width, option.justify, option.minWidth)}>
                    <div className={cn('flex items-center p-3 py-2 lg:p-5', option.justify)}>
                      {typeof option.label === 'string' ? (
                        <span className='text-md text-neutral font-medium'>{option.label}</span>
                      ) : (
                        option.label
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array(rowCount)
                .fill(0)
                .map((_, rowIdx) => (
                  <tr key={`skeleton-row-${rowIdx}`}>
                    {sortOptions.map((option, cellIdx) => (
                      <td key={`skeleton-cell-${rowIdx}-${cellIdx}`} className={cn(option.minWidth)}>
                        <div
                          className={cn('flex flex-col p-3 py-2 lg:flex-row lg:p-5', option.justify)}
                          style={{ minHeight: `${rowHeight}px` }}
                        >
                          {cellIdx === 0 ? (
                            <div className='flex items-center gap-3'>
                              <div className='h-7 w-7 animate-pulse rounded-full bg-neutral-800' />
                              <div className='flex flex-col gap-1'>
                                <div className='h-5 w-24 animate-pulse rounded bg-neutral-800' />
                                <div className='h-4 w-16 animate-pulse rounded bg-neutral-800' />
                              </div>
                            </div>
                          ) : cellIdx === sortOptions.length - 1 ? (
                            <div className='h-8 w-24 animate-pulse rounded bg-neutral-800' />
                          ) : (
                            <div className='h-5 w-20 animate-pulse rounded bg-neutral-800' />
                          )}
                        </div>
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
              {sortOptions.map(renderHeaderCell)}
            </div>

            {/* Table Rows - responsive layout */}
            {Array(rowCount)
              .fill(0)
              .map((_, rowIdx) => (
                <div
                  className='flex w-full flex-wrap items-start rounded-lg border-b border-neutral-700 lg:flex-nowrap lg:items-center lg:border-0'
                  key={`skeleton-row-${rowIdx}`}
                >
                  {sortOptions.map((option, cellIdx) => renderRowCell(option, rowIdx, cellIdx))}
                </div>
              ))}
          </>
        )}
      </div>

      {/* Pagination controls */}
      {showPagination && (
        <div className='flex justify-center sm:justify-end' style={{ height: `${paginationHeight}px` }}>
          <nav
            aria-label='Pagination'
            className='relative flex w-fit items-center justify-center gap-2 px-2 py-3 md:px-5 lg:justify-end'
          >
            {/* Previous button */}
            <div
              className='flex h-8 w-8 cursor-not-allowed items-center justify-center rounded bg-neutral-800'
              aria-label='Previous page'
              aria-disabled='true'
            >
              <span className='sr-only'>Previous page</span>
              <ArrowLeftIcon className='h-4 w-4 stroke-gray-700' />
            </div>

            {/* Page numbers */}
            {[1, 2, 3].map(pageNum => (
              <div
                key={`page-${pageNum}`}
                className='flex h-8 w-8 items-center justify-center rounded bg-neutral-800'
                aria-label={`Page ${pageNum}`}
                aria-disabled='true'
              >
                <span className='sr-only'>Page {pageNum}</span>
                <span aria-hidden='true' className='invisible'>
                  {pageNum}
                </span>
              </div>
            ))}

            {/* Next button */}
            <div
              className='flex h-8 w-8 cursor-not-allowed items-center justify-center rounded bg-neutral-800'
              aria-label='Next page'
              aria-disabled='true'
            >
              <span className='sr-only'>Next page</span>
              <ArrowLeftIcon className='h-4 w-4 rotate-180 stroke-gray-700' />
            </div>
          </nav>
        </div>
      )}
    </div>
  )
}
