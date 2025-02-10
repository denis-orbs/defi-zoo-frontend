'use client'

import { connectorsForWallets, darkTheme, RainbowKitProvider } from '@rainbow-me/rainbowkit'
import {
  coinbaseWallet,
  injectedWallet,
  metaMaskWallet,
  rabbyWallet,
  safeWallet,
  trustWallet,
  walletConnectWallet,
} from '@rainbow-me/rainbowkit/wallets'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import merge from 'lodash/merge'
import { linea } from 'viem/chains'
import { createConfig, fallback, http, WagmiProvider } from 'wagmi'

import { getOrderedChains, projectContent, serviceUrls } from '@/config'
import { getActiveColors } from '@/config/utils'

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Wallets',
      wallets: [
        rabbyWallet,
        metaMaskWallet,
        walletConnectWallet,
        coinbaseWallet,
        trustWallet,
        safeWallet,
        injectedWallet,
      ],
    },
  ],
  {
    appName: projectContent[process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID ?? linea.id].title,
    projectId: process.env.NEXT_PUBLIC_PROJECT_ID,
  },
)

export function getShuffledRpcUrls(chainId) {
  const urls = serviceUrls[chainId]?.rpcs || []
  return [...urls].sort(() => Math.random() - 0.5)
}

// Update wagmiConfig to use serviceUrls RPCs when available
export const wagmiConfig = createConfig({
  connectors,
  chains: getOrderedChains(),
  transports: Object.fromEntries(
    getOrderedChains().map(chain => [
      chain.id,
      serviceUrls[chain.id]?.rpcs?.length
        ? fallback([...getShuffledRpcUrls(chain.id).map(url => http(url)), http()])
        : http(),
    ]),
  ),
  ssr: true,
})

const currentActiveColors = getActiveColors()

const walletTheme = merge(darkTheme(), {
  colors: {
    modalBackground: currentActiveColors.neutral[900],
    accentColor: currentActiveColors.primary[600],
    menuItemBackground: currentActiveColors.neutral[800],
  },
  radii: {
    modal: '12px',
    menuButton: '4px',
  },
})

export const queryClient = new QueryClient()

export function Web3Provider({ children }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={walletTheme} modalSize='compact'>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
