'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isAddress } from 'viem'
import { useAccount } from 'wagmi'

import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import Input from '@/components/input'
import { ModalBody, ModalFooter } from '@/components/modal'
import { Paragraph, TextHeading } from '@/components/typography'
import { useDelegate } from '@/state/veNFT/hooks'

export default function DelegateManage({ selected, setPopup }) {
  const [address, setAddress] = useState('')
  const [addressError, setAddressError] = useState('')
  const { address: userAddress } = useAccount()
  const { mutateAsync: onDelegate, isPending } = useDelegate()
  const { t } = useTranslation()

  const isDelegated = selected?.delegatee && selected.delegatee.toLowerCase() !== userAddress.toLowerCase()
  const delegateeAddress = selected?.delegatee || userAddress

  const handleDelegate = async () => {
    if (!address) {
      setAddressError(t('Please enter an address'))
      return
    }

    if (!isAddress(address)) {
      setAddressError(t('Invalid address'))
      return
    }

    if (address.toLowerCase() === delegateeAddress.toLowerCase()) {
      setAddressError(t('Already delegated to this address'))
      return
    }

    try {
      await onDelegate({
        id: selected.id,
        to: address,
        manager: '',
      })
      setPopup(false)
    } catch (error) {
      console.error('Delegation error:', error)
    }
  }

  const handleUndelegate = async () => {
    try {
      await onDelegate({
        id: selected.id,
        to: userAddress,
        manager: '',
      })
      setPopup(false)
    } catch (error) {
      console.error('Undelegation error:', error)
    }
  }

  return (
    <>
      <ModalBody>
        <div className='flex flex-col gap-6'>
          <div className='flex flex-col gap-4'>
            {isDelegated && (
              <div className='rounded-xl border border-neutral-700 bg-neutral-800/50 p-4'>
                <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
                  <TextHeading className='text-sm'>{t('Current Delegatee')}</TextHeading>
                  <div className='flex items-center gap-2'>
                    <Paragraph className='text-neutral-400'>
                      {`${delegateeAddress.slice(0, 6)}...${delegateeAddress.slice(-4)}`}
                    </Paragraph>
                    <button
                      onClick={() => navigator.clipboard.writeText(delegateeAddress)}
                      type='button'
                      className='rounded-md bg-neutral-800/50 px-2 py-0.5 text-xs font-medium text-neutral-400 transition-all hover:bg-neutral-700/50 hover:text-neutral-200 active:scale-95'
                    >
                      {t('Copy')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className='flex flex-col gap-2'>
              <TextHeading className='text-sm'>{t('New Delegatee')}</TextHeading>
              <Input
                val={address}
                type='text'
                onChange={e => {
                  setAddress(e.target.value)
                  setAddressError('')
                }}
                placeholder='0x...'
                disabled={isPending}
                error={addressError}
              />
            </div>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <div className='flex w-full flex-col gap-2 lg:flex-row'>
          {isDelegated && (
            <TertiaryButton className='w-full' onClick={handleUndelegate} disabled={isPending} isLoading={isPending}>
              {t('Undelegate')}
            </TertiaryButton>
          )}
          <PrimaryButton
            className='w-full'
            onClick={handleDelegate}
            disabled={isPending || !address || address.toLowerCase() === delegateeAddress.toLowerCase()}
            isLoading={isPending}
          >
            {t('Delegate')}
          </PrimaryButton>
        </div>
      </ModalFooter>
    </>
  )
}
