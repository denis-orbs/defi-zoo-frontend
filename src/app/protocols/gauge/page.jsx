'use client'

import { useRouter } from 'next/navigation'
import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { zeroAddress } from 'viem'

import { PoolType } from '@/app/pools/ClientPoolsDataWrapper'
import { Neutral } from '@/components/alert'
import { PrimaryButton, TextButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import IconGroup from '@/components/icongroup'
import { Paragraph, TextHeading } from '@/components/typography'
import { useGaugeAdd } from '@/hooks/useProtocols'
import useWallet from '@/hooks/useWallet'
import { cn } from '@/lib/utils'
import PairModal from '@/modules/PairModal'
import { usePairs } from '@/state/pairs'
import { usePools } from '@/state/pools'
import { ArrowLeftIcon, ChevronDownIcon } from '@/svgs'

export default function GaugePage() {
  const [isOpen, setIsOpen] = useState(false)
  const { push } = useRouter()
  const { account } = useWallet()
  const [selected, setSelected] = useState(null)
  const { onGaugeAdd, pending } = useGaugeAdd()
  const { data: pairs } = usePairs()
  const { data: pools } = usePools()
  const { t } = useTranslation()
  const existConcLiquidity = useMemo(() => pairs?.some(pair => pair?.type === PoolType.CONCENTRATED), [pairs])

  const poolsWithoutGauge = useMemo(() => pools.filter(pair => pair && pair.gauge.address === zeroAddress), [pools])

  return (
    <div className='flex flex-col gap-10'>
      <div className='flex flex-col gap-4'>
        <TextButton className='w-fit' LeadingIcon={ArrowLeftIcon} onClick={() => push('/protocols')}>
          {t('Back')}
        </TextButton>
        <h2>{t('Add Gauge')}</h2>
      </div>
      <div className='grid grid-cols-1 gap-8 lg:grid-cols-2'>
        <div className='flex flex-col gap-4'>
          <div className='flex flex-col gap-2'>
            <TextHeading>{t('Pair')}</TextHeading>
            <div
              className='flex cursor-pointer items-center justify-between rounded-lg bg-neutral-700 px-4 py-3'
              onClick={() => setIsOpen(!isOpen)}
            >
              {selected ? (
                <div className='flex items-center gap-3'>
                  <IconGroup
                    className='-space-x-1'
                    classNames={{ image: 'outline-2 h-5 w-5' }}
                    logo1={
                      selected.token0.logoURI ||
                      'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/question_mark_icon.png'
                    }
                    logo2={
                      selected.token1.logoURI ||
                      'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/question_mark_icon.png'
                    }
                  />
                  <div className='flex items-end gap-2'>
                    <TextHeading>{selected.symbol}</TextHeading>
                    <Paragraph className='text-sm'>
                      {selected.type.toLowerCase() === PoolType.INTEGRAL.toLowerCase() && !existConcLiquidity
                        ? `${PoolType.CONCENTRATED} Pool`
                        : selected.title}
                    </Paragraph>
                  </div>
                </div>
              ) : (
                <p className='text-neutral-400'>{t('Select Pair')}</p>
              )}
              <ChevronDownIcon
                className={cn(
                  'transfrom h-5 w-5 transition-all duration-150 ease-out',
                  isOpen ? 'rotate-180' : 'rotate-0',
                )}
              />
            </div>
          </div>
          {account ? (
            <PrimaryButton
              disabled={pending}
              onClick={() => {
                onGaugeAdd(selected, () => {
                  setSelected(null)
                })
              }}
            >
              {t('Confirm Gauge')}
            </PrimaryButton>
          ) : (
            <ConnectButton />
          )}
        </div>
        <Neutral className='flex flex-col items-start gap-2'>
          <TextHeading className='text-xl'>{t('What are Gauges')}</TextHeading>
          <Paragraph>{t('GaugesDescription')}</Paragraph>
        </Neutral>
      </div>
      <PairModal
        popup={isOpen}
        setPopup={setIsOpen}
        setSelected={setSelected}
        pools={poolsWithoutGauge}
        existConcLiquidity={existConcLiquidity}
      />
    </div>
  )
}
