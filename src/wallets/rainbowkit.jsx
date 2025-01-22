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
import { createConfig, http, WagmiProvider } from 'wagmi'

import { getOrderedChains } from '@/config'
import { getActiveColors } from '@/config/utils'

import { particleAppleWallet, particleGoogleWallet, particleTwitterWallet, particleWallet } from './particleWallet'

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Social login',
      wallets: [particleGoogleWallet, particleAppleWallet, particleTwitterWallet, particleWallet],
    },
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
    // TODO: Make dynamic
    appName: 'Lynex',
    projectId: '3640d0bf5a1aa2386759bbd5019fe083',
  },
)

// Made chains and transports dynamic
export const wagmiConfig = createConfig({
  connectors,
  chains: getOrderedChains(),
  transports: Object.fromEntries(getOrderedChains().map(chain => [chain.id, http()])),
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

export function ParticleProvider({ children }) {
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
