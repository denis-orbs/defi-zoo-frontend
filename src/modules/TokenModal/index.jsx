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
import { addToken, formatAmount, goScan, isValidAddress } from '@/lib/utils'
import { useTokenByAddress, useUserBalances } from '@/state/assets'
import { isImportedToken, saveImportedToken } from '@/state/assets/storage'
import { ExternalIcon, InfoCirclePrimary, PlusCircleIcon } from '@/svgs'

function TokenModal({
  popup,
  setPopup,
  selectedAsset,
  setSelectedAsset,
  otherAsset,
  setOtherAsset,
  onAssetSelect = () => {},
  baseAssets: providedBaseAssets,
}) {
  const [searchText, setSearchText] = useState('')
  const { account } = useWallet()
  const { data: defaultBaseAssets = [] } = useUserBalances()
  const baseAssets = providedBaseAssets || defaultBaseAssets
  const chainId = useChainId()
  const t = useTranslations()

  // Token address search
  const { data: searchedToken } = useTokenByAddress({
    address: isValidAddress(searchText) ? searchText : undefined,
  })

  const filteredAssets = useMemo(() => {
    if (isValidAddress(searchText)) {
      return searchedToken ? [searchedToken] : []
    }

    const filtered = searchText
      ? baseAssets.filter(
          asset =>
            asset.symbol.toLowerCase().includes(searchText.toLowerCase()) ||
            asset.address.toLowerCase().includes(searchText.toLowerCase()),
        )
      : baseAssets

    return filtered.sort((a, b) => {
      const aValue = Number(a?.formattedBalance || 0) * (a?.price || 0)
      const bValue = Number(b?.formattedBalance || 0) * (b?.price || 0)
      return bValue - aValue // Sort in descending order
    })
  }, [baseAssets, searchText, searchedToken])

  const isImportableToken = useMemo(() => {
    if (!searchedToken) return false
    return !baseAssets.some(asset => asset.address.toLowerCase() === searchedToken.address.toLowerCase())
  }, [searchedToken, baseAssets])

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
              className='flex cursor-pointer items-center gap-1 rounded-lg bg-neutral-800 p-2'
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
              <CircleImage src={item.logoURI} className='h-6 w-6' alt='token' />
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
                        {isImportedToken(item) && (
                          <>
                            <InfoCirclePrimary className='h-4 w-4' data-tooltip-id={`imported-tooltip-${idx}`} />
                            <CustomTooltip id={`imported-tooltip-${idx}`} className='rounded-md !py-2'>
                              <TextHeading className='text-xs'>{t('Imported Token')}</TextHeading>
                            </CustomTooltip>
                          </>
                        )}
                        {account && (
                          <PlusCircleIcon
                            className='h-4 w-4 stroke-neutral-400 hover:stroke-neutral-50'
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
                          className='h-4 w-4 stroke-neutral-400 hover:stroke-neutral-50'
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
                  {isImportableToken ? (
                    <button
                      type='button'
                      className='rounded-lg bg-neutral-700 px-3 py-1 text-sm text-neutral-50 hover:bg-neutral-600'
                      onClick={e => {
                        e.stopPropagation()
                        e.preventDefault()
                        if (otherAsset && otherAsset.address === item.address) {
                          const temp = selectedAsset
                          setSelectedAsset(otherAsset)
                          setOtherAsset(temp)
                        } else {
                          setSelectedAsset(item)
                        }
                        saveImportedToken(item)
                        onAssetSelect()
                        setPopup(false)
                      }}
                    >
                      {t('Import')}
                    </button>
                  ) : (
                    <>
                      <TextHeading>{formatAmount(item?.formattedBalance) || ''}</TextHeading>
                      <TextSubHeading>
                        ${formatAmount(Number(item?.formattedBalance || 0) * (item?.price || 0))}
                      </TextSubHeading>
                    </>
                  )}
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
