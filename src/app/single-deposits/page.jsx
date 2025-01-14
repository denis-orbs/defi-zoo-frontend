'use client'

import { BigNumber } from '@ethersproject/bignumber'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import React, { useEffect, useMemo, useState } from 'react'

import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import CircleImage from '@/components/image/CircleImage'
import SearchInput from '@/components/input/SearchInput'
import Table from '@/components/table'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { useVaults } from '@/context/vaultsContext'
import { formatAmount } from '@/lib/utils'
import { InfoIcon } from '@/svgs'

import AddLiquidityModal from '../pools/addLiquidityModal'

const BIG_ZERO = BigNumber.from('0')

const poolDescription =
  'This strategy maintains a Target Exposure of 70%+ towards WETH only, by depositing WETH lopsided into WETH/LYNX concentrated liquidity pool. Aims to give back 70%+ WETH and ~30% LYNX during redemptions. Low to Medium exposure to Impermanent Loss.'

const sortOptions = [
  {
    label: 'Pair',
    value: 'pair',
    width: 'lg:w-[45%]',
    isDesc: true,
  },
  /*
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  */
  {
    label: 'TVL',
    value: 'tvl',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'My Stake',
    value: 'mystake',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'Earnings',
    value: 'earnings',
    width: 'lg:w-[calc(25%-135px)]',
    isDesc: true,
  },
  {
    label: '',
    value: 'action',
    width: 'lg:w-[135px]',
    disabled: true,
  },
]

