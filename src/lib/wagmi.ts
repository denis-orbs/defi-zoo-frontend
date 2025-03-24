import { createConfig as privyCreateConfig } from '@privy-io/wagmi'
import { linea } from 'viem/chains'
import { cookieStorage, createStorage, fallback, http } from 'wagmi'
import { Chain } from 'wagmi/chains'

import { getOrderedChains, projectContent, serviceUrls } from '@/config'
import { wagmiConnectors } from '@/lib/wallets'

// Get chains and ensure it's a non-empty array
const orderedChains = getOrderedChains()
if (!orderedChains.length) {
  throw new Error('No chains configured')
}

// Ensure we have at least one chain and properly type it
const chains =
  orderedChains.length > 0
    ? ([orderedChains[0], ...orderedChains.slice(1)] as [Chain, ...Chain[]])
    : ([linea] as [Chain, ...Chain[]]) // Fallback to linea if no chains

export function getShuffledRpcUrls(chainId) {
  const urls = serviceUrls[chainId]?.rpcs || []
  return [...urls].sort(() => Math.random() - 0.5)
}

// Create configuration object for wagmi
const wagmiConfigOptions = {
  appName: projectContent[process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID ?? linea.id].title,
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID,
  connectors: wagmiConnectors,
  chains,
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
  transports: Object.fromEntries(
    chains.map(chain => [
      chain.id,
      serviceUrls[chain.id]?.rpcs?.length
        ? fallback([...getShuffledRpcUrls(chain.id).map(url => http(url)), http()])
        : http(),
    ]),
  ),
}

// Create and export the wagmiConfig - this is safe for SSR because getDefaultConfig
// checks for browser environment internally
export const wagmiConfig = privyCreateConfig(wagmiConfigOptions)
