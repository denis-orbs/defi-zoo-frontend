import { PrivyClientConfig } from '@privy-io/react-auth'

import { getSupportedChainById, SupportedChainIds } from '@/config/chains'

// Get chain from environment variable
export const getDefaultChainId = (): number => Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID || 59144)

export const getPrivyConfig = (): PrivyClientConfig => {
  const defaultChainId = getDefaultChainId()

  return {
    embeddedWallets: {
      createOnLogin: 'users-without-wallets',
      requireUserPasswordOnCreate: false,
      showWalletUIs: true,
    },
    loginMethods: ['email'],
    appearance: {
      showWalletLoginFirst: false,
      theme: 'dark',
    },
    defaultChain: getSupportedChainById(defaultChainId as SupportedChainIds),
  }
}
