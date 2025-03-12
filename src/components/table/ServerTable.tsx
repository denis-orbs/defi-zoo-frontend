import React from 'react'

import { SortOption } from '@/components/table/SortOption'
import { cn } from '@/lib/utils'
import { ArrowDownIcon } from '@/svgs'

import ClientSortPagination from './ClientSortPagination'
import TablePagination from './TablePagination'
import { TextHeading } from '../typography'

interface TableCellProps {
  children: React.ReactNode
  className?: string
}

function TableCell({ children, className }: TableCellProps) {
  return (
    <div className={cn('flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5', className)}>
      {children}
    </div>
  )
}

// Extract TableContent as a separate component outside of ServerTable
interface TableContentProps {
  tableBasic: boolean
  sortOptions: SortOption[]
  currentSort: {
    value: string
    isDesc: boolean
  }
  currentPageData: Array<{
    [key: string]: string | number | React.ReactNode
  }>
  defaultHead?: { [key: string]: string | number | React.ReactNode }
  bgHightLight: string
  hightLightById?: string
  notAction: boolean
  translations: Record<string, string>
}

function TableContent({
  tableBasic,
  sortOptions,
  currentSort,
  currentPageData,
  defaultHead,
  bgHightLight,
  hightLightById,
  notAction,
  translations,
}: TableContentProps) {
  // Helper function to translate strings
  const t = (key: string) => translations[key] || key

  return (
    <div className='overflow-x-auto'>
      {tableBasic ? (
        <table className='w-full'>
          <thead>
            <tr>
              {sortOptions.map((option, idx) => (
                <th className={cn('gap-1', option.width, option.justify, option.minWidth)} key={`header-${idx}`}>
                  <TableCell className={cn('flex text-nowrap', option.justify)}>
                    <TextHeading className='text-sm'>
                      {option.label && typeof option.label === 'string' ? t(option.label) : option.label}
                    </TextHeading>
                    {currentSort.value === option.value && !option.disabled && (
                      <ArrowDownIcon
                        className={cn(
                          'transfrom h-4 w-4 stroke-neutral-400 transition-all duration-150 ease-out',
                          currentSort.isDesc ? 'rotate-0' : 'rotate-180',
                        )}
                      />
                    )}
                  </TableCell>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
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
            {currentPageData.map((ele, eleIdx) => {
              if (hightLightById) {
                return (
                  <tr
                    key={`table-row-${eleIdx}`}
                    id={`table-row-${eleIdx}`}
                    className={ele.id === hightLightById ? bgHightLight : ''}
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
                <tr key={`table-row-${eleIdx}`} id={`table-row-${eleIdx}`}>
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
          </tbody>
        </table>
      ) : (
        <>
          {/* Always show headers, regardless of useClientPagination or data length */}
          <div className='hidden w-full min-w-max items-center border-b border-neutral-700 lg:flex'>
            {sortOptions.map((option, idx) => (
              <TableCell className={cn('gap-1', option.width, option.justify)} key={`header-${idx}`}>
                <TextHeading className='text-sm'>
                  {option.label && typeof option.label === 'string' ? t(option.label) : option.label}
                </TextHeading>
                {currentSort.value === option.value && !option.disabled && (
                  <ArrowDownIcon
                    className={cn(
                      'transfrom h-4 w-4 stroke-neutral-400 transition-all duration-150 ease-out',
                      currentSort.isDesc ? 'rotate-0' : 'rotate-180',
                    )}
                  />
                )}
              </TableCell>
            ))}
          </div>
          {currentPageData.map((ele, eleIdx) => (
            <div
              className='flex w-full flex-wrap items-start rounded-lg border-b border-neutral-700 lg:flex-nowrap lg:items-center lg:border-0'
              key={`table-row-${eleIdx}`}
            >
              <TableCell
                className={cn(
                  'flex w-full',
                  sortOptions[0].width,
                  sortOptions[0].hiddenMobile ? 'max-lg:hidden' : 'flex',
                )}
              >
                {ele[sortOptions[0].value]}
              </TableCell>
              {sortOptions.slice(1, sortOptions.length - (notAction ? 0 : 1)).map((cell, cellIdx) => (
                <TableCell
                  className={cn(
                    'flex w-1/2 flex-col lg:flex-row',
                    cell.width,
                    !cell.hiddenMobile ? 'lg:flex-row' : 'hidden',
                  )}
                  key={`${cell.value}-${cellIdx}`}
                >
                  <TextHeading className='text-sm lg:hidden'>{t(cell.label)}</TextHeading>
                  {ele[cell.value]}
                </TableCell>
              ))}
              {!notAction && (
                <TableCell className={cn('flex w-full flex-col', sortOptions[sortOptions.length - 1].width)}>
                  {ele[sortOptions[sortOptions.length - 1].value]}
                </TableCell>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  )
}

interface ServerTableProps {
  className?: string
  sortOptions: SortOption[]
  data: Array<{
    [key: string]: string | number | React.ReactNode
  }>
  currentSort: {
    value: string
    isDesc: boolean
  }
  currentPage: number
  pageSize?: number
  totalItems?: number
  tableBasic?: boolean
  notAction?: boolean
  defaultHead?: { [key: string]: string | number | React.ReactNode }
  bgHightLight?: string
  hightLightById?: string
  translations?: Record<string, string>
  hidePagination?: boolean
  baseUrl?: string
  useClientPagination?: boolean
}

function ServerTable({
  className,
  sortOptions,
  data,
  currentSort,
  currentPage,
  pageSize = 10,
  totalItems = undefined,
  tableBasic = false,
  notAction = false,
  defaultHead = undefined,
  bgHightLight = 'bg-neutral-500',
  hightLightById = undefined,
  translations = {},
  hidePagination = false,
  baseUrl = '',
  useClientPagination = false,
}: ServerTableProps) {
  // Calculate page count
  const pageCount = Math.ceil((totalItems || data.length) / pageSize)

  // Get data for current page - only if not using client pagination
  const currentPageData = useClientPagination
    ? data
    : totalItems
      ? data
      : data.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  // If using client pagination, wrap the table content with ClientSortPagination
  if (useClientPagination && pageCount > 1) {
    return (
      <ClientSortPagination
        sortOptions={sortOptions}
        initialSort={currentSort}
        initialPage={currentPage}
        totalItems={totalItems || data.length}
        pageSize={pageSize}
        translations={translations}
        className={className}
        updateUrl={false} // Don't update URL params
      >
        <div className='w-full'>
          {data.map((ele, eleIdx) => (
            <div
              className='flex w-full flex-wrap items-start rounded-lg border-b border-neutral-700 lg:flex-nowrap lg:items-center lg:border-0'
              key={`table-row-${eleIdx}`}
            >
              <TableCell
                className={cn(
                  'flex w-full',
                  sortOptions[0].width,
                  sortOptions[0].hiddenMobile ? 'max-lg:hidden' : 'flex',
                )}
              >
                {ele[sortOptions[0].value]}
              </TableCell>
              {sortOptions.slice(1, sortOptions.length - (notAction ? 0 : 1)).map((cell, cellIdx) => (
                <TableCell
                  className={cn(
                    'flex w-1/2 flex-col lg:flex-row',
                    cell.width,
                    !cell.hiddenMobile ? 'lg:flex-row' : 'hidden',
                  )}
                  key={`${cell.value}-${cellIdx}`}
                >
                  <TextHeading className='text-sm lg:hidden'>{translations[cell.label] || cell.label}</TextHeading>
                  {ele[cell.value]}
                </TableCell>
              ))}
              {!notAction && (
                <TableCell className={cn('flex w-full flex-col', sortOptions[sortOptions.length - 1].width)}>
                  {ele[sortOptions[sortOptions.length - 1].value]}
                </TableCell>
              )}
            </div>
          ))}
        </div>
      </ClientSortPagination>
    )
  }

  // Otherwise, use the traditional server-side approach
  return (
    <div className={cn('relative flex flex-col gap-3 rounded-xl bg-neutral-900 px-2 py-3 lg:p-4', className)}>
      <TableContent
        tableBasic={tableBasic}
        sortOptions={sortOptions}
        currentSort={currentSort}
        currentPageData={currentPageData}
        defaultHead={defaultHead}
        bgHightLight={bgHightLight}
        hightLightById={hightLightById}
        notAction={notAction}
        translations={translations}
      />

      {!hidePagination && pageCount > 1 && (
        <TablePagination currentPage={currentPage} pageCount={pageCount} currentSort={currentSort} baseUrl={baseUrl} />
      )}
    </div>
  )
}

export default ServerTable
