/**
 * @i18n
 * Transfer {{symbol}} to Address
 */

'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isAddress } from 'viem'

import { PrimaryButton } from '@/components/buttons/Button'
import Input from '@/components/input'
import { ModalBody, ModalFooter } from '@/components/modal'
import { TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { warnToast } from '@/lib/notify'
import { useTransferVeNFT } from '@/state/veNFT/hooks'
import { CheckCircleIcon } from '@/svgs'

export default function TransferManage({ selected, setPopup }) {
  const [address, setAddress] = useState('')
  const { mutate: transfer, isPending } = useTransferVeNFT()
  const { t } = useTranslation()
  const { currentProject } = useProject()

  const errorMsg = useMemo(() => {
    if (!address || !isAddress(address)) {
      return t('Invalid Address')
    }
    return null
  }, [address, t])

  return (
    <>
      <ModalBody>
        <div className='flex flex-col gap-2'>
          <TextHeading>{t('Transfer {{symbol}} to Address', { symbol: currentProject.veNft.symbol })}</TextHeading>
          <Input
            val={address}
            type='text'
            onChange={e => {
              setAddress(e.target.value)
            }}
            placeholder={t('Address')}
            TrailingIcon={isAddress(address) ? <CheckCircleIcon /> : null}
          />
        </div>
      </ModalBody>
      <ModalFooter className='flex flex-col-reverse gap-4 lg:flex-row'>
        <PrimaryButton
          className='w-full'
          disabled={isPending}
          onClick={() => {
            if (errorMsg) {
              warnToast(errorMsg)
              return
            }
            transfer(
              { fromVeNFT: selected, to: address },
              {
                onSuccess: () => {
                  setAddress('')
                  setPopup(false)
                },
              },
            )
          }}
        >
          {isPending ? t('Transferring...') : t('Transfer')}
        </PrimaryButton>
      </ModalFooter>
    </>
  )
}
