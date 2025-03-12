'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React from 'react'

import { cn } from '@/lib/utils'
import { ArrowLeftIcon } from '@/svgs'

interface PaginateCellProps {
  children: React.ReactNode
  className?: string
  active?: boolean
  href?: string
  disabled?: boolean
  onClick?: () => void
}

function PaginateCell({ children, className, active, href, disabled, onClick }: PaginateCellProps) {
  const content = (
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

  if (disabled || (!href && !onClick)) {
    return content
  }

  if (onClick) {
    return content
  }

  return <Link href={href}>{content}</Link>
}

interface TablePaginationProps {
  currentPage: number
  pageCount: number
  currentSort: {
    value: string
    isDesc: boolean
  }
  baseUrl?: string
  clientSide?: boolean
  onPageChange?: (page: number) => void
}

export default function TablePagination({
  currentPage,
  pageCount,
  currentSort,
  baseUrl = '',
  clientSide = false,
  onPageChange,
}: TablePaginationProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Helper to create pagination URLs
  const createPageUrl = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', page.toString())

    // Preserve sort parameters
    if (currentSort.value) {
      params.set('sort', currentSort.value)
      params.set('isDesc', currentSort.isDesc.toString())
    }

    return `${baseUrl || pathname}?${params.toString()}`
  }

  // Handle page change for client-side pagination
  const handlePageChange = (page: number) => {
    if (clientSide && onPageChange) {
      onPageChange(page)
    }
  }

  return (
    <div className='flex justify-center sm:justify-end'>
      <ul className='relative flex w-fit items-center justify-center gap-2 px-2 py-3 md:px-5 lg:justify-end'>
        <PaginateCell
          href={!clientSide && currentPage > 1 ? createPageUrl(currentPage - 1) : undefined}
          onClick={clientSide && currentPage > 1 ? () => handlePageChange(currentPage - 1) : undefined}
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
              href={!clientSide ? createPageUrl(i + 1) : undefined}
              onClick={clientSide ? () => handlePageChange(i + 1) : undefined}
            >
              {i + 1}
            </PaginateCell>
          ))
        ) : (
          // Show pagination with ellipsis for many pages
          <>
            <PaginateCell
              active={currentPage === 1}
              href={!clientSide ? createPageUrl(1) : undefined}
              onClick={clientSide ? () => handlePageChange(1) : undefined}
            >
              1
            </PaginateCell>

            <PaginateCell
              active={currentPage === 2}
              href={!clientSide ? createPageUrl(2) : undefined}
              onClick={clientSide ? () => handlePageChange(2) : undefined}
            >
              2
            </PaginateCell>

            {currentPage > 3 && <PaginateCell className='min-w-3 px-0'>...</PaginateCell>}

            {currentPage > 2 && currentPage < pageCount - 1 && (
              <PaginateCell
                active
                href={!clientSide ? createPageUrl(currentPage) : undefined}
                onClick={clientSide ? () => handlePageChange(currentPage) : undefined}
              >
                {currentPage}
              </PaginateCell>
            )}

            {currentPage < pageCount - 2 && <PaginateCell className='min-w-3 px-0'>...</PaginateCell>}

            <PaginateCell
              active={currentPage === pageCount - 1}
              href={!clientSide ? createPageUrl(pageCount - 1) : undefined}
              onClick={clientSide ? () => handlePageChange(pageCount - 1) : undefined}
            >
              {pageCount - 1}
            </PaginateCell>

            <PaginateCell
              active={currentPage === pageCount}
              href={!clientSide ? createPageUrl(pageCount) : undefined}
              onClick={clientSide ? () => handlePageChange(pageCount) : undefined}
            >
              {pageCount}
            </PaginateCell>
          </>
        )}

        <PaginateCell
          href={!clientSide && currentPage < pageCount ? createPageUrl(currentPage + 1) : undefined}
          onClick={clientSide && currentPage < pageCount ? () => handlePageChange(currentPage + 1) : undefined}
          disabled={currentPage === pageCount}
        >
          <ArrowLeftIcon className={`h-4 w-4 rotate-180${currentPage === pageCount ? ' stroke-gray-700' : ''}`} />
        </PaginateCell>
      </ul>
    </div>
  )
}
