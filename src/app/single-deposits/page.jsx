'use client'

import BigNumber from 'bignumber.js'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import React, { useEffect, useMemo, useState } from 'react'

import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import IconGroup from '@/components/icongroup'
import SearchInput from '@/components/input/SearchInput'
import ProgressBar from '@/components/loadingBar'
import Table from '@/components/table'
import Toggle from '@/components/toggle'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useIchiPairs } from '@/state/pairs'
import { useClaimAllGaugeRewards, useClaimGaugeRewards } from '@/state/pools/hooks'
import { InfoIcon } from '@/svgs'

import AddLiquidityModal from '../pools/addLiquidityModal'

const BIG_ZERO = new BigNumber(0)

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
  const { currentProject } = useProject()
  const [searchText, setSearchText] = useState('')
  const [stakedOnly, setStakedOnly] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [sort, setSort] = useState(sortOptions[2])
  const [currentPage, setCurrentPage] = useState(1)
  const { push } = useRouter()
  const t = useTranslations()
  const { data: ichiPools } = useIchiPairs()
  const { mutate: onGaugeHarvest, isPending: pending } = useClaimGaugeRewards()
  const { mutate: onGaugeAllHarvest, isPending: pendingAll } = useClaimAllGaugeRewards()
  const farmedPools = ichiPools.filter(item => item?.account?.gaugeEarned?.gt(0) ?? false)

  const filteredPools = useMemo(() => {
    let result = ichiPools
    if (stakedOnly && result) {
      result = result.filter(pool => !pool.account?.gaugeBalance.isZero())
    }
    return !searchText
      ? result
      : result &&
          result.filter(item => {
            const withSpace = item.symbol.replace('/', ' ')
            const withComma = item.symbol.replace('/', ',')
            return (
              item.symbol.toLowerCase().includes(searchText.toLowerCase()) ||
              withSpace.toLowerCase().includes(searchText.toLowerCase()) ||
              withComma.toLowerCase().includes(searchText.toLowerCase())
            )
          })
  }, [ichiPools, stakedOnly, searchText])

  const sortedData = useMemo(
    () =>
      [...filteredPools].sort((a, b) => {
        let res
        switch (sort.value) {
          case 'pair':
            res = a.symbol.localeCompare(b.symbol) * (sort.isDesc ? -1 : 1)
            break
          case 'tvl':
            res = a.gauge.tvl.minus(b.gauge.tvl).toNumber() * (sort.isDesc ? -1 : 1)
            break
          case 'earnings':
            res =
              (a.account?.earnedUsd ?? BIG_ZERO).minus(b.account?.earnedUsd ?? BIG_ZERO).toNumber() *
              (sort.isDesc ? -1 : 1)
            break
          case 'mystake':
            res =
              (a.account?.stakedUsd ?? BIG_ZERO).minus(b.account?.stakedUsd ?? BIG_ZERO).toNumber() *
              (sort.isDesc ? -1 : 1)
            break
          default:
            break
        }
        return res
      }),
    [filteredPools, sort],
  )

  console.log('sortedData', sortedData)

  const formattedVaults = useMemo(
    () =>
      sortedData.map(pool => {
        const isToken0Deposit = pool.allowed0
        const depositToken = isToken0Deposit ? pool.token0 : pool.token1
        const otherToken = isToken0Deposit ? pool.token1 : pool.token0

        const pooledAmount = isToken0Deposit ? pool.gauge.pooled0 : pool.gauge.pooled1
        const poolPercentage = pooledAmount
          .times(depositToken.price ?? 1)
          .times(100)
          .div(pool.gauge.tvl)

        const formattedSymbol = `${depositToken.symbol}/${otherToken.symbol}`

        return {
          pair: (
            <div className='flex w-full flex-col justify-start space-y-3'>
              <div className='flex w-full items-center justify-between gap-3'>
                <div className='flex items-center space-x-3'>
                  <IconGroup
                    className='-space-x-2'
                    classNames={{
                      image: 'outline-2 w-7 h-7',
                    }}
                    logo1={depositToken.logoURI}
                    logo2={otherToken.logoURI}
                  />
                  <div className='flex flex-col'>
                    <TextHeading>{formattedSymbol}</TextHeading>
                    <Paragraph className='text-sm'>Single-sided Deposit</Paragraph>
                  </div>
                </div>
                <div className='flex items-center gap-1'>
                  <p className='text-sm md:text-base'>Up to: {formatAmount(pool.gauge.apr)}% APR</p>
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
              <div className='relative flex h-10 w-full items-center justify-center'>
                <ProgressBar
                  progress={Number(formatAmount(poolPercentage))}
                  glow
                  label={`${formatAmount(poolPercentage)}% ${depositToken.symbol}`}
                  className='w-full'
                />
              </div>
              <p className='text-sm text-neutral-400'>
                Strategy maintains {pool.percentage}%+ exposure to {depositToken.symbol} via concentrated liquidity in{' '}
                {depositToken.symbol}/{otherToken.symbol} pool, targeting {pool.percentage}/{100 - pool.percentage}{' '}
                split on redemptions. Low-Med IL risk.
              </p>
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
          mystake: (
            <div className='flex w-full items-center gap-1'>
              <p className='min-w-0 truncate'>${formatAmount(pool.account?.stakedUsd ?? 0)}</p>
              {!pool.account?.stakedUsd.isZero() && (
                <>
                  <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`staked-${pool.address}`} />
                  <CustomTooltip id={`staked-${pool.address}`}>
                    <div className='flex flex-col gap-1'>
                      <p>
                        {formatAmount(pool.account?.staked0 ?? 0, true)} {pool.token0.symbol}
                      </p>
                      <p>
                        {formatAmount(pool.account?.staked1 ?? 0, true)} {pool.token1.symbol}
                      </p>
                    </div>
                  </CustomTooltip>
                </>
              )}
            </div>
          ),
          earnings: (
            <div className='flex w-full items-center gap-1'>
              <p className='min-w-0 truncate'>${formatAmount(pool.account?.earnedUsd ?? 0)}</p>
              {!pool.account?.earnedUsd.isZero() && (
                <>
                  <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`earnings-${pool.address}`} />
                  <CustomTooltip id={`earnings-${pool.address}`}>
                    <div className='flex flex-col gap-1'>
                      <p>
                        {formatAmount(pool.account?.gaugeEarned ?? 0, true)} {currentProject.oToken.symbol}
                      </p>
                    </div>
                  </CustomTooltip>
                </>
              )}
            </div>
          ),
          action: (
            <>
              <EmphasisButton
                className='w-full p-2 text-sm lg:text-base'
                disabled={(!pending && pool.account?.earnedUsd?.isZero()) ?? true}
                onClick={() => onGaugeHarvest({ gaugeAddress: pool.gauge.address })}
              >
                {t('Claim')}
              </EmphasisButton>
              <EmphasisButton
                className='w-full p-2 text-sm lg:text-base'
                onClick={() => push(`/pools/${pool.pairAddress}`)}
              >
                {t('Manage')}
              </EmphasisButton>
            </>
          ),
        }
      }),
    [sortedData, push, t, currentProject.oToken.symbol, onGaugeHarvest, pending],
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

    ichiPools?.forEach(pool => {
      myStake = myStake.plus(pool.account?.stakedUsd ?? BIG_ZERO)
      total = total.plus(pool.account?.totalUsd ?? BIG_ZERO)
      earnings = earnings.plus(pool.account?.earnedUsd ?? BIG_ZERO)
      tvl = tvl.plus(pool.gauge?.tvl ?? BIG_ZERO)
    })

    myUnstaked = total.minus(myStake)
    return { myStake, myUnstaked, earnings, tvl }
  }, [ichiPools])

  return (
    <div>
      <div className='flex flex-col items-center justify-between md:flex-row'>
        <div className='w-full max-w-[480px]'>
          <h1 className='text-[34px] font-semibold md:text-[42px]'>{t('Single token deposits')}</h1>
          <p className='mt-1 text-base md:text-lg'>
            Deposit single-sided liquidity and let ICHI handle the rest. Sit back and start earning!{' '}
            <a
              href='https://lynex.gitbook.io/lynex-docs/protocol-overview/automated-liquidity-management/ichi'
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary-600 hover:text-primary-500'
            >
              Learn More
            </a>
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
            <Toggle
              className='flex justify-end whitespace-nowrap'
              checked={stakedOnly}
              onChange={() => setStakedOnly(!stakedOnly)}
              toggleId='active'
              label='Staked Only'
            />
          </div>
          <div className='align-center flex w-full justify-end gap-2'>
            <PrimaryButton
              className='w-full lg:w-auto'
              onClick={() => {
                if (!pendingAll) {
                  onGaugeAllHarvest({
                    gaugeAddresses: farmedPools.map(pool => pool.gauge.address),
                  })
                }
              }}
            >
              {t('Claim All')}
            </PrimaryButton>
            <PrimaryButton className='w-full lg:w-auto' onClick={() => setIsOpen(true)}>
              {t('Add Liquidity')}
            </PrimaryButton>
          </div>
        </div>
        {ichiPools.length > 0 && (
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
