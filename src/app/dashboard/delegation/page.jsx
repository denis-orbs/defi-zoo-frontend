'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useMemo, useState } from 'react'

import { Info } from '@/components/alert'
import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import NextImage from '@/components/image/NextImage'
import Table from '@/components/table'
import { Paragraph, TextSubHeading } from '@/components/typography'
import useWallet from '@/hooks/useWallet'
import { formatAmount, goToDoc } from '@/lib/utils'
import { InfoCirclePrimary } from '@/svgs'

import NotConnected from '../NotConnected'

const sortOptions = [
  {
    label: '',
    value: 'alm',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: '',
    value: 'voted',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: 'Rewards',
    value: 'rewards',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: 'Active Votes',
    value: 'activeVotes',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: 'Total Votes',
    value: 'totalVotes',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: '',
    value: 'action',
    width: 'lg:flex-1',
    disabled: true,
  },
]

export default function DelegationPage() {
  const { account } = useWallet()
  const [sort, setSort] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  // const { veTHEs, isLoading } = useVeTHEsContext()
  const t = useTranslations()
  const dummyData = [
    {
      id: 1,
      logoUri: '/images/delegation/lynex.svg',
      hasVoted: true,
      apr: new BigNumber(98),
      rewardUsd: 14897,
      activeVotes: 38747669,
      totalVotes: 39038606,
      delegated: true,
    },
    {
      id: 2,
      logoUri: '/images/delegation/gamma.svg',
      hasVoted: false,
      apr: new BigNumber(77),
      rewardUsd: 11559,
      activeVotes: 13946395,
      totalVotes: 13801963,
      delegated: false,
    },
    {
      id: 3,
      logoUri: '/images/delegation/ichi.svg',
      hasVoted: false,
      apr: new BigNumber(81),
      rewardUsd: 8699,
      activeVotes: 6392731,
      totalVotes: 6378885,
      delegated: false,
    },
  ]

  const finalVeTHEs = useMemo(
    () =>
      dummyData.map(manager => ({
        alm: (
          <div className='flex items-center justify-start'>
            <NextImage className='max-h-6' src={manager.logoUri} />
          </div>
        ),
        voted: (
          <div className='flex flex-col'>
            <Paragraph className={manager.hasVoted ? 'text-success-500' : 'text-error-500'}>
              {manager.hasVoted ? 'Voted' : 'Vote Pending'}
            </Paragraph>
          </div>
        ),
        apr: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(manager.apr)}%</Paragraph>
            <TextSubHeading className='underline'>More Info</TextSubHeading>
          </div>
        ),
        rewards: (
          <div className='flex flex-col'>
            <Paragraph>${formatAmount(manager.rewardUsd)}</Paragraph>
          </div>
        ),
        activeVotes: <Paragraph>{formatAmount(manager.activeVotes)}</Paragraph>,
        totalVotes: <Paragraph>{formatAmount(manager.totalVotes)}</Paragraph>,
        action: manager.delegated ? (
          <PrimaryButton>Undelegate</PrimaryButton>
        ) : (
          <PrimaryButton disabled>Delegate</PrimaryButton>
        ),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(dummyData)],
  )

  return (
    <div className='flex flex-col gap-4'>
      <h2>{t('Delegate')}</h2>
      {account ? (
        <div className='flex flex-col space-y-4'>
          <Info className='justify-between bg-primary-900/20 lg:p-6'>
            <div className='flex items-center space-x-4'>
              <InfoCirclePrimary className='h-4 w-4 min-w-4 lg:h-8 lg:w-8 lg:min-w-8' />
              <p className='text-xs md:text-base'>
                Delegate your veLYNX voting power, eliminating the requirement for weekly voting. Enjoy a seamless
                'set-and-forget' mechanic.
              </p>
            </div>
            <TertiaryButton
              className='min-w-fit text-xs md:text-base'
              // TODO: Update to dynamic docs
              onClick={() => goToDoc('https://docs.thena.fi/thena/the-tokenomics/vethe')}
            >
              {t('Learn More')}
            </TertiaryButton>
          </Info>
          <Table
            sortOptions={sortOptions}
            data={finalVeTHEs}
            tableBasic
            sort={sort}
            setSort={setSort}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      ) : (
        <NotConnected />
      )}
    </div>
  )
}
