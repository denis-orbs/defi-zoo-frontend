import { useTranslations } from 'next-intl'
import React, { useState } from 'react'

import AssetDropdown from '@/components/dropdown/AssetDropdown'
import { fetchPrice } from '@/lib/helper'
import { formatAmount } from '@/lib/utils'
import { useAssets } from '@/state/assets/hooks'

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
}) {
  const [tokenPopup, setTokenPopup] = useState(false)
  const { data: assets } = useAssets()
  const assetPrice = asset ? asset.price || fetchPrice(asset.address, assets) : 0
  const t = useTranslations()

  return (
    <div className='flex flex-col gap-3 self-stretch rounded-xl border border-neutral-700 p-4'>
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
            <TextSubHeading>${formatAmount(amount * assetPrice)}</TextSubHeading>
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
