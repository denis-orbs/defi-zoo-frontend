import { useTranslations } from 'next-intl'
import React, { useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import CircleImage from '@/components/image/CircleImage'
import SearchInput from '@/components/input/SearchInput'
import Modal from '@/components/modal'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading, TextSubHeading } from '@/components/typography'
import { TRENDING_ASSETS } from '@/config/tokens'
import useWallet from '@/hooks/useWallet'
import { addToken, formatAmount, goScan } from '@/lib/utils'
import { useUserBalances } from '@/state/assets'
import { ExternalIcon, PlusCircleIcon } from '@/svgs'

function TokenModal({
  popup,
  setPopup,
  selectedAsset,
  setSelectedAsset,
  otherAsset,
  setOtherAsset,
  onAssetSelect = () => {},
}) {
  // TODO: Add trending assets

  const [searchText, setSearchText] = useState('')
  const { account } = useWallet()
  const { data: baseAssets = [] } = useUserBalances()
  const chainId = useChainId()
  const t = useTranslations()

  const filteredAssets = useMemo(() => {
    const symbolRegex = /^(WETH|WBTC|USDC|USDT)$|bve/i
    const filtered = searchText
      ? baseAssets.filter(
          asset =>
            (asset.symbol.toLowerCase().includes(searchText.toLowerCase()) ||
              asset.address.toLowerCase().includes(searchText.toLowerCase())) &&
            symbolRegex.test(asset.symbol),
        )
      : baseAssets.filter(asset => symbolRegex.test(asset.symbol))

    return filtered.sort((a, b) => {
      const aValue = Number(a?.formattedBalance || 0) * (a?.price || 0)
      const bValue = Number(b?.formattedBalance || 0) * (b?.price || 0)
      return bValue - aValue // Sort in descending order
    })
  }, [baseAssets, searchText])

  const trendingAssets = useMemo(
    () => baseAssets.filter(asset => TRENDING_ASSETS?.[chainId]?.includes(asset.address.toLocaleLowerCase())),
    [baseAssets, chainId],
  )

  return (
    <Modal
      isOpen={popup}
      closeModal={() => {
        setPopup(false)
      }}
      width={480}
      title='Select Asset'
    >
      <div className='mb-3 inline-flex w-full flex-col gap-4 px-6 py-3'>
        <SearchInput
          className='w-full'
          val={searchText}
          setVal={setSearchText}
          placeholder='Search by Name, Symbol or Address'
          autoFocus
        />
        <Paragraph>{t('Trending Assets')}</Paragraph>
        <div className='flex flex-wrap gap-2'>
          {trendingAssets.map((item, idx) => (
            <div
              key={idx}
              className='flex cursor-pointer items-center gap-2 rounded-lg bg-neutral-800 p-3'
              onClick={() => {
                if (otherAsset && otherAsset.address === item.address) {
                  const temp = selectedAsset
                  setSelectedAsset(otherAsset)
                  setOtherAsset(temp)
                } else {
                  setSelectedAsset(item)
                }
                onAssetSelect()
                setPopup(false)
              }}
            >
              <CircleImage src={item.logoURI} className='h-8 w-8' alt='token' />
              <div>
                <TextHeading className='text-sm'>{item.symbol}</TextHeading>
                {/* <TextSubHeading>{formatAmount(item.balance)}</TextSubHeading> */}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className='h-px w-full border border-neutral-700' />
      <div className='flex flex-col gap-2 p-3'>
        <Paragraph className='px-3'>{t('Assets')}</Paragraph>
        <div className='max-h-[340px] overflow-auto'>
          {filteredAssets.map((item, idx) => (
            <div
              className='flex cursor-pointer items-center justify-between rounded-lg px-6 py-3 hover:bg-neutral-800'
              onClick={() => {
                if (otherAsset && otherAsset.address === item.address) {
                  const temp = selectedAsset
                  setSelectedAsset(otherAsset)
                  setOtherAsset(temp)
                } else {
                  setSelectedAsset(item)
                }
                onAssetSelect()
                setPopup(false)
              }}
              key={item.address}
            >
              <div className='flex items-center gap-2 rounded-lg'>
                <CircleImage src={item.logoURI} width={32} height={32} alt='token' />
                <div className='flex flex-col'>
                  <div className='flex items-center space-x-1'>
                    <TextHeading>{item.symbol}</TextHeading>
                    {!item.isNative && (
                      <div className='flex items-center gap-1'>
                        {account && (
                          <PlusCircleIcon
                            className='h-3 w-3 stroke-neutral-400 hover:stroke-neutral-50'
                            onClick={e => {
                              e.stopPropagation()
                              e.preventDefault()
                              addToken(item)
                            }}
                            data-tooltip-id={`add-tooltip-${idx}`}
                          />
                        )}
                        <CustomTooltip id={`add-tooltip-${idx}`} className='rounded-md !py-2'>
                          <TextHeading className='text-xs'>{t('Add to Wallet')}</TextHeading>
                        </CustomTooltip>
                        <ExternalIcon
                          className='h-3 w-3 stroke-neutral-400 hover:stroke-neutral-50'
                          onClick={e => {
                            e.stopPropagation()
                            e.preventDefault()
                            goScan(chainId, item.address)
                          }}
                          data-tooltip-id={`contract-tooltip-${idx}`}
                        />
                        <CustomTooltip id={`contract-tooltip-${idx}`} className='rounded-md !py-2' place='top'>
                          <TextHeading className='text-xs'>{t('Contract Address')}</TextHeading>
                        </CustomTooltip>
                      </div>
                    )}
                  </div>
                  <TextSubHeading>{item.name}</TextSubHeading>
                </div>
              </div>
              {account && (
                <div className='flex flex-col items-end'>
                  <TextHeading>{formatAmount(item?.formattedBalance) || ''}</TextHeading>
                  <TextSubHeading>
                    ${formatAmount(Number(item?.formattedBalance || 0) * (item?.price || 0))}
                  </TextSubHeading>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

export default TokenModal
