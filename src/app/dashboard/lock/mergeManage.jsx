/**
 * @i18n
 * Merge {{symbol}}
 * Select {{symbol}} to merge with
 * {{symbol}} #{{id}} Balance Will Be:
 * You cannot merge a permanently locked {{symbol}} into a date locked {{symbol}}
 */

'use client'

import BigNumber from 'bignumber.js'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PrimaryButton } from '@/components/buttons/Button'
import VeNFTDropdown from '@/components/dropdown/VeNFTDropdown'
import Input from '@/components/input'
import { ModalBody, ModalFooter } from '@/components/modal'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { warnToast } from '@/lib/notify'
import { formatAmount } from '@/lib/utils'
import useUserVeNFTs, { useMergeVeNFT } from '@/state/veNFT/hooks'
import { AlertTriangleIcon, InfoCircleWhite } from '@/svgs'

export default function MergeManage({ selected }) {
  const [mergeTo, setMergeTo] = useState(null)
  const { data: veNfts } = useUserVeNFTs()
  const { currentProject } = useProject()
  const { t } = useTranslation()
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

  const isNotAllowed = useMemo(() => {
    if (!mergeTo) return false
    return selected.isPermanent && !mergeTo.isPermanent
  }, [selected, mergeTo])

  const votingPower = useMemo(() => {
    if (mergeTo) {
      const end = Math.max(selected.lockEnd, mergeTo.lockEnd)
      const current = new Date().getTime() / 1000
      return selected.amount
        .plus(mergeTo.amount)
        .times(end - current)
        .div(86400 * 730)
    }
    return new BigNumber(0)
  }, [selected, mergeTo])

  return (
    <>
      <ModalBody>
        <div className='flex flex-col gap-4'>
          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <TextHeading>{currentProject.veNft.symbol} ID</TextHeading>
              <Paragraph className='text-neutral-300'>
                {currentProject.veNft.symbol} {t('Balance')}: {formatAmount(selected.voting_amount)}
              </Paragraph>
            </div>
            <Input type='text' val={`${veNFTsymbol} #${selected.id}`} readOnly />
          </div>
          <div className='flex items-center justify-center'>
            <div className='flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-600 bg-neutral-800'>
              <span>↓</span>
            </div>
          </div>
          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <TextHeading>{t('Merge To')}</TextHeading>
              <Paragraph className='text-neutral-300'>
                {currentProject.veNft.symbol} {t('Balance')}: {mergeTo ? formatAmount(mergeTo.voting_amount) : '-'}
              </Paragraph>
            </div>
            <VeNFTDropdown
              className='w-full'
              data={filtered}
              selected={mergeTo ? `${veNFTsymbol} #${mergeTo.id}` : ''}
              setSelected={setMergeTo}
              placeHolder={t('Select')}
              isLocale={false}
              searchable
            />
          </div>
          {mergeTo && (
            <>
              <div className='flex flex-col gap-2 rounded-lg bg-neutral-800 p-4'>
                <div className='flex items-center justify-between'>
                  <Paragraph>
                    {t('{{symbol}} #{{id}} Balance Will Be:', {
                      symbol: currentProject.veNft.symbol,
                      id: mergeTo.id,
                    })}
                  </Paragraph>
                  <TextHeading>{formatAmount(selected.voting_amount.plus(mergeTo.voting_amount))}</TextHeading>
                </div>
                <div className='flex justify-end'>
                  <span className='text-sm text-neutral-400'>
                    (+{formatAmount(votingPower.minus(mergeTo.voting_amount))} {t('Voting Power')})
                  </span>
                </div>
              </div>
              {isNotAllowed && (
                <div className='flex items-center gap-2 rounded-lg bg-error-900/20 p-4'>
                  <AlertTriangleIcon className='h-5 w-5 min-w-5 text-error-600' />
                  <Paragraph className='text-error-600'>
                    {t('You cannot merge a permanently locked {{symbol}} into a date locked {{symbol}}', {
                      symbol: currentProject.veNft.symbol,
                    })}
                  </Paragraph>
                </div>
              )}
            </>
          )}
          <div className='flex items-center gap-2 rounded-lg bg-neutral-800 p-4'>
            <InfoCircleWhite className='h-5 w-5 min-w-5' />
            <Paragraph className='text-neutral-300'>{t('Merge Split Warning')}</Paragraph>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <PrimaryButton
          className='w-full'
          disabled={isPending || isNotAllowed}
          onClick={() => {
            if (!mergeTo) {
              warnToast('Select veNFT')
              return
            }
            merge(
              { fromVeNFT: selected, toVeNFT: mergeTo },
              {
                onSuccess: () => {
                  setMergeTo(null)
                },
              },
            )
          }}
        >
          {isPending ? t('Merging...') : isNotAllowed ? t('NOT ALLOWED') : t('Merge')}
        </PrimaryButton>
      </ModalFooter>
    </>
  )
}
