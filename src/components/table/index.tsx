'use client'

import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Loading from '@/app/loading'
import { SortOption } from '@/components/table/SortOption'
import { cn } from '@/lib/utils'
import { ArrowDownIcon, ArrowLeftIcon, XIcon } from '@/svgs'

import { TertiaryButton } from '../buttons/Button'
import { TextIconButton } from '../buttons/IconButton'
import Input from '../input'
import { TextHeading, TextSubHeading } from '../typography'

const NumberOfRows = [10, 20, 30, 40]

interface PaginateCellProps {
  children: React.ReactNode
  className?: string
  active?: boolean
  onClick: () => void
  disabled?: boolean
}

function PaginateCell({ children, className, active, onClick, disabled }: PaginateCellProps) {
  return (
    <li
      role='presentation'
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
      onClick={onClick}
    >
      {children}
    </li>
  )
}

interface TableCellProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

function TableCell({ children, className, onClick, ...rest }: TableCellProps) {
  return (
    <div
      className={cn('flex items-start gap-1 self-stretch p-2 lg:items-center', className)}
      onClick={onClick}
      {...rest}
    >
      {children}
    </div>
  )
}

interface PopoverProps {
  inputPage: string
  setInputPage: (_page: string) => void
  setCurrentPage: (_page: number) => void
  showPopover: boolean
  setShowPopover: (_showPopover: boolean) => void
  pageCount: number
  onClick: () => void
}

function Popover({
  inputPage = '',
  setInputPage,
  setCurrentPage,
  showPopover = false,
  setShowPopover,
  pageCount,
  onClick = () => {},
}: PopoverProps) {
  return (
    <div
      data-popover
      id='popover-default-1'
      role='tooltip'
      className={`absolute ${
        showPopover ? '' : 'invisible opacity-0'
        // eslint-disable-next-line max-len
      } left-1/2 top-12 z-10 inline-block -translate-x-1/2 rounded-lg border border-neutral-600 bg-neutral-800 text-sm text-neutral-500 shadow-sm transition-opacity duration-300 lg:left-1/2`}
    >
      <div className='flex items-center justify-between rounded-t-lg border-b border-neutral-600 bg-neutral-700 px-3 py-2'>
        <TextSubHeading className='text-nowrap text-white'>Go to page</TextSubHeading>
        <TextIconButton
          Icon={XIcon}
          classNames='p-[2px]'
          className='!h-5 !w-5 stroke-neutral-400'
          onClick={() => {
            setShowPopover(false)
            setInputPage('')
          }}
        />
      </div>
      <div className='flex flex-row items-center justify-between gap-2 px-3 py-2'>
        <Input
          className='w-[100px]'
          classNames={{
            input: 'p-2',
          }}
          autoFocus
          type='number'
          val={inputPage}
          onChange={e => {
            if (e.target.value === '') {
              setInputPage('')
            } else {
              setInputPage(Math.min(Math.max(Number(e.target.value), 1), pageCount).toString())
            }
            e.stopPropagation()
          }}
        />
        <TertiaryButton
          className='h-[42px]'
          onClick={() => {
            const newPage = Number(inputPage)
            if (newPage && newPage >= 1 && newPage <= pageCount) {
              setCurrentPage(newPage) // Use setCurrentPage here
              onClick()
            }
          }}
        >
          Go
        </TertiaryButton>
      </div>
      <div data-popper-arrow />
    </div>
  )
}

interface TableProps {
  className?: string
  sortOptions: SortOption[]
  data: Array<
    {
      [key: string]: string | number | React.ReactNode
    } & {
      onRowClick?: () => void
    }
  >
  sort: SortOption
  setSort: (_sort: SortOption) => void
  currentPage: number
  setCurrentPage: (_page: number) => void
  notAction?: boolean
  hidePagination?: boolean
  tableBasic?: boolean
  onlySortDesc?: boolean
  enabledRedirectOnClickPagination?: boolean
  loading?: boolean
  pageSize?: number
  totalItems?: number
  limitPage?: number
  enabledRedirectOnClickSort?: boolean
  hightLightIndex?: number
  hightLightById?: string
  showPopoverPagination?: boolean
  bgHightLight?: string
  defaultHead?: { [key: string]: string | number | React.ReactNode }
  zebraStripe?: boolean
  compact?: boolean
}

