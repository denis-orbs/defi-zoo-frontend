'use client'

import { PrivyClientConfig, PrivyProvider } from '@privy-io/react-auth'
import { WagmiProvider } from '@privy-io/wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactNode, useEffect, useState } from 'react'

import { getSupportedChainById, SupportedChainIds } from '@/config/chains'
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

  // Get chain from environment variable
  const defaultChainId = Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID || 59144)

  const privyConfig: PrivyClientConfig = {
    embeddedWallets: {
      createOnLogin: 'users-without-wallets',
      requireUserPasswordOnCreate: false,
      showWalletUIs: true,
    },
    loginMethods: ['email'] as const,
    appearance: {
      showWalletLoginFirst: false,
      theme: 'dark',
    },
    defaultChain: getSupportedChainById(defaultChainId as SupportedChainIds),
  }

  return (
    <PrivyProvider appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID || ''} config={privyConfig}>
      <QueryClientProvider client={queryClient}>
        <WagmiProvider config={wagmiConfig} initialState={initialState}>
          {children}
        </WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  )
}
