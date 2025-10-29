import BigNumber from 'bignumber.js'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import { NATIVE_CURRENCY, WRAPPED_NATIVE } from '@/config/tokens'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { maxAmountSpend } from '@/lib/fusion'
import { NATIVE_WRAPPED } from '@/lib/sdk'
import { cn, formatAmount } from '@/lib/utils'
import { useUserBalances } from '@/state/assets'

import AssetDropdown from '../dropdown/AssetDropdown'
import IconGroup from '../icongroup'
import CircleImage from '../image/CircleImage'
import Skeleton from '../skeleton'
import Tabs from '../tabs'
import { TextSubHeading } from '../typography'

function BalanceInput({
  asset,
  setAsset,
  maxBalance = null,
  amount,
  onAmountChange,
  title,
  autoFocus = false,
  classNameContainer = '',
  classNameTabs = '',
}) {
  const { data: assets } = useUserBalances()
  const { t } = useTranslation()
  const chainId = useChainId()
  const nativeCurrency = useCurrency(NATIVE_CURRENCY[chainId]?.symbol)
  const nativeCurrencyBalance = useCurrencyBalance(nativeCurrency)
  const maxAmount = maxAmountSpend(nativeCurrencyBalance)

  // Minimal fix: always use live balance from assets if available
  const max = useMemo(() => {
    if (maxBalance) {
      return maxBalance
    }
    return (
      assets?.find(a => a.address?.toLowerCase() === asset?.address?.toLowerCase() && a.chainId === asset?.chainId)
        ?.formattedBalance ||
      asset?.formattedBalance ||
      '0'
    )
  }, [assets, asset, maxBalance])

  const data = useMemo(
    () => assets?.filter(item => item.isNative || item.address === NATIVE_WRAPPED[item.chainId].address.toLowerCase()),
    [assets],
  )

  const decimals = asset?.decimals ?? 18

  const percents = useMemo(
    () => [
      {
        label: '10%',
        onClickHandler: () => {
          if (!max) return
          const val = new BigNumber(max).multipliedBy(0.1)
          onAmountChange(val.decimalPlaces(decimals, BigNumber.ROUND_DOWN).toString())
        },
      },
      {
        label: '25%',
        onClickHandler: () => {
          if (!max) return
          const val = new BigNumber(max).multipliedBy(0.25)
          onAmountChange(val.decimalPlaces(decimals, BigNumber.ROUND_DOWN).toString())
        },
      },
      {
        label: '50%',
        onClickHandler: () => {
          if (!max) return
          const val = new BigNumber(max).multipliedBy(0.5)
          onAmountChange(val.decimalPlaces(decimals, BigNumber.ROUND_DOWN).toString())
        },
      },
      {
        label: 'Max',
        onClickHandler: () => {
          if (!maxAmount) return
          if (maxBalance && nativeCurrencyBalance && maxAmount) {
            const difference = new BigNumber(nativeCurrencyBalance.toExact()).minus(new BigNumber(maxAmount.toExact()))
            const val = new BigNumber(maxBalance).minus(difference)
            onAmountChange(val.decimalPlaces(decimals, BigNumber.ROUND_DOWN).toString())
          } else {
            onAmountChange(max)
          }
        },
      },
    ],
    [max, onAmountChange, maxAmount, maxBalance, nativeCurrencyBalance, decimals],
  )

  return (
    <div className={cn('flex flex-col gap-2', classNameContainer)}>
      <div className='container-title flex items-center justify-between'>
        <p className='font-medium text-white'>{title}</p>
        <Tabs data={percents} className={classNameTabs} />
      </div>
      <div className='container-input focus-border-smart flex flex-col gap-3 self-stretch rounded-xl border border-neutral-700 p-4'>
        <div className='flex items-center justify-between gap-2'>
          <input
            type='number'
            className='w-full border-0 bg-transparent p-0 text-xl text-neutral-50 placeholder-neutral-400'
            placeholder='0.0'
            value={amount}
            onChange={e => {
              onAmountChange(Number(e.target.value) < 0 ? '' : e.target.value)
            }}
            min={0}
            autoFocus={autoFocus}
          />
          {setAsset ? (
            <AssetDropdown selected={asset} setSelected={setAsset} data={data} />
          ) : asset ? (
            <div
              className={cn(
                'simple-token-badge inline-flex items-center justify-center gap-2',
                'rounded-full bg-neutral-600 text-sm text-neutral-200',
                'py-1.5 pl-1.5 pr-2',
              )}
            >
              {maxBalance ? (
                <IconGroup
                  className='-space-x-2'
                  classNames={{
                    image: 'outline-2 w-6 h-6',
                  }}
                  logo1={NATIVE_CURRENCY[chainId].logoURI}
                  logo2={WRAPPED_NATIVE[chainId].logoURI}
                />
              ) : (
                <CircleImage alt='asset' className='h-6 w-6' src={asset.logoURI} />
              )}
              <span className='text-nowrap'>
                {maxBalance ? `${NATIVE_CURRENCY[chainId].symbol} + ${WRAPPED_NATIVE[chainId].symbol}` : asset.symbol}
              </span>
            </div>
          ) : (
            <Skeleton className='h-6 w-10' />
          )}
        </div>
        <div className='flex items-center justify-between gap-2'>
          <TextSubHeading>${formatAmount(amount * (asset?.price || 0))}</TextSubHeading>
          <TextSubHeading>
            {t('Balance')}: {max != null ? String(max) : '0'}
          </TextSubHeading>
        </div>
      </div>
      {/* {errorMsg && (
        <Alert>
          <InfoIcon className='h-4 w-4 stroke-error-600' />
          <p>{errorMsg}</p>
        </Alert>
      )} */}
    </div>
  )
}

export default BalanceInput
