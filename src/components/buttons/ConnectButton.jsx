'use client'

import { useAccountModal, useChainModal, useConnectModal } from '@rainbow-me/rainbowkit'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

import { ThenaAuthToken } from '@/constant'
import { useSignWallet } from '@/hooks/useSignWallet'
import useWallet from '@/hooks/useWallet'
import { getFromLocalStorage } from '@/lib/helper'
import { formatAddress } from '@/lib/utils'

import { EmphasisButton, PrimaryButton, SecondaryButton } from './Button'

export default function ConnectButton({ className }) {
  const { openConnectModal } = useConnectModal()
  const { openAccountModal } = useAccountModal()
  const { openChainModal } = useChainModal()
  const { account, isWrong, active } = useWallet()
  const t = useTranslations()

  const { deleteToken } = useSignWallet()

  useEffect(() => {
    if (!active && !account && getFromLocalStorage(ThenaAuthToken)) {
      deleteToken()
    }
  }, [active, account, deleteToken])

  if (isWrong) {
    return (
      <SecondaryButton className={className} onClick={() => openChainModal()}>
        {t('Wrong Network')}
      </SecondaryButton>
    )
  }

  if (account) {
    return (
      <EmphasisButton
        className={className}
        onClick={() => {
          openAccountModal()
        }}
      >
        {formatAddress(account)}
      </EmphasisButton>
    )
  }

  return (
    <PrimaryButton className={className} onClick={() => openConnectModal()}>
      {t('Connect Wallet')}
    </PrimaryButton>
  )
}
