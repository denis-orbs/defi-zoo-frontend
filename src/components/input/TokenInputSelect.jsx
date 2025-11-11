import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import AssetDropdown from '@/components/dropdown/AssetDropdown'
import { getDexScreenerPrice } from '@/lib/helper'
import { cn, formatAmount } from '@/lib/utils'

import TokenBadge from '../badges/TokenBadge'
import { TextSubHeading } from '../typography'
import TokenModal from '../../modules/TokenModal'

function TokenInputSelect({
  asset,
  setAsset,
  otherAsset = null,
  setOtherAsset = () => {},
  amount,
  setAmount,
  showCaret = false,
  autoFocus = false,
  disabled = false,
  disableSelect = false,
  useFormattedAmount = false,
  showBalance = true,
  showUsdValue = true,
  assetsToShow = null,
  className = '',
}) {
  const [tokenPopup, setTokenPopup] = useState(false)
  const [tokenPrice, setTokenPrice] = useState(0)
  const { t } = useTranslation()

  useEffect(() => {
    const fetchTokenPrice = async () => {
      if (asset && !asset.price) {
        try {
          const price = await getDexScreenerPrice(asset.address)
          setTokenPrice(price)
        } catch (error) {
          console.error('Failed to fetch token price:', error)
          setTokenPrice(0)
        }
      } else if (asset?.price) {
        setTokenPrice(asset.price)
      }
    }

    fetchTokenPrice()
  }, [asset])

  return (
    <div
      className={cn(
        'focus-border-smart flex flex-col gap-3 self-stretch rounded-xl border border-neutral-700 p-4',
        className,
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <input
          type='number'
          className='w-full border-0 bg-transparent p-0 text-xl text-neutral-50 placeholder-neutral-400'
          placeholder='0.0'
          value={amount}
          onChange={e => setAmount(e.target.value)}
          min={0}
          autoFocus={autoFocus}
          disabled={disabled}
        />
        {asset ? (
          assetsToShow ? (
            <AssetDropdown
              data={assetsToShow}
              selected={asset}
              showLogos
              setSelected={address => {
                const selectedAsset = assetsToShow.find(a => a.address === address)
                setAsset(selectedAsset)
              }}
              // className='min-w-[120px]'
            />
          ) : (
            <TokenBadge
              asset={asset}
              disabled={disabled && !showCaret}
              onClick={() => !disableSelect && setTokenPopup(true)}
              className={disableSelect ? 'cursor-default' : 'cursor-pointer'}
            />
          )
        ) : (
          <button
            type='button'
            onClick={() => !disableSelect && setTokenPopup(true)}
            disabled={disableSelect}
            className={cn(
              'flex items-center gap-2 rounded-lg border border-neutral-600 bg-neutral-800 px-3 py-2 text-sm text-neutral-300 transition-colors hover:border-neutral-500 hover:bg-neutral-700 hover:text-neutral-200',
              disableSelect &&
                'cursor-not-allowed opacity-50 hover:border-neutral-600 hover:bg-neutral-800 hover:text-neutral-300',
            )}
            style={{
              width: '200px',
            }}
          >
            <span>Select Asset</span>
            <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
            </svg>
          </button>
        )}
      </div>
      <div className='flex items-center justify-between gap-2'>
        {showUsdValue ? (
          <>
            <TextSubHeading>${formatAmount(amount * tokenPrice)}</TextSubHeading>
            {showBalance && asset && (
              <TextSubHeading>
                {t('Balance')}:{' '}
                {useFormattedAmount ? formatAmount(asset?.formattedBalance) : formatAmount(asset?.balance)}
              </TextSubHeading>
            )}
          </>
        ) : (
          showBalance &&
          asset && (
            <TextSubHeading className='ml-auto'>
              {t('Balance')}:{' '}
              {useFormattedAmount ? formatAmount(asset?.formattedBalance) : formatAmount(asset?.balance)}
            </TextSubHeading>
          )
        )}
      </div>
      {!disableSelect && !assetsToShow && (
        <TokenModal
          popup={tokenPopup}
          setPopup={setTokenPopup}
          selectedAsset={asset}
          setSelectedAsset={setAsset}
          otherAsset={otherAsset}
          setOtherAsset={setOtherAsset}
        />
      )}
    </div>
  )
}

export default TokenInputSelect
