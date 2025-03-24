import { linea } from 'viem/chains'
import { CreateConnectorFn } from 'wagmi'
import { coinbaseWallet, injected, walletConnect } from 'wagmi/connectors'

import { projectContent } from '@/config'

// Environmental variables for wallet connect
const WALLET_CONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_PROJECT_ID || ''

// Define interface for wallet connectors with metadata
export interface WalletConnector {
  id: string
  name: string
  icon: string
  description?: string
  connector: CreateConnectorFn
}

// Coinbase Wallet connector
const coinbaseWalletConnector = coinbaseWallet({
  appName: projectContent[process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID ?? linea.id].title,
})

// Generic injected connector (handles most browser wallets)
const injectedConnector = injected()

// WalletConnect connector
const walletConnectConnector = walletConnect({
  projectId: WALLET_CONNECT_PROJECT_ID,
})

// Export all connectors as an array with metadata
export const connectors: WalletConnector[] = [
  {
    id: 'metaMask',
    name: 'MetaMask',
    icon: '/images/wallets/metamask.svg',
    description: 'Popular',
    connector: injectedConnector,
  },
  {
    id: 'rabby',
    name: 'Rabby',
    icon: '/images/wallets/rabby.svg',
    description: 'Popular',
    connector: injectedConnector,
  },
  {
    id: 'coinbaseWallet',
    name: 'Coinbase Wallet',
    icon: '/images/wallets/coinbase.svg',
    description: 'Connect with Coinbase',
    connector: coinbaseWalletConnector,
  },
  {
    id: 'walletConnect',
    name: 'WalletConnect',
    icon: '/images/wallets/walletconnect.svg',
    description: 'Connect with other wallets',
    connector: walletConnectConnector,
  },
  {
    id: 'injected',
    name: 'Browser Wallet',
    icon: '/images/wallets/browser.svg',
    description: 'Connect with browser wallet',
    connector: injectedConnector,
  },
]

// Export the raw connectors for wagmi config
export const wagmiConnectors = connectors.map(c => c.connector)

// Export default connectors for wagmi config
export default wagmiConnectors
