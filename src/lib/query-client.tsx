import { QueryClient } from '@tanstack/react-query'
import { cache } from 'react'

// This ensures a stable reference during RSC (React Server Components) rendering
export const getNewQueryClient = cache(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          // Configure default staleTime to avoid immediate refetching
          staleTime: 60 * 1000, // 1 minute
          // Caching time for garbage collection
          gcTime: 5 * 60 * 1000, // 5 minutes
          refetchOnWindowFocus: false,
        },
      },
    }),
)
