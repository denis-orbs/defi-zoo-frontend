import { linea } from 'viem/chains'
import { CreateConnectorFn } from 'wagmi'
import { coinbaseWallet, injected, metaMask, safe, walletConnect } from 'wagmi/connectors'

import { projectContent } from '@/config'

// Environmental variables for wallet connect
const WALLET_CONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_PROJECT_ID || ''

// Define interface for wallet connectors with metadata
export interface WalletConnector {
  id: string
  name: string
  icon: string
  connector: CreateConnectorFn
}

// Coinbase Wallet connector
const coinbaseWalletConnector = coinbaseWallet({
  appName: projectContent[process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID ?? linea.id].title,
})

// Generic injected connector (handles most browser wallets)
const injectedConnector = injected()

// MetaMask specific connector
const metaMaskConnector = metaMask()

// WalletConnect connector
const walletConnectConnector = walletConnect({
  projectId: WALLET_CONNECT_PROJECT_ID,
})

// Safe (Gnosis Safe) connector
const safeConnector = safe()

// Export all connectors as an array with metadata
export const connectors: WalletConnector[] = [
  {
    id: 'metaMask',
    name: 'MetaMask',
    icon: '/images/wallets/metamask.svg',
    connector: metaMaskConnector,
  },
  {
    id: 'walletConnect',
    name: 'WalletConnect',
    icon: '/images/wallets/walletconnect.svg',
    connector: walletConnectConnector,
  },
  {
    id: 'injected',
    name: 'Browser Wallet',
    icon: '/images/wallets/browser.svg',
    connector: injectedConnector,
  },
  {
    id: 'coinbaseWallet',
    name: 'Coinbase Wallet',
    icon: '/images/wallets/coinbase.svg',
    connector: coinbaseWalletConnector,
  },
  {
    id: 'safe',
    name: 'Safe',
    icon: '/images/wallets/safe.svg',
    connector: safeConnector,
  },
]

// Export the raw connectors for wagmi config
export const wagmiConnectors = connectors.map(c => c.connector)

// Export default connectors for wagmi config
export default wagmiConnectors
