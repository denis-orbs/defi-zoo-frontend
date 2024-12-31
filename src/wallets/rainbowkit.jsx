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
import { bsc, linea, zircuit } from 'wagmi/chains'

import { getActiveColors } from '@/config/utils'
import { getRpcUrl } from '@/lib/utils'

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
    appName: 'THENA',
    projectId: 'ef887b5d8b57dc20643189f60792dc3d',
  },
)

export const wagmiConfig = createConfig({
  connectors,
  // chains here
  chains: [bsc, linea, zircuit],
  transports: {
    [bsc.id]: http(getRpcUrl(bsc.id)),
    [linea.id]: http(getRpcUrl(linea.id)),
    [zircuit.id]: http(getRpcUrl(zircuit.id)),
  },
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

const queryClient = new QueryClient()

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