function Table({
  className,
  sortOptions,
  data,
  sort,
  setSort,
  currentPage,
  setCurrentPage,
  notAction = false,
  hidePagination = false,
  tableBasic = false,
  onlySortDesc = false,
  enabledRedirectOnClickPagination = false,
  loading = false,
  pageSize = 10,
  totalItems = undefined,
  limitPage = undefined,
  enabledRedirectOnClickSort = false,
  hightLightIndex = undefined,
  hightLightById = undefined,
  showPopoverPagination = false,
  bgHightLight = 'bg-neutral-500',
  defaultHead = undefined,
  zebraStripe = false,
  compact = false,
}: TableProps) {
  const { t } = useTranslation()
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { page } = useParams()
  const query = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams])
  const [inputPage, setInputPage] = useState('')
  const [showPopover, setShowPopover] = useState(false)
  const [rowDropDown, setRowDropDown] = useState(false)
  const [sizeOfPage, setSizeOfPAge] = useState(pageSize)

  const pageCount = useMemo(() => {
    const count = Math.ceil((totalItems || data.length) / sizeOfPage)

    return limitPage && limitPage < count ? limitPage : count
  }, [data.length, limitPage, sizeOfPage, totalItems])

  const handleRedirectPage = useCallback(
    (newPage: number) => {
      if (enabledRedirectOnClickPagination) {
        if (newPage !== currentPage) {
          let pathNew = ''
          if (!page) {
            pathNew = `${pathname}/${newPage}`
          } else {
            const pathnameReverse = pathname.split('').reverse()
            const i = pathnameReverse.findIndex(item => item === '/')
            if (i !== -1) {
              pathnameReverse.splice(0, i)
              pathNew = pathnameReverse.reverse().join('') + (newPage === 1 ? '' : newPage)
            }
          }
          query.delete('rank')
          router.replace(`${pathNew}?${query.toString()}`)
        }
      }
    },
    [currentPage, enabledRedirectOnClickPagination, page, pathname, query, router],
  )

  useEffect(() => {
    if (enabledRedirectOnClickPagination) {
      if (page) {
        setCurrentPage(Number(page))
      } else {
        setCurrentPage(1)
      }
    }
  }, [enabledRedirectOnClickPagination, page, setCurrentPage])

  useEffect(() => {
    if (sort && enabledRedirectOnClickSort) {
      query.set('sort', sort.value?.toString())
      query.set('isDesc', sort.isDesc?.toString() ?? '')
      let pathNew = pathname
      if (typeof page === 'string' && Number(page) !== currentPage && typeof pathname === 'string') {
        const pathnameReverse = pathname.split('').reverse()
        const i = pathnameReverse.findIndex(item => item === '/')
        if (i !== -1) {
          pathnameReverse.splice(0, i)
          pathNew = pathnameReverse.reverse().join('') + (currentPage === 1 ? '' : currentPage)
        }
      }
      router.replace(`${pathNew}?${query.toString()}`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, enabledRedirectOnClickSort])

  useEffect(() => {
    if (enabledRedirectOnClickSort) {
      const sortParams = searchParams.get('sort')
      const isDescParams = searchParams.get('isDesc')

      if (sort?.value !== sortParams && String(sort?.isDesc) !== isDescParams) {
        const sortOption = sortOptions.find(item => item.value === sortParams)
        if (sortOption) {
          setSort({
            ...sortOption,
            value: sortParams ?? '',
            isDesc: isDescParams === 'true',
          })
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  useEffect(() => {
    if (hightLightIndex && searchParams.get('rank')) {
      const element = document.getElementById(`table-row-${hightLightIndex}`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }, [hightLightIndex, searchParams])

  return (
    <div
      className={cn(
        'relative flex flex-col gap-3 rounded-xl bg-neutral-900 px-2 py-3 lg:p-4',
        compact && 'py-1 lg:py-1',
        zebraStripe && 'px-0 lg:px-0',
        className,
      )}
    >
      <div className='overflow-visible'>
        {tableBasic ? (
          <table className={`w-full ${loading ? 'min-h-[500px]' : ''}`}>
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
                    onClick={() => {
                      if (!option.disabled) {
                        handleRedirectPage(1)
                        query.delete('rank')
                        if (!onlySortDesc) {
                          setSort({
                            ...option,
                            isDesc: sort.value === option.value ? !sort.isDesc : true,
                          })
                          setCurrentPage(1)
                        } else {
                          setSort({
                            ...option,
                            isDesc: true,
                          })
                          setCurrentPage(1)
                        }
                      }
                    }}
                  >
                    <TableCell className={cn('flex text-nowrap', option.justify)}>
                      <TextHeading className='text-sm text-neutral-500'>
                        {option.label && typeof option.label === 'string' ? t(option.label) : option.label}
                      </TextHeading>
                      {sort.value === option.value && !option.disabled && (
                        <ArrowDownIcon
                          className={cn(
                            'transfrom h-4 w-4 cursor-pointer stroke-neutral-400 transition-all duration-150 ease-out',
                            sort.isDesc ? 'rotate-0' : 'rotate-180',
                          )}
                        />
                      )}
                    </TableCell>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='relative'>
              {loading && (
                <tr>
                  {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                  <td colSpan={sortOptions.length}>
                    <Loading />
                  </td>
                </tr>
              )}
              {!loading && (
                <>
                  {defaultHead && (
                    <tr className={bgHightLight}>
                      {sortOptions.map((cell, cellIdx) => (
                        <td key={`${cell.value}-${cellIdx}`} className={cn(cell.minWidth)}>
                          <TableCell
                            className={cn(
                              'flex flex-col text-nowrap lg:flex-row',
                              cell.justify,
                              compact && 'p-2 lg:p-2',
                            )}
                          >
                            {defaultHead[cell.value]}
                          </TableCell>
                        </td>
                      ))}
                    </tr>
                  )}
                  {(totalItems ? data : data.slice((currentPage - 1) * sizeOfPage, currentPage * sizeOfPage)).map(
                    (ele, eleIdx) => {
                      if (hightLightById) {
                        return (
                          <tr
                            key={`table-row-${eleIdx}`}
                            id={`table-row-${eleIdx}`}
                            className={
                              ele.id === hightLightById
                                ? bgHightLight
                                : zebraStripe
                                  ? eleIdx % 2 === 0
                                    ? 'bg-neutral-800'
                                    : 'bg-neutral-900'
                                  : ''
                            }
                          >
                            {sortOptions.map((cell, cellIdx) => (
                              <td key={`${cell.value}-${cellIdx}`} className={cn(cell.minWidth)}>
                                <TableCell
                                  className={cn(
                                    'flex flex-col text-nowrap lg:flex-row',
                                    cell.justify,
                                    compact && 'p-2 lg:p-2',
                                  )}
                                >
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
                          className={
                            eleIdx === hightLightIndex
                              ? 'table__animate-gradient from-gradient-primary-start to-gradient-primary-end bg-gradient-to-r'
                              : zebraStripe
                                ? eleIdx % 2 === 0
                                  ? 'bg-neutral-800'
                                  : 'bg-neutral-900'
                                : ''
                          }
                        >
                          {sortOptions.map((cell, cellIdx) => (
                            <td key={`${cell.value}-${cellIdx}`} className={cn(cell.minWidth)}>
                              <TableCell
                                className={cn(
                                  'flex flex-col text-nowrap lg:flex-row',
                                  cell.justify,
                                  compact && 'p-2 lg:p-2',
                                )}
                              >
                                {ele[cell.value]}
                              </TableCell>
                            </td>
                          ))}
                        </tr>
                      )
                    },
                  )}
                </>
              )}
            </tbody>
          </table>
        ) : (
          <>
            <div className='hidden w-full min-w-max items-center border-b border-neutral-700 lg:flex'>
              {sortOptions.map((option, idx) => (
                <TableCell
                  className={cn(
                    'gap-1',
                    !option.disabled && 'cursor-pointer',
                    option.width,
                    option.justify,
                    option.hiddenMobile && 'hidden lg:block',
                  )}
                  key={`header-${idx}`}
                  onClick={() => {
                    if (!option.disabled) {
                      handleRedirectPage(1)
                      query.delete('rank')
                      setSort({
                        ...option,
                        isDesc: sort.value === option.value ? !sort.isDesc : true,
                      })
                      setCurrentPage(1)
                    }
                  }}
                >
                  <TextHeading className={cn('text-sm', option.hiddenMobile && 'hidden lg:block')}>
                    {option.label && typeof option.label === 'string' ? t(option.label) : option.label}
                  </TextHeading>
                  {sort.value === option.value && (
                    <ArrowDownIcon
                      className={cn(
                        'transfrom h-4 w-4 cursor-pointer stroke-neutral-400 transition-all duration-150 ease-out',
                        sort.isDesc ? 'rotate-0' : 'rotate-180',
                      )}
                    />
                  )}
                </TableCell>
              ))}
            </div>
            {loading && (
              <div className='flex min-h-[500px] w-full justify-center'>
                <Loading />
              </div>
            )}
            {!loading &&
              (totalItems ? data : data.slice((currentPage - 1) * sizeOfPage, currentPage * sizeOfPage)).map(
                (ele, eleIdx) => (
                  <div
                    className={cn(
                      'flex w-full flex-wrap items-start transition-colors duration-150',
                      'border-b-2 border-neutral-700/70 last:border-b-0 lg:border-b-0',
                      'p-4 lg:p-0',
                      'bg-neutral-800/10 lg:bg-transparent',
                      'hover:bg-neutral-700/50 lg:hover:bg-neutral-800/90',
                      'lg:flex-nowrap lg:items-center',
                      'rounded-sm lg:rounded-none',
                      ele.onRowClick && 'cursor-pointer',
                      zebraStripe && 'px-0 py-0',
                    )}
                    onClick={() => ele.onRowClick && ele.onRowClick()}
                    key={`table-row-${eleIdx}`}
                  >
                    <TableCell
                      className={cn(
                        'flex w-full flex-col justify-center md:flex-row md:justify-start',
                        sortOptions[0].width,
                        sortOptions[0].hiddenMobile ? 'hidden lg:flex' : 'flex',
                        zebraStripe ? (eleIdx % 2 === 0 ? 'bg-neutral-800' : 'bg-neutral-900') : '',
                        zebraStripe && eleIdx === 0 && 'rounded-tl-lg md:rounded-none',
                        compact && 'p-1 lg:p-2',
                      )}
                    >
                      {ele[sortOptions[0].value]}
                    </TableCell>
                    {sortOptions.slice(1, sortOptions.length - (notAction ? 0 : 1)).map((cell, cellIdx) => (
                      <TableCell
                        className={cn(
                          'w-1/2 flex-col lg:flex-row',
                          cell.width,
                          cell.hiddenMobile ? 'hidden lg:flex' : 'flex',
                          zebraStripe ? (eleIdx % 2 === 0 ? 'bg-neutral-800' : 'bg-neutral-900') : '',
                          compact && 'p-1 lg:p-2',
                        )}
                        key={`${cell.value}-${cellIdx}`}
                      >
                        <TextHeading className={cn('block text-sm lg:hidden', cell.hiddenMobile && 'hidden')}>
                          {t(cell.label)}
                        </TextHeading>
                        {ele[cell.value]}
                      </TableCell>
                    ))}
                    {!notAction && (
                      <TableCell
                        className={cn(
                          'flex w-full flex-col justify-center',
                          sortOptions[sortOptions.length - 1].width,
                          sortOptions[sortOptions.length - 1].hiddenMobile && 'hidden lg:flex',
                          zebraStripe ? (eleIdx % 2 === 0 ? 'bg-neutral-800' : 'bg-neutral-900') : '',
                          compact && 'p-1 lg:p-2',
                          zebraStripe && eleIdx === 0 && 'rounded-tr-lg md:rounded-none',
                        )}
                      >
                        {ele[sortOptions[sortOptions.length - 1].value]}
                      </TableCell>
                    )}
                  </div>
                ),
              )}
          </>
        )}
      </div>
      {!loading && !hidePagination && (
        <div className='flex justify-center sm:justify-end'>
          <div className='flex flex-col items-start justify-center md:flex-row md:items-center md:space-x-2'>
            <p className='text-xs md:text-base'>{t('Show: ')}</p>{' '}
            <div className='relative z-20'>
              <div
                onClick={() => {
                  setRowDropDown(!rowDropDown)
                }}
                className='flex cursor-pointer items-start space-x-1 md:items-center'
              >
                <p className='text-xs md:text-base'>
                  {sizeOfPage} {t('Rows')}
                </p>
                <ArrowDownIcon
                  className={cn(
                    'transfrom h-4 w-4 cursor-pointer stroke-neutral-400 transition-all duration-150 ease-out',
                  )}
                />
              </div>
              {rowDropDown && (
                <div className='absolute top-8 overflow-auto rounded-md bg-neutral-600 py-2.5 pl-3 pr-6 text-xs leading-6 text-white md:text-base'>
                  {NumberOfRows.map((item, idx) => (
                    <div
                      onClick={() => {
                        setSizeOfPAge(item)
                        setRowDropDown(false)
                      }}
                      className='flex cursor-pointer items-center space-x-1'
                      key={idx * Math.random()}
                    >
                      <span>{item}</span> <p>Rows</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <ul className='relative flex w-fit items-center justify-center gap-2 px-2 py-3 md:px-5 lg:justify-end'>
            <PaginateCell
              onClick={() => {
                if (currentPage !== 1) {
                  handleRedirectPage(Math.max(currentPage - 1, 1))
                  setCurrentPage(Math.max(currentPage - 1, 1))
                }
              }}
              disabled={currentPage === 1}
            >
              <ArrowLeftIcon className={`h-4 w-4${currentPage === 1 ? ' stroke-gray-700' : ''}`} />
            </PaginateCell>
            {pageCount < 6 &&
              new Array(pageCount).fill(0).map((item, idx) => (
                <PaginateCell
                  key={`paginate-${idx}`}
                  active={currentPage === idx + 1}
                  onClick={() => {
                    handleRedirectPage(idx + 1)
                    setCurrentPage(idx + 1)
                  }}
                >
                  {idx + 1}
                </PaginateCell>
              ))}
            {pageCount >= 6 && (
              <>
                <PaginateCell
                  active={currentPage === 1}
                  onClick={() => {
                    handleRedirectPage(1)
                    setCurrentPage(1)
                  }}
                >
                  1
                </PaginateCell>
                <PaginateCell
                  active={currentPage === 2}
                  onClick={() => {
                    handleRedirectPage(2)
                    setCurrentPage(2)
                  }}
                >
                  2
                </PaginateCell>
                {currentPage > 3 && (
                  <PaginateCell
                    onClick={() => {
                      if (showPopoverPagination) {
                        setShowPopover(true)
                      } else {
                        handleRedirectPage(currentPage > 3 ? currentPage - 1 : currentPage + 1)
                        setCurrentPage(currentPage > 3 ? currentPage - 1 : currentPage + 1)
                      }
                    }}
                    className='min-w-3 px-0'
                  >
                    ...
                  </PaginateCell>
                )}
                {currentPage > 2 && currentPage < pageCount - 1 && (
                  <PaginateCell
                    active
                    onClick={() => {
                      handleRedirectPage(currentPage)
                      setCurrentPage(currentPage)
                    }}
                  >
                    {currentPage}
                  </PaginateCell>
                )}
                {currentPage < pageCount - 2 && (
                  <PaginateCell
                    onClick={() => {
                      if (showPopoverPagination) {
                        setShowPopover(true)
                      } else {
                        handleRedirectPage(currentPage > pageCount - 2 ? currentPage - 1 : currentPage + 1)
                        setCurrentPage(currentPage > pageCount - 2 ? currentPage - 1 : currentPage + 1)
                      }
                    }}
                    className='min-w-3 px-0'
                  >
                    ...
                  </PaginateCell>
                )}
                <PaginateCell
                  active={currentPage === pageCount - 1}
                  onClick={() => {
                    handleRedirectPage(pageCount - 1)
                    setCurrentPage(pageCount - 1)
                  }}
                >
                  {pageCount - 1}
                </PaginateCell>
                <PaginateCell
                  active={currentPage === pageCount}
                  onClick={() => {
                    handleRedirectPage(pageCount)
                    setCurrentPage(pageCount)
                  }}
                >
                  {pageCount}
                </PaginateCell>
              </>
            )}
            <PaginateCell
              onClick={() => {
                if (currentPage !== pageCount) {
                  handleRedirectPage(Math.min(currentPage + 1, pageCount))
                  setCurrentPage(Math.min(currentPage + 1, pageCount))
                }
              }}
              disabled={currentPage === pageCount}
            >
              <ArrowLeftIcon className={`h-4 w-4 rotate-180${currentPage === pageCount ? ' stroke-gray-700' : ''}`} />
            </PaginateCell>
            {showPopoverPagination && (
              <Popover
                inputPage={inputPage}
                setInputPage={setInputPage}
                setCurrentPage={setCurrentPage}
                showPopover={showPopover}
                setShowPopover={setShowPopover}
                pageCount={pageCount}
                onClick={() => {
                  const newPage = Number(inputPage)
                  if (newPage && newPage !== currentPage) {
                    if (enabledRedirectOnClickPagination) {
                      handleRedirectPage(Number(newPage))
                    } else {
                      setCurrentPage(newPage)
                    }
                  }
                  setShowPopover(false)
                  setInputPage('')
                }}
              />
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

export default Table
