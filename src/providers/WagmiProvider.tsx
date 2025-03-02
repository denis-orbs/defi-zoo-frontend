'use client'

import { HydrationBoundary, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactNode, useEffect, useState } from 'react'
import { WagmiProvider } from 'wagmi'

import { setQueryClient } from '@/lib/queryClientInstance'
import { wagmiConfig } from '@/lib/wagmi'

type Props = {
  children: ReactNode
  initialState?: any
  dehydratedState?: unknown
}

// This must be a client component to properly initialize WagmiProvider
export function WagmiClientProvider({ children, initialState, dehydratedState }: Props) {
  // Create a client-side QueryClient that persists across the session
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
          },
        },
      }),
  )

  useEffect(() => {
    setQueryClient(queryClient)
  }, [queryClient])

  return (
    <WagmiProvider config={wagmiConfig} initialState={initialState}>
      <QueryClientProvider client={queryClient}>
        <HydrationBoundary state={dehydratedState}>{children}</HydrationBoundary>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
