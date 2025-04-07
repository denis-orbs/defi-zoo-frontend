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
  mobileWidth?: string
  mobileDropdown?: boolean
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

  // Render placeholder cell for table rows (desktop version)
  const renderRowCell = (option: SortOption, rowIdx: number, cellIdx: number) => {
    // Common styles for the cell container
    const cellStyles = { minHeight: `${rowHeight}px` }

    // First column (pool)
    if (cellIdx === 0) {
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

    // Last column (actions)
    if (cellIdx === sortOptions.length - 1) {
      return (
        <div
          key={`skeleton-cell-${rowIdx}-${cellIdx}`}
          className={cn(
            'flex gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
            option.width,
            option.justify === 'justify-end' ? 'justify-end' : option.justify || 'justify-end',
            option.minWidth,
          )}
          style={cellStyles}
        >
          <div className='h-9 w-20 animate-pulse rounded bg-neutral-800' />
        </div>
      )
    }

    // Middle columns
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

  // Mobile-responsive row rendering
  const renderMobileRow = (rowIdx: number) => (
    <div
      className={cn(
        'flex w-full flex-wrap items-start rounded border-b border-neutral-800/70 lg:flex-nowrap lg:items-center lg:border-0',
        'mb-1 bg-neutral-900 lg:mb-0 lg:pb-0',
      )}
      key={`skeleton-row-${rowIdx}`}
    >
      {/* First column (always visible) */}
      <div
        className={cn(
          'flex',
          sortOptions[0].width || 'w-full', // Use responsive classes from width
          sortOptions[0].hiddenMobile ? 'max-lg:hidden' : 'flex',
          'px-3 py-2 font-medium',
        )}
        style={{ minHeight: `${rowHeight}px` }}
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

      {/* Mobile columns (2-column layout) */}
      <div className='flex w-full flex-wrap px-3 lg:hidden'>
        {sortOptions.slice(1, sortOptions.length - 1).map((cell, cellIdx) => {
          if (cell.hiddenMobile || cell.mobileDropdown) return null

          // Extract non-lg: classes from width for mobile
          const mobileWidthClass =
            cell.width && cell.width.includes('lg:')
              ? cell.width
                  .split(' ')
                  .filter(cls => !cls.startsWith('lg:'))
                  .join(' ')
              : cell.mobileWidth || 'w-1/2'

          return (
            <div className={cn('flex flex-col', mobileWidthClass, 'px-0 py-1')} key={`mobile-${cell.value}-${cellIdx}`}>
              <div className='h-4 w-16 animate-pulse rounded bg-neutral-800 text-xs uppercase text-neutral-500' />
              <div className='mt-1 h-5 w-20 animate-pulse rounded bg-neutral-800' />
            </div>
          )
        })}
      </div>

      {/* Action/last column (always visible) */}
      <div
        className={cn('flex w-full', sortOptions[sortOptions.length - 1].width || 'w-auto', 'px-3 py-2')}
        style={{ minHeight: `${rowHeight}px` }}
      >
        <div className='h-9 w-full animate-pulse rounded bg-neutral-800' />
      </div>

      {/* Mobile dropdown toggle - only if we have mobileDropdown columns */}
      {sortOptions.some(option => option.mobileDropdown) && (
        <div className='flex w-full border-t border-neutral-800/50 lg:hidden'>
          <div className='flex w-full items-center justify-center gap-1 py-1.5'>
            <div className='h-4 w-16 animate-pulse rounded bg-neutral-800' />
            <div className='h-3 w-3 animate-pulse rounded-full bg-neutral-800' />
          </div>
        </div>
      )}

      {/* Hidden dropdown area (collapsed) */}
      <div className='h-0 w-full overflow-hidden border-t-0 opacity-0 lg:hidden' />
    </div>
  )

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

            {/* Table Rows */}
            {Array(rowCount)
              .fill(0)
              .map((_, rowIdx) => (
                <React.Fragment key={`row-${rowIdx}`}>
                  {/* Mobile layout */}
                  <div className='lg:hidden'>{renderMobileRow(rowIdx)}</div>

                  {/* Desktop layout */}
                  <div className='hidden w-full items-center lg:flex'>
                    {sortOptions.map((option, cellIdx) => renderRowCell(option, rowIdx, cellIdx))}
                  </div>
                </React.Fragment>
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