export default function SingleDepositsPage() {
  const [searchText, setSearchText] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [sort, setSort] = useState(sortOptions[2])
  const [currentPage, setCurrentPage] = useState(1)
  const { push } = useRouter()
  const t = useTranslations()
  const vaults = useVaults()

  const filteredPools = useMemo(
    () =>
      !searchText
        ? vaults
        : vaults &&
          vaults.filter(item => {
            const withSpace = item.symbol.replace('/', ' ')
            const withComma = item.symbol.replace('/', ',')
            return (
              item.symbol.toLowerCase().includes(searchText.toLowerCase()) ||
              withSpace.toLowerCase().includes(searchText.toLowerCase()) ||
              withComma.toLowerCase().includes(searchText.toLowerCase())
            )
          }),
    [searchText, vaults],
  )

  const sortedData = useMemo(
    () =>
      filteredPools.sort((a, b) => {
        let res
        switch (sort.value) {
          case 'pair':
            res = a.symbol.localeCompare(b.symbol) * (sort.isDesc ? -1 : 1)
            break
          case 'tvl':
            res = (a.tvlUSD - b.tvlUSD) * (sort.isDesc ? -1 : 1)
            break
          case 'earnings':
            res = (a.dayVolume - b.dayVolume) * (sort.isDesc ? -1 : 1)
            break

          case 'mystake':
            res = (a.dayFees - b.dayFees) * (sort.isDesc ? -1 : 1)
            break
          default:
            break
        }
        return res
      }),
    [filteredPools, sort],
  )

  const formattedVaults = useMemo(
    () =>
      sortedData.map(pool => ({
        pair: (
          <div className='flex flex-col justify-start space-y-3'>
            <div className='flex items-center justify-between gap-3'>
              <div className='flex items-center space-x-3'>
                <CircleImage className='h-10 w-10' src={pool.allowed.logoURI} alt='deposit token logo' />
                <div className='flex flex-col'>
                  <TextHeading>{pool.symbol}</TextHeading>
                  <Paragraph className='text-sm'>Single-sided Deposit</Paragraph>
                </div>
              </div>
              <div className='flex items-center gap-1'>
                <p className=''>Up to: {formatAmount(pool.gauge.apr)}% APR</p>
                <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`pair-${pool.address}`} />
                <CustomTooltip className='min-w-[130px]' id={`pair-${pool.address}`}>
                  <div className='flex flex-col gap-1'>
                    <TextHeading className='text-sm'>APR</TextHeading>
                    <div className='flex flex-col gap-1'>
                      <Paragraph className='text-xs'>{formatAmount(pool.gauge.apr)}%</Paragraph>
                    </div>
                  </div>
                </CustomTooltip>
              </div>
            </div>
            <div>
              <p className='text-xs'>{poolDescription}</p>
            </div>
          </div>
        ),
        /* apr: (
          <div className='flex items-center gap-1'>
            <Paragraph>Up to: {formatAmount(pool.gauge.apr)}%</Paragraph>
            <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`pair-${pool.address}`} />
            <CustomTooltip className='min-w-[130px]' id={`pair-${pool.address}`}>
              <div className='flex flex-col gap-1'>
                <TextHeading className='text-sm'>APR</TextHeading>
                <div className='flex flex-col gap-1'>
                  <Paragraph className='text-xs'>{formatAmount(pool.gauge.apr)}%</Paragraph>
                </div>
              </div>
            </CustomTooltip>
          </div>
        ), */
        tvl: (
          <div className='flex w-full items-center gap-1'>
            <p>${formatAmount(pool.gauge.tvl)}</p>
            <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`tvl-${pool.address}`} />
            <CustomTooltip id={`tvl-${pool.address}`}>
              <div className='flex flex-col gap-1'>
                <p>
                  {formatAmount(pool.token0.reserve)} {pool.token0.symbol}
                </p>
                <p>
                  {formatAmount(pool.token1.reserve)} {pool.token1.symbol}
                </p>
              </div>
            </CustomTooltip>
          </div>
        ),
        mystake: <p className='w-full min-w-0 truncate'>${formatAmount(pool.account.stakedUsd)}</p>,
        earnings: <p className='w-full min-w-0 truncate'>${formatAmount(pool.account.earnedUsd)}</p>,
        action: (
          <>
            <EmphasisButton
              className='w-full'
              disabled={pool.account.earnedUsd.isZero()}
              onClick={() => push(`/pools/${pool.address}`)}
            >
              {t('Claim')}
            </EmphasisButton>
            <EmphasisButton className='w-full' onClick={() => push(`/pools/${pool.address}`)}>
              {t('Manage')}
            </EmphasisButton>
          </>
        ),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(sortedData), push, t],
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [searchText])

  const stats = useMemo(() => {
    let myStake = BIG_ZERO
    let myUnstaked = BIG_ZERO
    let total = BIG_ZERO
    let earnings = BIG_ZERO
    let tvl = BIG_ZERO

    filteredPools?.forEach(pool => {
      myStake = myStake.add(pool.account.stakedUsd ?? BIG_ZERO)
      total = total.add(pool.account.totalUsd ?? BIG_ZERO)
      earnings = earnings.add(pool.account.earnedUsd ?? BIG_ZERO)
      tvl = tvl.add(pool.tvl ?? BIG_ZERO)
    })

    myUnstaked = total.sub(myStake)
    return { myStake, myUnstaked, earnings, tvl }
  }, [filteredPools])

  return (
    <div>
      <div className='flex items-center justify-between'>
        <div className='w-full max-w-[480px]'>
          <h1 className='text-[34px] font-semibold md:text-[42px]'>{t('Single Sided Vaults')}</h1>
          <p className='mt-1 text-base md:text-lg'>
            {t('Deposit single-sided liquidity and let us handle the rest. Sit back and start earning!')}
          </p>
        </div>

        <div className='mt-6 flex flex-col justify-between lg:mt-0 lg:flex-row'>
          <div className='flex w-full items-center justify-between space-x-6'>
            <div className='flex flex-col items-center'>
              <p className='text-xs'>My Staked</p>
              <p className='text-xl'>${formatAmount(stats.myStake, 2)}</p>
            </div>
            <div className='flex flex-col items-center'>
              <p className='text-xs'>My Unstaked</p>
              <p className='text-xl'>${formatAmount(stats.myUnstaked, 2)}</p>
            </div>
            <div className='flex flex-col items-center'>
              <p className='text-xs'>My Earnings</p>
              <p className='text-xl'>${formatAmount(stats.earnings, 2)}</p>
            </div>
            <div className='flex flex-col items-center'>
              <p className='text-xs'>Total TVL</p>
              <p className='text-xl'>${formatAmount(stats.tvl, true, 2)}</p>
            </div>
          </div>
        </div>
      </div>
      <div className='mt-6 flex flex-col gap-4'>
        <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
          <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
            <SearchInput className='w-full lg:w-[220px]' val={searchText} setVal={setSearchText} />
            <div className='flex items-center justify-between gap-2 lg:hidden'>
              <Paragraph>{t('Sort By')}</Paragraph>
              <Dropdown
                data={sortOptions.slice(0, sortOptions.length - 1)}
                selected={sort ? `${sort.label}` : ''}
                setSelected={ele => setSort(ele)}
              />
            </div>
          </div>
          <PrimaryButton className='w-full lg:w-auto' onClick={() => setIsOpen(true)}>
            {t('Add Liquidity')}
          </PrimaryButton>
        </div>
        {vaults.length > 0 && (
          <Table
            sortOptions={sortOptions}
            data={formattedVaults}
            sort={sort}
            setSort={setSort}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>

      <AddLiquidityModal popup={isOpen} setPopup={setIsOpen} />
    </div>
  )
}
