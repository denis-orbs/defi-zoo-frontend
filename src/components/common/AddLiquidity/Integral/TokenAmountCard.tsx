import BigNumber from 'bignumber.js'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import Highlight from '@/components/highlight'
import IconGroup from '@/components/icongroup'
import CircleImage from '@/components/image/CircleImage'
import Tabs from '@/components/tabs'
import { Paragraph, TextSubHeading } from '@/components/typography'
import { NATIVE_CURRENCY, WRAPPED_NATIVE } from '@/config/tokens'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { useCurrencyLogo, useCurrencyPrice } from '@/hooks/fusion/useCurrencyLogo'
import { maxAmountSpend } from '@/lib/fusion'
import { Currency, NATIVE_WRAPPED } from '@/lib/sdk'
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
  const chainId = useChainId()
  const nativeCurrency = useCurrency(NATIVE_CURRENCY[chainId]?.symbol)
  const nativeCurrencyBalance = useCurrencyBalance(nativeCurrency)
  const wrappedNativeBalance = useCurrencyBalance(NATIVE_WRAPPED[chainId])
  const balance = useCurrencyBalance(currency)
  const logoURI = useCurrencyLogo(currency)
  const price = useCurrencyPrice(currency)
  const { t } = useTranslation()

  const isDouble = useMemo(
    () => chainId && currency?.wrapped?.address?.toLowerCase() === NATIVE_WRAPPED[chainId]?.address?.toLowerCase(),
    [currency, chainId],
  )
  const totalBalance = useMemo(() => {
    if (!balance) return 'Loading'

    if (isDouble) {
      return (
        (wrappedNativeBalance ? Number(wrappedNativeBalance.toExact()) : 0) +
        (nativeCurrencyBalance ? Number(nativeCurrencyBalance.toExact()) : 0)
      ).toFixed(5)
    }
    return balance?.toSignificant()
  }, [balance, isDouble, wrappedNativeBalance, nativeCurrencyBalance])

  const maxAmount = useMemo(() => {
    if (!balance) return undefined
    return maxAmountSpend(balance)
  }, [balance])

  const maxAvailable = useMemo(() => {
    if (!isDouble) {
      return maxAmount ? new BigNumber(maxAmount.toExact()) : undefined
    }
    const wrapped = wrappedNativeBalance ? Number(wrappedNativeBalance.toExact()) : 0
    const native = nativeCurrencyBalance ? Number(nativeCurrencyBalance.toExact()) : 0
    const safeNative = balance && maxAmountSpend(balance) ? Number(maxAmountSpend(balance).toExact()) : native

    return new BigNumber(wrapped + safeNative)
  }, [isDouble, maxAmount, balance, wrappedNativeBalance, nativeCurrencyBalance])
  const decimals = currency?.decimals ?? 18

  const percents = useMemo(
    () => [
      {
        label: '10%',
        onClickHandler: () => handleInput(maxAvailable?.times(0.1).toFixed(decimals, BigNumber.ROUND_DOWN) ?? ''),
      },
      {
        label: '25%',
        onClickHandler: () => handleInput(maxAvailable?.times(0.25).toFixed(decimals, BigNumber.ROUND_DOWN) ?? ''),
      },
      {
        label: '50%',
        onClickHandler: () => handleInput(maxAvailable?.times(0.5).toFixed(decimals, BigNumber.ROUND_DOWN) ?? ''),
      },
      {
        label: 'Max',
        onClickHandler: () => handleInput(maxAvailable?.toFixed(decimals, BigNumber.ROUND_DOWN) ?? ''),
      },
    ],
    [maxAvailable, handleInput, decimals],
  )

  const tokenLabel = useMemo(() => {
    if (isDouble) {
      return `${NATIVE_CURRENCY[chainId]?.symbol} + ${WRAPPED_NATIVE[chainId]?.symbol}`
    }
    if (currency && 'symbol' in currency) {
      return currency.symbol ?? ''
    }
    return ''
  }, [isDouble, chainId, currency])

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
                {isDouble ? (
                  <IconGroup
                    className='-space-x-2'
                    classNames={{
                      image: 'outline-2 w-6 h-6',
                    }}
                    logo1={NATIVE_CURRENCY[chainId]?.logoURI ?? ''}
                    logo2={WRAPPED_NATIVE[chainId]?.logoURI ?? ''}
                  />
                ) : (
                  logoURI && <CircleImage alt='' className='h-6 w-6' src={logoURI} />
                )}
                <span className='text-nowrap'>{tokenLabel}</span>
              </div>
            </div>
            <div className='flex items-center justify-between gap-2'>
              <TextSubHeading>${formatAmount(Number(value ?? 0) * (price ?? 0))}</TextSubHeading>
              <TextSubHeading>
                {t('Balance')}: {totalBalance ?? '0'}
              </TextSubHeading>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
