'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'

interface SuperLinkProps {
  href: string
  children: React.ReactNode
  prefetchDelay?: number
  checkNetworkSpeed?: boolean
  className?: string
  activeClassName?: string
  isActive?: boolean
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void
  [key: string]: any
}

/**
 * SuperLink component that enhances Next.js Link with intelligent prefetching
 * based on user interaction (hover, focus, touch) and network conditions.
 */
function SuperLink({
  href,
  children,
  prefetchDelay = 100,
  checkNetworkSpeed = true,
  className,
  activeClassName,
  isActive,
  onClick,
  ...props
}: SuperLinkProps) {
  const router = useRouter()
  const prefetchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hasPrefetched = useRef<boolean>(false)

  // Clear timeout on unmount
  useEffect(
    () => () => {
      if (prefetchTimeoutRef.current) {
        clearTimeout(prefetchTimeoutRef.current)
      }
    },
    [],
  )

  // Handle prefetching with network check and debounce
  const handlePrefetch = useCallback(() => {
    // Skip if already prefetched
    if (hasPrefetched.current) return

    // Clear any existing timeout
    if (prefetchTimeoutRef.current) {
      clearTimeout(prefetchTimeoutRef.current)
    }

    // Set a new timeout for debouncing
    prefetchTimeoutRef.current = setTimeout(() => {
      // Check network conditions if enabled
      if (checkNetworkSpeed && typeof window !== 'undefined') {
        // Use type assertion to handle the connection API
        const connection =
          (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection
        const hasFastConnection =
          !connection ||
          connection.effectiveType === '4g' ||
          connection.effectiveType === '3g' ||
          connection.downlink >= 1.5

        if (!hasFastConnection) {
          console.log('Skipping prefetch due to slow connection')
          return
        }
      }

      // Prefetch the route
      if (href) {
        console.log('Prefetching:', href)
        router.prefetch(href)
        hasPrefetched.current = true
      }
    }, prefetchDelay)
  }, [href, router, prefetchDelay, checkNetworkSpeed])

  // Combine classes
  const combinedClassName = isActive && activeClassName ? `${className || ''} ${activeClassName}`.trim() : className

  return (
    <Link
      href={href}
      className={combinedClassName}
      prefetch={false}
      onClick={e => {
        if (onClick) onClick(e)
      }}
      onMouseEnter={handlePrefetch}
      onTouchStart={handlePrefetch}
      onFocus={handlePrefetch}
      {...props}
    >
      {children}
    </Link>
  )
}

export default SuperLink
