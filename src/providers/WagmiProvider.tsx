'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactNode, useEffect, useState } from 'react'
import { WagmiProvider } from 'wagmi'

import { setQueryClient } from '@/lib/queryClientInstance'
import { wagmiConfig } from '@/lib/wagmi'

type Props = {
  children: ReactNode
  initialState?: any
}

// This must be a client component to properly initialize WagmiProvider
export function WagmiClientProvider({ children, initialState }: Props) {
  // Create a client-side QueryClient that persists across the session
  const [queryClient] = useState(() => new QueryClient({}))

  useEffect(() => {
    setQueryClient(queryClient)
  }, [queryClient])

  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig} initialState={initialState}>
        {children}
      </WagmiProvider>
    </QueryClientProvider>
  )
}
