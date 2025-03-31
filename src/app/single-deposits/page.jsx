'use client'

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useMemo, useState } from 'react'

import AprDisplay from '@/components/apr'
import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import IconGroup from '@/components/icongroup'
import SearchInput from '@/components/input/SearchInput'
import ProgressBar from '@/components/loadingBar'
import Points from '@/components/points'
import Table from '@/components/table'
import Toggle from '@/components/toggle'
import { Paragraph, TextHeading } from '@/components/typography'
import { STABLECOINS } from '@/config/tokens'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useIchiPairs } from '@/state/pairs'
import { useClaimAllGaugeRewards, useClaimGaugeRewards } from '@/state/pools/hooks'

import AddLiquidityModal from '../pools/addLiquidityModal'
import ManageLiquidityModal from '../pools/ManageLiquidityModal'

const BIG_ZERO = new BigNumber(0)

const sortOptions = [
  {
    label: 'Pair',
    value: 'pair',
    width: 'lg:w-[35%]',
    isDesc: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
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
    width: 'lg:w-[calc(20%-135px)]',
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
  const [isAddLiquidityOpen, setIsAddLiquidityOpen] = useState(false)
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [selectedPool, setSelectedPool] = useState(null)
  const [sort, setSort] = useState(sortOptions[1])
  const [currentPage, setCurrentPage] = useState(1)
  const t = useTranslations()
  const { data: ichiPools } = useIchiPairs()
  const { mutateAsync: claimRewards, isPending: pending } = useClaimGaugeRewards()
  const { mutate: onGaugeAllHarvest, isPending: pendingAll } = useClaimAllGaugeRewards()
  const farmedPools = ichiPools.filter(item => item?.account?.gaugeEarned?.gt(0) ?? false)
  const [claimingPoolAddress, setClaimingPoolAddress] = useState(null)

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
          case 'apr':
            res =
              new BigNumber(a.gauge.apr ?? 0).minus(new BigNumber(b.gauge.apr ?? 0)).toNumber() * (sort.isDesc ? -1 : 1)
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

  const handleClaim = useCallback(
    async pool => {
      try {
        setClaimingPoolAddress(pool.gauge.address)
        // Get extra reward token addresses that have non-zero amounts
        const extraRewardTokens = pool.account?.extraRewards
          ?.filter(reward => reward.amount.gt(0))
          .map(reward => reward.address)

        await claimRewards({
          gaugeAddress: pool.gauge.address,
          tokens: extraRewardTokens, // Pass extra reward tokens if they exist
          amountUSD: formatAmount(pool.account?.earnedUsd ?? 0),
          amount: formatAmount(pool.account?.gaugeEarned ?? 0),
        })
      } catch (error) {
        console.error('Failed to claim rewards:', error)
      } finally {
        setClaimingPoolAddress(null)
      }
    },
    [claimRewards],
  )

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
        const extraRewards = pool?.extraRewards?.filter(reward => !reward.isFinished)
        const extraReardsApr = extraRewards?.reduce((acc, reward) => acc + Number(reward.apr), 0)

        return {
          pair: (
            <div className='flex w-full flex-col justify-start space-y-3 pt-3'>
              <div className='flex w-full items-start justify-between gap-3'>
                <div className='flex items-center space-x-3'>
                  <IconGroup
                    className='h-7 w-7'
                    classNames={{
                      image: 'outline-2 w-7 h-7',
                    }}
                    logo1={depositToken.logoURI}
                  />
                  <div className='flex flex-col'>
                    <TextHeading>{formattedSymbol}</TextHeading>
                    <Paragraph className='text-sm'>Single-sided {depositToken.symbol}</Paragraph>
                  </div>
                  <div className='ml-2 hidden flex-col space-y-1.5 lg:flex xl:flex-row xl:space-x-1.5 xl:space-y-0'>
                    {STABLECOINS[pool.chainId]?.[depositToken.symbol] ? (
                      <div className='whitespace-nowrap rounded-md border border-neutral-700 bg-neutral-800 px-3 py-1 text-xs font-medium shadow-sm transition-colors hover:bg-neutral-700'>
                        Stable Input
                      </div>
                    ) : (
                      <div className='rounded-md border border-neutral-700 bg-neutral-800 px-3 py-1 text-xs font-medium shadow-sm transition-colors hover:bg-neutral-700'>
                        Bluechip
                      </div>
                    )}
                  </div>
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
              <div className='flex space-x-2 lg:hidden'>
                {STABLECOINS[pool.chainId]?.[depositToken.symbol] ? (
                  <div className='rounded-md border border-neutral-700 bg-neutral-800 px-3 py-1 text-xs font-medium shadow-sm transition-colors hover:bg-neutral-700'>
                    Stable Input
                  </div>
                ) : (
                  <div className='rounded-md border border-neutral-700 bg-neutral-800 px-3 py-1 text-xs font-medium shadow-sm transition-colors hover:bg-neutral-700'>
                    Bluechip
                  </div>
                )}
              </div>
            </div>
          ),
          apr: (
            <>
              <AprDisplay
                apr={`${formatAmount(pool.gauge.apr + extraReardsApr)}%`}
                poolAddress={pool.address}
                withTooltip
                boosted={extraRewards?.length > 0}
                rewardTokens={(() => {
                  const allRewards = []
                  if (extraRewards) {
                    for (const reward of extraRewards) {
                      if (!reward.isFinished && reward.logoURI) {
                        allRewards.push({
                          logoURI: reward.logoURI,
                          symbol: reward.symbol,
                          apr: formatAmount(reward.apr, true),
                          isFinished: false,
                        })
                      }
                    }
                  }
                  return allRewards
                })()}
                tooltip={
                  <div className='flex flex-col gap-1'>
                    <div className='flex justify-between gap-3 text-xs'>
                      <span>{`${currentProject.oToken.symbol} → ${currentProject.veNft.name}`}</span>
                      <span>{formatAmount(pool.gauge.apr, true)}%</span>
                    </div>
                    <div className='flex justify-between gap-3 text-xs'>
                      <span>{`${currentProject.oToken.symbol} → ${currentProject.token.symbol}`}</span>
                      <span>{formatAmount(pool.gauge.minApr, true)}%</span>
                    </div>
                    {extraRewards.map((reward, index) => (
                      <div key={index} className='flex justify-between gap-3 text-xs'>
                        <div className='flex items-center gap-1'>
                          <Image
                            src={reward.logoURI}
                            alt={reward.symbol}
                            width={14}
                            height={14}
                            className='rounded-full'
                          />
                          <span>{`${reward.symbol}`}</span>
                        </div>
                        <span>{formatAmount(reward.apr, true)}%</span>
                      </div>
                    ))}
                  </div>
                }
              />
              <Points points={pool.points} />
            </>
          ),
          tvl: (
            <div className='flex min-h-[80px] w-full flex-col items-start justify-start pt-3'>
              <p>${formatAmount(pool.gauge.tvl)}</p>
              <div className='mt-1 flex flex-col text-sm text-neutral-400'>
                <p>
                  {formatAmount(pool.token0.reserve)} {pool.token0.symbol}
                </p>
                <p>
                  {formatAmount(pool.token1.reserve)} {pool.token1.symbol}
                </p>
              </div>
            </div>
          ),
          mystake: (
            <div className='flex min-h-[80px] w-full flex-col items-start justify-start pt-3'>
              <p className='min-w-0 truncate'>${formatAmount(pool.account?.stakedUsd ?? 0)}</p>
              {!pool.account?.stakedUsd.isZero() && (
                <div className='mt-1 flex flex-col text-sm text-neutral-400'>
                  <p>
                    {formatAmount(pool.account?.staked0 ?? 0, true)} {pool.token0.symbol}
                  </p>
                  <p>
                    {formatAmount(pool.account?.staked1 ?? 0, true)} {pool.token1.symbol}
                  </p>
                </div>
              )}
            </div>
          ),
          earnings: (
            <div className='flex min-h-[80px] w-full flex-col items-start justify-start pt-3'>
              {(() => {
                const gaugeUsd = pool.account?.earnedUsd ?? new BigNumber(0)
                const extraRewardsUsd = (pool.account?.extraRewards ?? []).reduce(
                  (sum, reward) => sum.plus(reward.amountInUsd ?? new BigNumber(0)),
                  new BigNumber(0),
                )
                const totalUsd = gaugeUsd.plus(extraRewardsUsd)

                return (
                  <>
                    <p className='min-w-0 truncate'>${formatAmount(totalUsd)}</p>
                    {!totalUsd.isZero() && (
                      <div className='mt-1 flex flex-col text-sm text-neutral-400'>
                        <p>
                          {formatAmount(pool.account?.gaugeEarned ?? 0, true)} {currentProject.oToken.symbol}
                        </p>
                        {pool.account?.extraRewards?.map((reward, index) =>
                          reward.amount?.gt(0) ? (
                            <p key={index}>
                              {formatAmount(reward.formattedAmount)} {reward.symbol}
                            </p>
                          ) : null,
                        )}
                      </div>
                    )}
                  </>
                )
              })()}
            </div>
          ),
          action: (
            <div className='flex h-full w-full flex-col justify-center gap-2 pt-3'>
              <EmphasisButton
                className='w-full p-2 text-sm lg:text-base'
                disabled={claimingPoolAddress === pool.gauge.address || (!pending && pool.account?.earnedUsd?.isZero())}
                onClick={() => handleClaim(pool)}
              >
                {t('Claim')}
              </EmphasisButton>
              <EmphasisButton
                className='w-full p-2 text-sm lg:text-base'
                onClick={() => {
                  setSelectedPool(pool)
                  setIsManageOpen(true)
                }}
              >
                {t('Add')}
              </EmphasisButton>
            </div>
          ),
        }
      }),
    [
      sortedData,
      t,
      currentProject.oToken.symbol,
      currentProject.token.symbol,
      currentProject.veNft.name,
      handleClaim,
      claimingPoolAddress,
      pending,
    ],
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [searchText, stakedOnly])

  const stats = useMemo(() => {
    let myStake = BIG_ZERO
    let myUnstaked = BIG_ZERO
    let total = BIG_ZERO
    let earnings = BIG_ZERO
    let earningsAmount = BIG_ZERO
    let tvl = BIG_ZERO

    ichiPools?.forEach(pool => {
      myStake = myStake.plus(pool.account?.stakedUsd ?? BIG_ZERO)
      total = total.plus(pool.account?.totalUsd ?? BIG_ZERO)
      earnings = earnings.plus(pool.account?.earnedUsd ?? BIG_ZERO)
      earningsAmount = earningsAmount.plus(pool.account?.gaugeEarned ?? BIG_ZERO)
      tvl = tvl.plus(pool.gauge?.tvl ?? BIG_ZERO)
    })

    myUnstaked = total.minus(myStake)
    return { myStake, myUnstaked, earnings, earningsAmount, tvl }
  }, [ichiPools])

  return (
    <div>
      <div className='flex flex-col items-center justify-between md:flex-row'>
        <div className='w-full max-w-[480px]'>
          <h1 className='text-[34px] font-semibold md:text-[42px]'>{t('Single token deposits')}</h1>
          <div className='mt-4 flex flex-col gap-2'>
            <p className='text-lg font-medium text-neutral-50'>Deposit one token and let ICHI handle the rest!</p>
            <p className='text-base text-neutral-400'>
              Our strategies aim to maintain 70%+ exposure to your deposited token through lopsided concentrated
              liquidity positions, reducing impermanent loss risk.{' '}
              <a
                href={`${currentProject.socials.docs}/protocol-overview/automated-liquidity-management/ichi`}
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary-600 hover:text-primary-500'
              >
                Learn More
              </a>
            </p>
          </div>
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
                    amount: formatAmount(stats.earningsAmount),
                  })
                }
              }}
            >
              {t('Claim All')}
            </PrimaryButton>
            <PrimaryButton className='w-full lg:w-auto' onClick={() => setIsAddLiquidityOpen(true)}>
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

      <AddLiquidityModal popup={isAddLiquidityOpen} setPopup={setIsAddLiquidityOpen} />
      {selectedPool && (
        <ManageLiquidityModal
          popup={isManageOpen}
          setPopup={setIsManageOpen}
          setSelectedPool={setSelectedPool}
          pool={selectedPool}
          isSingleDeposit
        />
      )}
    </div>
  )
}
