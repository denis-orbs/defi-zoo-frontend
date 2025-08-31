import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import Highlight from '@/components/highlight'
import CircleImage from '@/components/image/CircleImage'
import Tabs from '@/components/tabs'
import { Paragraph, TextSubHeading } from '@/components/typography'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { useCurrencyLogo, useCurrencyPrice } from '@/hooks/fusion/useCurrencyLogo'
import { maxAmountSpend } from '@/lib/fusion'
import { Currency } from '@/lib/sdk'
import { cn, formatAmount } from '@/lib/utils'
import { LockIcon } from '@/svgs'

export function TokenAmountCard({
  currency,
  value,
  handleInput,
  locked = false,
  title,
}: {
  currency: Currency
  value: string
  handleInput: (valueInput: string) => void
  locked: boolean
  title: string
}) {
  const balance = useCurrencyBalance(currency)
  const logoURI = useCurrencyLogo(currency)
  const price = useCurrencyPrice(currency)
  const { t } = useTranslation()

  const maxAmount = useMemo(() => (balance ? maxAmountSpend(balance) : undefined), [balance])

  const balanceString = useMemo(() => {
    if (!balance) return 'Loading'
    return balance?.toSignificant()
  }, [balance])

  const percents = useMemo(
    () => [
      {
        label: '10%',
        onClickHandler: () => handleInput(maxAmount?.divide('100')?.multiply(10)?.toExact() ?? ''),
      },
      {
        label: '25%',
        onClickHandler: () => handleInput(maxAmount?.divide('100')?.multiply(25)?.toExact() ?? ''),
      },
      {
        label: '50%',
        onClickHandler: () => handleInput(maxAmount?.divide('100')?.multiply(50)?.toExact() ?? ''),
      },
      {
        label: 'Max',
        onClickHandler: () => handleInput(maxAmount?.divide('100')?.multiply(100)?.toExact() ?? ''),
      },
    ],
    [maxAmount, handleInput],
  )

  return (
    <div className='w-full'>
      {locked ? (
        <div className='flex flex-col items-center gap-3 self-stretch rounded-xl border border-neutral-700 p-4'>
          <Highlight className='flex'>
            <LockIcon className='h-4 w-4' />
          </Highlight>
          <Paragraph>{t('The market price is outside')}</Paragraph>
          <Paragraph>{t('Single-asset deposit only')}</Paragraph>
        </div>
      ) : (
        <div className='flex flex-col gap-2'>
          <div className='flex items-center justify-between'>
            <p className='font-medium text-white'>{t(title ?? '')}</p>
            <Tabs data={percents} className='flex' itemClassName='flex' />
          </div>
          <div className='flex flex-col gap-3 self-stretch rounded-xl border border-neutral-700 p-4'>
            <div className='flex items-center justify-between gap-2'>
              <input
                type='number'
                className='w-full border-0 bg-transparent p-0 text-xl text-neutral-50 placeholder-neutral-400'
                placeholder='0.0'
                value={value ?? ''}
                disabled={locked}
                onChange={e => {
                  handleInput?.(Number(e.target.value) < 0 ? '' : e.target.value)
                }}
                min={0}
                lang='en'
              />
              <div
                className={cn(
                  'inline-flex items-center justify-center gap-2',
                  'rounded-full bg-neutral-600 text-sm text-neutral-200',
                  'py-1.5 pl-1.5 pr-2',
                )}
              >
                {logoURI && <CircleImage alt='' className='h-6 w-6' src={logoURI} />}
                <span className='text-nowrap'>{currency && 'symbol' in currency ? currency.symbol : ''}</span>
              </div>
            </div>
            <div className='flex items-center justify-between gap-2'>
              <TextSubHeading>${formatAmount(Number(value ?? 0) * (price ?? 0))}</TextSubHeading>
              <TextSubHeading>
                {t('Balance')}: {balanceString ?? '0'}
              </TextSubHeading>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
