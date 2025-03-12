'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'

import { SortOption } from '@/components/table/SortOption'
import { cn } from '@/lib/utils'
import { ArrowDownIcon, ArrowLeftIcon, XIcon } from '@/svgs'

import { TertiaryButton } from '../buttons/Button'
import { TextIconButton } from '../buttons/IconButton'
import Input from '../input'
import { TextSubHeading } from '../typography'

// Add this type to help TypeScript understand the structure
interface ReactElementWithChildren extends React.ReactElement {
  props: {
    children?: React.ReactNode
    [key: string]: any
  }
}

// Extract PaginateCell component outside of the main component
function PaginateCell({
  children,
  cellClassName,
  active,
  disabled,
  onClick,
}: {
  children: React.ReactNode
  cellClassName?: string
  active?: boolean
  disabled?: boolean
  onClick?: () => void
}) {
  return (
    <div
      className={cn(
        'flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-sm font-medium',
        active ? 'bg-primary-500 text-white' : 'text-neutral-300 hover:bg-neutral-800',
        disabled && 'cursor-not-allowed opacity-50',
        cellClassName,
      )}
      onClick={!disabled && onClick ? onClick : undefined}
    >
      {children}
    </div>
  )
}

// Extract Popover component outside of the main component
interface PopoverProps {
  inputPage: string
  setInputPage: (value: string) => void
  pageCount: number
  setCurrentPage: (page: number) => void
  setShowPopover: (show: boolean) => void
}

function Popover({ inputPage, setInputPage, pageCount, setCurrentPage, setShowPopover }: PopoverProps) {
  return (
    <div className='absolute bottom-full right-0 z-10 mb-2 w-[280px] rounded-lg bg-neutral-800 p-4 shadow-lg'>
      <div className='mb-4 flex items-center justify-between'>
        <TextSubHeading>Go to page</TextSubHeading>
        <TextIconButton onClick={() => setShowPopover(false)}>
          <XIcon className='h-4 w-4 stroke-neutral-400' />
        </TextIconButton>
      </div>
      <div className='mb-4 flex items-center gap-2'>
        <Input
          val={inputPage}
          onChange={e => setInputPage(e.target.value)}
          placeholder='Page number'
          className='w-full'
        />
        <TertiaryButton
          onClick={() => {
            const page = parseInt(inputPage, 10) // Added radix parameter
            if (!isNaN(page) && page > 0 && page <= pageCount) {
              setCurrentPage(page)
              setShowPopover(false)
            }
          }}
        >
          Go
        </TertiaryButton>
      </div>
      <div className='text-sm text-neutral-400'>{pageCount} pages in total</div>
    </div>
  )
}

interface ClientSortPaginationProps {
  sortOptions: SortOption[]
  initialSort: {
    value: string
    isDesc: boolean
  }
  initialPage: number
  totalItems: number
  pageSize?: number
  onSortChange?: (sort: { value: string; isDesc: boolean }) => void
  onPageChange?: (page: number) => void
  translations?: Record<string, string>
  updateUrl?: boolean
  children: React.ReactNode
  showPopoverPagination?: boolean
  className?: string
}

