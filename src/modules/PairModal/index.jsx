import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PoolType } from '@/app/pools/ClientPoolsDataWrapper'
import IconGroup from '@/components/icongroup'
import SearchInput from '@/components/input/SearchInput'
import Modal from '@/components/modal'
import { Paragraph, TextHeading } from '@/components/typography'

const DEFAULT_TOKEN_ICON =
  'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/question_mark_icon.png'

function PairModal({ popup, setPopup, setSelected, pools, existConcLiquidity }) {
  const [searchText, setSearchText] = useState('')
  const { t } = useTranslation()

  const filteredPools = useMemo(() => {
    const filtered = searchText
      ? pools.filter(
          pool =>
            pool.symbol.toLowerCase().includes(searchText.toLowerCase()) ||
            pool.address.toLowerCase().includes(searchText.toLowerCase()),
        )
      : pools

    // Sort: pairs with logos first, then alphabetically by symbol
    return filtered.sort((a, b) => {
      const aHasLogos = a.token0.logoURI && a.token1.logoURI
      const bHasLogos = b.token0.logoURI && b.token1.logoURI

      if (aHasLogos && !bHasLogos) return -1
      if (!aHasLogos && bHasLogos) return 1

      // If both have logos or both don't, sort by symbol
      return a.symbol.localeCompare(b.symbol)
    })
  }, [pools, searchText])

  return (
    <Modal
      isOpen={popup}
      closeModal={() => {
        setPopup(false)
      }}
      width={480}
      title='Select Pair'
    >
      <div className='mb-3 inline-flex w-full flex-col gap-4 px-6 py-3'>
        <SearchInput className='w-full' val={searchText} setVal={setSearchText} autoFocus />
      </div>
      <div className='h-px w-full border border-neutral-700' />
      <div className='flex flex-col gap-2 p-3'>
        <Paragraph className='px-3'>{t('Pairs')}</Paragraph>
        <div className='max-h-[340px] overflow-auto'>
          {filteredPools.map(pool => (
            <div
              className='flex cursor-pointer items-center justify-between rounded-lg px-6 py-3 hover:bg-neutral-800'
              onClick={() => {
                setSelected(pool)
                setPopup(false)
              }}
              key={pool.address}
            >
              <div className='flex items-center gap-3'>
                <IconGroup
                  className='-space-x-2'
                  classNames={{ image: 'outline-2 w-8 h-8' }}
                  logo1={pool.token0.logoURI || DEFAULT_TOKEN_ICON}
                  logo2={pool.token1.logoURI || DEFAULT_TOKEN_ICON}
                />
                <div className='flex flex-col'>
                  <TextHeading>{pool.symbol}</TextHeading>
                  <Paragraph className='text-sm'>
                    {pool.type.toLowerCase() === PoolType.INTEGRAL.toLowerCase() && !existConcLiquidity
                      ? `${PoolType.CONCENTRATED} Pool`
                      : pool.title}
                  </Paragraph>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

export default PairModal
