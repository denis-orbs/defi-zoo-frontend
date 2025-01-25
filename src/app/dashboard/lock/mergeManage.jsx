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
  const [veTHE, setVeTHE] = useState(null)
  const { data: veNfts } = useUserVeNFTs()
  const { currentProject } = useProject()
  const t = useTranslations()
  const { mutate: merge, isPending } = useMergeVeNFT()

  const filtered = useMemo(
    () =>
      veNfts
        .filter(item => item.id !== selected.id && item.voting_amount.gt(0))
        .map(item => ({
          ...item,
          label: `${currentProject.veNft.symbol} #${item.id}`,
        })),
    [veNfts, currentProject.veNft.symbol, selected],
  )

  const votingPower = useMemo(() => {
    if (veTHE) {
      const end = Math.max(selected.lockEnd, veTHE.lockEnd)
      const current = new Date().getTime() / 1000
      return selected.amount
        .plus(veTHE.amount)
        .times(end - current)
        .div(86400 * 730)
    }
    return new BigNumber(0)
  }, [selected, veTHE])

  return (
    <>
      <ModalBody>
        <div className='flex flex-col gap-5'>
          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <TextHeading>{t('Merge From')}</TextHeading>
              <Paragraph>
                veTHE {t('Balance')}: {veTHE ? formatAmount(veTHE.voting_amount) : '-'}
              </Paragraph>
            </div>
            <Dropdown
              className='w-full'
              data={filtered}
              selected={veTHE ? `veTHE #${veTHE.id}` : ''}
              setSelected={setVeTHE}
              placeHolder='Make a selection'
              isLocale={false}
            />
          </div>
          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <TextHeading>veTHE ID</TextHeading>
              <Paragraph>
                veTHE {t('Balance')}: {formatAmount(selected.voting_amount)}
              </Paragraph>
            </div>
            <Input type='text' val={`veTHE #${selected.id}`} readOnly />
          </div>
          {veTHE && (
            <div className='my-3 flex items-center justify-between'>
              <Paragraph>{t('veTHE #[Number] Balance Will Be:', { id: selected.id })}</Paragraph>
              <div>
                <TextHeading>{formatAmount(selected?.amount.plus(veTHE?.amount))}&nbsp;</TextHeading>
                <span className='text-dimGray font-light lg:text-sm'>
                  (+{formatAmount(votingPower.minus(veTHE.voting_amount))} voting power)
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
            if (!veTHE) {
              warnToast('Select veTHE')
              return
            }
            merge(
              { fromVeNFT: veTHE, toVeNFT: selected },
              {
                onSuccess: () => {
                  setVeTHE(null)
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