export default function ClientSortPagination({
  sortOptions,
  initialSort,
  initialPage,
  totalItems,
  pageSize = 10,
  onSortChange,
  onPageChange,
  translations = {},
  updateUrl = false,
  children,
  showPopoverPagination = false,
  className,
}: ClientSortPaginationProps) {
  const [currentSort, setCurrentSort] = useState(initialSort)
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [inputPage, setInputPage] = useState('')
  const [showPopover, setShowPopover] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Helper function to translate strings
  const t = (key: string) => translations[key] || key

  // Update URL when sort or page changes - only if updateUrl is true
  useEffect(() => {
    if (updateUrl) {
      const params = new URLSearchParams(searchParams.toString())
      params.set('page', currentPage.toString())
      params.set('sort', currentSort.value)
      params.set('isDesc', currentSort.isDesc.toString())

      router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }

    // Call callbacks if provided
    onSortChange?.(currentSort)
    onPageChange?.(currentPage)
  }, [currentSort, currentPage, updateUrl, router, pathname, searchParams, onSortChange, onPageChange])

  // Handle sort click
  const handleSortClick = (option: SortOption) => {
    if (option.disabled) return

    if (currentSort.value === option.value) {
      // Toggle direction if same column
      setCurrentSort({
        ...currentSort,
        isDesc: !currentSort.isDesc,
      })
    } else {
      // New column, use its default direction or true
      setCurrentSort({
        value: option.value,
        isDesc: option.isDesc !== undefined ? option.isDesc : true,
      })
    }

    // Reset to first page on sort change
    setCurrentPage(1)
  }

  // Calculate page count
  const pageCount = Math.ceil(totalItems / pageSize)

  // Extract all children into an array for pagination
  const allChildrenArray = useMemo(() => {
    // Helper function to safely extract children
    const extractChildren = () => {
      if (!children) {
        return []
      }

      if (React.isValidElement(children)) {
        const element = children as ReactElementWithChildren

        if (element.props && element.props.children) {
          return React.Children.toArray(element.props.children)
        }
        return [element]
      }

      if (Array.isArray(children)) {
        return children
      }

      return [children]
    }

    return extractChildren()
  }, [children])

  // Apply pagination to the children
  const paginatedChildren = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize

    // Make sure we're actually slicing the array
    if (Array.isArray(allChildrenArray)) {
      return allChildrenArray.slice(start, end)
    }

    return allChildrenArray
  }, [allChildrenArray, currentPage, pageSize])

  // Debug output to check what's happening
  console.log('Total items:', totalItems)
  console.log('Page size:', pageSize)
  console.log('Page count:', pageCount)
  console.log('Current page:', currentPage)
  console.log('All children length:', allChildrenArray.length)
  console.log('Paginated children length:', paginatedChildren.length)

  return (
    <div className={cn('relative flex flex-col gap-3 rounded-xl bg-neutral-900 px-2 py-3 lg:p-4', className)}>
      {/* Sort headers */}
      <div className='hidden w-full min-w-max items-center border-b border-neutral-700 lg:flex'>
        {sortOptions.map((option, idx) => (
          <div
            className={cn(
              'flex items-start gap-1 self-stretch p-3 py-2 lg:items-center lg:gap-3 lg:p-5',
              option.width,
              option.justify,
              !option.disabled && 'cursor-pointer hover:bg-neutral-800',
            )}
            key={`header-${idx}`}
            onClick={() => handleSortClick(option)}
          >
            <div className='text-sm font-medium'>
              {option.label && typeof option.label === 'string' ? t(option.label) : option.label}
            </div>
            {currentSort.value === option.value && !option.disabled && (
              <ArrowDownIcon
                className={cn(
                  'transfrom h-4 w-4 stroke-neutral-400 transition-all duration-150 ease-out',
                  currentSort.isDesc ? 'rotate-0' : 'rotate-180',
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Table content - with pagination applied */}
      <div className='overflow-x-auto'>
        {React.Children.count(children) > 0 && React.isValidElement(children)
          ? React.cloneElement(
              children as React.ReactElement,
              {
                children: paginatedChildren,
              } as any,
            )
          : paginatedChildren}
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className='flex justify-center sm:justify-end'>
          <ul className='relative flex w-fit items-center justify-center gap-2 px-2 py-3 md:px-5 lg:justify-end'>
            <PaginateCell
              onClick={() => currentPage > 1 && setCurrentPage(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
            >
              <ArrowLeftIcon className={`h-4 w-4${currentPage === 1 ? ' stroke-gray-700' : ''}`} />
            </PaginateCell>

            {pageCount < 6 ? (
              // Show all pages if there are fewer than 6
              Array.from({ length: pageCount }, (_, i) => (
                <PaginateCell
                  key={`paginate-${i}`}
                  active={currentPage === i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </PaginateCell>
              ))
            ) : (
              // Show pagination with ellipsis for many pages
              <>
                <PaginateCell active={currentPage === 1} onClick={() => setCurrentPage(1)}>
                  1
                </PaginateCell>

                <PaginateCell active={currentPage === 2} onClick={() => setCurrentPage(2)}>
                  2
                </PaginateCell>

                {currentPage > 3 && (
                  <PaginateCell
                    cellClassName='min-w-3 px-0'
                    onClick={() => (showPopoverPagination ? setShowPopover(true) : undefined)}
                  >
                    ...
                  </PaginateCell>
                )}

                {currentPage > 2 && currentPage < pageCount - 1 && (
                  <PaginateCell active onClick={() => setCurrentPage(currentPage)}>
                    {currentPage}
                  </PaginateCell>
                )}

                {currentPage < pageCount - 2 && (
                  <PaginateCell
                    cellClassName='min-w-3 px-0'
                    onClick={() => {
                      if (showPopoverPagination) {
                        setShowPopover(true)
                      } else {
                        setCurrentPage(currentPage > pageCount - 2 ? currentPage - 1 : currentPage + 1)
                      }
                    }}
                  >
                    ...
                  </PaginateCell>
                )}

                {pageCount > 2 && (
                  <PaginateCell active={currentPage === pageCount - 1} onClick={() => setCurrentPage(pageCount - 1)}>
                    {pageCount - 1}
                  </PaginateCell>
                )}

                {pageCount > 1 && (
                  <PaginateCell active={currentPage === pageCount} onClick={() => setCurrentPage(pageCount)}>
                    {pageCount}
                  </PaginateCell>
                )}
              </>
            )}

            <PaginateCell
              onClick={() => currentPage < pageCount && setCurrentPage(Math.min(currentPage + 1, pageCount))}
              disabled={currentPage === pageCount}
            >
              <ArrowLeftIcon className={`h-4 w-4 rotate-180${currentPage === pageCount ? ' stroke-gray-700' : ''}`} />
            </PaginateCell>

            {showPopoverPagination && showPopover && (
              <Popover
                inputPage={inputPage}
                setInputPage={setInputPage}
                pageCount={pageCount}
                setCurrentPage={setCurrentPage}
                setShowPopover={setShowPopover}
              />
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
