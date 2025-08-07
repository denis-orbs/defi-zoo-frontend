import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import AssetDropdown from '@/components/dropdown/AssetDropdown'
import { getDexScreenerPrice } from '@/lib/helper'
import { cn, formatAmount } from '@/lib/utils'

import TokenBadge from '../badges/TokenBadge'
import Skeleton from '../skeleton'
import { TextSubHeading } from '../typography'
import TokenModal from '../../modules/TokenModal'

function TokenInput({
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
        'flex flex-col gap-3 self-stretch rounded-xl border border-neutral-700 p-4 focus-within:border-primary-500 focus-within:bg-neutral-800',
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
          <Skeleton className='h-[36px] w-[100px]' />
        )}
      </div>
      <div className='flex items-center justify-between gap-2'>
        {showUsdValue ? (
          <>
            <TextSubHeading>${formatAmount(amount * tokenPrice)}</TextSubHeading>
            {showBalance && (
              <TextSubHeading>
                {t('Balance')}:{' '}
                {useFormattedAmount ? formatAmount(asset?.formattedBalance) : formatAmount(asset?.balance)}
              </TextSubHeading>
            )}
          </>
        ) : (
          showBalance && (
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

export default TokenInput
