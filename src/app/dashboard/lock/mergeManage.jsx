'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useMemo, useState } from 'react'

import { PrimaryButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import Input from '@/components/input'
import { ModalBody, ModalFooter } from '@/components/modal'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { warnToast } from '@/lib/notify'
import { formatAmount } from '@/lib/utils'
import useUserVeNFTs, { useMergeVeNFT } from '@/state/veNFT/hooks'

export default function MergeManage({ selected }) {
  const [veNFT, setVeNFT] = useState(null)
  const { data: veNfts } = useUserVeNFTs()
  const { currentProject } = useProject()
  const t = useTranslations()
  const { mutate: merge, isPending } = useMergeVeNFT()
  const veNFTsymbol = currentProject.veNft.symbol

  const filtered = useMemo(
    () =>
      veNfts
        .filter(item => item.id !== selected.id && item.voting_amount.gt(0))
        .map(item => ({
          ...item,
          label: `${veNFTsymbol} #${item.id}`,
        })),
    [veNfts, veNFTsymbol, selected],
  )

  const votingPower = useMemo(() => {
    if (veNFT) {
      const end = Math.max(selected.lockEnd, veNFT.lockEnd)
      const current = new Date().getTime() / 1000
      return selected.amount
        .plus(veNFT.amount)
        .times(end - current)
        .div(86400 * 730)
    }
    return new BigNumber(0)
  }, [selected, veNFT])

  return (
    <>
      <ModalBody>
        <div className='flex flex-col gap-5'>
          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <TextHeading>{t('Merge From')}</TextHeading>
              <Paragraph>
                {veNFTsymbol} {t('Balance')}: {veNFT ? formatAmount(veNFT.voting_amount) : '-'}
              </Paragraph>
            </div>
            <Dropdown
              className='w-full'
              data={filtered}
              selected={veNFT ? `veNFT #${veNFT.id}` : ''}
              setSelected={setVeNFT}
              placeHolder='Make a selection'
              isLocale={false}
            />
          </div>
          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <TextHeading>{veNFTsymbol} ID</TextHeading>
              <Paragraph>
                {veNFTsymbol} {t('Balance')}: {formatAmount(selected.voting_amount)}
              </Paragraph>
            </div>
            <Input type='text' val={`${veNFTsymbol} #${selected.id}`} readOnly />
          </div>
          {veNFT && (
            <div className='my-3 flex items-center justify-between'>
              <Paragraph>
                {t('{veSymbol} #[Number] Balance Will Be:', {
                  veSymbol: veNFTsymbol,
                  number: selected.id,
                })}
              </Paragraph>
              <div>
                <TextHeading>{formatAmount(selected?.amount.plus(veNFT?.amount))}&nbsp;</TextHeading>
                <span className='text-dimGray font-light lg:text-sm'>
                  (+{formatAmount(votingPower.minus(veNFT.voting_amount))} voting power)
                </span>
              </div>
            </div>
          )}
        </div>
      </ModalBody>
      <ModalFooter className='flex flex-col-reverse gap-4 lg:flex-row'>
        <PrimaryButton
          className='w-full'
          disabled={isPending}
          onClick={() => {
            if (!veNFT) {
              warnToast(`Select ${veNFTsymbol}`)
              return
            }
            merge(
              { fromVeNFT: veNFT, toVeNFT: selected },
              {
                onSuccess: () => {
                  setVeNFT(null)
                },
              },
            )
          }}
        >
          {isPending ? t('Merging...') : t('Merge')}
        </PrimaryButton>
      </ModalFooter>
    </>
  )
}
