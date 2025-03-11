import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import React, { useMemo, useState } from 'react'

import { EmphasisButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { InfoIcon } from '@/svgs'

interface MyMiningPositionsProps {
  pools: any[]
  onManage: (pool: any) => void
  isInactive: boolean
}

const sortOptions: SortOption[] = [
  {
    label: 'Position',
    value: 'position',
    width: 'lg:w-[30%]',
    isDesc: false,
  },
  {
    label: 'My APR',
    value: 'apr',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'Value',
    value: 'value',
    width: 'lg:w-[20%]',
    isDesc: true,
  },
  {
    label: 'Rewards',
    value: 'rewards',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: '',
    value: 'actions',
    width: 'lg:w-[20%]',
    disabled: true,
  },
]

export default function MyMiningPositions({ pools, onManage, isInactive }: MyMiningPositionsProps) {
  const t = useTranslations()
  const [sort, setSort] = useState<SortOption>(sortOptions[2]) // Default to Value sorting
  const [currentPage, setCurrentPage] = useState(1)

  // Filter pools to only show those with staked positions
  const stakedPools = pools.filter(pool => pool.account?.stakedBalance && pool.account.stakedBalance.gt(0))

  const tableData = useMemo(() => {
    const data = stakedPools.map(pool => {
      const totalStakedBN = pool.account?.stakedBalance || new BigNumber(0)
      const totalStakedNum = Number(totalStakedBN.dividedBy(1e18).toString())
      const totalStakedUsdNum = Number(
        totalStakedBN
          .dividedBy(1e18)
          .times(pool.lpPrice || 0)
          .toString(),
      )

      const earnedAmount = pool.account?.earnings || new BigNumber(0)
      const earnedNum = Number(earnedAmount.dividedBy(1e18).toString())
      const earnedUsdNum = earnedNum * (pool.rewardTokenPrice || 0)

      return {
        position: (
          <div className='flex items-center gap-3'>
            {pool.type?.toLowerCase() === 'yieldiq' ? (
              <Image
                src={pool.depositToken === pool.token0?.symbol ? pool.token0?.logoURI : pool.token1?.logoURI}
                alt='token'
                width={28}
                height={28}
                className='rounded-full'
              />
            ) : (
              <IconGroup
                className='-space-x-2'
                classNames={{
                  image: 'outline-2 w-7 h-7',
                }}
                logo1={pool?.token0?.logoURI}
                logo2={pool?.token1?.logoURI}
              />
            )}
            <div className='flex flex-col'>
              <TextHeading>{pool?.symbol}</TextHeading>
              <Paragraph className='text-sm'>{t(pool.type || 'LP')}</Paragraph>
            </div>
          </div>
        ),
        apr: (
          <div className='flex items-center gap-1'>
            <Paragraph className='font-semibold text-primary-500'>
              {(Number(pool.allocPoint || 0) / 100).toFixed(2)}x
            </Paragraph>
          </div>
        ),
        value: (
          <div className='flex items-center gap-1'>
            <Paragraph>${formatAmount(totalStakedUsdNum)}</Paragraph>
            <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`value-${pool.pid}`} />
            <CustomTooltip id={`value-${pool.pid}`}>
              <div className='flex flex-col gap-1'>
                <div className='flex items-start justify-between gap-2'>
                  <span>{formatAmount(totalStakedNum)}</span>
                  <Paragraph>LP Tokens</Paragraph>
                </div>
              </div>
            </CustomTooltip>
          </div>
        ),
        rewards: (
          <div className='flex items-center gap-1'>
            <Paragraph>${formatAmount(earnedUsdNum)}</Paragraph>
            <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`rewards-${pool.pid}`} />
            <CustomTooltip id={`rewards-${pool.pid}`}>
              <div className='flex flex-col gap-1'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='flex items-start justify-start gap-2'>
                    <Image
                      className='size-4 rounded-full'
                      src={pool.rewardToken?.logoURI}
                      alt={pool.rewardToken?.symbol}
                      width={16}
                      height={16}
                    />
                    <span>{formatAmount(earnedNum)}</span>
                  </div>
                  <Paragraph>{pool.rewardToken?.symbol}</Paragraph>
                </div>
              </div>
            </CustomTooltip>
          </div>
        ),
        actions: (
          <div className='flex w-full items-center gap-2'>
            <EmphasisButton className='flex-1' onClick={() => onManage(pool)} data-action='add'>
              {t('Add')}
            </EmphasisButton>
            <EmphasisButton className='flex-1' onClick={() => onManage(pool)} data-action='unstake' variant='secondary'>
              {t('Unstake')}
            </EmphasisButton>
          </div>
        ),
        _value: new BigNumber(totalStakedUsdNum),
        _apr: Number(pool.allocPoint || 0) / 100,
        _rewards: new BigNumber(earnedUsdNum),
      }
    })

    // Sort the data
    if (sort) {
      data.sort((a, b) => {
        switch (sort.value) {
          case 'value':
            return sort.isDesc ? b._value.minus(a._value).toNumber() : a._value.minus(b._value).toNumber()
          case 'apr':
            return sort.isDesc ? b._apr - a._apr : a._apr - b._apr
          case 'rewards':
            return sort.isDesc ? b._rewards.minus(a._rewards).toNumber() : a._rewards.minus(b._rewards).toNumber()
          default:
            return 0
        }
      })
    }

    // Convert BigNumber values to strings after sorting
    return data.map(item => ({
      ...item,
      _value: item._value.toString(),
      _rewards: item._rewards.toString(),
      _apr: item._apr.toString(),
    }))
  }, [stakedPools, sort, onManage, t])

  if (!stakedPools || stakedPools.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center'>
        <TextHeading className='mb-2 text-xl'>
          {isInactive ? 'No Inactive Positions' : 'No Active Positions'}
        </TextHeading>
        <Paragraph className='max-w-md text-neutral-400'>
          {isInactive
            ? "You don't have any inactive staked positions."
            : "You don't have any active staked positions. Stake your LP tokens to earn mining rewards."}
        </Paragraph>
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-4'>
      <Table
        sortOptions={sortOptions}
        data={tableData}
        sort={sort}
        setSort={setSort}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </div>
  )
}
